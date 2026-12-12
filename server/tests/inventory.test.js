import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, login, resetDb, dish, freeTable, prisma } from './helpers.js';

beforeAll(resetDb);

const ing = (name) => prisma.ingredient.findUnique({ where: { name } });

async function placeAndCook(items) {
  const [c, m, chef, w] = await Promise.all([login('CUSTOMER'), login('MANAGER'), login('CHEF'), login('WAITER')]);
  const table = await freeTable();
  const o = (await c.post('/api/orders').send({ type: 'DINE_IN', tableId: table.id, items })).body;
  await m.post(`/api/orders/${o.id}/send-to-kitchen`).send({ waiterId: w.user.id });
  const cooked = await chef.post(`/api/orders/${o.id}/start-cooking`);
  return { order: o, cooked, c };
}

describe('inventory', () => {
  it('starting to cook deducts ingredients per recipe × quantity and logs OUT movements', async () => {
    const osh = await dish('osh-toshkent');
    const before = { guruch: (await ing('Devzira guruch')).stock, tuxum: (await ing('Tuxum')).stock };
    const { order, cooked } = await placeAndCook([{ menuItemId: osh.id, quantity: 2 }]);
    expect(cooked.status).toBe(200);
    expect((await ing('Devzira guruch')).stock).toBeCloseTo(before.guruch - 0.3, 3);
    expect((await ing('Tuxum')).stock).toBe(before.tuxum - 2);
    const moves = await prisma.stockMovement.findMany({ where: { orderId: order.id } });
    expect(moves.length).toBe(7);
    expect(moves.every((mv) => mv.type === 'OUT' && mv.amount < 0)).toBe(true);
  });

  it('ordering more portions than stock covers is rejected with the remaining count', async () => {
    const steak = await dish('ribay-steyk'); // seed: 1.4 kg marmar, 0.3 kg per portion → 4 portions
    const c = await login('CUSTOMER');
    const table = await freeTable();
    const res = await c.post('/api/orders').send({ type: 'DINE_IN', tableId: table.id, items: [{ menuItemId: steak.id, quantity: 5 }] });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toContain('4 porsiya');
  });

  it('running out puts the dish on the stop-list automatically; restock lifts it', async () => {
    const steak = await dish('ribay-steyk');
    await placeAndCook([{ menuItemId: steak.id, quantity: 4 }]);
    const stopped = await dish('ribay-steyk');
    expect(stopped.isAvailable).toBe(false);
    expect(stopped.autoStopped).toBe(true);
    const marmar = await ing('Marmar mol go\'shti (ribay)');
    expect(marmar.stock).toBeCloseTo(0.2, 3);

    const m = await login('MANAGER');
    const res = await m.post(`/api/inventory/${marmar.id}/movement`).send({ type: 'IN', amount: 3, note: 'Yangi partiya' });
    expect(res.status).toBe(200);
    expect(res.body.resumed).toContain('Ribay steyk');
    expect((await dish('ribay-steyk')).isAvailable).toBe(true);
  });

  it('a manual stop-list is not lifted by a restock', async () => {
    const chef = await login('CHEF');
    const m = await login('MANAGER');
    const espresso = await dish('espresso');
    await chef.patch(`/api/menu/${espresso.id}/availability`).send({ isAvailable: false });
    const qahva = await ing('Qahva doni');
    await m.post(`/api/inventory/${qahva.id}/movement`).send({ type: 'IN', amount: 1 });
    expect((await dish('espresso')).isAvailable).toBe(false);
  });

  it('write-off and stock-take: WASTE cannot exceed stock, ADJUST sets the exact amount', async () => {
    const m = await login('MANAGER');
    const limon = await ing('Limon');
    expect((await m.post(`/api/inventory/${limon.id}/movement`).send({ type: 'WASTE', amount: limon.stock + 1 })).status).toBe(400);
    const adj = await m.post(`/api/inventory/${limon.id}/movement`).send({ type: 'ADJUST', amount: 1, note: 'Inventarizatsiya' });
    expect(adj.body.ingredient.stock).toBe(1);
    expect(adj.body.ingredient.isLow).toBe(true);
    const last = await prisma.stockMovement.findFirst({ where: { ingredientId: limon.id }, orderBy: { id: 'desc' } });
    expect(last.type).toBe('ADJUST');
    expect(last.balance).toBe(1);
  });

  it('permissions: chef reads, only manager/director change; waiter and guests are blocked', async () => {
    const chef = await login('CHEF');
    const w = await login('WAITER');
    expect((await chef.get('/api/inventory')).status).toBe(200);
    const sum = await chef.get('/api/inventory/summary');
    expect(sum.body.foodCost.length).toBe(45);
    const any = await ing('Sabzi');
    expect((await chef.post(`/api/inventory/${any.id}/movement`).send({ type: 'IN', amount: 1 })).status).toBe(403);
    expect((await w.get('/api/inventory')).status).toBe(403);
    expect((await request(app).get('/api/inventory')).status).toBe(401);
  });
});
