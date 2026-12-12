import { prisma } from '../db.js';
import { periodRange, tz, minutesBetween, dayjs } from '../utils/time.js';
import { leaderboard } from './pointsService.js';

const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);
const pct = (cur, prev) => (prev ? Math.round(((cur - prev) / prev) * 1000) / 10 : cur ? 100 : 0);
const r1 = (n) => (n == null ? null : Math.round(n * 10) / 10);

async function paidOrders(from, to) {
  return prisma.order.findMany({
    where: { status: 'PAID', paidAt: { gte: from, lte: to } },
    include: {
      payment: true,
      rating: true,
      items: { include: { menuItem: { select: { id: true, name: true, imageUrl: true, categoryId: true } } } },
    },
  });
}

function summarize(orders) {
  const revenue = orders.reduce((s, o) => s + o.total, 0);
  const ratings = orders.filter((o) => o.rating).map((o) => (o.rating.foodStars + o.rating.serviceStars) / 2);
  const service = orders.map((o) => minutesBetween(o.createdAt, o.servedAt)).filter((x) => x != null);
  return {
    revenue,
    orders: orders.length,
    avgCheck: orders.length ? Math.round(revenue / orders.length) : 0,
    avgRating: r1(avg(ratings)),
    avgServiceMinutes: r1(avg(service)),
  };
}

export async function overview(period = '30d') {
  const { from, to, prevFrom, prevTo } = periodRange(period);
  const customer = { role: 'CUSTOMER' };
  const [cur, prev, totalCustomers, newCustomers, prevNewCustomers] = await Promise.all([
    paidOrders(from, to), paidOrders(prevFrom, prevTo),
    prisma.user.count({ where: customer }),
    prisma.user.count({ where: { ...customer, createdAt: { gte: from, lte: to } } }),
    prisma.user.count({ where: { ...customer, createdAt: { gte: prevFrom, lt: prevTo } } }),
  ]);
  const a = { ...summarize(cur), totalCustomers, newCustomers };
  const b = { ...summarize(prev), newCustomers: prevNewCustomers };
  return {
    period,
    current: a,
    previous: b,
    change: {
      revenue: pct(a.revenue, b.revenue),
      orders: pct(a.orders, b.orders),
      avgCheck: pct(a.avgCheck, b.avgCheck),
      avgRating: pct(a.avgRating ?? 0, b.avgRating ?? 0),
      avgServiceMinutes: pct(a.avgServiceMinutes ?? 0, b.avgServiceMinutes ?? 0),
      newCustomers: pct(a.newCustomers, b.newCustomers),
    },
  };
}

export async function revenueByDay(days = 30) {
  const from = tz(new Date()).subtract(days - 1, 'day').startOf('day');
  const orders = await paidOrders(from.toDate(), new Date());
  const buckets = new Map();
  for (let i = 0; i < days; i++) buckets.set(from.add(i, 'day').format('YYYY-MM-DD'), { revenue: 0, orders: 0 });
  for (const o of orders) {
    const key = tz(o.paidAt).format('YYYY-MM-DD');
    const b = buckets.get(key);
    if (b) { b.revenue += o.total; b.orders += 1; }
  }
  return [...buckets].map(([date, v]) => ({ date, label: dayjs(date).format('DD.MM'), ...v }));
}

export async function revenueByHour(period = '30d') {
  const { from, to } = periodRange(period);
  const orders = await paidOrders(from, to);
  const hours = Array.from({ length: 13 }, (_, i) => ({ hour: 10 + i, label: `${10 + i}:00`, orders: 0, revenue: 0 }));
  for (const o of orders) {
    const h = tz(o.createdAt).hour();
    const b = hours.find((x) => x.hour === h);
    if (b) { b.orders += 1; b.revenue += o.total; }
  }
  return hours;
}

export async function byCategory(period = '30d') {
  const { from, to } = periodRange(period);
  const [orders, categories] = await Promise.all([paidOrders(from, to), prisma.category.findMany({ orderBy: { sortOrder: 'asc' } })]);
  const map = new Map(categories.map((c) => [c.id, { name: c.name, slug: c.slug, revenue: 0, qty: 0 }]));
  for (const o of orders) for (const it of o.items) {
    const c = map.get(it.menuItem.categoryId);
    if (c) { c.revenue += it.unitPrice * it.quantity; c.qty += it.quantity; }
  }
  return [...map.values()].filter((c) => c.revenue > 0);
}

export async function paymentMethods(period = '30d') {
  const { from, to } = periodRange(period);
  const payments = await prisma.payment.findMany({ where: { status: 'SUCCESS', createdAt: { gte: from, lte: to } } });
  const res = { CASH: { method: 'CASH', label: 'Naqd', amount: 0, count: 0 }, CARD: { method: 'CARD', label: 'Karta', amount: 0, count: 0 } };
  for (const p of payments) { res[p.method].amount += p.amount; res[p.method].count += 1; }
  return Object.values(res);
}

export async function topDishes(period = '30d', limit = 10) {
  const { from, to } = periodRange(period);
  const orders = await paidOrders(from, to);
  const map = new Map();
  for (const o of orders) for (const it of o.items) {
    const d = map.get(it.menuItemId) ?? { id: it.menuItemId, name: it.menuItem.name, imageUrl: it.menuItem.imageUrl, qty: 0, revenue: 0 };
    d.qty += it.quantity;
    d.revenue += it.quantity * it.unitPrice;
    map.set(it.menuItemId, d);
  }
  return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, limit);
}

export async function speed(days = 30) {
  const from = tz(new Date()).subtract(days - 1, 'day').startOf('day');
  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: from.toDate() }, status: { not: 'CANCELLED' } },
    select: { createdAt: true, sentToKitchenAt: true, cookingStartedAt: true, readyAt: true, servedAt: true },
  });
  const buckets = new Map();
  for (let i = 0; i < days; i++) buckets.set(from.add(i, 'day').format('YYYY-MM-DD'), { d: [], c: [], v: [] });
  for (const o of orders) {
    const b = buckets.get(tz(o.createdAt).format('YYYY-MM-DD'));
    if (!b) continue;
    const d = minutesBetween(o.createdAt, o.sentToKitchenAt); if (d != null) b.d.push(d);
    const c = minutesBetween(o.cookingStartedAt, o.readyAt); if (c != null) b.c.push(c);
    const v = minutesBetween(o.readyAt, o.servedAt); if (v != null) b.v.push(v);
  }
  return [...buckets].map(([date, b]) => ({
    date, label: dayjs(date).format('DD.MM'), dispatch: r1(avg(b.d)), cooking: r1(avg(b.c)), delivery: r1(avg(b.v)),
  }));
}

export async function shiftReport() {
  const { from, to } = periodRange('today');
  const [orders, cancelled, paid, board] = await Promise.all([
    prisma.order.findMany({ where: { createdAt: { gte: from, lte: to } } }),
    prisma.order.findMany({ where: { createdAt: { gte: from, lte: to }, status: 'CANCELLED' }, select: { code: true, cancelReason: true, cancelledAt: true } }),
    paidOrders(from, to),
    leaderboard({ period: 'today' }),
  ]);
  const s = summarize(paid);
  const times = (fn) => r1(avg(orders.map(fn).filter((x) => x != null)));
  return {
    date: to,
    ordersTotal: orders.length,
    revenue: s.revenue,
    paidCount: s.orders,
    avgCheck: s.avgCheck,
    avgDispatch: times((o) => minutesBetween(o.createdAt, o.sentToKitchenAt)),
    avgCooking: times((o) => minutesBetween(o.cookingStartedAt, o.readyAt)),
    avgDelivery: times((o) => minutesBetween(o.readyAt, o.servedAt)),
    cancelled,
    topDishes: await topDishes('today', 5),
    staffOfDay: board.filter((r) => r.points > 0).slice(0, 3),
  };
}

export async function warnings() {
  const { from } = periodRange('week');
  const neg = await prisma.pointEvent.groupBy({ by: ['userId'], where: { createdAt: { gte: from } }, _sum: { points: true } });
  const negIds = neg.filter((n) => (n._sum.points ?? 0) < 0);
  const users = await prisma.user.findMany({ where: { id: { in: negIds.map((n) => n.userId) } }, select: { id: true, fullName: true, role: true } });
  const staff = users.map((u) => ({ ...u, points: negIds.find((n) => n.userId === u.id)._sum.points }));

  const rated = await prisma.order.findMany({ where: { rating: { isNot: null } }, select: { rating: { select: { foodStars: true } }, items: { select: { menuItemId: true, menuItem: { select: { name: true } } } } } });
  const dish = new Map();
  for (const o of rated) for (const it of o.items) {
    const d = dish.get(it.menuItemId) ?? { name: it.menuItem.name, stars: [] };
    d.stars.push(o.rating.foodStars);
    dish.set(it.menuItemId, d);
  }
  const lowDishes = [...dish.values()].filter((d) => d.stars.length >= 3 && avg(d.stars) < 3.5).map((d) => ({ name: d.name, avg: r1(avg(d.stars)) }));

  const active = await prisma.order.findMany({ where: { status: { in: ['NEW', 'IN_KITCHEN', 'COOKING', 'READY'] } }, include: { table: true } });
  const now = Date.now();
  const late = active.filter((o) => {
    if (o.status === 'NEW') return now - o.createdAt > 5 * 60000;
    if (o.status === 'COOKING') return o.cookingStartedAt && now - o.cookingStartedAt > o.targetMinutes * 60000;
    if (o.status === 'READY') return o.readyAt && now - o.readyAt > 7 * 60000;
    return o.sentToKitchenAt && now - o.sentToKitchenAt > 10 * 60000;
  }).map((o) => ({ id: o.id, code: o.code, status: o.status, table: o.table?.number ?? null }));
  return { staff, lowDishes, late };
}
