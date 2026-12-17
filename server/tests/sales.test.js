// Features added for selling the system: white-label settings, promo codes, tips.
import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, login, resetDb, dish, freeTable, prisma } from './helpers.js';

beforeAll(resetDb);

async function newOrder(agent, extra = {}, quantity = 2) {
  const osh = await dish('osh-toshkent');
  const table = await freeTable();
  return agent.post('/api/orders').send({ type: 'DINE_IN', tableId: table.id, items: [{ menuItemId: osh.id, quantity }], ...extra });
}

async function serve(o) {
  const [m, chef, w] = await Promise.all([login('MANAGER'), login('CHEF'), login('WAITER')]);
  await m.post(`/api/orders/${o.id}/send-to-kitchen`).send({ waiterId: w.user.id }).expect(200);
  await chef.post(`/api/orders/${o.id}/start-cooking`).expect(200);
  await chef.post(`/api/orders/${o.id}/ready`).expect(200);
  await w.post(`/api/orders/${o.id}/served`).expect(200);
  return w;
}

describe('restaurant settings', () => {
  it('are public and have the defaults', async () => {
    const res = await request(app).get('/api/settings').expect(200);
    expect(res.body.restaurantName).toBe('Saroy');
    expect(res.body.serviceFeePercent).toBe(10);
  });

  it('only the director can change them', async () => {
    const m = await login('MANAGER');
    await m.put('/api/settings').send({ restaurantName: 'Boshqa' }).expect(403);
  });

  it('new service fee applies to new orders, validated 0–25', async () => {
    const d = await login('DIRECTOR');
    await d.put('/api/settings').send({ serviceFeePercent: 40 }).expect(400);
    const res = await d.put('/api/settings').send({ restaurantName: 'Bahor', serviceFeePercent: 15 }).expect(200);
    expect(res.body.restaurantName).toBe('Bahor');
    const c = await login('CUSTOMER');
    const o = (await newOrder(c)).body;
    expect(o.serviceFee).toBe(Math.round((o.subtotal * 0.15) / 100) * 100);
    expect(o.total).toBe(o.subtotal + o.serviceFee);
    await d.put('/api/settings').send({ restaurantName: 'Saroy', serviceFeePercent: 10 }).expect(200);
  });

  it('are locked on the public demo (DEMO_LOCK)', async () => {
    const d = await login('DIRECTOR');
    process.env.DEMO_LOCK = 'true';
    try {
      await d.put('/api/settings').send({ restaurantName: 'Buzildi' }).expect(403);
    } finally {
      delete process.env.DEMO_LOCK;
    }
  });
});

describe('promo codes', () => {
  it('check previews the discount, case-insensitive', async () => {
    const c = await login('CUSTOMER');
    const res = await c.post('/api/promos/check').send({ code: 'saroy10', subtotal: 100000 }).expect(200);
    expect(res.body).toMatchObject({ code: 'SAROY10', discount: 10000, label: '−10%' });
    const bad = await c.post('/api/promos/check').send({ code: 'YOQ', subtotal: 100000 });
    expect(bad.status).toBe(400);
  });

  it('server applies the discount, fee is charged after it, usage is counted', async () => {
    const c = await login('CUSTOMER');
    const o = (await newOrder(c, { promoCode: 'SAROY10' })).body;
    expect(o.promoCode).toBe('SAROY10');
    expect(o.discount).toBe(Math.round((o.subtotal * 0.1) / 100) * 100);
    const fee = Math.round(((o.subtotal - o.discount) * 0.1) / 100) * 100;
    expect(o.serviceFee).toBe(fee);
    expect(o.total).toBe(o.subtotal - o.discount + fee);
    expect((await prisma.promo.findUnique({ where: { code: 'SAROY10' } })).used).toBe(1);
  });

  it('minimum subtotal, limit and expiry are enforced', async () => {
    const c = await login('CUSTOMER');
    const small = await newOrder(c, { promoCode: 'OILA20' }, 1); // osh ×1 < 150 000
    expect(small.status).toBe(400);
    expect(small.body.error.message).toMatch(/dan katta buyurtmaga/);

    const m = await login('MANAGER');
    await m.post('/api/promos').send({ code: 'BIR', kind: 'FIXED', value: 5000, maxUses: 1 }).expect(201);
    await newOrder(c, { promoCode: 'BIR' }).then((r) => expect(r.status).toBe(201));
    const second = await newOrder(c, { promoCode: 'BIR' });
    expect(second.status).toBe(400);
    expect(second.body.error.message).toMatch(/limiti tugagan/);

    await m.post('/api/promos').send({ code: 'ESKI', kind: 'PERCENT', value: 5, validUntil: '2020-01-01' }).expect(201);
    expect((await newOrder(c, { promoCode: 'ESKI' })).status).toBe(400);
  });

  it('a failed order does not burn a use', async () => {
    const c = await login('CUSTOMER');
    const before = (await prisma.promo.findUnique({ where: { code: 'SAROY10' } })).used;
    const res = await c.post('/api/orders').send({ type: 'DINE_IN', items: [{ menuItemId: 1, quantity: 1 }], promoCode: 'SAROY10' });
    expect(res.status).toBe(400); // no table
    expect((await prisma.promo.findUnique({ where: { code: 'SAROY10' } })).used).toBe(before);
  });

  it('only staff managers create promos; bad values rejected', async () => {
    const c = await login('CUSTOMER');
    await c.post('/api/promos').send({ code: 'MENIKI', kind: 'PERCENT', value: 50 }).expect(403);
    const m = await login('MANAGER');
    await m.post('/api/promos').send({ code: 'KATTA', kind: 'PERCENT', value: 90 }).expect(400);
    await m.post('/api/promos').send({ code: 'SAROY10', kind: 'PERCENT', value: 5 }).expect(400); // duplicate
    const list = await m.get('/api/promos').expect(200);
    expect(list.body.map((p) => p.code)).toContain('OILA20');
  });

  it('deactivated promo stops working', async () => {
    const m = await login('MANAGER');
    const p = await prisma.promo.findUnique({ where: { code: 'OILA20' } });
    await m.patch(`/api/promos/${p.id}`).send({ isActive: false }).expect(200);
    const c = await login('CUSTOMER');
    expect((await c.post('/api/promos/check').send({ code: 'OILA20', subtotal: 500000 })).status).toBe(400);
  });
});

describe('tips', () => {
  it('cash: tip is added to what the guest owes and reaches the waiter', async () => {
    const c = await login('CUSTOMER');
    const o = (await newOrder(c)).body;
    const w = await serve(o);
    const short = await w.post('/api/payments/cash').send({ orderId: o.id, cashGiven: o.total, tip: 10000 });
    expect(short.status).toBe(400); // total alone is not enough with a tip
    const ok = await w.post('/api/payments/cash').send({ orderId: o.id, cashGiven: o.total + 20000, tip: 10000 }).expect(201);
    expect(ok.body.payment).toMatchObject({ amount: o.total, tip: 10000, change: 10000 });
    const note = await prisma.notification.findFirst({ where: { userId: w.user.id, title: { startsWith: 'Choy puli' } } });
    expect(note.body).toContain(o.code);
  });

  it('card: tip is stored; payments summary sums tips', async () => {
    const c = await login('CUSTOMER');
    const o = (await newOrder(c)).body;
    await serve(o);
    const res = await c.post('/api/payments/card')
      .send({ orderId: o.id, cardNumber: '8600000000000007', holder: 'TEST MIJOZ', expMonth: 12, expYear: 30, cvv: '123', tip: 5000 })
      .expect(201);
    expect(res.body.payment.tip).toBe(5000);
    const m = await login('MANAGER');
    const list = await m.get('/api/payments').expect(200);
    expect(list.body.summary.tips).toBeGreaterThanOrEqual(15000);
  });

  it('negative tip is rejected', async () => {
    const c = await login('CUSTOMER');
    const o = (await newOrder(c)).body;
    await serve(o);
    const res = await c.post('/api/payments/card')
      .send({ orderId: o.id, cardNumber: '8600000000000007', holder: 'TEST MIJOZ', expMonth: 12, expYear: 30, cvv: '123', tip: -100 });
    expect(res.status).toBe(400);
  });
});
