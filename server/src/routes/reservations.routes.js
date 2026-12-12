import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { ah } from '../utils/httpError.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { v } from '../validators/index.js';
import { config } from '../config.js';
import { prisma } from '../db.js';
import { TZ, dayjs } from '../utils/time.js';
import * as svc from '../services/reservationService.js';

const createLimiter = rateLimit({
  windowMs: 60 * 60_000, max: config.isTest ? 1000 : 5, standardHeaders: true, legacyHeaders: false,
  handler: (_req, res) => res.status(429).json({ error: { code: 'RATE_LIMIT', message: "Juda ko'p bron. Keyinroq urinib ko'ring" } }),
});

const r = Router();
const staff = [requireAuth, requireRole('WAITER', 'MANAGER', 'DIRECTOR')];
const mgmt = [requireAuth, requireRole('MANAGER', 'DIRECTOR')];

r.get('/slots', validate(v.slotsQuery, 'query'), ah(async (req, res) => {
  res.json(await svc.slots(req.validQuery.date, req.validQuery.guests));
}));

r.post('/', createLimiter, optionalAuth, validate(v.reservation), ah(async (req, res) => {
  res.status(201).json(await svc.create(req.user, req.body));
}));

r.get('/mine', requireAuth, requireRole('CUSTOMER'), ah(async (req, res) => {
  res.json(await prisma.reservation.findMany({
    where: { customerId: req.user.id }, orderBy: { startsAt: 'desc' }, take: 50, include: svc.resInclude,
  }));
}));

r.get('/', ...staff, validate(v.reservationsQuery, 'query'), ah(async (req, res) => {
  const { date, status } = req.validQuery;
  const where = {};
  if (date) {
    const d = dayjs.tz(date, TZ);
    where.startsAt = { gte: d.startOf('day').toDate(), lt: d.endOf('day').toDate() };
  }
  if (status) where.status = { in: status.split(',') };
  res.json(await prisma.reservation.findMany({ where, orderBy: { startsAt: 'asc' }, take: 300, include: svc.resInclude }));
}));

r.post('/:id/confirm', ...mgmt, validate(v.reservationConfirm), ah(async (req, res) => {
  res.json(await svc.confirm(Number(req.params.id), req.user, req.body.tableId));
}));

// Staff: SEATED / COMPLETED / NO_SHOW / CANCELLED. Customer: only CANCELLED on own reservation.
r.post('/:id/status', requireAuth, validate(v.reservationStatus), ah(async (req, res) => {
  if (!['CUSTOMER', 'WAITER', 'MANAGER', 'DIRECTOR'].includes(req.user.role)) return res.status(403).json({ error: { code: 'FORBIDDEN', message: "Bu amal uchun ruxsatingiz yo'q" } });
  if (req.user.role === 'WAITER' && req.body.status !== 'SEATED') return res.status(403).json({ error: { code: 'FORBIDDEN', message: "Bu amal uchun ruxsatingiz yo'q" } });
  res.json(await svc.setStatus(Number(req.params.id), req.user, req.body.status, req.body.reason));
}));

export default r;
