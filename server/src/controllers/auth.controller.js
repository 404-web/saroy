import bcrypt from 'bcryptjs';
import { prisma } from '../db.js';
import { config } from '../config.js';
import { HttpError, conflict } from '../utils/httpError.js';
import { signToken, cookieOptions } from '../middleware/auth.js';
import { logAudit } from '../services/auditService.js';
import { notifyRole } from '../services/notificationService.js';
import { emitTo } from '../socket/emit.js';
import { assertNotLockedDemo } from '../utils/demoLock.js';

export const publicUser = (u) => ({
  id: u.id, fullName: u.fullName, phone: u.phone, role: u.role, avatarUrl: u.avatarUrl, hiredAt: u.hiredAt, createdAt: u.createdAt,
});

const setSession = (res, user) => res.cookie(config.cookieName, signToken(user), cookieOptions);

export async function register(req, res) {
  const { fullName, phone, password } = req.body;
  if (await prisma.user.findUnique({ where: { phone } })) throw conflict("Bu raqam bilan ro'yxatdan o'tilgan");
  const user = await prisma.user.create({
    data: { fullName, phone, passwordHash: await bcrypt.hash(password, 10), role: 'CUSTOMER' },
  });
  setSession(res, user);
  await logAudit(user.id, 'REGISTER', 'User', user.id);
  emitTo(['role:MANAGER', 'role:DIRECTOR'], 'customer:new', { customer: { id: user.id, fullName: user.fullName } });
  const note = { type: 'SYSTEM', title: 'Yangi mijoz', body: `${user.fullName} ro'yxatdan o'tdi` };
  await Promise.all([notifyRole('MANAGER', note), notifyRole('DIRECTOR', { ...note, link: '/direktor' })]);
  res.status(201).json({ user: publicUser(user), serverNow: Date.now() });
}

export async function login(req, res) {
  const { phone, password } = req.body;
  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user || !user.isActive || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, "Telefon yoki parol noto'g'ri", 'INVALID_CREDENTIALS');
  }
  setSession(res, user);
  await logAudit(user.id, 'LOGIN', 'User', user.id);
  res.json({ user: publicUser(user), serverNow: Date.now() });
}

export async function logout(req, res) {
  res.clearCookie(config.cookieName, { ...cookieOptions, maxAge: undefined });
  res.json({ ok: true });
}

export async function me(req, res) {
  res.json({ user: req.user ? publicUser(req.user) : null, serverNow: Date.now() });
}

export async function updateMe(req, res) {
  const user = await prisma.user.update({ where: { id: req.user.id }, data: req.body });
  res.json({ user: publicUser(user) });
}

export async function changePassword(req, res) {
  assertNotLockedDemo(req.user);
  const { oldPassword, newPassword } = req.body;
  if (!(await bcrypt.compare(oldPassword, req.user.passwordHash))) throw new HttpError(400, "Joriy parol noto'g'ri", 'VALIDATION');
  await prisma.user.update({ where: { id: req.user.id }, data: { passwordHash: await bcrypt.hash(newPassword, 10) } });
  res.json({ ok: true });
}
