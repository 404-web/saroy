// Frontend smoke test + screenshots. Needs `npm run dev` running.
// Usage: node scripts/smoke.mjs [baseUrl]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE = process.argv[2] ?? 'http://localhost:5173';
const OUT = 'C:/Users/user/AppData/Local/Temp/claude/s/381881194470/scratchpad/live-shots';
mkdirSync(OUT, { recursive: true });

// Prefer the bundled browser; fall back to installed Chrome/Edge.
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' })).catch(() => chromium.launch({ channel: 'msedge' }));
const errors = [];
let failed = 0;

async function newPage(viewport = { width: 1440, height: 900 }) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${page.url()} :: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`${page.url()} :: ${e.message}`));
  return { ctx, page };
}
async function shot(page, name, full = false) {
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
}
function check(cond, msg) {
  if (cond) console.log(`  ✓ ${msg}`);
  else { console.log(`  ✗ ${msg}`); failed += 1; }
}

// --- public pages ---
{
  const { ctx, page } = await newPage();
  for (const [path, name] of [['/', '01-home'], ['/menyu', '02-menu'], ['/ish-orinlari', '03-careers'], ['/loyiha-haqida', '04-about'], ['/kirish', '05-login']]) {
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    await shot(page, name);
  }
  await ctx.close();
}

// --- each role logs in through the "Demo kirish" box ---
const ROLES = [
  ['Mijoz', '/menyu', 'Menyu', '10-customer-menu'],
  ['Afitsant', '/afitsant', 'Xayrli', '20-waiter'],
  ['Oshpaz', '/oshxona', 'Navbatda', '30-kitchen'],
  ['Menejer', '/menejer', 'Jonli buyurtmalar', '40-manager-live'],
  ['Direktor', '/direktor', 'Boshqaruv paneli', '50-director-dashboard'],
];
for (const [label, path, text, name] of ROLES) {
  const viewport = label === 'Afitsant' ? { width: 390, height: 844 } : label === 'Oshpaz' ? { width: 1280, height: 800 } : { width: 1440, height: 900 };
  const { ctx, page } = await newPage(viewport);
  await page.goto(`${BASE}/kirish`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: label, exact: true }).click();
  await page.waitForURL(`**${path}`, { timeout: 10000 }).catch(() => {});
  await page.waitForLoadState('networkidle');
  const ok = await page.getByText(text, { exact: false }).first().waitFor({ timeout: 10000 }).then(() => true).catch(() => false);
  const url = new URL(page.url()).pathname;
  check(url === path && ok, `${label} → ${path} ("${text}") [${url}, text:${ok}]`);
  await shot(page, name);
  if (label === 'Menejer') {
    for (const [p, n] of [['/menejer/tolovlar', '41-manager-payments'], ['/menejer/menyu', '42-manager-menu'], ['/menejer/stollar', '43-manager-tables'], ['/menejer/hisobot', '44-manager-report']]) {
      await page.goto(BASE + p, { waitUntil: 'networkidle' }); await shot(page, n);
    }
  }
  if (label === 'Direktor') {
    for (const [p, n] of [['/direktor/reyting', '51-director-ranking'], ['/direktor/xodimlar', '52-director-staff'], ['/direktor/nomzodlar', '53-director-candidates'], ['/direktor/vakansiyalar', '54-director-vacancies'], ['/direktor/audit', '55-director-audit'], ['/direktor/taqdimot', '56-presentation']]) {
      await page.goto(BASE + p, { waitUntil: 'networkidle' }); await shot(page, n);
    }
    await page.goto(`${BASE}/afitsant`, { waitUntil: 'networkidle' });
    check(page.url().includes('/ruxsat-yoq'), 'director opening /afitsant → 403 page');
  }
  if (label === 'Mijoz') {
    await page.goto(`${BASE}/buyurtmalarim`, { waitUntil: 'networkidle' });
    await shot(page, '11-customer-orders');
    await page.getByRole('link', { name: 'Batafsil' }).first().click();
    await page.waitForLoadState('networkidle');
    await shot(page, '12-customer-tracker');
  }
  if (label === 'Afitsant') {
    await page.goto(`${BASE}/direktor`, { waitUntil: 'networkidle' });
    check(page.url().includes('/ruxsat-yoq'), 'waiter opening /direktor → 403 page');
    await shot(page, '21-forbidden');
    await page.goto(`${BASE}/afitsant/tayyor`, { waitUntil: 'networkidle' });
    await shot(page, '22-waiter-ready');
  }
  await ctx.close();
}


// --- real-time: customer order appears on the manager board without reload ---
{
  const mgr = await newPage();
  await mgr.page.goto(BASE + '/kirish', { waitUntil: 'networkidle' });
  await mgr.page.getByRole('button', { name: 'Menejer', exact: true }).click();
  await mgr.page.getByText('Jonli buyurtmalar').first().waitFor();
  await mgr.page.waitForTimeout(1500);
  const cust = await browser.newContext();
  const api = cust.request;
  await api.post(BASE + '/api/auth/login', { data: { phone: '+998900000010', password: 'mijoz123' } });
  const menu = await (await api.get(BASE + '/api/menu')).json();
  const order = await (await api.post(BASE + '/api/orders', { data: { type: 'TAKEAWAY', items: [{ menuItemId: menu[0].id, quantity: 1 }] } })).json();
  const seen = await mgr.page.getByText(order.code).first().waitFor({ timeout: 8000 }).then(() => true).catch(() => false);
  check(seen, 'real-time: ' + order.code + ' appeared on manager board without reload');
  await shot(mgr.page, '45-manager-realtime');
  await cust.close();
  await mgr.ctx.close();
}

// --- mobile home ---
{
  const { ctx, page } = await newPage({ width: 375, height: 812 });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await shot(page, '06-home-mobile');
  await page.goto(`${BASE}/menyu`, { waitUntil: 'networkidle' });
  await shot(page, '07-menu-mobile');
  await ctx.close();
}

await browser.close();
const unique = [...new Set(errors)];
console.log(`\nconsole errors: ${unique.length}`);
unique.slice(0, 20).forEach((e) => console.log(`  ${e}`));
process.exit(failed || unique.length ? 1 : 0);
