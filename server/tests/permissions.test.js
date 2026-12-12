import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, login, resetDb, prisma } from './helpers.js';

beforeAll(resetDb);

describe('malformed ids', () => {
  it('non-numeric id returns 400, not 500', async () => {
    const m = await login('MANAGER');
    expect((await m.get('/api/orders/abc')).status).toBe(400);
    expect((await m.post('/api/reservations/xyz/confirm').send({ tableId: 1 })).status).toBe(400);
  });
});

describe('permissions', () => {
  it('anonymous requests to protected routes get 401', async () => {
    await request(app).get('/api/orders/active').expect(401);
  });

  it('waiter cannot access director endpoints', async () => {
    const w = await login('WAITER');
    await w.get('/api/analytics/overview').expect(403);
    await w.get('/api/audit').expect(403);
    await w.post('/api/points/manual').send({ userId: 1, points: 5, type: 'BONUS', reason: 'test sabab' }).expect(403);
  });

  it('customer cannot see another customer order', async () => {
    const other = await prisma.order.findFirst({ where: { customerId: { not: null }, customer: { phone: { not: '+998900000010' } } } });
    const c = await login('CUSTOMER');
    const res = await c.get(`/api/orders/${other.id}`);
    expect(res.status).toBe(403);
  });

  it('chef cannot send an order to the kitchen', async () => {
    const order = await prisma.order.findFirst({ where: { status: 'NEW' } });
    const chef = await login('CHEF');
    await chef.post(`/api/orders/${order.id}/send-to-kitchen`).send({ waiterId: 5 }).expect(403);
  });

  it('manager cannot create a director', async () => {
    const m = await login('MANAGER');
    const res = await m.post('/api/staff').send({ fullName: 'Kimdir Boshqa', phone: '+998977777777', role: 'DIRECTOR' });
    expect(res.status).toBe(403);
  });
});
