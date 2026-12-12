// Table reservations: availability by time slot, confirm with table, seat / no-show / cancel.
import { prisma } from '../db.js';
import { badRequest, conflict, forbidden, notFound } from '../utils/httpError.js';
import { emitTo } from '../socket/emit.js';
import { notify, notifyRole } from './notificationService.js';
import { logAudit } from './auditService.js';
import { syncTableStatus } from './orderService.js';
import { tz, TZ, dayjs } from '../utils/time.js';

export const RES_ACTIVE = ['PENDING', 'CONFIRMED', 'SEATED'];
export const OPEN_HOUR = 10;
export const LAST_START_HOUR = 21; // last slot 21:00, restaurant closes 23:00
export const SLOT_MIN = 30;
export const DURATION_MIN = 120;
export const MAX_DAYS_AHEAD = 30;
export const MIN_LEAD_MIN = 30;

const ILLEGAL = "Bu holatga o'tkazib bo'lmaydi";
const TRANSITIONS = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SEATED', 'NO_SHOW', 'CANCELLED'],
  SEATED: ['COMPLETED'],
};

export const resInclude = {
  table: { select: { id: true, number: true, zone: true, seats: true } },
  customer: { select: { id: true, fullName: true } },
};

const label = (r) => `${tz(r.startsAt).format('DD.MM HH:mm')} · ${r.guests} kishi`;
const end = (r) => new Date(new Date(r.startsAt).getTime() + (r.durationMin ?? DURATION_MIN) * 60000);
const overlapWhere = (start, stop) => ({
  startsAt: { lt: stop, gt: new Date(start.getTime() - DURATION_MIN * 60000) },
});

function emitRes(r) {
  emitTo(['role:MANAGER', 'role:DIRECTOR', 'role:WAITER', r.customerId && `user:${r.customerId}`], 'reservation:updated', { reservation: r });
}

// Code follows the highest existing one; a concurrent booking that takes the same code is retried.
async function nextCode() {
  const last = await prisma.reservation.findFirst({ orderBy: { id: 'desc' }, select: { code: true } });
  const n = Number(last?.code?.slice(2)) || 0;
  return `B-${String(n + 1).padStart(4, '0')}`;
}
async function createWithCode(data) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await prisma.reservation.create({ data: { ...data, code: await nextCode() }, include: resInclude });
    } catch (e) {
      if (e?.code !== 'P2002' || attempt >= 4) throw e;
    }
  }
}

// Validates working hours / lead time; `startsAt` is an absolute instant.
export function checkSlot(startsAt, now = new Date()) {
  const t = tz(startsAt);
  const minutes = t.hour() * 60 + t.minute();
  if (Number.isNaN(startsAt.getTime())) throw badRequest("Sana noto'g'ri");
  if (t.minute() % SLOT_MIN !== 0) throw badRequest('Vaqtni 30 daqiqalik oraliqda tanlang');
  if (minutes < OPEN_HOUR * 60 || minutes > LAST_START_HOUR * 60) throw badRequest('Bron vaqti 10:00 dan 21:00 gacha');
  if (startsAt.getTime() < now.getTime() + MIN_LEAD_MIN * 60000) throw badRequest('Bron kamida 30 daqiqa oldin qilinadi');
  if (startsAt.getTime() > now.getTime() + MAX_DAYS_AHEAD * 86400000) throw badRequest('Bron 30 kungacha oldindan qilinadi');
}

// Capacity: suitable tables minus overlapping active reservations that need a table of that size.
async function capacityAt(start, guests) {
  const stop = new Date(start.getTime() + DURATION_MIN * 60000);
  const suitable = await prisma.table.findMany({ where: { seats: { gte: guests } }, select: { id: true } });
  const ids = suitable.map((t) => t.id);
  const taken = await prisma.reservation.count({
    where: {
      status: { in: RES_ACTIVE },
      ...overlapWhere(start, stop),
      OR: [{ tableId: { in: ids } }, { tableId: null, guests: { gte: guests } }],
    },
  });
  return ids.length - taken;
}

// GET slots for a day (YYYY-MM-DD, Tashkent time).
export async function slots(date, guests, now = new Date()) {
  const day = dayjs.tz(date, TZ);
  if (!day.isValid()) throw badRequest("Sana noto'g'ri");
  const out = [];
  for (let m = OPEN_HOUR * 60; m <= LAST_START_HOUR * 60; m += SLOT_MIN) {
    const start = day.startOf('day').add(m, 'minute').toDate();
    let available = true;
    try { checkSlot(start, now); } catch { available = false; }
    if (available) available = (await capacityAt(start, guests)) > 0;
    out.push({ time: tz(start).format('HH:mm'), startsAt: start.toISOString(), available });
  }
  return out;
}

export async function create(user, data) {
  const startsAt = new Date(data.startsAt);
  checkSlot(startsAt);
  const maxSeats = (await prisma.table.aggregate({ _max: { seats: true } }))._max.seats ?? 0;
  if (data.guests > maxSeats) throw badRequest(`Eng katta stol ${maxSeats} kishilik — katta tadbir uchun qo'ng'iroq qiling`);
  if ((await capacityAt(startsAt, data.guests)) <= 0) throw conflict("Bu vaqtga bo'sh stol qolmadi — boshqa vaqtni tanlang");
  const isCustomer = user?.role === 'CUSTOMER';
  const r = await createWithCode({
    customerId: isCustomer ? user.id : null,
    guestName: data.guestName,
    phone: data.phone,
    guests: data.guests,
    startsAt,
    note: data.note ?? null,
  });
  emitRes(r);
  await logAudit(user?.id, 'RESERVATION_CREATED', 'Reservation', r.id, { code: r.code });
  await notifyRole('MANAGER', { type: 'ORDER', title: `Yangi bron: ${r.code}`, body: `${r.guestName} · ${label(r)}`, link: '/menejer/bronlar' });
  return r;
}

async function load(id) {
  const r = await prisma.reservation.findUnique({ where: { id }, include: resInclude });
  if (!r) throw notFound('Bron topilmadi');
  return r;
}

function assertTransition(r, to) {
  if (!(TRANSITIONS[r.status] ?? []).includes(to)) throw badRequest(ILLEGAL);
}

export async function confirm(id, by, tableId) {
  const r = await load(id);
  assertTransition(r, 'CONFIRMED');
  const table = await prisma.table.findUnique({ where: { id: tableId } });
  if (!table) throw badRequest('Stol topilmadi');
  if (table.seats < r.guests) throw badRequest(`${table.number}-stol ${table.seats} kishilik — ${r.guests} kishiga kichik`);
  const clash = await prisma.reservation.findFirst({
    where: { id: { not: id }, tableId, status: { in: ['CONFIRMED', 'SEATED'] }, ...overlapWhere(new Date(r.startsAt), end(r)) },
  });
  if (clash) throw conflict(`${table.number}-stol shu vaqtda ${clash.code} broniga band`);
  const updated = await prisma.reservation.update({
    where: { id }, data: { status: 'CONFIRMED', tableId, confirmedAt: new Date() }, include: resInclude,
  });
  emitRes(updated);
  await logAudit(by.id, 'RESERVATION_CONFIRMED', 'Reservation', id, { code: r.code, table: table.number });
  if (updated.customerId) {
    await notify(updated.customerId, { type: 'ORDER', title: 'Bron tasdiqlandi', body: `${table.number}-stol · ${label(updated)}`, link: '/bronlarim' });
  }
  return updated;
}

export async function setStatus(id, by, to, reason) {
  const r = await load(id);
  if (by.role === 'CUSTOMER') {
    if (r.customerId !== by.id) throw forbidden();
    if (to !== 'CANCELLED') throw forbidden();
  }
  assertTransition(r, to);
  const now = new Date();
  const updated = await prisma.reservation.update({
    where: { id },
    data: { status: to, ...(to === 'SEATED' ? { seatedAt: now } : {}), ...(to === 'CANCELLED' ? { cancelReason: reason ?? null } : {}) },
    include: resInclude,
  });
  if (to === 'SEATED' && updated.tableId) {
    const t = await prisma.table.update({ where: { id: updated.tableId }, data: { status: 'OCCUPIED' } });
    emitTo(['role:WAITER', 'role:MANAGER', 'role:DIRECTOR'], 'table:updated', { table: t });
  }
  if (['COMPLETED', 'NO_SHOW', 'CANCELLED'].includes(to) && updated.tableId) {
    // Release a manual RESERVED flag; real orders keep the table OCCUPIED.
    const t = await prisma.table.findUnique({ where: { id: updated.tableId } });
    if (t.status !== 'FREE') {
      await prisma.table.update({ where: { id: t.id }, data: { status: 'FREE' } });
      await syncTableStatus(t.id);
      emitTo(['role:WAITER', 'role:MANAGER', 'role:DIRECTOR'], 'table:updated', { table: await prisma.table.findUnique({ where: { id: t.id } }) });
    }
  }
  emitRes(updated);
  await logAudit(by.id, `RESERVATION_${to}`, 'Reservation', id, { code: r.code });
  if (updated.customerId && by.id !== updated.customerId && to === 'CANCELLED') {
    await notify(updated.customerId, { type: 'ORDER', title: 'Bron bekor qilindi', body: `${r.code}: ${reason ?? ''}`.trim(), link: '/bronlarim' });
  }
  if (by.role === 'CUSTOMER') {
    await notifyRole('MANAGER', { type: 'ORDER', title: `Bron bekor qilindi: ${r.code}`, body: `${r.guestName} · ${label(r)}`, link: '/menejer/bronlar' });
  }
  return updated;
}

// Upcoming confirmed reservation per table within the next `hours` — shown on the tables map
// and used to keep those tables out of the customer's "free tables" list.
export async function upcomingByTable(hours = 2, now = new Date()) {
  const list = await prisma.reservation.findMany({
    where: { status: 'CONFIRMED', tableId: { not: null }, startsAt: { gte: new Date(now.getTime() - 30 * 60000), lte: new Date(now.getTime() + hours * 3600000) } },
    orderBy: { startsAt: 'asc' },
    select: { id: true, code: true, tableId: true, startsAt: true, guestName: true, guests: true },
  });
  const map = new Map();
  for (const r of list) if (!map.has(r.tableId)) map.set(r.tableId, r);
  return map;
}
