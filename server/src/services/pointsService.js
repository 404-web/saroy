import { prisma } from '../db.js';
import { emitTo } from '../socket/emit.js';
import { notify } from './notificationService.js';
import { minutesBetween, periodRange } from '../utils/time.js';

export const POINT_RULES = {
  WAITER_FAST_DELIVERY:   { role: 'WAITER',  points: +10, label: 'Tez yetkazdi (3 daqiqagacha)' },
  WAITER_OK_DELIVERY:     { role: 'WAITER',  points: +5,  label: 'Yetkazdi (3–7 daqiqa)' },
  WAITER_LATE_DELIVERY:   { role: 'WAITER',  points: -5,  label: "Kech yetkazdi (7 daqiqadan ko'p)" },
  WAITER_RATING_5:        { role: 'WAITER',  points: +8,  label: 'Xizmatga 5★ baho' },
  WAITER_RATING_4:        { role: 'WAITER',  points: +4,  label: 'Xizmatga 4★ baho' },
  WAITER_RATING_LOW:      { role: 'WAITER',  points: -8,  label: 'Xizmatga past baho (1–2★)' },
  WAITER_PAYMENT:         { role: 'WAITER',  points: +2,  label: "To'lov qabul qildi" },
  WAITER_WALKIN_ORDER:    { role: 'WAITER',  points: +3,  label: 'Stol uchun buyurtma ochdi' },

  CHEF_EARLY:             { role: 'CHEF',    points: +10, label: 'Belgilangan vaqtdan oldin tayyorladi' },
  CHEF_SLIGHTLY_LATE:     { role: 'CHEF',    points: +4,  label: 'Biroz kechikdi (20% gacha)' },
  CHEF_LATE:              { role: 'CHEF',    points: -6,  label: "Kechikdi (20% dan ko'p)" },
  CHEF_RATING_5:          { role: 'CHEF',    points: +8,  label: 'Taomga 5★ baho' },
  CHEF_RATING_4:          { role: 'CHEF',    points: +4,  label: 'Taomga 4★ baho' },
  CHEF_RATING_LOW:        { role: 'CHEF',    points: -8,  label: 'Taomga past baho (1–2★)' },

  MANAGER_FAST_DISPATCH:  { role: 'MANAGER', points: +5,  label: 'Buyurtmani 2 daqiqada oshxonaga yubordi' },
  MANAGER_SLOW_DISPATCH:  { role: 'MANAGER', points: -4,  label: 'Buyurtmani 5 daqiqadan kech yubordi' },
  MANAGER_ORDER_PAID:     { role: 'MANAGER', points: +1,  label: "Smenadagi buyurtma to'landi" },
  MANAGER_LATE_CANCEL:    { role: 'MANAGER', points: -3,  label: 'Oshxonaga yuborilgandan keyin bekor qilindi' },

  MANUAL_BONUS:           { role: '*',       points: null, label: "Direktor rag'bati" },
  MANUAL_PENALTY:         { role: '*',       points: null, label: 'Direktor jarimasi' },
};

export const LEVELS = [
  { min: 0, name: 'Yangi' },
  { min: 200, name: 'Tajribali' },
  { min: 600, name: 'Usta' },
  { min: 1200, name: 'Saroy afsonasi' },
];

export function levelFor(total) {
  let idx = 0;
  LEVELS.forEach((l, i) => { if (total >= l.min) idx = i; });
  const next = LEVELS[idx + 1];
  const cur = LEVELS[idx];
  return {
    name: cur.name,
    next: next?.name ?? null,
    nextAt: next?.min ?? null,
    progress: next ? Math.min(1, (total - cur.min) / (next.min - cur.min)) : 1,
  };
}

// ---- pure rule pickers (exported for tests) ----
export function deliveryRule(minutes) {
  if (minutes == null) return null;
  if (minutes <= 3) return 'WAITER_FAST_DELIVERY';
  if (minutes <= 7) return 'WAITER_OK_DELIVERY';
  return 'WAITER_LATE_DELIVERY';
}
export function chefRule(minutes, target) {
  if (minutes == null || !target) return null;
  if (minutes <= target) return 'CHEF_EARLY';
  if (minutes <= target * 1.2) return 'CHEF_SLIGHTLY_LATE';
  return 'CHEF_LATE';
}
export function dispatchRule(minutes) {
  if (minutes == null) return null;
  if (minutes <= 2) return 'MANAGER_FAST_DISPATCH';
  if (minutes > 5) return 'MANAGER_SLOW_DISPATCH';
  return null;
}
export function ratingRule(stars, role) {
  const prefix = role === 'WAITER' ? 'WAITER' : 'CHEF';
  if (stars === 5) return `${prefix}_RATING_5`;
  if (stars === 4) return `${prefix}_RATING_4`;
  if (stars <= 2) return `${prefix}_RATING_LOW`;
  return null;
}

// Creates a PointEvent, notifies the user and pushes a socket event.
// opts: { orderId, orderCode, points, description, givenById, at, silent }
export async function award(userId, ruleCode, opts = {}) {
  const rule = POINT_RULES[ruleCode];
  if (!rule || !userId) return null;
  const points = opts.points ?? rule.points;
  const description = opts.description ?? (opts.orderCode ? `${rule.label} — ${opts.orderCode}` : rule.label);
  const event = await prisma.pointEvent.create({
    data: {
      userId,
      orderId: opts.orderId ?? null,
      points,
      reason: ruleCode,
      description,
      givenById: opts.givenById ?? null,
      ...(opts.at ? { createdAt: opts.at } : {}),
    },
  });
  if (!opts.silent) {
    const sign = points > 0 ? `+${points}` : `${points}`;
    emitTo([`user:${userId}`, 'role:DIRECTOR'], 'points:new', { userId, points, description, eventId: event.id });
    await notify(userId, { type: 'POINTS', title: `${sign} ball`, body: description, link: null });
  }
  return event;
}

// ---- event hooks (called by orderService / paymentService / seed) ----
export async function onDispatched(order, opts = {}) {
  const code = dispatchRule(minutesBetween(order.createdAt, order.sentToKitchenAt));
  if (code && order.managerId) await award(order.managerId, code, { orderId: order.id, orderCode: order.code, at: order.sentToKitchenAt, ...opts });
}
export async function onReady(order, opts = {}) {
  const code = chefRule(minutesBetween(order.cookingStartedAt, order.readyAt), order.targetMinutes);
  if (code && order.chefId) await award(order.chefId, code, { orderId: order.id, orderCode: order.code, at: order.readyAt, ...opts });
}
export async function onServed(order, opts = {}) {
  const code = deliveryRule(minutesBetween(order.readyAt, order.servedAt));
  if (code && order.waiterId) await award(order.waiterId, code, { orderId: order.id, orderCode: order.code, at: order.servedAt, ...opts });
}
export async function onPaid(order, payment, opts = {}) {
  const at = payment.createdAt;
  if (payment.receivedById && payment.receivedById === order.waiterId) {
    await award(order.waiterId, 'WAITER_PAYMENT', { orderId: order.id, orderCode: order.code, at, ...opts });
  }
  if (order.managerId) await award(order.managerId, 'MANAGER_ORDER_PAID', { orderId: order.id, orderCode: order.code, at, ...opts });
}
export async function onRating(order, rating, opts = {}) {
  const at = rating.createdAt;
  const w = ratingRule(rating.serviceStars, 'WAITER');
  const c = ratingRule(rating.foodStars, 'CHEF');
  if (w && order.waiterId) await award(order.waiterId, w, { orderId: order.id, orderCode: order.code, at, ...opts });
  if (c && order.chefId) await award(order.chefId, c, { orderId: order.id, orderCode: order.code, at, ...opts });
}
export async function onCancelled(order, by, opts = {}) {
  if (by?.role === 'MANAGER' && order.sentToKitchenAt) {
    await award(by.id, 'MANAGER_LATE_CANCEL', { orderId: order.id, orderCode: order.code, at: order.cancelledAt, ...opts });
  }
}
export async function onWalkIn(order, opts = {}) {
  if (order.source === 'WAITER' && order.waiterId) {
    await award(order.waiterId, 'WAITER_WALKIN_ORDER', { orderId: order.id, orderCode: order.code, at: order.createdAt, ...opts });
  }
}

// ---- stats, leaderboard, badges ----
const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);

// Per-user performance in a time window, computed from orders + ratings.
export async function staffStats(from, to) {
  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: from, lte: to }, status: { not: 'CANCELLED' } },
    select: {
      waiterId: true, chefId: true, managerId: true, createdAt: true, sentToKitchenAt: true,
      cookingStartedAt: true, readyAt: true, servedAt: true,
      rating: { select: { foodStars: true, serviceStars: true } },
    },
  });
  const map = new Map();
  const get = (id) => {
    if (!map.has(id)) map.set(id, { orders: 0, times: [], ratings: [] });
    return map.get(id);
  };
  for (const o of orders) {
    if (o.waiterId) {
      const s = get(o.waiterId); s.orders++;
      const t = minutesBetween(o.readyAt, o.servedAt); if (t != null) s.times.push(t);
      if (o.rating) s.ratings.push(o.rating.serviceStars);
    }
    if (o.chefId) {
      const s = get(o.chefId); s.orders++;
      const t = minutesBetween(o.cookingStartedAt, o.readyAt); if (t != null) s.times.push(t);
      if (o.rating) s.ratings.push(o.rating.foodStars);
    }
    if (o.managerId) {
      const s = get(o.managerId); s.orders++;
      const t = minutesBetween(o.createdAt, o.sentToKitchenAt); if (t != null) s.times.push(t);
    }
  }
  const result = new Map();
  for (const [id, s] of map) {
    result.set(id, {
      orders: s.orders,
      avgTime: avg(s.times),
      avgRating: avg(s.ratings),
      ratingCount: s.ratings.length,
    });
  }
  return result;
}

async function pointTotals(from, to) {
  const rows = await prisma.pointEvent.groupBy({
    by: ['userId'],
    where: { createdAt: { gte: from, lte: to } },
    _sum: { points: true },
  });
  return new Map(rows.map((r) => [r.userId, r._sum.points ?? 0]));
}

export async function allTimeTotals() {
  const rows = await prisma.pointEvent.groupBy({ by: ['userId'], _sum: { points: true } });
  return new Map(rows.map((r) => [r.userId, r._sum.points ?? 0]));
}

export async function computeBadges(now = new Date()) {
  const { from, to } = periodRange('month', now);
  const [stats, totals, negatives, staff] = await Promise.all([
    staffStats(from, to),
    pointTotals(from, to),
    prisma.pointEvent.groupBy({ by: ['userId'], where: { createdAt: { gte: from, lte: to }, points: { lt: 0 } }, _count: true }),
    prisma.user.findMany({ where: { role: { in: ['WAITER', 'CHEF', 'MANAGER'] }, isActive: true }, select: { id: true, role: true } }),
  ]);
  const negSet = new Set(negatives.map((n) => n.userId));
  const badges = new Map(staff.map((u) => [u.id, []]));
  for (const role of ['WAITER', 'CHEF', 'MANAGER']) {
    const inRole = staff.filter((u) => u.role === role);
    const fast = inRole
      .map((u) => ({ u, s: stats.get(u.id) }))
      .filter((x) => x.s && x.s.orders >= 10 && x.s.avgTime != null)
      .sort((a, b) => a.s.avgTime - b.s.avgTime)[0];
    if (fast) badges.get(fast.u.id).push('CHAQQON');
    if (role !== 'MANAGER') {
      const loved = inRole
        .map((u) => ({ u, s: stats.get(u.id) }))
        .filter((x) => x.s && x.s.ratingCount >= 5)
        .sort((a, b) => b.s.avgRating - a.s.avgRating)[0];
      if (loved) badges.get(loved.u.id).push('SEVIMLI');
    }
  }
  for (const u of staff) {
    const s = stats.get(u.id);
    if (s && s.orders >= 20 && !negSet.has(u.id)) badges.get(u.id).push('INTIZOM');
  }
  const best = staff.map((u) => ({ id: u.id, p: totals.get(u.id) ?? 0 })).sort((a, b) => b.p - a.p)[0];
  if (best && best.p > 0) badges.get(best.id).push('OY_XODIMI');
  return badges;
}

export async function leaderboard({ period = 'month', role } = {}) {
  const { from, to, prevFrom, prevTo } = periodRange(period);
  const where = { role: role ? role : { in: ['WAITER', 'CHEF', 'MANAGER'] }, isActive: true };
  const [users, totals, prevTotals, stats, allTime, badges] = await Promise.all([
    prisma.user.findMany({ where, select: { id: true, fullName: true, role: true, avatarUrl: true } }),
    pointTotals(from, to),
    pointTotals(prevFrom, prevTo),
    staffStats(from, to),
    allTimeTotals(),
    computeBadges(),
  ]);
  const rows = users.map((u) => {
    const s = stats.get(u.id) ?? { orders: 0, avgTime: null, avgRating: null };
    const points = totals.get(u.id) ?? 0;
    const prev = prevTotals.get(u.id) ?? 0;
    return {
      user: u,
      points,
      trend: points === prev ? 0 : points > prev ? 1 : -1,
      orders: s.orders,
      avgRating: s.avgRating,
      avgTime: s.avgTime,
      level: levelFor(allTime.get(u.id) ?? 0),
      badges: badges.get(u.id) ?? [],
    };
  });
  rows.sort((a, b) => b.points - a.points || a.user.fullName.localeCompare(b.user.fullName));
  rows.forEach((r, i) => { r.rank = i + 1; });
  return rows;
}

export async function employeeOfMonth() {
  const rows = await leaderboard({ period: 'month' });
  return rows[0] && rows[0].points > 0 ? rows[0] : null;
}
