import { prisma } from '../db.js';
import { emitTo } from '../socket/emit.js';

export async function notify(userId, { type, title, body, link = null }, at) {
  if (!userId) return null;
  const notification = await prisma.notification.create({
    data: { userId, type, title, body, link, ...(at ? { createdAt: at } : {}) },
  });
  emitTo(`user:${userId}`, 'notification:new', { notification });
  return notification;
}

export async function notifyRole(role, payload) {
  const users = await prisma.user.findMany({ where: { role, isActive: true }, select: { id: true } });
  await Promise.all(users.map((u) => notify(u.id, payload)));
}
