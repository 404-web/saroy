import { nanoid } from 'nanoid';
import { prisma } from '../db.js';
import { ACTIVE_STATUSES } from '../config.js';
import { notFound, conflict } from '../utils/httpError.js';
import { emitTo } from '../socket/emit.js';
import { logAudit } from '../services/auditService.js';
import { upcomingByTable } from '../services/reservationService.js';

const broadcast = (table) => emitTo(['role:WAITER', 'role:MANAGER', 'role:DIRECTOR'], 'table:updated', { table });

export async function listTables(_req, res) {
  const tables = await prisma.table.findMany({
    orderBy: { number: 'asc' },
    include: {
      orders: {
        where: { status: { in: ACTIVE_STATUSES } },
        select: { id: true, code: true, status: true, total: true, createdAt: true, waiterId: true, waiter: { select: { fullName: true } } },
      },
    },
  });
  const upcoming = await upcomingByTable(3);
  res.json(tables.map((t) => ({ ...t, upcomingReservation: upcoming.get(t.id) ?? null })));
}

export async function byToken(req, res) {
  const t = await prisma.table.findUnique({ where: { qrToken: req.params.token }, select: { id: true, number: true, zone: true, seats: true } });
  if (!t) throw notFound('QR kod yaroqsiz');
  res.json(t);
}

export async function createTable(req, res) {
  if (await prisma.table.findUnique({ where: { number: req.body.number } })) throw conflict('Bunday raqamli stol bor');
  const table = await prisma.table.create({ data: { ...req.body, qrToken: nanoid(10) } });
  await logAudit(req.user.id, 'TABLE_CHANGED', 'Table', table.id, { number: table.number, created: true });
  broadcast(table);
  res.status(201).json(table);
}

export async function updateTable(req, res) {
  const id = Number(req.params.id);
  const table = await prisma.table.update({ where: { id }, data: req.body });
  await logAudit(req.user.id, 'TABLE_CHANGED', 'Table', id, req.body);
  broadcast(table);
  res.json(table);
}

export async function deleteTable(req, res) {
  const id = Number(req.params.id);
  if (await prisma.order.count({ where: { tableId: id } })) throw conflict("Bu stolda buyurtmalar tarixi bor — o'chirib bo'lmaydi");
  await prisma.table.delete({ where: { id } });
  await logAudit(req.user.id, 'TABLE_CHANGED', 'Table', id, { deleted: true });
  res.json({ ok: true });
}

export async function setStatus(req, res) {
  const id = Number(req.params.id);
  const table = await prisma.table.update({ where: { id }, data: { status: req.body.status } });
  broadcast(table);
  res.json(table);
}

// Public: free tables for the customer cart (no order details).
// Tables with a confirmed reservation in the next 90 minutes are held back.
export async function freeTables(_req, res) {
  const held = await upcomingByTable(1.5);
  const tables = await prisma.table.findMany({
    where: { status: 'FREE' },
    select: { id: true, number: true, zone: true, seats: true },
    orderBy: { number: 'asc' },
  });
  res.json(tables.filter((t) => !held.has(t.id)));
}
