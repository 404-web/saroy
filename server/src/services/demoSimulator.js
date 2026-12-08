// Presentation-mode simulator: creates realistic orders and (optionally) plays staff steps.
import { prisma } from '../db.js';
import { emitTo } from '../socket/emit.js';
import * as orders from './orderService.js';
import { payCash, payCard } from './paymentService.js';
import { onRating } from './pointsService.js';

const state = { running: false, autoStaff: false, ordersCreated: 0, startedAt: null, timers: new Set(), stopAt: null };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const COMMENTS = ['Juda mazali, rahmat!', "Xizmat a'lo darajada", 'Osh zo\'r chiqibdi', 'Tez va issiq yetkazildi', 'Yana kelamiz!'];

function later(ms, fn) {
  const t = setTimeout(async () => {
    state.timers.delete(t);
    if (!state.running) return;
    try { await fn(); } catch (err) { console.warn('[demo]', err.message); } // a human may have acted first
  }, ms);
  state.timers.add(t);
}

const broadcast = () => emitTo('role:DIRECTOR', 'demo:status', status());
export const status = () => ({
  running: state.running, autoStaff: state.autoStaff, ordersCreated: state.ordersCreated, startedAt: state.startedAt, stopAt: state.stopAt,
});

async function staffPool() {
  const users = await prisma.user.findMany({ where: { isActive: true, role: { in: ['WAITER', 'CHEF', 'MANAGER'] } } });
  return { waiters: users.filter((u) => u.role === 'WAITER'), chefs: users.filter((u) => u.role === 'CHEF'), managers: users.filter((u) => u.role === 'MANAGER') };
}

async function createOne() {
  const [customers, menu, tables] = await Promise.all([
    prisma.user.findMany({ where: { role: 'CUSTOMER', isActive: true }, take: 40, orderBy: { id: 'desc' } }),
    prisma.menuItem.findMany({ where: { isAvailable: true } }),
    prisma.table.findMany({ where: { status: 'FREE' } }),
  ]);
  if (!customers.length || !menu.length) return;
  const dineIn = tables.length > 0 && Math.random() < 0.8;
  const count = Math.floor(rand(1, 5));
  const items = [];
  const used = new Set();
  for (let i = 0; i < count; i++) {
    const m = pick(menu);
    if (used.has(m.id)) continue;
    used.add(m.id);
    items.push({ menuItemId: m.id, quantity: Math.random() < 0.25 ? 2 : 1 });
  }
  const order = await orders.createOrder(pick(customers), {
    type: dineIn ? 'DINE_IN' : 'TAKEAWAY', tableId: dineIn ? pick(tables).id : null, items,
  }, { source: 'DEMO' });
  state.ordersCreated += 1;
  broadcast();
  if (state.autoStaff) playStaff(order.id);
}

async function playStaff(orderId) {
  const pool = await staffPool();
  const manager = pick(pool.managers);
  const chef = pick(pool.chefs);
  later(rand(30, 90) * 1000, async () => {
    const o = await orders.getOrderFull(orderId);
    if (o.status !== 'NEW') return;
    const waiter = pick(pool.waiters);
    await orders.sendToKitchen(orderId, manager, waiter.id);
    later(rand(20, 60) * 1000, async () => {
      if ((await orders.getOrderFull(orderId)).status !== 'IN_KITCHEN') return;
      await orders.startCooking(orderId, chef);
      later(o.targetMinutes * rand(0.75, 1.15) * 60000, async () => {
        if ((await orders.getOrderFull(orderId)).status !== 'COOKING') return;
        await orders.markReady(orderId, chef);
        later(rand(1, 4) * 60000, async () => {
          const r = await orders.getOrderFull(orderId);
          if (r.status !== 'READY') return;
          await orders.markServed(orderId, r.waiter);
          later(rand(1, 2) * 60000, async () => {
            const s = await orders.getOrderFull(orderId);
            if (s.status !== 'SERVED') return;
            if (Math.random() < 0.55) {
              await payCard(s.waiter, { orderId, cardNumber: pick(['8600000000000007', '9860000000000000', '4242424242424242']), holder: 'DEMO MIJOZ', expMonth: 12, expYear: 29, cvv: '123' });
            } else {
              const given = Math.ceil(s.total / 50000) * 50000;
              await payCash(s.waiter, { orderId, cashGiven: given });
            }
            if (Math.random() < 0.5) {
              const paid = await orders.getOrderFull(orderId);
              const rating = await prisma.rating.create({
                data: { orderId, customerId: paid.customerId, foodStars: pick([4, 5, 5, 5]), serviceStars: pick([4, 5, 5]), comment: pick(COMMENTS) },
              });
              await onRating(paid, rating);
            }
          });
        });
      });
    });
  });
}

function loop() {
  later(rand(20, 40) * 1000, async () => {
    await createOne();
    loop();
  });
}

export async function start({ autoStaff = false } = {}) {
  if (state.running) { state.autoStaff = autoStaff; broadcast(); return status(); }
  Object.assign(state, { running: true, autoStaff, ordersCreated: 0, startedAt: new Date(), stopAt: new Date(Date.now() + 30 * 60000) });
  await createOne();
  loop();
  later(30 * 60000, async () => stop());
  broadcast();
  return status();
}

export function stop() {
  state.running = false;
  for (const t of state.timers) clearTimeout(t);
  state.timers.clear();
  broadcast();
  return status();
}
