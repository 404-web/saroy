import { prisma } from '../db.js';
import { config } from '../config.js';
import { HttpError, badRequest, forbidden, notFound } from '../utils/httpError.js';
import { formatSum } from '../utils/money.js';
import { emitTo } from '../socket/emit.js';
import { logAudit } from './auditService.js';
import { notifyRole, notify } from './notificationService.js';
import { afterPayment, getOrderFull, orderInclude } from './orderService.js';
import * as points from './pointsService.js';

export function luhn(num) {
  const digits = String(num).replace(/\D/g, '');
  if (!digits.length) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (alt) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    alt = !alt;
  }
  return sum % 10 === 0;
}

export function detectCardType(num) {
  const n = String(num).replace(/\D/g, '');
  if (n.startsWith('8600')) return 'UZCARD';
  if (n.startsWith('9860')) return 'HUMO';
  if (n.startsWith('4')) return 'VISA';
  const p2 = Number(n.slice(0, 2));
  const p4 = Number(n.slice(0, 4));
  if ((p2 >= 51 && p2 <= 55) || (p4 >= 2221 && p4 <= 2720)) return 'MASTERCARD';
  return null;
}

// Test cards (see DECISIONS.md: Humo number changed so it passes Luhn).
export const TEST_CARDS = [
  { number: '8600000000000007', result: 'SUCCESS', label: 'Muvaffaqiyatli (Uzcard)' },
  { number: '9860000000000000', result: 'SUCCESS', label: 'Muvaffaqiyatli (Humo)' },
  { number: '4242424242424242', result: 'SUCCESS', label: 'Muvaffaqiyatli (Visa)' },
  { number: '5555555555554444', result: 'SUCCESS', label: 'Muvaffaqiyatli (Mastercard)' },
  { number: '4000000000000002', result: 'FAILED', label: "Kartada mablag' yetarli emas" },
  { number: '4000000000000069', result: 'FAILED', label: 'Karta bloklangan' },
];
const FAILING = new Map(TEST_CARDS.filter((c) => c.result === 'FAILED').map((c) => [c.number, c.label]));

export function validateCard({ cardNumber, expMonth, expYear, cvv }, now = new Date()) {
  const digits = String(cardNumber).replace(/\D/g, '');
  if (digits.length !== 16 || !luhn(digits)) return "Karta raqami noto'g'ri";
  const m = Number(expMonth);
  const y = 2000 + Number(expYear);
  if (!(m >= 1 && m <= 12)) return "Amal qilish muddati noto'g'ri";
  const endOfMonth = new Date(y, m, 1); // first day of the next month
  if (endOfMonth <= now) return "Karta muddati o'tgan";
  if (!/^\d{3}$/.test(String(cvv))) return "CVV 3 ta raqamdan iborat bo'lishi kerak";
  return null;
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

function assertPayer(order, user) {
  if (user.role === 'CUSTOMER' && order.customerId !== user.id) throw forbidden();
  if (user.role === 'WAITER' && order.waiterId !== user.id) throw forbidden('Bu buyurtma sizga biriktirilmagan');
}

async function complete(order, payment, by) {
  await prisma.order.update({ where: { id: order.id }, data: { paidAt: payment.createdAt } });
  const full = await afterPayment(order.id);
  emitTo(['role:MANAGER', 'role:DIRECTOR', `order:${order.id}`], 'payment:new', { payment, orderCode: order.code });
  emitTo(
    ['role:MANAGER', 'role:DIRECTOR', `order:${order.id}`, full.waiterId && `user:${full.waiterId}`, full.customerId && `user:${full.customerId}`],
    'order:updated',
    { order: full, prevStatus: order.status, by: by ? { id: by.id, name: by.fullName, role: by.role } : null },
  );
  const method = payment.method === 'CASH' ? 'Naqd' : 'Karta';
  await notifyRole('MANAGER', { type: 'PAYMENT', title: `To'lov: ${order.code}`, body: `${formatSum(payment.amount)} (${method})`, link: '/menejer/tolovlar' });
  if (full.customerId && by?.id !== full.customerId) {
    await notify(full.customerId, { type: 'PAYMENT', title: "To'lov qabul qilindi", body: `${order.code} · ${formatSum(payment.amount)}`, link: `/chek/${order.id}` });
  }
  await points.onPaid(full, payment);
  if (payment.tip > 0 && full.waiterId) {
    await notify(full.waiterId, { type: 'PAYMENT', title: 'Choy puli 🙏', body: `${order.code} · ${formatSum(payment.tip)}`, link: '/afitsant/ballarim' });
    emitTo([`user:${full.waiterId}`], 'tip:new', { orderCode: order.code, tip: payment.tip });
  }
  return full;
}

export async function payCash(user, { orderId, cashGiven, tip = 0 }) {
  const order = await getOrderFull(orderId);
  if (!order) throw notFound('Buyurtma topilmadi');
  assertPayer(order, user);
  if (order.payment) throw badRequest("Bu buyurtma allaqachon to'langan");
  if (order.status !== 'SERVED') throw badRequest("Naqd to'lov faqat taom yetkazilgandan keyin");
  const due = order.total + tip;
  if (cashGiven < due) throw badRequest(`Yetarli emas: ${formatSum(due - cashGiven)}`);
  const payment = await prisma.payment.create({
    data: {
      orderId, method: 'CASH', amount: order.total, tip, cashGiven, change: cashGiven - due,
      status: 'SUCCESS', receivedById: user.id,
    },
  });
  await logAudit(user.id, 'PAYMENT_CASH', 'Order', orderId, { code: order.code, amount: order.total });
  const full = await complete(order, payment, user);
  return { payment, order: full };
}

export async function payCard(user, { orderId, cardNumber, holder, expMonth, expYear, cvv, tip = 0 }) {
  const order = await getOrderFull(orderId);
  if (!order) throw notFound('Buyurtma topilmadi');
  assertPayer(order, user);
  if (order.payment) throw badRequest("Bu buyurtma allaqachon to'langan");
  if (['PAID', 'CANCELLED'].includes(order.status)) throw badRequest("Bu buyurtmani to'lab bo'lmaydi");
  const invalid = validateCard({ cardNumber, expMonth, expYear, cvv });
  if (invalid) throw badRequest(invalid);
  const digits = String(cardNumber).replace(/\D/g, '');
  const last4 = digits.slice(-4);
  // Simulated bank latency (short in tests).
  await delay(config.isTest ? 5 : 1500 + Math.random() * 1000);
  const failReason = FAILING.get(digits);
  if (failReason) {
    await prisma.paymentAttempt.create({ data: { orderId, cardLast4: last4, status: 'FAILED', reason: failReason } });
    throw new HttpError(402, failReason, 'PAYMENT_FAILED');
  }
  const payment = await prisma.payment.create({
    data: {
      orderId, method: 'CARD', amount: order.total, tip, cardType: detectCardType(digits) ?? 'KARTA', cardLast4: last4,
      cardHolder: holder.toUpperCase(), status: 'SUCCESS', receivedById: user.role === 'CUSTOMER' ? null : user.id,
    },
  });
  await prisma.paymentAttempt.create({ data: { orderId, cardLast4: last4, status: 'SUCCESS' } });
  await logAudit(user.id, 'PAYMENT_CARD', 'Order', orderId, { code: order.code, amount: order.total, last4 });
  const full = await complete(order, payment, user);
  return { payment, order: full };
}

export const paymentInclude = { order: { include: { table: true } }, receivedBy: { select: { id: true, fullName: true } } };
export { orderInclude };
