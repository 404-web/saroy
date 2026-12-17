import { prisma } from '../db.js';
import { ACTIVE_STATUSES } from '../config.js';
import { badRequest, forbidden, notFound } from '../utils/httpError.js';
import { serviceFeeFor, formatSum } from '../utils/money.js';
import { nextOrderCode } from '../utils/orderCode.js';
import { emitOrderNew, emitOrderUpdated, emitTo, joinUserToOrder } from '../socket/emit.js';
import { logAudit } from './auditService.js';
import { notify, notifyRole } from './notificationService.js';
import * as points from './pointsService.js';
import { consumeForOrder } from './inventoryService.js';
import { getSettings } from './settingsService.js';
import { resolvePromo, consumePromo } from './promoService.js';

// Money of an order: discount comes off the food, the service fee is charged on what is left.
export async function priceTotals(subtotal, type, discount = 0) {
  const { serviceFeePercent } = await getSettings();
  const serviceFee = serviceFeeFor(subtotal - discount, type, serviceFeePercent);
  return { subtotal, discount, serviceFee, total: subtotal - discount + serviceFee };
}

const userSel = { select: { id: true, fullName: true, avatarUrl: true, role: true, phone: true } };

export const orderInclude = {
  items: { include: { menuItem: { select: { id: true, name: true, slug: true, imageUrl: true, prepMinutes: true } } }, orderBy: { id: 'asc' } },
  table: true,
  waiter: userSel,
  chef: userSel,
  manager: userSel,
  customer: { select: { id: true, fullName: true } },
  payment: true,
  rating: true,
};

export const getOrderFull = (id, tx = prisma) => tx.order.findUnique({ where: { id }, include: orderInclude });

const ILLEGAL = "Bu holatga o'tkazib bo'lmaydi";
const placeLabel = (o) => (o.table ? `${o.table.number}-stol` : 'Olib ketish');

async function syncTableStatus(tableId, tx = prisma) {
  if (!tableId) return;
  const active = await tx.order.count({ where: { tableId, status: { in: ACTIVE_STATUSES } } });
  const table = await tx.table.findUnique({ where: { id: tableId } });
  if (!table) return;
  const status = active > 0 ? 'OCCUPIED' : table.status === 'RESERVED' ? 'RESERVED' : 'FREE';
  if (status !== table.status) {
    const updated = await tx.table.update({ where: { id: tableId }, data: { status } });
    emitTo(['role:WAITER', 'role:MANAGER', 'role:DIRECTOR'], 'table:updated', { table: updated });
  }
}

// Server-side pricing: client prices are ignored.
export async function priceItems(items, tx = prisma) {
  const ids = [...new Set(items.map((i) => i.menuItemId))];
  const menu = await tx.menuItem.findMany({ where: { id: { in: ids } }, include: { recipe: { include: { ingredient: true } } } });
  const byId = new Map(menu.map((m) => [m.id, m]));
  let subtotal = 0;
  let target = 0;
  const lines = items.map((i) => {
    const m = byId.get(i.menuItemId);
    if (!m) throw badRequest('Menyuda bunday taom yo\'q');
    if (!m.isAvailable) throw badRequest(`«${m.name}» hozir mavjud emas`);
    // Stock check: how many portions the warehouse can still cover.
    const portions = m.recipe.length ? Math.floor(Math.min(...m.recipe.map((r) => r.ingredient.stock / r.amount)) + 1e-9) : Infinity;
    if (i.quantity > portions) throw badRequest(`«${m.name}» dan faqat ${portions} porsiya qoldi`);
    subtotal += m.price * i.quantity;
    target = Math.max(target, m.prepMinutes);
    return { menuItemId: m.id, quantity: i.quantity, unitPrice: m.price, note: i.note || null };
  });
  return { lines, subtotal, targetMinutes: target + 2 };
}

export async function createOrder(user, data, { source } = {}) {
  const { type, tableId, items, note, guestName, promoCode } = data;
  if (type === 'DINE_IN' && !tableId) throw badRequest('Stolni tanlang');
  let table = null;
  if (tableId) {
    table = await prisma.table.findUnique({ where: { id: tableId } });
    if (!table) throw badRequest('Stol topilmadi');
  }
  const { lines, subtotal, targetMinutes } = await priceItems(items);
  const applied = promoCode ? await resolvePromo(promoCode, subtotal) : null;
  const money = await priceTotals(subtotal, type, applied?.discount ?? 0);
  const isWaiter = user.role === 'WAITER';
  const order = await prisma.$transaction(async (tx) => {
    if (applied) await consumePromo(applied.promo, tx);
    const code = await nextOrderCode(tx);
    return tx.order.create({
      data: {
        code,
        type,
        status: 'NEW',
        source: source ?? (isWaiter ? 'WAITER' : data.fromQr ? 'QR' : 'APP'),
        customerId: user.role === 'CUSTOMER' ? user.id : null,
        guestName: guestName || null,
        tableId: type === 'DINE_IN' ? tableId : null,
        waiterId: isWaiter ? user.id : null,
        note: note || null,
        ...money,
        promoCode: applied?.promo.code ?? null,
        targetMinutes,
        items: { create: lines },
      },
    });
  });
  await syncTableStatus(order.tableId);
  const full = await getOrderFull(order.id);
  joinUserToOrder(full.customerId, full.id);
  emitOrderNew(full);
  await logAudit(user.id, 'ORDER_CREATED', 'Order', full.id, { code: full.code, total: full.total });
  await notifyRole('MANAGER', {
    type: 'ORDER',
    title: `Yangi buyurtma: ${full.code}`,
    body: `${placeLabel(full)} · ${formatSum(full.total)}`,
    link: '/menejer',
  });
  if (isWaiter) await points.onWalkIn(full);
  return full;
}

async function loadForAction(id) {
  const order = await getOrderFull(id);
  if (!order) throw notFound('Buyurtma topilmadi');
  return order;
}

async function finish(order, prevStatus, by, action) {
  const full = await getOrderFull(order.id);
  emitOrderUpdated(full, prevStatus, by);
  await logAudit(by?.id, action, 'Order', full.id, { code: full.code, from: prevStatus, to: full.status });
  return full;
}

export async function sendToKitchen(id, by, waiterId) {
  const order = await loadForAction(id);
  if (!['NEW', 'CONFIRMED'].includes(order.status)) throw badRequest(ILLEGAL);
  const waiter = await prisma.user.findFirst({ where: { id: waiterId, role: 'WAITER', isActive: true } });
  if (!waiter) throw badRequest('Afitsantni tanlang');
  const now = new Date();
  const updated = await prisma.order.update({
    where: { id },
    data: { status: 'IN_KITCHEN', confirmedAt: order.confirmedAt ?? now, sentToKitchenAt: now, waiterId, managerId: by.id },
  });
  const full = await finish(updated, order.status, by, 'ORDER_SENT_TO_KITCHEN');
  await points.onDispatched(full);
  await notify(waiterId, { type: 'ORDER', title: `Sizga buyurtma: ${full.code}`, body: `${placeLabel(full)} · oshxonaga yuborildi`, link: '/afitsant' });
  await notifyRole('CHEF', { type: 'ORDER', title: `Oshxonaga: ${full.code}`, body: placeLabel(full), link: '/oshxona' });
  return full;
}

export async function reassignWaiter(id, by, waiterId) {
  const order = await loadForAction(id);
  if (!ACTIVE_STATUSES.includes(order.status)) throw badRequest(ILLEGAL);
  const waiter = await prisma.user.findFirst({ where: { id: waiterId, role: 'WAITER', isActive: true } });
  if (!waiter) throw badRequest('Afitsant topilmadi');
  const updated = await prisma.order.update({ where: { id }, data: { waiterId } });
  await notify(waiterId, { type: 'ORDER', title: `Sizga buyurtma: ${order.code}`, body: placeLabel(order), link: '/afitsant' });
  return finish(updated, order.status, by, 'ORDER_WAITER_REASSIGNED');
}

export async function startCooking(id, by) {
  const order = await loadForAction(id);
  if (order.status !== 'IN_KITCHEN') throw badRequest(ILLEGAL);
  const updated = await prisma.$transaction(async (tx) => {
    await tx.orderItem.updateMany({ where: { orderId: id, itemStatus: 'WAITING' }, data: { itemStatus: 'COOKING' } });
    return tx.order.update({ where: { id }, data: { status: 'COOKING', chefId: by.id, cookingStartedAt: new Date() } });
  });
  const full = await finish(updated, order.status, by, 'ORDER_COOKING_STARTED');
  // Cooking has already started; a warehouse hiccup must not turn the chef's action into an error.
  await consumeForOrder(full, by).catch((err) => console.error('[inventory] consume failed', full.code, err));
  return full;
}

export async function setItemStatus(orderId, itemId, by, itemStatus) {
  const order = await loadForAction(orderId);
  if (order.status !== 'COOKING') throw badRequest(ILLEGAL);
  const item = order.items.find((i) => i.id === itemId);
  if (!item) throw notFound('Taom topilmadi');
  await prisma.orderItem.update({ where: { id: itemId }, data: { itemStatus } });
  const full = await getOrderFull(orderId);
  emitOrderUpdated(full, order.status, by);
  return full;
}

export async function markReady(id, by) {
  const order = await loadForAction(id);
  if (order.status !== 'COOKING') throw badRequest(ILLEGAL);
  const updated = await prisma.$transaction(async (tx) => {
    await tx.orderItem.updateMany({ where: { orderId: id }, data: { itemStatus: 'READY' } });
    return tx.order.update({ where: { id }, data: { status: 'READY', readyAt: new Date(), chefId: order.chefId ?? by.id } });
  });
  const full = await finish(updated, order.status, by, 'ORDER_READY');
  emitTo([full.waiterId && `user:${full.waiterId}`, 'role:MANAGER'], 'order:ready', {
    orderId: full.id, code: full.code, tableNumber: full.table?.number ?? null,
  });
  await points.onReady(full);
  await notify(full.waiterId, { type: 'ORDER', title: `${full.code} tayyor`, body: `${placeLabel(full)} — olib boring`, link: '/afitsant/tayyor' });
  if (full.customerId) await notify(full.customerId, { type: 'ORDER', title: 'Buyurtmangiz tayyor', body: `${full.code} hozir olib kelinadi`, link: `/buyurtma/${full.id}` });
  return full;
}

export async function markServed(id, by) {
  const order = await loadForAction(id);
  if (order.status !== 'READY') throw badRequest(ILLEGAL);
  if (by.role === 'WAITER' && order.waiterId !== by.id) throw forbidden('Bu buyurtma sizga biriktirilmagan');
  const now = new Date();
  // Prepaid orders jump straight to PAID once served.
  const status = order.paidAt ? 'PAID' : 'SERVED';
  const updated = await prisma.order.update({ where: { id }, data: { status: 'SERVED', servedAt: now } });
  let final = updated;
  if (status === 'PAID') final = await prisma.order.update({ where: { id }, data: { status: 'PAID' } });
  const full = await finish(final, order.status, by, 'ORDER_SERVED');
  await points.onServed(full);
  if (status === 'PAID') await syncTableStatus(full.tableId);
  return full;
}

export async function cancelOrder(id, by, reason) {
  const order = await loadForAction(id);
  const allowed = by.role === 'CUSTOMER' ? ['NEW'] : ['NEW', 'CONFIRMED', 'IN_KITCHEN'];
  if (by.role === 'CUSTOMER' && order.customerId !== by.id) throw forbidden();
  if (!allowed.includes(order.status)) throw badRequest(ILLEGAL);
  const updated = await prisma.order.update({
    where: { id },
    data: { status: 'CANCELLED', cancelReason: reason, cancelledAt: new Date() },
  });
  await syncTableStatus(order.tableId);
  const full = await finish(updated, order.status, by, 'ORDER_CANCELLED');
  emitTo(['role:MANAGER', 'role:DIRECTOR', 'role:CHEF', `order:${full.id}`, full.waiterId && `user:${full.waiterId}`],
    'order:cancelled', { orderId: full.id, code: full.code, reason });
  await points.onCancelled(full, by);
  if (full.customerId && by.id !== full.customerId) {
    await notify(full.customerId, { type: 'ORDER', title: 'Buyurtma bekor qilindi', body: `${full.code}: ${reason}`, link: `/buyurtma/${full.id}` });
  }
  return full;
}

export async function replaceItems(id, by, items) {
  const order = await loadForAction(id);
  if (order.status !== 'NEW') throw badRequest('Faqat yangi buyurtmani tahrirlash mumkin');
  const { lines, subtotal, targetMinutes } = await priceItems(items);
  // keep the promo the customer already used; if the new basket no longer qualifies, drop it
  let discount = 0;
  let promoCode = order.promoCode;
  if (promoCode) {
    try { discount = (await resolvePromo(promoCode, subtotal, { countUsage: false })).discount; } catch { promoCode = null; }
  }
  const money = await priceTotals(subtotal, order.type, discount);
  const updated = await prisma.$transaction(async (tx) => {
    await tx.orderItem.deleteMany({ where: { orderId: id } });
    return tx.order.update({
      where: { id },
      data: { ...money, promoCode, targetMinutes, items: { create: lines } },
    });
  });
  return finish(updated, order.status, by, 'ORDER_EDITED');
}

// Called by paymentService after a successful payment.
export async function afterPayment(orderId) {
  const order = await getOrderFull(orderId);
  if (order.status === 'SERVED') {
    await prisma.order.update({ where: { id: orderId }, data: { status: 'PAID' } });
    await syncTableStatus(order.tableId);
  }
  return getOrderFull(orderId);
}

// Builds the status timeline shown in drawers and the customer tracker.
export function timeline(o) {
  const steps = [
    ['NEW', o.createdAt, o.customer?.fullName ?? o.guestName ?? null],
    ['CONFIRMED', o.confirmedAt, o.manager?.fullName],
    ['IN_KITCHEN', o.sentToKitchenAt, o.manager?.fullName],
    ['COOKING', o.cookingStartedAt, o.chef?.fullName],
    ['READY', o.readyAt, o.chef?.fullName],
    ['SERVED', o.servedAt, o.waiter?.fullName],
    ['PAID', o.paidAt, o.payment?.method === 'CARD' ? 'Karta' : o.waiter?.fullName],
    ['CANCELLED', o.cancelledAt, null],
  ];
  return steps.filter(([, at]) => at).map(([status, at, by]) => ({ status, at, by: by ?? null }));
}

export { syncTableStatus };
