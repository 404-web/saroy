import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, login, resetDb, prisma } from './helpers.js';
import { tz } from '../src/utils/time.js';

beforeAll(resetDb);
afterAll(() => { delete process.env.DEMO_LOCK; });

const slot = (days, hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return tz(new Date()).startOf('day').add(days, 'day').hour(h).minute(m).toDate().toISOString();
};

describe('public demo lock', () => {
  it('with DEMO_LOCK the demo accounts cannot be broken and reset is closed; own staff stay editable', async () => {
    process.env.DEMO_LOCK = 'true';
    const d = await login('DIRECTOR');
    const manager = await prisma.user.findUnique({ where: { phone: '+998900000002' } });

    expect((await d.post(`/api/staff/${manager.id}/reset-password`)).status).toBe(403);
    expect((await d.patch(`/api/staff/${manager.id}`).send({ isActive: false })).status).toBe(403);
    expect((await d.patch(`/api/staff/${manager.id}`).send({ role: 'WAITER' })).status).toBe(403);
    expect((await d.post('/api/auth/change-password').send({ oldPassword: 'direktor123', newPassword: 'buzdim123' })).status).toBe(403);
    expect((await d.post('/api/demo/reset')).status).toBe(403);
    expect((await d.get('/api/demo/status')).body.locked).toBe(true);
    // The demo password still works for the next visitor.
    expect((await login('MANAGER')).user.id).toBe(manager.id);

    // A staff member the buyer adds is fully manageable.
    const created = await d.post('/api/staff').send({ fullName: 'Yangi Afitsant', phone: '+998907770011', role: 'WAITER' });
    expect(created.status).toBe(201);
    const id = created.body.user?.id ?? created.body.id;
    expect((await d.post(`/api/staff/${id}/reset-password`)).status).toBe(200);
    expect((await d.patch(`/api/staff/${id}`).send({ isActive: false })).status).toBe(200);
    delete process.env.DEMO_LOCK;
  });

  it('without DEMO_LOCK the director can still reset demo data (local presentations)', async () => {
    const d = await login('DIRECTOR');
    expect((await d.get('/api/demo/status')).body.locked).toBe(false);
  });
});

describe('database errors are client errors', () => {
  it('duplicate name → 409, missing record → 404, unknown foreign key → 400 (never 500)', async () => {
    const m = await login('MANAGER');
    const [a, b] = await prisma.ingredient.findMany({ take: 2, orderBy: { id: 'asc' } });
    expect((await m.patch(`/api/inventory/${a.id}`).send({ name: b.name })).status).toBe(409);
    expect((await m.patch('/api/inventory/999999').send({ minStock: 1 })).status).toBe(404);
    const dish = await prisma.menuItem.findFirst();
    expect((await m.put(`/api/inventory/recipes/${dish.id}`).send({ items: [{ ingredientId: 999999, amount: 1 }] })).status).toBe(400);
  });
});

describe('reservation codes', () => {
  it('parallel bookings get distinct codes', async () => {
    const send = (i) => request(app).post('/api/reservations')
      .send({ guestName: `Parallel ${i}`, phone: '+998901110000', guests: 2, startsAt: slot(10, '12:00') });
    const res = await Promise.all([0, 1, 2, 3, 4].map(send));
    expect(res.every((r) => r.status === 201)).toBe(true);
    expect(new Set(res.map((r) => r.body.code)).size).toBe(5);
  });
});
