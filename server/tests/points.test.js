import { beforeAll, describe, expect, it } from 'vitest';
import { deliveryRule, chefRule, dispatchRule, ratingRule, levelFor } from '../src/services/pointsService.js';
import { login, resetDb, prisma } from './helpers.js';

beforeAll(resetDb);

describe('points rules', () => {
  it('delivery boundaries', () => {
    expect(deliveryRule(3)).toBe('WAITER_FAST_DELIVERY');
    expect(deliveryRule(3.01)).toBe('WAITER_OK_DELIVERY');
    expect(deliveryRule(7)).toBe('WAITER_OK_DELIVERY');
    expect(deliveryRule(7.01)).toBe('WAITER_LATE_DELIVERY');
  });
  it('chef boundaries (exactly 120% is slightly late)', () => {
    expect(chefRule(10, 10)).toBe('CHEF_EARLY');
    expect(chefRule(12, 10)).toBe('CHEF_SLIGHTLY_LATE');
    expect(chefRule(12.01, 10)).toBe('CHEF_LATE');
  });
  it('dispatch and rating rules', () => {
    expect(dispatchRule(2)).toBe('MANAGER_FAST_DISPATCH');
    expect(dispatchRule(4)).toBeNull();
    expect(dispatchRule(5.5)).toBe('MANAGER_SLOW_DISPATCH');
    expect(ratingRule(5, 'WAITER')).toBe('WAITER_RATING_5');
    expect(ratingRule(3, 'CHEF')).toBeNull();
    expect(ratingRule(2, 'CHEF')).toBe('CHEF_RATING_LOW');
  });
  it('levels', () => {
    expect(levelFor(0).name).toBe('Yangi');
    expect(levelFor(200).name).toBe('Tajribali');
    expect(levelFor(1200).name).toBe('Saroy afsonasi');
    expect(levelFor(400).progress).toBeCloseTo(0.5);
  });
});

describe('manual points & leaderboard', () => {
  it('validates manual points', async () => {
    const d = await login('DIRECTOR');
    const w = await prisma.user.findUnique({ where: { phone: '+998900000007' } });
    await d.post('/api/points/manual').send({ userId: w.id, points: 60, type: 'BONUS', reason: 'juda yaxshi' }).expect(400);
    await d.post('/api/points/manual').send({ userId: w.id, points: 5, type: 'BONUS', reason: 'abc' }).expect(400);
    const ok = await d.post('/api/points/manual').send({ userId: w.id, points: 7, type: 'PENALTY', reason: 'Kechikib keldi' });
    expect(ok.status).toBe(201);
    expect(ok.body.points).toBe(-7);
  });

  it('leaderboard is sorted by points', async () => {
    const d = await login('DIRECTOR');
    const res = await d.get('/api/points/leaderboard?period=all');
    expect(res.status).toBe(200);
    const pts = res.body.map((r) => r.points);
    expect([...pts].sort((a, b) => b - a)).toEqual(pts);
    expect(res.body[0].rank).toBe(1);
  });

  it('served order awards the waiter a delivery rule event', async () => {
    const [c, m, chef, w] = await Promise.all([login('CUSTOMER'), login('MANAGER'), login('CHEF'), login('WAITER')]);
    const osh = await prisma.menuItem.findUnique({ where: { slug: 'osh-toshkent' } });
    const o = (await c.post('/api/orders').send({ type: 'TAKEAWAY', items: [{ menuItemId: osh.id, quantity: 1 }] })).body;
    await m.post(`/api/orders/${o.id}/send-to-kitchen`).send({ waiterId: w.user.id });
    await chef.post(`/api/orders/${o.id}/start-cooking`);
    await chef.post(`/api/orders/${o.id}/ready`);
    await w.post(`/api/orders/${o.id}/served`);
    const events = await prisma.pointEvent.findMany({ where: { orderId: o.id } });
    const reasons = events.map((e) => e.reason);
    expect(reasons).toContain('MANAGER_FAST_DISPATCH');
    expect(reasons).toContain('CHEF_EARLY');
    expect(reasons).toContain('WAITER_FAST_DELIVERY');
  });
});
