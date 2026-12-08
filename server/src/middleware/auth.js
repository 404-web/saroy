import jwt from 'jsonwebtoken';
import { prisma } from '../db.js';
import { config } from '../config.js';
import { HttpError } from '../utils/httpError.js';

export const signToken = (user) => jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, { expiresIn: '7d' });

export const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: config.isProd,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
};

export async function userFromToken(token) {
  if (!token) return null;
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const user = await prisma.user.findUnique({ where: { id: Number(payload.sub) } });
    return user && user.isActive ? user : null;
  } catch {
    return null; // invalid/expired token = anonymous
  }
}

// Attaches req.user when a valid cookie is present; never blocks.
export async function optionalAuth(req, _res, next) {
  req.user = await userFromToken(req.cookies?.[config.cookieName]);
  next();
}

export async function requireAuth(req, _res, next) {
  const user = await userFromToken(req.cookies?.[config.cookieName]);
  if (!user) return next(new HttpError(401, 'Iltimos, tizimga kiring', 'UNAUTHORIZED'));
  req.user = user;
  next();
}
