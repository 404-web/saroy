import { prisma } from '../db.js';
import { ACTIVE_STATUSES } from '../config.js';
import { forbidden, notFound, badRequest } from '../utils/httpError.js';
import * as svc from '../services/orderService.js';
import { notify } from '../services/notificationService.js';
import { emitTo } from '../socket/emit.js';

const withTimeline = (o) => ({ ...o, timeline: svc.timeline(o) });

export async function create(req, res) {
  const order = await svc.createOrder(req.user, req.body);
  res.status(201).json(withTimeline(order));
}

export async function my(req, res) {
  const orders = await prisma.order.findMany({ where: { customerId: req.user.id }, include: svc.orderInclude, orderBy: { createdAt: 'desc' } });
  res.json(orders);
}

export async function active(req, res) {
  const u = req.user;
  let where = { status: { in: ACTIVE_STATUSES } };
  if (u.role === 'WAITER') where = { ...where, waiterId: u.id };
  if (u.role === 'CHEF') {
    where = {
      OR: [
        { status: { in: ['IN_KITCHEN', 'COOKING'] } },
        { status: { in: ['READY', 'SERVED', 'PAID'] }, readyAt: { gte: new Date(Date.now() - 15 * 60000) } },
      ],
    };
  }
  const orders = await prisma.order.findMany({ where, include: svc.orderInclude, orderBy: { createdAt: 'asc' } });
  res.json(orders);
}

export async function list(req, res) {
  const { status, from, to, waiterId, chefId, page, limit } = req.validQuery;
  const where = {};
  if (status) where.status = { in: status.split(',') };
  if (from || to) where.createdAt = { ...(from && { gte: new Date(from) }), ...(to && { lte: new Date(to) }) };
  if (waiterId) where.waiterId = waiterId;
  if (chefId) where.chefId = chefId;
  const [items, total] = await Promise.all([
    prisma.order.findMany({ where, include: svc.orderInclude, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
    prisma.order.count({ where }),
  ]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}

export async function canRead(order, user) {
  if (user.role === 'CUSTOMER') return order.customerId === user.id;
  return true;
}

export async function getOne(req, res) {
  const order = await svc.getOrderFull(Number(req.params.id));
  if (!order) throw notFound('Buyurtma topilmadi');
  if (!(await canRead(order, req.user))) throw forbidden('Bu buyurtma sizniki emas');
  res.json(withTimeline(order));
}

export async function receipt(req, res) {
  const order = await svc.getOrderFull(Number(req.params.id));
  if (!order) throw notFound('Buyurtma topilmadi');
  if (!(await canRead(order, req.user))) throw forbidden('Bu buyurtma sizniki emas');
  if (!order.payment) throw badRequest("Buyurtma hali to'lanmagan");
  res.json(order);
}

const id = (req) => Number(req.params.id);
export const editItems = async (req, res) => res.json(withTimeline(await svc.replaceItems(id(req), req.user, req.body.items)));
export const sendToKitchen = async (req, res) => res.json(withTimeline(await svc.sendToKitchen(id(req), req.user, req.body.waiterId)));
export const reassign = async (req, res) => res.json(withTimeline(await svc.reassignWaiter(id(req), req.user, req.body.waiterId)));
export const startCooking = async (req, res) => res.json(withTimeline(await svc.startCooking(id(req), req.user)));
export const itemStatus = async (req, res) =>
  res.json(withTimeline(await svc.setItemStatus(id(req), Number(req.params.itemId), req.user, req.body.itemStatus)));
export const ready = async (req, res) => res.json(withTimeline(await svc.markReady(id(req), req.user)));
export const served = async (req, res) => res.json(withTimeline(await svc.markServed(id(req), req.user)));
export const cancel = async (req, res) => res.json(withTimeline(await svc.cancelOrder(id(req), req.user, req.body.reason)));

// Customer asks the waiter to come for a cash payment.
export async function callWaiter(req, res) {
  const order = await svc.getOrderFull(id(req));
  if (!order || order.customerId !== req.user.id) throw forbidden();
  if (!order.waiterId) throw badRequest('Afitsant hali tayinlanmagan');
  const place = order.table ? `${order.table.number}-stol` : order.code;
  await notify(order.waiterId, { type: 'PAYMENT', title: `${place} naqd to'lamoqchi`, body: `${order.code} · hisobni olib boring`, link: `/afitsant/tolov/${order.id}` });
  emitTo(`user:${order.waiterId}`, 'order:cash-request', { orderId: order.id, code: order.code, tableNumber: order.table?.number ?? null });
  res.json({ ok: true });
}

// Staff member's own recent orders (kitchen statistics).
export async function mineStaff(req, res) {
  const id = req.user.id;
  const orders = await prisma.order.findMany({
    where: { OR: [{ chefId: id }, { waiterId: id }, { managerId: id }], status: { not: 'CANCELLED' } },
    include: { items: { include: { menuItem: { select: { name: true, prepMinutes: true } } } } },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });
  res.json(orders);
}
