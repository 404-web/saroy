// Seeds the whole system. `npm run seed` resets the schema first; runSeed() alone wipes rows (demo reset).
import bcrypt from 'bcryptjs';
import { nanoid } from 'nanoid';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Prisma } from '@prisma/client';
import { prisma } from '../src/db.js';
import { config } from '../src/config.js';
import { codeFromNumber } from '../src/utils/orderCode.js';
import { serviceFeeFor } from '../src/utils/money.js';
import * as points from '../src/services/pointsService.js';
import { categories, dishes } from './seed-data/menu.js';
import { staff, customers } from './seed-data/staff.js';
import { tables } from './seed-data/tables.js';
import { buildHistory } from './seed-data/history.js';
import { ingredients, recipes } from './seed-data/inventory.js';
import { reservations } from './seed-data/reservations.js';
import { tz } from '../src/utils/time.js';
import { DEFAULT_SETTINGS, clearSettingsCache } from '../src/services/settingsService.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.resolve(here, '../../client/public');
const mediaIf = (rel) => (existsSync(path.join(PUBLIC, rel)) ? `/${rel.replace(/\\/g, '/')}` : null);

// Demo promo codes (README, manager panel).
const DEMO_PROMOS = [
  { code: 'SAROY10', kind: 'PERCENT', value: 10, minSubtotal: 0 },
  { code: 'OILA20', kind: 'FIXED', value: 20000, minSubtotal: 150000, maxUses: 100 },
];

// A database seeded before a feature existed gets that feature's demo data once, without touching
// real data: promo codes only if there are none, settings rows only if missing.
async function upgradeExisting() {
  const added = [];
  if ((await prisma.promo.count()) === 0) {
    await prisma.promo.createMany({ data: DEMO_PROMOS });
    added.push('demo promokodlar');
  }
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    if (!(await prisma.setting.findUnique({ where: { key } }))) {
      await prisma.setting.create({ data: { key, value: String(value) } });
      added.push(key);
    }
  }
  return added;
}

async function wipe() {
  if (config.isPostgres) {
    // Postgres: one statement, ids restart from 1 so demo links stay stable.
    const tables = Prisma.dmmf.datamodel.models.map((m) => `"${m.dbName ?? m.name}"`);
    await prisma.$executeRawUnsafe(`TRUNCATE ${tables.join(', ')} RESTART IDENTITY CASCADE`);
    return;
  }
  // Child tables first.
  await prisma.$transaction([
    prisma.stockMovement.deleteMany(),
    prisma.recipeItem.deleteMany(),
    prisma.ingredient.deleteMany(),
    prisma.reservation.deleteMany(),
    prisma.pointEvent.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.auditLog.deleteMany(),
    prisma.rating.deleteMany(),
    prisma.payment.deleteMany(),
    prisma.paymentAttempt.deleteMany(),
    prisma.orderItem.deleteMany(),
    prisma.order.deleteMany(),
    prisma.candidate.deleteMany(),
    prisma.vacancy.deleteMany(),
    prisma.menuItem.deleteMany(),
    prisma.category.deleteMany(),
    prisma.table.deleteMany(),
    prisma.user.deleteMany(),
    prisma.setting.deleteMany(),
    prisma.promo.deleteMany(),
  ]);
  // Reset autoincrement counters so ids are stable between seeds.
  await prisma.$executeRawUnsafe("DELETE FROM sqlite_sequence").catch(() => {});
}

export async function runSeed({ quiet = false } = {}) {
  const log = (...a) => { if (!quiet) console.log(...a); };
  const t0 = Date.now();
  await wipe();

  await prisma.setting.createMany({
    data: Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({ key, value: String(value) })),
  });
  clearSettingsCache();

  await prisma.promo.createMany({ data: DEMO_PROMOS });

  // ---- users ----
  const hashCache = new Map();
  const hash = async (p) => {
    if (!hashCache.has(p)) hashCache.set(p, await bcrypt.hash(p, 10));
    return hashCache.get(p);
  };
  const S = {};
  for (const s of staff) {
    S[s.key] = await prisma.user.create({
      data: {
        fullName: s.fullName,
        phone: s.phone,
        role: s.role,
        passwordHash: await hash(s.password),
        avatarUrl: s.role === 'CUSTOMER' ? null : mediaIf(`media/avatars/${s.key}.webp`),
        hiredAt: s.hiredDaysAgo ? new Date(Date.now() - s.hiredDaysAgo * 86400000) : null,
        createdAt: new Date(Date.now() - (s.hiredDaysAgo ?? 90) * 86400000),
      },
    });
  }
  const customerPass = await hash('mijoz123');
  const customerIds = [];
  for (const c of customers) {
    const u = await prisma.user.create({
      data: { ...c, role: 'CUSTOMER', passwordHash: customerPass, createdAt: new Date(Date.now() - 80 * 86400000) },
    });
    customerIds.push(u.id);
  }
  customerIds.push(S.mijoz.id);
  log(`  xodimlar: ${staff.length}, mijozlar: ${customers.length + 1}`);

  // ---- menu ----
  const catBySlug = {};
  for (const [i, c] of categories.entries()) {
    catBySlug[c.slug] = await prisma.category.create({
      data: { ...c, sortOrder: i + 1, imageUrl: mediaIf(`media/categories/${c.slug}.webp`) ?? `/media/categories/${c.slug}.webp` },
    });
  }
  const dishBySlug = {};
  for (const d of dishes) {
    const { category, ...rest } = d;
    dishBySlug[d.slug] = await prisma.menuItem.create({ data: { ...rest, categoryId: catBySlug[category].id } });
  }
  log(`  menyu: ${categories.length} kategoriya, ${dishes.length} taom`);

  // ---- tables ----
  const tableByNumber = {};
  for (const t of tables) tableByNumber[t.number] = await prisma.table.create({ data: { ...t, qrToken: nanoid(10) } });

  // ---- history ----
  const plan = buildHistory({
    dishes: dishes.map((d) => ({ ...d, categorySlug: d.category })),
    tables,
    customerIds,
  });
  const now = Date.now();
  let n = 0;
  for (const o of plan) {
    n += 1;
    const order = await prisma.order.create({
      data: {
        code: codeFromNumber(n),
        type: o.type,
        status: o.status,
        source: o.source,
        customerId: o.customerId,
        guestName: o.guestName,
        tableId: o.tableNumber ? tableByNumber[o.tableNumber].id : null,
        waiterId: o.waiter ? S[o.waiter].id : null,
        chefId: o.chef ? S[o.chef].id : null,
        managerId: o.sentToKitchenAt ? S[o.manager].id : null,
        subtotal: o.subtotal,
        serviceFee: o.serviceFee,
        total: o.total,
        targetMinutes: o.targetMinutes,
        cancelReason: o.cancelReason ?? null,
        createdAt: o.createdAt,
        confirmedAt: o.confirmedAt ?? null,
        sentToKitchenAt: o.sentToKitchenAt ?? null,
        cookingStartedAt: o.cookingStartedAt ?? null,
        readyAt: o.readyAt ?? null,
        servedAt: o.servedAt ?? null,
        paidAt: o.paidAt ?? null,
        cancelledAt: o.cancelledAt ?? null,
        items: {
          create: o.items.map((i) => ({
            menuItemId: dishBySlug[i.slug].id, quantity: i.quantity, unitPrice: i.unitPrice,
            itemStatus: o.status === 'PAID' ? 'READY' : 'WAITING',
          })),
        },
      },
    });
    const silent = { silent: true };
    if (o.status === 'CANCELLED') {
      if (o.sentToKitchenAt) await points.onDispatched(order, silent);
      await points.onCancelled(order, { id: S[o.cancelledBy].id, role: 'MANAGER' }, silent);
      continue;
    }
    const p = o.payment;
    const payment = await prisma.payment.create({
      data: {
        orderId: order.id,
        method: p.method,
        amount: o.total,
        cashGiven: p.cashGiven ?? null,
        change: p.change ?? null,
        cardType: p.cardType ?? null,
        cardLast4: p.cardLast4 ?? null,
        cardHolder: p.cardHolder ?? null,
        status: 'SUCCESS',
        receivedById: p.byWaiter ? S[o.waiter].id : null,
        createdAt: o.paidAt,
      },
    });
    // Same rules as the live system.
    await points.onDispatched(order, silent);
    await points.onReady(order, silent);
    await points.onServed(order, silent);
    await points.onPaid(order, payment, silent);
    if (o.source === 'WAITER') await points.onWalkIn(order, silent);
    if (o.rating) {
      const createdAt = new Date(Math.min(o.rating.createdAt.getTime(), now - 5 * 60000));
      const rating = await prisma.rating.create({
        data: { orderId: order.id, customerId: o.customerId, foodStars: o.rating.foodStars, serviceStars: o.rating.serviceStars, comment: o.rating.comment, createdAt },
      });
      await points.onRating(order, rating, silent);
    }
  }
  log(`  tarix: ${plan.length} buyurtma`);

  // ---- manual director points ----
  const manual = [
    ['madina', 'MANUAL_BONUS', 30, "Doimiy mehmonlardan ko'p minnatdorchilik", 20],
    ['aziza', 'MANUAL_BONUS', 25, "Yangi mavsumiy menyuni ishlab chiqdi", 15],
    ['shohruh', 'MANUAL_PENALTY', -15, 'Smenaga 40 daqiqa kechikib keldi', 12],
    ['javohir', 'MANUAL_BONUS', 15, 'Bayram kechasida qo\'shimcha smena', 9],
    ['otabek', 'MANUAL_PENALTY', -10, 'Oshxonada tozalik qoidasi buzildi', 6],
    ['dilnoza', 'MANUAL_BONUS', 20, "Katta to'y buyurtmasini a'lo tashkil qildi", 3],
  ];
  for (const [key, code, value, reason, daysAgo] of manual) {
    await points.award(S[key].id, code, {
      points: value, description: `${points.POINT_RULES[code].label}: ${reason}`, givenById: S.bahodir.id,
      at: new Date(now - daysAgo * 86400000), silent: true,
    });
  }

  // ---- 4 live demo orders (one per active status) ----
  const lastCode = n;
  const mk = async (k, { status, table, customer, items, waiter, chef, minutesAgo }) => {
    const lines = items.map(([slug, q]) => ({ d: dishBySlug[slug], q }));
    const subtotal = lines.reduce((s, l) => s + l.d.price * l.q, 0);
    const serviceFee = serviceFeeFor(subtotal, 'DINE_IN');
    const targetMinutes = Math.max(...lines.map((l) => l.d.prepMinutes)) + 2;
    const created = new Date(now - minutesAgo * 60000);
    const sent = status !== 'NEW' ? new Date(created.getTime() + 90000) : null;
    const cook = ['COOKING', 'READY'].includes(status) ? new Date(sent.getTime() + 60000) : null;
    const ready = status === 'READY' ? new Date(now - 60000) : null;
    return prisma.order.create({
      data: {
        code: codeFromNumber(lastCode + k), type: 'DINE_IN', status, source: 'APP',
        customerId: customer ?? null, guestName: customer ? null : 'Mehmon',
        tableId: tableByNumber[table].id, waiterId: waiter ? S[waiter].id : null, chefId: chef ? S[chef].id : null,
        managerId: sent ? S.dilnoza.id : null, subtotal, serviceFee, total: subtotal + serviceFee, targetMinutes,
        createdAt: created, confirmedAt: sent, sentToKitchenAt: sent, cookingStartedAt: cook, readyAt: ready,
        items: {
          create: lines.map((l, i) => ({
            menuItemId: l.d.id, quantity: l.q, unitPrice: l.d.price,
            itemStatus: status === 'READY' ? 'READY' : status === 'COOKING' ? (i === 0 ? 'READY' : 'COOKING') : 'WAITING',
          })),
        },
      },
    });
  };
  await mk(1, { status: 'NEW', table: 5, customer: S.mijoz.id, items: [['osh-toshkent', 2], ['achchiq-chuchuk', 1], ['kok-choy', 1]], minutesAgo: 1 });
  await mk(2, { status: 'IN_KITCHEN', table: 3, items: [['lagmon', 1], ['qoy-shashlik', 2], ['obi-non', 1]], waiter: 'javohir', minutesAgo: 4 });
  await mk(3, { status: 'COOKING', table: 9, items: [['qozon-kabob', 2], ['sezar-salati', 1], ['limonad-yalpiz', 2]], waiter: 'madina', chef: 'aziza', minutesAgo: 9 });
  await mk(4, { status: 'READY', table: 12, items: [['manti', 1], ['qoy-shorva', 1], ['ayron', 2]], waiter: 'javohir', chef: 'rustam', minutesAgo: 18 });
  for (const t of [5, 3, 9, 12]) await prisma.table.update({ where: { number: t }, data: { status: 'OCCUPIED' } });
  await prisma.table.update({ where: { number: 10 }, data: { status: 'RESERVED' } });

  // ---- warehouse ----
  const ingByKey = {};
  for (const { key, ...data } of ingredients) ingByKey[key] = await prisma.ingredient.create({ data });
  for (const [slug, items] of Object.entries(recipes)) {
    await prisma.recipeItem.createMany({
      data: items.map(([key, amount]) => ({ menuItemId: dishBySlug[slug].id, ingredientId: ingByKey[key].id, amount })),
    });
  }
  // A week of deliveries and write-offs so the movement log is not empty.
  const deliveries = [
    ['qoy', 'IN', 25, 6, "Yetkazib beruvchi: «Qorasuv go'sht»", 'dilnoza'],
    ['guruch', 'IN', 40, 6, 'Devzira, 2 qop', 'dilnoza'],
    ['mol', 'IN', 20, 5, "Yetkazib beruvchi: «Qorasuv go'sht»", 'sardor'],
    ['sabzi', 'IN', 30, 4, 'Oloy bozori', 'sardor'],
    ['pomidor', 'WASTE', 2.5, 3, 'Ezilib qolgan', 'rustam'],
    ['un', 'IN', 50, 3, '1 qop un', 'dilnoza'],
    ['qatiq', 'WASTE', 2, 2, "Muddati o'tgan", 'rustam'],
    ['tovuq', 'IN', 12, 2, 'Yangi, muzlatilmagan', 'sardor'],
    ['marmar', 'IN', 3, 1, 'Ribay — haftalik partiya', 'dilnoza'],
    ['kokat', 'WASTE', 0.5, 1, "So'lib qolgan", 'aziza'],
  ];
  for (const [key, type, amount, daysAgo, note, who] of deliveries) {
    const ing = ingByKey[key];
    await prisma.stockMovement.create({
      data: {
        ingredientId: ing.id, type, amount: type === 'IN' ? amount : -amount, balance: ing.stock,
        userId: S[who].id, note, createdAt: new Date(now - daysAgo * 86400000),
      },
    });
  }
  log(`  ombor: ${ingredients.length} mahsulot, ${Object.keys(recipes).length} retsept`);

  // ---- reservations ----
  const at = (dayOffset, hhmm) => {
    const [h, m] = hhmm.split(':').map(Number);
    return tz(now).startOf('day').add(dayOffset, 'day').hour(h).minute(m).toDate();
  };
  const soon = new Date(Math.ceil((now + 60 * 60000) / 1800000) * 1800000); // ~1 h ahead, on a half-hour
  for (const [i, r] of reservations({ at, soon, mijozId: S.mijoz.id }).entries()) {
    const ref = Math.min(now, r.startsAt.getTime());
    await prisma.reservation.create({
      data: {
        code: `B-${String(i + 1).padStart(4, '0')}`, guestName: r.guestName, phone: r.phone, guests: r.guests,
        startsAt: r.startsAt, status: r.status, note: r.note ?? null, cancelReason: r.cancelReason ?? null,
        customerId: r.customerId ?? null, tableId: r.table ? tableByNumber[r.table].id : null,
        createdAt: new Date(ref - 2 * 86400000),
        confirmedAt: ['CONFIRMED', 'SEATED', 'COMPLETED', 'NO_SHOW'].includes(r.status) ? new Date(ref - 86400000) : null,
        seatedAt: r.status === 'COMPLETED' ? r.startsAt : null,
      },
    });
  }

  // ---- hiring ----
  const vac = async (data) => prisma.vacancy.create({ data });
  const v1 = await vac({
    title: 'Afitsant', role: 'WAITER', salaryFrom: 4000000, salaryTo: 6000000, schedule: '2/2, 10:00–23:00',
    description: "Mehmonlarni kutib olish, buyurtma qabul qilish va taomlarni o'z vaqtida yetkazish. Biz bilan har bir mehmon — aziz mehmon.",
    requirements: "Xushmuomalalik va ozodalik\nRestoranda 1 yildan ortiq tajriba (afzallik)\nO'zbek va rus tillarini bilish\nJamoada ishlay olish",
    imageUrl: mediaIf('media/ui/vacancy-waiter.webp') ?? '/media/ui/vacancy-waiter.webp', createdAt: new Date(now - 20 * 86400000),
  });
  const v2 = await vac({
    title: 'Oshpaz yordamchisi', role: 'CHEF', salaryFrom: 5000000, salaryTo: 7000000, schedule: '5/2, 09:00–19:00',
    description: "Bosh oshpaz Rustam Karimov jamoasida milliy taomlar tayyorlash, mahsulotlarni saralash va oshxona tartibini saqlash.",
    requirements: "Oshxonada kamida 1 yil tajriba\nSanitariya qoidalarini bilish\nTez va aniq ishlash\nO'rganishga ishtiyoq",
    imageUrl: mediaIf('media/ui/vacancy-cook.webp') ?? '/media/ui/vacancy-cook.webp', createdAt: new Date(now - 14 * 86400000),
  });
  const v3 = await vac({
    title: 'Barista', role: 'OTHER', salaryFrom: 4000000, salaryTo: 5500000, schedule: '2/2, 10:00–22:00',
    description: "Qahva va choy ichimliklarini tayyorlash, bar hududini tartibda saqlash, mehmonlarga ichimlik bo'yicha maslahat berish.",
    requirements: "Espresso mashinasi bilan ishlash tajribasi\nLatte-art (afzallik)\nOzodalik va punktuallik",
    imageUrl: mediaIf('media/ui/vacancy-barista.webp') ?? '/media/ui/vacancy-barista.webp', createdAt: new Date(now - 7 * 86400000),
  });
  const cands = [
    [v1, 'Sherzod Mamatov', '+998901112233', 22, 2, 'NEW', 'SITE', "Avval «Rayhon» kafesida ishlaganman."],
    [v1, 'Gulchehra Rahimova', '+998935554411', 25, 3, 'REVIEWING', 'SITE', 'Mehmonlar bilan ishlashni yaxshi ko\'raman.'],
    [v1, 'Asadbek Yo\'ldoshev', '+998977771122', 20, 1, 'INTERVIEW', 'WEB_SEARCH', 'hh.uz orqali topildi.'],
    [v1, 'Mohira Qosimova', '+998998887766', 27, 4, 'REJECTED', 'SITE', null],
    [v2, 'Bobur Xolmatov', '+998903334455', 24, 3, 'NEW', 'WEB_SEARCH', "OLX'da e'lon bergan."],
    [v2, 'Komil Sultonov', '+998946665544', 29, 6, 'INTERVIEW', 'MANUAL', 'Rustam akaning tavsiyasi.'],
    [v2, 'Dildora Nurmatova', '+998912223344', 23, 1, 'REVIEWING', 'SITE', "Qandolatchilik kursini tugatganman."],
    [v3, 'Jahongir Ortiqov', '+998950001122', 21, 2, 'NEW', 'SITE', 'Latte-art bo\'yicha sertifikatim bor.'],
    [v3, 'Sabina Eshonqulova', '+998933332211', 22, 1, 'REVIEWING', 'WEB_SEARCH', 'LinkedIn profili orqali.'],
    [v3, 'Ilhom Toirov', '+998909990088', 30, 5, 'REJECTED', 'MANUAL', null],
  ];
  for (const [i, [v, fullName, phone, age, exp, status, source, about]] of cands.entries()) {
    await prisma.candidate.create({
      data: {
        vacancyId: v.id, fullName, phone, age, experienceYears: exp, status, source, about,
        profileUrl: source === 'WEB_SEARCH' ? 'https://hh.uz/search/resume?text=ofitsiant' : null,
        interviewAt: status === 'INTERVIEW' ? new Date(now + (i + 1) * 86400000) : null,
        createdAt: new Date(now - (10 - i) * 86400000),
      },
    });
  }

  // ---- audit + notifications ----
  const audits = [
    [S.bahodir, 'LOGIN', 'User', S.bahodir.id], [S.dilnoza, 'LOGIN', 'User', S.dilnoza.id],
    [S.dilnoza, 'MENU_UPDATED', 'MenuItem', dishBySlug['osh-toshkent'].id, { name: 'Toshkent oshi' }],
    [S.rustam, 'MENU_AVAILABILITY', 'MenuItem', dishBySlug['ribay-steyk'].id, { name: 'Ribay steyk', isAvailable: true }],
    [S.bahodir, 'STAFF_CREATED', 'User', S.otabek.id, { fullName: 'Otabek Nazarov', role: 'CHEF' }],
    [S.bahodir, 'VACANCY_CHANGED', 'Vacancy', v1.id, { title: 'Afitsant', created: true }],
    [S.bahodir, 'VACANCY_CHANGED', 'Vacancy', v2.id, { title: 'Oshpaz yordamchisi', created: true }],
    [S.bahodir, 'VACANCY_CHANGED', 'Vacancy', v3.id, { title: 'Barista', created: true }],
    [S.bahodir, 'POINTS_MANUAL', 'User', S.madina.id, { points: 30 }],
    [S.bahodir, 'POINTS_MANUAL', 'User', S.shohruh.id, { points: -15 }],
    [S.sardor, 'LOGIN', 'User', S.sardor.id], [S.sardor, 'TABLE_CHANGED', 'Table', tableByNumber[10].id, { status: 'RESERVED' }],
    [S.dilnoza, 'CATEGORY_CHANGED', 'Category', catBySlug.desertlar.id, { name: 'Desertlar' }],
    [S.bahodir, 'CANDIDATE_STATUS', 'Candidate', 3, { from: 'REVIEWING', to: 'INTERVIEW' }],
    [S.bahodir, 'CANDIDATE_STATUS', 'Candidate', 4, { from: 'NEW', to: 'REJECTED' }],
    [S.dilnoza, 'STAFF_CREATED', 'User', S.nilufar.id, { fullName: 'Nilufar Saidova', role: 'WAITER' }],
    [S.aziza, 'LOGIN', 'User', S.aziza.id], [S.javohir, 'LOGIN', 'User', S.javohir.id],
    [S.dilnoza, 'ORDER_SENT_TO_KITCHEN', 'Order', null, { code: codeFromNumber(lastCode + 2) }],
    [S.aziza, 'ORDER_COOKING_STARTED', 'Order', null, { code: codeFromNumber(lastCode + 3) }],
  ];
  for (const [i, [u, action, entity, entityId, meta]] of audits.entries()) {
    await prisma.auditLog.create({
      data: { userId: u.id, action, entity, entityId, meta: meta ? JSON.stringify(meta) : null, createdAt: new Date(now - (audits.length - i) * 3 * 3600000) },
    });
  }
  const notes = [
    [S.dilnoza, 'ORDER', `Yangi buyurtma: ${codeFromNumber(lastCode + 1)}`, '5-stol · menejer qabulini kutmoqda', '/menejer'],
    [S.dilnoza, 'PAYMENT', "Kunlik hisobot tayyor", "Kechagi smena hisobotini ko'rib chiqing", '/menejer/hisobot'],
    [S.sardor, 'SYSTEM', 'Smena jadvali', 'Shu hafta kechki smenalar sizda', null],
    [S.rustam, 'ORDER', `${codeFromNumber(lastCode + 4)} tayyor`, '12-stol — afitsant olib ketishi kerak', '/oshxona'],
    [S.aziza, 'POINTS', '+10 ball', "Belgilangan vaqtdan oldin tayyorladi", '/oshxona/statistika'],
    [S.otabek, 'SYSTEM', 'Stop-list', "Kechki smenadan oldin stop-listni tekshiring", '/oshxona/stop-list'],
    [S.javohir, 'ORDER', `${codeFromNumber(lastCode + 4)} tayyor`, '12-stol — olib boring', '/afitsant/tayyor'],
    [S.madina, 'POINTS', '+30 ball', "Direktor rag'bati: doimiy mehmonlardan minnatdorchilik", '/afitsant/ballarim'],
    [S.shohruh, 'POINTS', '-15 ball', 'Direktor jarimasi: smenaga kechikish', '/afitsant/ballarim'],
    [S.nilufar, 'SYSTEM', 'Xush kelibsiz', 'Ballar tizimi bilan tanishib chiqing', '/afitsant/ballarim'],
    [S.bahodir, 'HIRING', 'Yangi ariza', 'Jahongir Ortiqov — Barista', '/direktor/nomzodlar'],
    [S.bahodir, 'SYSTEM', 'Oylik hisobot', "Oyning eng yaxshi xodimini ko'rib chiqing", '/direktor/reyting'],
    [S.mijoz, 'ORDER', 'Buyurtmangiz qabul qilindi', `${codeFromNumber(lastCode + 1)} menejerga yuborildi`, null],
  ];
  for (const [i, [u, type, title, body, link]] of notes.entries()) {
    await prisma.notification.create({ data: { userId: u.id, type, title, body, link, createdAt: new Date(now - (notes.length - i) * 600000) } });
  }
  // The demo customer's notification should link to the live order.
  const myOrder = await prisma.order.findFirst({ where: { customerId: S.mijoz.id, status: 'NEW' } });
  await prisma.notification.updateMany({ where: { userId: S.mijoz.id }, data: { link: `/buyurtma/${myOrder.id}` } });

  log(`  tayyor: ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

// CLI entry (`node prisma/seed.js`)
// `--if-empty` (production start): seed only a fresh database, never wipe real data.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ifEmpty = process.argv.includes('--if-empty');
  const users = ifEmpty ? await prisma.user.count() : 0;
  if (ifEmpty && users > 0) {
    console.log(`Saroy: baza bo'sh emas (${users} foydalanuvchi) — seed o'tkazib yuborildi`);
    const added = await upgradeExisting();
    if (added.length) console.log(`Saroy: yangi funksiyalar uchun qo'shildi: ${added.join(', ')}`);
    await prisma.$disconnect();
    process.exit(0);
  }
  console.log('Saroy: seed boshlandi…');
  runSeed()
    .then(() => prisma.$disconnect())
    .catch(async (e) => {
      console.error(e);
      await prisma.$disconnect();
      process.exit(1);
    });
}
