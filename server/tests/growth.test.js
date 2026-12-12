import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, login, resetDb, prisma } from './helpers.js';

beforeAll(resetDb);

const ip = () => `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`;

describe('real data growth', () => {
  it('a new customer raises the customer count and notifies managers and the director', async () => {
    const d = await login('DIRECTOR');
    const before = (await d.get('/api/analytics/overview?period=today')).body.current;
    const notesBefore = await prisma.notification.count({ where: { title: 'Yangi mijoz' } });

    const agent = request.agent(app);
    const reg = await agent.post('/api/auth/register').set('X-Forwarded-For', ip())
      .send({ fullName: 'Yangi Mehmon', phone: '+998901239876', password: 'parol123' });
    expect(reg.status).toBe(201);

    const after = (await d.get('/api/analytics/overview?period=today')).body.current;
    expect(after.totalCustomers).toBe(before.totalCustomers + 1);
    expect(after.newCustomers).toBe(before.newCustomers + 1);
    const managersAndDirector = await prisma.user.count({ where: { role: { in: ['MANAGER', 'DIRECTOR'] }, isActive: true } });
    expect(await prisma.notification.count({ where: { title: 'Yangi mijoz' } })).toBe(notesBefore + managersAndDirector);

    // The new customer's order lands in their history and reaches every manager.
    const dish = await prisma.menuItem.findFirst({ where: { isAvailable: true, slug: 'kok-choy' } });
    const managerNotes = await prisma.notification.count({ where: { user: { role: 'MANAGER' }, title: { startsWith: 'Yangi buyurtma' } } });
    const o = await agent.post('/api/orders').send({ type: 'TAKEAWAY', items: [{ menuItemId: dish.id, quantity: 1 }] });
    expect(o.status).toBe(201);
    expect((await agent.get('/api/orders/my')).body.some((x) => x.id === o.body.id)).toBe(true);
    const managers = await prisma.user.count({ where: { role: 'MANAGER', isActive: true } });
    expect(await prisma.notification.count({ where: { user: { role: 'MANAGER' }, title: { startsWith: 'Yangi buyurtma' } } })).toBe(managerNotes + managers);
  });

  it('menu search is case-insensitive and dish detail suggestions work (raw SQL)', async () => {
    const lower = await request(app).get('/api/menu?search=lag');
    const upper = await request(app).get('/api/menu?search=LAG');
    expect(lower.body.length).toBeGreaterThan(0);
    expect(upper.body.map((x) => x.id)).toEqual(lower.body.map((x) => x.id));
    const detail = await request(app).get('/api/menu/osh-toshkent');
    expect(detail.status).toBe(200);
    expect(Array.isArray(detail.body.suggestions)).toBe(true);
    expect(detail.body.suggestions.length).toBeGreaterThan(0);
  });
});
