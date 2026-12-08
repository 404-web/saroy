import { beforeAll, describe, expect, it } from 'vitest';
import { login, resetDb, dish, freeTable, prisma } from './helpers.js';

beforeAll(resetDb);

describe('order flow', () => {
  it('runs NEW → IN_KITCHEN → COOKING → READY → SERVED → PAID with timestamps and table status', async () => {
    const [c, m, chef, w] = await Promise.all([login('CUSTOMER'), login('MANAGER'), login('CHEF'), login('WAITER')]);
    const osh = await dish('osh-toshkent');
    const choy = await dish('kok-choy');
    const table = await freeTable();

    // Client-sent prices are ignored by the server.
    const created = await c.post('/api/orders').send({
      type: 'DINE_IN', tableId: table.id,
      items: [{ menuItemId: osh.id, quantity: 2, unitPrice: 1 }, { menuItemId: choy.id, quantity: 1 }], total: 5,
    });
    expect(created.status).toBe(201);
    const o = created.body;
    expect(o.status).toBe('NEW');
    expect(o.code).toMatch(/^S-\d{4}$/);
    expect(o.subtotal).toBe(2 * 45000 + 8000);
    expect(o.serviceFee).toBe(9800);
    expect(o.total).toBe(98000 + 9800);
    expect((await prisma.table.findUnique({ where: { id: table.id } })).status).toBe('OCCUPIED');

    const sent = await m.post(`/api/orders/${o.id}/send-to-kitchen`).send({ waiterId: w.user.id });
    expect(sent.body.status).toBe('IN_KITCHEN');
    expect(sent.body.confirmedAt).toBeTruthy();
    expect(sent.body.sentToKitchenAt).toBeTruthy();
    expect(sent.body.managerId).toBe(m.user.id);

    const cook = await chef.post(`/api/orders/${o.id}/start-cooking`);
    expect(cook.body.status).toBe('COOKING');
    expect(cook.body.chefId).toBe(chef.user.id);

    const ready = await chef.post(`/api/orders/${o.id}/ready`);
    expect(ready.body.status).toBe('READY');
    expect(ready.body.items.every((i) => i.itemStatus === 'READY')).toBe(true);

    const served = await w.post(`/api/orders/${o.id}/served`);
    expect(served.body.status).toBe('SERVED');

    const paid = await w.post('/api/payments/cash').send({ orderId: o.id, cashGiven: 110000 });
    expect(paid.status).toBe(201);
    expect(paid.body.order.status).toBe('PAID');
    expect(paid.body.payment.change).toBe(110000 - 107800);
    expect((await prisma.table.findUnique({ where: { id: table.id } })).status).toBe('FREE');
  });

  it('rejects illegal transitions with 400', async () => {
    const chef = await login('CHEF');
    const order = await prisma.order.findFirst({ where: { status: 'NEW' } });
    const res = await chef.post(`/api/orders/${order.id}/ready`);
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe("Bu holatga o'tkazib bo'lmaydi");
  });

  it('customer can cancel only while NEW, with a reason', async () => {
    const c = await login('CUSTOMER');
    const osh = await dish('osh-toshkent');
    const o = (await c.post('/api/orders').send({ type: 'TAKEAWAY', items: [{ menuItemId: osh.id, quantity: 1 }] })).body;
    expect(o.serviceFee).toBe(0);
    await c.post(`/api/orders/${o.id}/cancel`).send({ reason: 'abc' }).expect(400);
    const ok = await c.post(`/api/orders/${o.id}/cancel`).send({ reason: 'Rejam o\'zgardi' });
    expect(ok.body.status).toBe('CANCELLED');
    const inKitchen = await prisma.order.findFirst({ where: { status: 'IN_KITCHEN' } });
    const m = await login('MANAGER');
    const mc = await m.post(`/api/orders/${inKitchen.id}/cancel`).send({ reason: 'Taom tugab qolgan' });
    expect(mc.body.status).toBe('CANCELLED');
  });

  it('rejects unavailable dishes', async () => {
    const lagmon = await dish('lagmon');
    await prisma.menuItem.update({ where: { id: lagmon.id }, data: { isAvailable: false } });
    const c = await login('CUSTOMER');
    const res = await c.post('/api/orders').send({ type: 'TAKEAWAY', items: [{ menuItemId: lagmon.id, quantity: 1 }] });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe("«Lag'mon» hozir mavjud emas");
    await prisma.menuItem.update({ where: { id: lagmon.id }, data: { isAvailable: true } });
  });

  it('prepaid card order becomes PAID automatically when served', async () => {
    const [c, m, chef, w] = await Promise.all([login('CUSTOMER'), login('MANAGER'), login('CHEF'), login('WAITER')]);
    const osh = await dish('osh-toshkent');
    const table = await freeTable();
    const o = (await c.post('/api/orders').send({ type: 'DINE_IN', tableId: table.id, items: [{ menuItemId: osh.id, quantity: 1 }] })).body;
    await m.post(`/api/orders/${o.id}/send-to-kitchen`).send({ waiterId: w.user.id }).expect(200);
    await chef.post(`/api/orders/${o.id}/start-cooking`).expect(200);
    const pay = await c.post('/api/payments/card').send({ orderId: o.id, cardNumber: '8600000000000007', holder: 'TEST MIJOZ', expMonth: 12, expYear: 30, cvv: '123' });
    expect(pay.status).toBe(201);
    expect(pay.body.order.status).toBe('COOKING');
    expect(pay.body.order.paidAt).toBeTruthy();
    await chef.post(`/api/orders/${o.id}/ready`).expect(200);
    const served = await w.post(`/api/orders/${o.id}/served`);
    expect(served.body.status).toBe('PAID');
  });
});
