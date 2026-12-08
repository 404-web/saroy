import { Router } from 'express';
import { prisma } from '../db.js';
import { ah, notFound } from '../utils/httpError.js';
import { requireAuth } from '../middleware/auth.js';

const r = Router();
r.use(requireAuth);
r.get('/', ah(async (req, res) => {
  const [items, unread] = await Promise.all([
    prisma.notification.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' }, take: 50 }),
    prisma.notification.count({ where: { userId: req.user.id, isRead: false } }),
  ]);
  res.json({ items, unread });
}));
r.post('/read-all', ah(async (req, res) => {
  await prisma.notification.updateMany({ where: { userId: req.user.id, isRead: false }, data: { isRead: true } });
  res.json({ ok: true });
}));
r.patch('/:id/read', ah(async (req, res) => {
  const n = await prisma.notification.findUnique({ where: { id: Number(req.params.id) } });
  if (!n || n.userId !== req.user.id) throw notFound();
  res.json(await prisma.notification.update({ where: { id: n.id }, data: { isRead: true } }));
}));
export default r;
