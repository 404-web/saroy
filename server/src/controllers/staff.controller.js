import bcrypt from 'bcryptjs';
import { prisma } from '../db.js';
import { ACTIVE_STATUSES } from '../config.js';
import { conflict, forbidden, notFound } from '../utils/httpError.js';
import { tempPassword } from '../utils/password.js';
import { periodRange } from '../utils/time.js';
import { logAudit } from '../services/auditService.js';
import { notify } from '../services/notificationService.js';
import { publicUser } from './auth.controller.js';
import { allTimeTotals, levelFor, staffStats, computeBadges } from '../services/pointsService.js';
import { orderInclude } from '../services/orderService.js';
import { assertNotLockedDemo } from '../utils/demoLock.js';

const managerScope = ['WAITER', 'CHEF'];
const allStaff = ['WAITER', 'CHEF', 'MANAGER', 'DIRECTOR'];

export async function list(req, res) {
  const roles = req.user.role === 'DIRECTOR' ? allStaff : managerScope;
  const { from, to } = periodRange('today');
  const users = await prisma.user.findMany({ where: { role: { in: roles } }, orderBy: [{ role: 'asc' }, { fullName: 'asc' }] });
  const [todayPoints, activeOrders, todayOrders, totals] = await Promise.all([
    prisma.pointEvent.groupBy({ by: ['userId'], where: { createdAt: { gte: from, lte: to } }, _sum: { points: true } }),
    prisma.order.groupBy({ by: ['waiterId'], where: { status: { in: ACTIVE_STATUSES }, waiterId: { not: null } }, _count: true }),
    staffStats(from, to),
    allTimeTotals(),
  ]);
  res.json(users.map((u) => ({
    ...publicUser(u),
    isActive: u.isActive,
    todayPoints: todayPoints.find((p) => p.userId === u.id)?._sum.points ?? 0,
    activeOrders: activeOrders.find((a) => a.waiterId === u.id)?._count ?? 0,
    todayOrders: todayOrders.get(u.id)?.orders ?? 0,
    level: levelFor(totals.get(u.id) ?? 0),
  })));
}

export async function create(req, res) {
  const { fullName, phone, role } = req.body;
  if (req.user.role === 'MANAGER' && !managerScope.includes(role)) throw forbidden('Menejer faqat afitsant yoki oshpaz qo\'sha oladi');
  if (await prisma.user.findUnique({ where: { phone } })) throw conflict('Bu raqam band');
  const password = tempPassword();
  const user = await prisma.user.create({
    data: { fullName, phone, role, passwordHash: await bcrypt.hash(password, 10), hiredAt: new Date() },
  });
  await logAudit(req.user.id, 'STAFF_CREATED', 'User', user.id, { fullName, role });
  await notify(user.id, { type: 'SYSTEM', title: 'Saroy jamoasiga xush kelibsiz!', body: 'Ishingizga omad. Ballaringizni panelda kuzatib boring.' });
  res.status(201).json({ user: publicUser(user), tempPassword: password });
}

async function loadTarget(req) {
  const target = await prisma.user.findUnique({ where: { id: Number(req.params.id) } });
  if (!target || target.role === 'CUSTOMER') throw notFound('Xodim topilmadi');
  if (req.user.role === 'MANAGER' && !managerScope.includes(target.role)) throw forbidden();
  return target;
}

export async function update(req, res) {
  const target = await loadTarget(req);
  const data = { ...req.body };
  if (data.role && req.user.role !== 'DIRECTOR') delete data.role;
  if (data.phone !== undefined || data.role !== undefined || data.isActive !== undefined) assertNotLockedDemo(target);
  if (data.phone && data.phone !== target.phone && (await prisma.user.findUnique({ where: { phone: data.phone } }))) throw conflict('Bu raqam band');
  if (target.id === req.user.id && data.isActive === false) throw forbidden("O'zingizni o'chira olmaysiz");
  const user = await prisma.user.update({ where: { id: target.id }, data });
  await logAudit(req.user.id, 'STAFF_UPDATED', 'User', user.id, data);
  res.json({ ...publicUser(user), isActive: user.isActive });
}

export async function resetPassword(req, res) {
  const target = await loadTarget(req);
  assertNotLockedDemo(target);
  const password = tempPassword();
  await prisma.user.update({ where: { id: target.id }, data: { passwordHash: await bcrypt.hash(password, 10) } });
  await logAudit(req.user.id, 'STAFF_PASSWORD_RESET', 'User', target.id);
  res.json({ tempPassword: password });
}

export async function profile(req, res) {
  const target = await loadTarget(req);
  const month = periodRange('month');
  const all = periodRange('all');
  const [events, totals, monthStats, allStats, badges, orders, ratings] = await Promise.all([
    prisma.pointEvent.findMany({ where: { userId: target.id }, orderBy: { createdAt: 'desc' }, take: 200, include: { order: { select: { code: true } } } }),
    allTimeTotals(),
    staffStats(month.from, month.to),
    staffStats(all.from, all.to),
    computeBadges(),
    prisma.order.findMany({
      where: { OR: [{ waiterId: target.id }, { chefId: target.id }, { managerId: target.id }] },
      include: orderInclude, orderBy: { createdAt: 'desc' }, take: 50,
    }),
    prisma.rating.findMany({
      where: { comment: { not: null }, order: target.role === 'WAITER' ? { waiterId: target.id } : { chefId: target.id } },
      include: { order: { select: { code: true } }, customer: { select: { fullName: true } } },
      orderBy: { createdAt: 'desc' }, take: 20,
    }),
  ]);
  const total = totals.get(target.id) ?? 0;
  const monthPoints = events.filter((e) => e.createdAt >= month.from).reduce((s, e) => s + e.points, 0);
  // Points per day for the last 30 days.
  const daily = {};
  const since = Date.now() - 30 * 86400000;
  for (const e of events) if (e.createdAt.getTime() >= since) {
    const k = e.createdAt.toISOString().slice(0, 10);
    daily[k] = (daily[k] ?? 0) + e.points;
  }
  res.json({
    user: { ...publicUser(target), isActive: target.isActive },
    totalPoints: total,
    monthPoints,
    level: levelFor(total),
    monthStats: monthStats.get(target.id) ?? null,
    allStats: allStats.get(target.id) ?? null,
    badges: badges.get(target.id) ?? [],
    events,
    daily,
    orders,
    ratings: target.role === 'MANAGER' ? [] : ratings,
  });
}
