import { Router } from 'express';
import { prisma } from '../db.js';
import { ah } from '../utils/httpError.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { AUDIT_LABELS } from '../services/auditService.js';

const r = Router();
r.use(requireAuth, requireRole('DIRECTOR'));
r.get('/', ah(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Number(req.query.limit) || 25);
  const where = {};
  if (req.query.action) where.action = String(req.query.action);
  if (req.query.userId) where.userId = Number(req.query.userId);
  if (req.query.from || req.query.to) {
    where.createdAt = {
      ...(req.query.from && { gte: new Date(String(req.query.from)) }),
      ...(req.query.to && { lte: new Date(String(req.query.to)) }),
    };
  }
  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({ where, include: { user: { select: { id: true, fullName: true, role: true } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
    prisma.auditLog.count({ where }),
  ]);
  res.json({
    items: items.map((i) => ({ ...i, label: AUDIT_LABELS[i.action] ?? i.action, meta: i.meta ? JSON.parse(i.meta) : null })),
    total, page, pages: Math.max(1, Math.ceil(total / limit)), actions: AUDIT_LABELS,
  });
}));
export default r;
