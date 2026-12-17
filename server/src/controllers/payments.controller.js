import { prisma } from '../db.js';
import { payCash, payCard, paymentInclude } from '../services/paymentService.js';
import { tz } from '../utils/time.js';

export const cash = async (req, res) => res.status(201).json(await payCash(req.user, req.body));
export const card = async (req, res) => res.status(201).json(await payCard(req.user, req.body));

function whereFrom(q) {
  const where = { status: 'SUCCESS' };
  if (q.method) where.method = q.method;
  if (q.from || q.to) where.createdAt = { ...(q.from && { gte: new Date(q.from) }), ...(q.to && { lte: new Date(q.to) }) };
  return where;
}

export async function list(req, res) {
  const q = req.validQuery;
  const where = whereFrom(q);
  const [items, total, all] = await Promise.all([
    prisma.payment.findMany({ where, include: paymentInclude, orderBy: { createdAt: 'desc' }, skip: (q.page - 1) * q.limit, take: q.limit }),
    prisma.payment.count({ where }),
    prisma.payment.groupBy({ by: ['method'], where, _sum: { amount: true, tip: true }, _count: true }),
  ]);
  const sum = (m) => all.find((a) => a.method === m)?._sum.amount ?? 0;
  res.json({
    items, total, page: q.page, pages: Math.max(1, Math.ceil(total / q.limit)),
    summary: { cash: sum('CASH'), card: sum('CARD'), total: sum('CASH') + sum('CARD'), count: all.reduce((s, a) => s + a._count, 0), tips: all.reduce((s, a) => s + (a._sum.tip ?? 0), 0) },
  });
}

const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

export async function exportCsv(req, res) {
  const payments = await prisma.payment.findMany({ where: whereFrom(req.validQuery), include: paymentInclude, orderBy: { createdAt: 'desc' } });
  const header = ['Vaqt', 'Buyurtma', 'Stol', 'Usul', 'Karta', 'Summa', 'Berildi', 'Qaytim', 'Qabul qildi'];
  const rows = payments.map((p) => [
    tz(p.createdAt).format('DD.MM.YYYY HH:mm'), p.order.code, p.order.table ? `${p.order.table.number}-stol` : 'Olib ketish',
    p.method === 'CASH' ? 'Naqd' : 'Karta', p.cardType ? `${p.cardType} •••• ${p.cardLast4}` : '', p.amount,
    p.cashGiven ?? '', p.change ?? '', p.receivedBy?.fullName ?? 'Mijoz (onlayn)',
  ]);
  const csv = '﻿' + [header, ...rows].map((r) => r.map(csvCell).join(';')).join('\r\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="saroy-tolovlar-${tz(new Date()).format('YYYY-MM-DD')}.csv"`);
  res.send(csv);
}
