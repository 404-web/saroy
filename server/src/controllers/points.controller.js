import { prisma } from '../db.js';
import { forbidden, notFound } from '../utils/httpError.js';
import * as P from '../services/pointsService.js';
import { logAudit } from '../services/auditService.js';

export async function leaderboard(req, res) {
  const { period, role } = req.validQuery;
  if (req.user.role === 'DIRECTOR') return res.json(await P.leaderboard({ period, role }));
  // Staff see their own role: top 10 + themselves.
  const rows = await P.leaderboard({ period, role: req.user.role });
  const top = rows.slice(0, 10);
  const me = rows.find((r) => r.user.id === req.user.id);
  if (me && !top.includes(me)) top.push(me);
  res.json(top);
}

async function pointsFor(userId, role) {
  const [events, totals, rows] = await Promise.all([
    prisma.pointEvent.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 100, include: { order: { select: { code: true } } } }),
    P.allTimeTotals(),
    P.leaderboard({ period: 'month', role }),
  ]);
  const total = totals.get(userId) ?? 0;
  const me = rows.find((r) => r.user.id === userId);
  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    last7.push({ date: key, points: 0 });
  }
  const all = await prisma.pointEvent.findMany({ where: { userId, createdAt: { gte: new Date(Date.now() - 7 * 86400000) } } });
  for (const e of all) {
    const b = last7.find((x) => x.date === e.createdAt.toISOString().slice(0, 10));
    if (b) b.points += e.points;
  }
  const today = new Date().toISOString().slice(0, 10);
  return {
    total,
    level: P.levelFor(total),
    rank: me?.rank ?? null,
    rankOf: rows.length,
    monthPoints: me?.points ?? 0,
    todayPoints: last7.find((x) => x.date === today)?.points ?? 0,
    badges: me?.badges ?? [],
    stats: me ? { orders: me.orders, avgTime: me.avgTime, avgRating: me.avgRating } : null,
    last7,
    events,
  };
}

export const me = async (req, res) => res.json(await pointsFor(req.user.id, req.user.role));

export async function user(req, res) {
  const u = await prisma.user.findUnique({ where: { id: Number(req.params.id) } });
  if (!u) throw notFound('Xodim topilmadi');
  res.json(await pointsFor(u.id, u.role));
}

export async function manual(req, res) {
  const { userId, points, type, reason } = req.body;
  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target || !['WAITER', 'CHEF', 'MANAGER'].includes(target.role)) throw forbidden('Ball faqat xodimlarga beriladi');
  const code = type === 'BONUS' ? 'MANUAL_BONUS' : 'MANUAL_PENALTY';
  const value = type === 'BONUS' ? points : -points;
  const event = await P.award(userId, code, { points: value, description: `${P.POINT_RULES[code].label}: ${reason}`, givenById: req.user.id });
  await logAudit(req.user.id, 'POINTS_MANUAL', 'User', userId, { points: value, reason });
  res.status(201).json(event);
}

export const employeeOfMonth = async (_req, res) => res.json(await P.employeeOfMonth());
export const rules = (_req, res) => res.json(Object.entries(P.POINT_RULES).map(([code, r]) => ({ code, ...r })));
