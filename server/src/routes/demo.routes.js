import { Router } from 'express';
import { nanoid } from 'nanoid';
import { prisma } from '../db.js';
import { config } from '../config.js';
import { ah, forbidden, HttpError } from '../utils/httpError.js';
import { requireAuth, signToken, cookieOptions } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { logAudit } from '../services/auditService.js';
import * as sim from '../services/demoSimulator.js';
import { demoLockOn } from '../utils/demoLock.js';

const r = Router();
const simOnly = (_req, _res, next) => (config.simulationMode ? next() : next(forbidden('Simulyatsiya rejimi o\'chirilgan')));
const dir = [simOnly, requireAuth, requireRole('DIRECTOR')];

// One-time login tokens for "open all panels" (2 minutes).
const oneTime = new Map();
const PANEL_USERS = [
  { role: 'DIRECTOR', host: 'direktor', phone: '+998900000001', path: '/direktor' },
  { role: 'MANAGER', host: 'menejer', phone: '+998900000002', path: '/menejer' },
  { role: 'CHEF', host: 'oshpaz', phone: '+998900000003', path: '/oshxona' },
  { role: 'WAITER', host: 'afitsant', phone: '+998900000005', path: '/afitsant' },
  { role: 'CUSTOMER', host: 'mijoz', phone: '+998900000010', path: '/menyu' },
];

r.get('/status', ...dir, (_req, res) => res.json({ ...sim.status(), locked: demoLockOn() }));
r.post('/start', ...dir, ah(async (req, res) => {
  const s = await sim.start({ autoStaff: Boolean(req.body?.autoStaff) });
  await logAudit(req.user.id, 'DEMO_START', 'Demo', null, { autoStaff: s.autoStaff });
  res.json(s);
}));
r.post('/stop', ...dir, ah(async (req, res) => {
  const s = sim.stop();
  await logAudit(req.user.id, 'DEMO_STOP', 'Demo');
  res.json(s);
}));
r.post('/reset', ...dir, ah(async (req, res) => {
  // Public demo: a visitor signed in as the demo director must not wipe real data.
  if (demoLockOn()) throw forbidden("Ochiq demoda ma'lumotlarni o'chirish yopilgan");
  sim.stop();
  const { runSeed } = await import('../../prisma/seed.js');
  await runSeed({ quiet: true });
  res.json({ ok: true });
}));
r.post('/impersonate-link', ...dir, ah(async (req, res) => {
  const origin = new URL(req.get('origin') || config.clientUrl);
  const links = [];
  for (const p of PANEL_USERS) {
    const user = await prisma.user.findUnique({ where: { phone: p.phone } });
    if (!user) continue;
    const token = nanoid(24);
    oneTime.set(token, { userId: user.id, path: p.path, expires: Date.now() + 2 * 60000 });
    // Each role gets its own *.localhost host so cookies do not collide between tabs.
    const host = ['localhost', '127.0.0.1'].includes(origin.hostname) ? `${p.host}.localhost` : origin.hostname;
    links.push({ role: p.role, url: `${origin.protocol}//${host}${origin.port ? `:${origin.port}` : ''}/demo-kirish?token=${token}` });
  }
  res.json({ links });
}));
r.post('/consume', simOnly, ah(async (req, res) => {
  const entry = oneTime.get(String(req.body?.token || ''));
  oneTime.delete(String(req.body?.token || ''));
  if (!entry || entry.expires < Date.now()) throw new HttpError(400, 'Havola eskirgan', 'EXPIRED');
  const user = await prisma.user.findUnique({ where: { id: entry.userId } });
  res.cookie(config.cookieName, signToken(user), cookieOptions);
  res.json({ path: entry.path });
}));
export default r;
