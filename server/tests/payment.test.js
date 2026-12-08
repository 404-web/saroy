import { beforeAll, describe, expect, it } from 'vitest';
import { luhn, detectCardType, TEST_CARDS, validateCard } from '../src/services/paymentService.js';
import { login, resetDb, dish, freeTable, prisma } from './helpers.js';

beforeAll(resetDb);

async function servedOrder() {
  const [c, m, chef, w] = await Promise.all([login('CUSTOMER'), login('MANAGER'), login('CHEF'), login('WAITER')]);
  const osh = await dish('osh-toshkent');
  const table = await freeTable();
  const o = (await c.post('/api/orders').send({ type: 'DINE_IN', tableId: table.id, items: [{ menuItemId: osh.id, quantity: 2 }] })).body;
  await m.post(`/api/orders/${o.id}/send-to-kitchen`).send({ waiterId: w.user.id });
  await chef.post(`/api/orders/${o.id}/start-cooking`);
  await chef.post(`/api/orders/${o.id}/ready`);
  await w.post(`/api/orders/${o.id}/served`);
  return { o, c, w };
}

describe('payments', () => {
  it('every test card passes Luhn and is typed correctly', () => {
    for (const c of TEST_CARDS) expect(luhn(c.number)).toBe(true);
    expect(detectCardType('8600000000000007')).toBe('UZCARD');
    expect(detectCardType('9860000000000000')).toBe('HUMO');
    expect(detectCardType('4242424242424242')).toBe('VISA');
    expect(detectCardType('5555555555554444')).toBe('MASTERCARD');
    expect(detectCardType('2221000000000009')).toBe('MASTERCARD');
    expect(luhn('4242424242424241')).toBe(false);
  });

  it('validates expiry and cvv', () => {
    const now = new Date('2026-12-08');
    expect(validateCard({ cardNumber: '4242424242424242', expMonth: 11, expYear: 26, cvv: '123' }, now)).toBe("Karta muddati o'tgan");
    expect(validateCard({ cardNumber: '4242424242424242', expMonth: 12, expYear: 26, cvv: '12' }, now)).toMatch(/CVV/);
    expect(validateCard({ cardNumber: '4242424242424242', expMonth: 12, expYear: 26, cvv: '123' }, now)).toBeNull();
  });

  it('failing card returns 402 with Uzbek reason and logs the attempt', async () => {
    const { o, c } = await servedOrder();
    const res = await c.post('/api/payments/card').send({ orderId: o.id, cardNumber: '4000 0000 0000 0002', holder: 'TEST MIJOZ', expMonth: 12, expYear: 30, cvv: '123' });
    expect(res.status).toBe(402);
    expect(res.body.error.message).toBe("Kartada mablag' yetarli emas");
    const blocked = await c.post('/api/payments/card').send({ orderId: o.id, cardNumber: '4000000000000069', holder: 'TEST MIJOZ', expMonth: 12, expYear: 30, cvv: '123' });
    expect(blocked.body.error.message).toBe('Karta bloklangan');
    expect(await prisma.paymentAttempt.count({ where: { orderId: o.id, status: 'FAILED' } })).toBe(2);
  });

  it('cash less than total → 400; enough cash → change', async () => {
    const { o, w } = await servedOrder();
    const short = await w.post('/api/payments/cash').send({ orderId: o.id, cashGiven: o.total - 100 });
    expect(short.status).toBe(400);
    const ok = await w.post('/api/payments/cash').send({ orderId: o.id, cashGiven: 200000 });
    expect(ok.body.payment.change).toBe(200000 - o.total);
  });

  it('never stores the full card number or CVV', async () => {
    const { o, c } = await servedOrder();
    await c.post('/api/payments/card').send({ orderId: o.id, cardNumber: '4242424242424242', holder: 'TEST MIJOZ', expMonth: 12, expYear: 30, cvv: '987' }).expect(201);
    const p = await prisma.payment.findUnique({ where: { orderId: o.id } });
    expect(p.cardLast4).toBe('4242');
    expect(JSON.stringify(p)).not.toContain('4242424242424242');
    expect(JSON.stringify(p)).not.toContain('987');
  });
});
