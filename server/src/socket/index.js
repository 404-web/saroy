import { Server } from 'socket.io';
import { config, ACTIVE_STATUSES } from '../config.js';
import { prisma } from '../db.js';
import { userFromToken } from '../middleware/auth.js';
import { setIo } from './emit.js';

function readCookie(header = '', name) {
  const match = header.split(';').map((s) => s.trim()).find((s) => s.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

export function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: config.clientUrl, credentials: true },
  });

  io.use(async (socket, next) => {
    socket.data.user = await userFromToken(readCookie(socket.handshake.headers.cookie, config.cookieName));
    next();
  });

  io.on('connection', async (socket) => {
    socket.join('public');
    const user = socket.data.user;
    if (!user) return;
    socket.join([`user:${user.id}`, `role:${user.role}`]);
    if (user.role === 'CUSTOMER') {
      const orders = await prisma.order.findMany({
        where: { customerId: user.id, status: { in: ACTIVE_STATUSES } },
        select: { id: true },
      });
      socket.join(orders.map((o) => `order:${o.id}`));
    }
  });

  setIo(io);
  return io;
}
