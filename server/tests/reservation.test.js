import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, login, resetDb, prisma } from './helpers.js';
import { tz } from '../src/utils/time.js';

beforeAll(resetDb);

// Tashkent time N days ahead at HH:mm, as ISO.
const slot = (days, hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return tz(new Date()).startOf('day').add(days, 'day').hour(h).minute(m).toDate().toISOString();
};
const guest = { guestName: 'Bron Mehmon', phone: '+998901110000' };

describe('reservations', () => {
  it('guest can book; validation rejects closed hours, odd minutes, the past and >30 days', async () => {
    const ok = await request(app).post('/api/reservations').send({ ...guest, guests: 2, startsAt: slot(5, '19:00') });
    expect(ok.status).toBe(201);
    expect(ok.body.status).toBe('PENDING');
    expect(ok.body.code).toMatch(/^B-\d{4}$/);

    for (const startsAt of [slot(5, '23:00'), slot(5, '19:15'), slot(-1, '19:00'), slot(40, '19:00')]) {
      const bad = await request(app).post('/api/reservations').send({ ...guest, guests: 2, startsAt });
      expect(bad.status).toBe(400);
    }
    const tooMany = await request(app).post('/api/reservations').send({ ...guest, guests: 25, startsAt: slot(5, '19:00') });
    expect(tooMany.status).toBe(400);
  });

  it('slots endpoint fills up: the only 12-seat table taken → slot unavailable for 12', async () => {
    const date = tz(new Date()).add(6, 'day').format('YYYY-MM-DD');
    const before = await request(app).get(`/api/reservations/slots?date=${date}&guests=12`);
    expect(before.status).toBe(200);
    expect(before.body.find((s) => s.time === '18:00').available).toBe(true);
    const r = await request(app).post('/api/reservations').send({ ...guest, guests: 12, startsAt: slot(6, '18:00') });
    expect(r.status).toBe(201);
    const after = await request(app).get(`/api/reservations/slots?date=${date}&guests=12`);
    // 2-hour window: 17:00–19:30 overlap, 20:00 is free again.
    expect(after.body.find((s) => s.time === '18:00').available).toBe(false);
    expect(after.body.find((s) => s.time === '19:30').available).toBe(false);
    expect(after.body.find((s) => s.time === '20:00').available).toBe(true);
    const again = await request(app).post('/api/reservations').send({ ...guest, guests: 12, startsAt: slot(6, '19:00') });
    expect(again.status).toBe(409);
  });

  it('manager confirms with a table; double-booking the same table is 409; too small table is 400', async () => {
    const m = await login('MANAGER');
    const a = (await request(app).post('/api/reservations').send({ ...guest, guests: 4, startsAt: slot(7, '19:00') })).body;
    const b = (await request(app).post('/api/reservations').send({ ...guest, guests: 4, startsAt: slot(7, '20:00') })).body;
    const t4 = await prisma.table.findFirst({ where: { seats: 4 }, orderBy: { number: 'asc' } });
    const t2 = await prisma.table.findFirst({ where: { seats: 2 } });

    expect((await m.post(`/api/reservations/${a.id}/confirm`).send({ tableId: t2.id })).status).toBe(400);
    const conf = await m.post(`/api/reservations/${a.id}/confirm`).send({ tableId: t4.id });
    expect(conf.status).toBe(200);
    expect(conf.body.status).toBe('CONFIRMED');
    expect(conf.body.table.number).toBe(t4.number);
    expect((await m.post(`/api/reservations/${b.id}/confirm`).send({ tableId: t4.id })).status).toBe(409);
    // Illegal transition: COMPLETED straight from CONFIRMED.
    expect((await m.post(`/api/reservations/${a.id}/status`).send({ status: 'COMPLETED' })).status).toBe(400);
  });

  it('seating occupies the table; completing frees it', async () => {
    const m = await login('MANAGER');
    const w = await login('WAITER');
    const t = await prisma.table.findFirst({ where: { status: 'FREE', seats: { gte: 2 } }, orderBy: { number: 'desc' } });
    const r = (await request(app).post('/api/reservations').send({ ...guest, guests: 2, startsAt: slot(8, '12:00') })).body;
    await m.post(`/api/reservations/${r.id}/confirm`).send({ tableId: t.id });
    expect((await w.post(`/api/reservations/${r.id}/status`).send({ status: 'NO_SHOW' })).status).toBe(403);
    expect((await w.post(`/api/reservations/${r.id}/status`).send({ status: 'SEATED' })).body.status).toBe('SEATED');
    expect((await prisma.table.findUnique({ where: { id: t.id } })).status).toBe('OCCUPIED');
    expect((await m.post(`/api/reservations/${r.id}/status`).send({ status: 'COMPLETED' })).body.status).toBe('COMPLETED');
    expect((await prisma.table.findUnique({ where: { id: t.id } })).status).toBe('FREE');
  });

  it('customer sees and cancels only own reservations; staff list is protected', async () => {
    const c = await login('CUSTOMER');
    const own = await c.post('/api/reservations').send({ guestName: 'Test Mijoz', phone: '+998900000010', guests: 2, startsAt: slot(9, '19:00') });
    expect(own.body.customerId).toBe(c.user.id);
    const mine = await c.get('/api/reservations/mine');
    expect(mine.body.every((r) => r.customerId === c.user.id)).toBe(true);
    expect(mine.body.some((r) => r.id === own.body.id)).toBe(true);

    const other = (await request(app).post('/api/reservations').send({ ...guest, guests: 2, startsAt: slot(9, '20:00') })).body;
    expect((await c.post(`/api/reservations/${other.id}/status`).send({ status: 'CANCELLED' })).status).toBe(403);
    expect((await c.post(`/api/reservations/${own.body.id}/status`).send({ status: 'SEATED' })).status).toBe(403);
    expect((await c.post(`/api/reservations/${own.body.id}/status`).send({ status: 'CANCELLED', reason: 'Rejam o\'zgardi' })).body.status).toBe('CANCELLED');

    expect((await c.get('/api/reservations')).status).toBe(403);
    expect((await request(app).get('/api/reservations')).status).toBe(401);
  });

  it('a table with a confirmed reservation within 90 min is hidden from free tables', async () => {
    const free = await request(app).get('/api/tables/free');
    const t10 = await prisma.table.findUnique({ where: { number: 10 } });
    // Seed: table 10 has a confirmed reservation ~1 h from now.
    expect(free.body.some((t) => t.id === t10.id)).toBe(false);
    const m = await login('MANAGER');
    const tables = await m.get('/api/tables');
    expect(tables.body.find((t) => t.number === 10).upcomingReservation?.guestName).toBe('Azizbek Karimov');
  });
});
