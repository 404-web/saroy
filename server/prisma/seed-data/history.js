// Deterministic 60-day order history plan. Pure: returns plain objects, seed.js writes them.
import { dayjs, TZ } from '../../src/utils/time.js';
import { serviceFeeFor } from '../../src/utils/money.js';

// mulberry32 — small seeded PRNG so the history is identical on every seed.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const HOUR_WEIGHTS = { 11: 3, 12: 8, 13: 9, 14: 7, 15: 3, 16: 2, 17: 3, 18: 5, 19: 8, 20: 9, 21: 8, 22: 5, 23: 1 };

// Staff "personalities" make the ranking meaningful.
const WAITERS = { javohir: [1.5, 6], madina: [1, 4], shohruh: [3, 10], nilufar: [2, 6.5] };
const WAITER_STARS = { javohir: [4, 5, 5, 4, 5, 3], madina: [5, 5, 5, 5, 4, 5], shohruh: [3, 4, 4, 2, 5, 3, 4], nilufar: [4, 5, 4, 5, 4] };
const CHEFS = { rustam: [0.75, 1.2], aziza: [0.6, 1.0], otabek: [0.85, 1.4] };
const CHEF_STARS = { rustam: [5, 5, 4, 5, 4], aziza: [5, 4, 5, 5, 5], otabek: [4, 3, 4, 5, 4, 2] };
const MANAGERS = { dilnoza: [0.5, 3], sardor: [1, 6] };

const GOOD = ['Juda mazali, rahmat!', "Osh a'lo darajada edi", "Xizmat tez va xushmuomala", 'Atmosfera juda yoqdi', 'Shashlik sersuv, tavsiya qilaman',
  "Oilamiz bilan keldik, hammaga yoqdi", "Lag'mon xuddi uydagidek", 'Choy va desertlar zo\'r', 'Yana albatta kelamiz', "Afitsant juda e'tiborli edi"];
const MID = ['Yaxshi, lekin biroz kutdik', "Taom yaxshi, musiqa balandroq edi", "O'rtacha, keyingi safar yana sinab ko'ramiz"];
const BAD = ['Juda uzoq kutdik', 'Taom sovib qolgan edi', "Buyurtmamni adashtirishdi"];
const CANCEL_REASONS = ['Mijoz kutishni xohlamadi', 'Taom tugab qolgan', "Mijoz buyurtmani o'zgartirmoqchi", 'Mijoz kelmadi'];

export function buildHistory({ dishes, tables, customerIds, days = 60, now = new Date() }) {
  const R = rng(20261208);
  const rnd = (a, b) => a + R() * (b - a);
  const pick = (arr) => arr[Math.floor(R() * arr.length)];
  const weighted = (obj) => {
    const entries = Object.entries(obj);
    const total = entries.reduce((s, [, w]) => s + w, 0);
    let x = R() * total;
    for (const [k, w] of entries) { x -= w; if (x <= 0) return k; }
    return entries[0][0];
  };

  const byCat = (slug) => dishes.filter((d) => d.categorySlug === slug);
  const mains = [...byCat('milliy-taomlar'), ...byCat('kaboblar'), ...byCat('milliy-taomlar')];
  const soups = byCat('shorvalar');
  const salads = byCat('salatlar');
  const drinks = byCat('ichimliklar');
  const breads = byCat('somsa-va-non');
  const desserts = byCat('desertlar');

  const plan = [];
  const nowT = dayjs(now).tz(TZ);
  for (let d = days; d >= 0; d--) {
    const day = nowT.subtract(d, 'day').startOf('day');
    const dow = day.day(); // 0 Sun, 5 Fri, 6 Sat
    const weekend = dow === 0 || dow === 5 || dow === 6;
    const count = Math.round((weekend ? 9.2 : 6.6) * rnd(0.8, 1.2));
    for (let i = 0; i < count; i++) {
      const hour = Number(weighted(HOUR_WEIGHTS));
      const created = day.hour(hour).minute(Math.floor(rnd(0, 60))).second(Math.floor(rnd(0, 60)));
      // Today: only orders that finished at least ~90 minutes ago.
      if (created.valueOf() > nowT.valueOf() - 90 * 60000) continue;

      const type = R() < 0.8 ? 'DINE_IN' : 'TAKEAWAY';
      const lines = new Map();
      const add = (dish, q = 1) => lines.set(dish.slug, { dish, quantity: (lines.get(dish.slug)?.quantity ?? 0) + q });
      const n = Math.floor(rnd(1, 4.5));
      for (let k = 0; k < n; k++) {
        const roll = R();
        add(roll < 0.55 ? pick(mains) : roll < 0.7 ? pick(soups) : roll < 0.88 ? pick(salads) : pick(desserts), R() < 0.2 ? 2 : 1);
      }
      if (R() < 0.7) add(pick(drinks), R() < 0.3 ? 2 : 1);
      if (type === 'DINE_IN' && R() < 0.5) add(pick(breads), R() < 0.4 ? 2 : 1);
      const items = [...lines.values()].slice(0, 6);
      const subtotal = items.reduce((s, l) => s + l.dish.price * l.quantity, 0);
      const serviceFee = serviceFeeFor(subtotal, type);
      const targetMinutes = Math.max(...items.map((l) => l.dish.prepMinutes)) + 2;

      const manager = hour >= 17 && R() < 0.6 ? 'sardor' : R() < 0.75 ? 'dilnoza' : 'sardor';
      const waiter = weighted({ javohir: 3, madina: 3, shohruh: 2, nilufar: 2.5 });
      const chef = weighted({ rustam: 3, aziza: 3, otabek: 2 });
      const t0 = created.valueOf();
      const sent = t0 + rnd(...MANAGERS[manager]) * 60000;
      const cookStart = sent + rnd(0.3, 3) * 60000;
      const ready = cookStart + targetMinutes * rnd(...CHEFS[chef]) * 60000;
      const served = ready + rnd(...WAITERS[waiter]) * 60000;
      const paid = served + rnd(2, 12) * 60000;

      const o = {
        type,
        tableNumber: type === 'DINE_IN' ? pick(tables).number : null,
        customerId: R() < 0.7 ? pick(customerIds) : null,
        guestName: null,
        source: R() < 0.15 ? 'QR' : 'APP',
        items: items.map((l) => ({ slug: l.dish.slug, quantity: l.quantity, unitPrice: l.dish.price })),
        subtotal, serviceFee, total: subtotal + serviceFee, targetMinutes,
        manager, waiter, chef,
        createdAt: new Date(t0),
      };
      if (o.customerId === null && type === 'DINE_IN' && R() < 0.5) { o.source = 'WAITER'; o.guestName = 'Mehmon'; }

      if (R() < 0.04) {
        // Cancelled before or right after the kitchen.
        const late = R() < 0.35;
        Object.assign(o, {
          status: 'CANCELLED',
          cancelReason: pick(CANCEL_REASONS),
          confirmedAt: late ? new Date(sent) : null,
          sentToKitchenAt: late ? new Date(sent) : null,
          cancelledAt: new Date((late ? sent : t0) + rnd(1, 6) * 60000),
          cancelledBy: manager,
        });
        if (!late) { o.waiter = null; o.chef = null; }
        else o.chef = null;
        plan.push(o);
        continue;
      }

      const card = R() < 0.55;
      Object.assign(o, {
        status: 'PAID',
        confirmedAt: new Date(sent),
        sentToKitchenAt: new Date(sent),
        cookingStartedAt: new Date(cookStart),
        readyAt: new Date(ready),
        servedAt: new Date(served),
        paidAt: new Date(paid),
        payment: card
          ? { method: 'CARD', cardType: pick(['UZCARD', 'UZCARD', 'HUMO', 'HUMO', 'VISA', 'MASTERCARD']), cardLast4: String(Math.floor(rnd(1000, 9999))), cardHolder: 'MIJOZ', byWaiter: R() < 0.5 }
          : (() => {
            const total = subtotal + serviceFee;
            const step = R() < 0.5 ? 10000 : 50000;
            const given = Math.ceil(total / step) * step;
            return { method: 'CASH', cashGiven: given, change: given - total, byWaiter: true };
          })(),
      });

      if (o.customerId && R() < 0.86) {
        const serviceStars = pick(WAITER_STARS[waiter]);
        const foodStars = pick(CHEF_STARS[chef]);
        const low = Math.min(serviceStars, foodStars);
        o.rating = {
          foodStars,
          serviceStars,
          comment: low <= 2 ? pick(BAD) : low === 3 ? pick(MID) : R() < 0.6 ? pick(GOOD) : null,
          createdAt: new Date(paid + rnd(5, 60) * 60000),
        };
      }
      plan.push(o);
    }
  }
  return plan;
}
