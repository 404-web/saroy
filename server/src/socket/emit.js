// Holds the socket.io instance; all helpers are no-ops when io is absent (seed, tests).
let io = null;
export const setIo = (instance) => { io = instance; };
export const getIo = () => io;

export function emitTo(rooms, event, payload) {
  if (!io) return;
  const list = [...new Set((Array.isArray(rooms) ? rooms : [rooms]).filter(Boolean))];
  if (!list.length) return;
  io.to(list).emit(event, payload);
}

export const joinUserToOrder = (userId, orderId) => {
  if (io && userId) io.in(`user:${userId}`).socketsJoin(`order:${orderId}`);
};

export function emitOrderNew(order) {
  emitTo(['role:MANAGER', 'role:DIRECTOR'], 'order:new', { order });
}

const KITCHEN = ['IN_KITCHEN', 'COOKING', 'READY'];
export function orderRooms(order, prevStatus) {
  const rooms = ['role:MANAGER', 'role:DIRECTOR', `order:${order.id}`];
  if (KITCHEN.includes(order.status) || KITCHEN.includes(prevStatus) || order.status === 'CANCELLED') rooms.push('role:CHEF');
  if (order.waiterId) rooms.push(`user:${order.waiterId}`);
  if (order.customerId) rooms.push(`user:${order.customerId}`);
  return rooms;
}

export function emitOrderUpdated(order, prevStatus, by) {
  emitTo(orderRooms(order, prevStatus), 'order:updated', {
    order,
    prevStatus,
    by: by ? { id: by.id, name: by.fullName, role: by.role } : null,
  });
}
