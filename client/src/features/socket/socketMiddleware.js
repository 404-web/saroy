import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { api } from '../../app/api';
import { setSession, clearSession } from '../auth/authSlice';
import { incUnread, pushFeed, setSocketStatus, setReadyBanner, setCashRequest, setHighlightPayment } from '../notifications/notificationsSlice';
import { playSound } from '../../hooks/useSound';
import { formatSum } from '../../utils/formatSum';
import { STATUS_META, placeLabel } from '../../utils/statusMeta';

// Listens to server events and turns them into cache invalidation + toasts + sounds.
export const socketMiddleware = (store) => {
  let socket = null;
  let offlineTimer = null;
  let lastUserId;

  const role = () => store.getState().auth.user?.role;
  const me = () => store.getState().auth.user;
  const inv = (tags) => store.dispatch(api.util.invalidateTags(tags));
  const feed = (kind, text) => store.dispatch(pushFeed({ kind, text, at: Date.now() }));

  function connect() {
    socket?.disconnect();
    store.dispatch(setSocketStatus('connecting'));
    socket = io({ path: '/socket.io', withCredentials: true, transports: ['websocket', 'polling'] });

    socket.on('connect', () => {
      clearTimeout(offlineTimer);
      store.dispatch(setSocketStatus('online'));
      // Re-sync anything we may have missed while offline.
      inv(['Orders', 'Tables', 'Payments', 'Notifications', 'Menu']);
    });
    socket.on('disconnect', () => {
      store.dispatch(setSocketStatus('connecting'));
      clearTimeout(offlineTimer);
      offlineTimer = setTimeout(() => store.dispatch(setSocketStatus('offline')), 5000);
    });
    socket.on('connect_error', () => {
      clearTimeout(offlineTimer);
      offlineTimer = setTimeout(() => store.dispatch(setSocketStatus('offline')), 5000);
    });

    socket.on('order:new', ({ order }) => {
      inv(['Orders', 'Tables', 'Analytics']);
      const r = role();
      if (r === 'MANAGER' || r === 'DIRECTOR') {
        toast(`Yangi buyurtma: ${order.code} · ${placeLabel(order)}`);
        playSound(r === 'MANAGER' ? 'bell' : 'soft');
      }
      feed('order', `${order.code} — yangi buyurtma · ${placeLabel(order)} · ${formatSum(order.total)}`);
    });

    socket.on('order:updated', ({ order, prevStatus, by }) => {
      inv(['Orders', { type: 'Order', id: order.id }, 'Tables']);
      const r = role();
      const changed = prevStatus !== order.status;
      if (!changed) return;
      if (r === 'CHEF' && order.status === 'IN_KITCHEN') {
        toast(`Oshxonaga: ${order.code} · ${placeLabel(order)}`);
        playSound('doubleBell');
      }
      if (r === 'CUSTOMER' && order.customerId === me()?.id) {
        toast(`${order.code}: ${STATUS_META[order.status].label}`);
        if (order.status === 'READY' || order.status === 'SERVED') playSound('ready');
      }
      if (r === 'WAITER' && order.waiterId === me()?.id && order.status === 'IN_KITCHEN' && by?.id !== me()?.id) {
        toast(`Sizga buyurtma: ${order.code} · ${placeLabel(order)}`);
      }
      if (r === 'MANAGER' && order.status === 'IN_KITCHEN' && by?.id === me()?.id) toast.success(`${order.code} oshxonaga yuborildi`);
      feed('status', `${order.code} — ${STATUS_META[order.status].label}${by ? ` · ${by.name}` : ''}`);
    });

    socket.on('order:ready', ({ orderId, code, tableNumber }) => {
      inv(['Orders', { type: 'Order', id: orderId }]);
      const r = role();
      const place = tableNumber ? `${tableNumber}-stol` : 'Olib ketish';
      if (r === 'WAITER') {
        store.dispatch(setReadyBanner({ orderId, code, place, at: Date.now() }));
        playSound('ready');
        if (navigator.vibrate) navigator.vibrate(200);
      }
      if (r === 'MANAGER') { toast(`${code} tayyor — ${place}`); playSound('ready'); }
    });

    socket.on('order:cancelled', ({ orderId, code, reason }) => {
      inv(['Orders', { type: 'Order', id: orderId }, 'Tables']);
      if (role() !== 'CUSTOMER') toast.error(`${code} bekor qilindi: ${reason}`);
      feed('cancel', `${code} — bekor qilindi`);
    });

    socket.on('order:cash-request', ({ orderId, code, tableNumber }) => {
      store.dispatch(setCashRequest({ orderId, code, place: tableNumber ? `${tableNumber}-stol` : code, at: Date.now() }));
      playSound('bell');
      if (navigator.vibrate) navigator.vibrate([150, 80, 150]);
    });

    socket.on('payment:new', ({ payment, orderCode }) => {
      inv(['Payments', 'Analytics', 'Orders', { type: 'Order', id: payment.orderId }, 'Tables']);
      const r = role();
      const method = payment.method === 'CASH' ? 'Naqd' : 'Karta';
      if (r === 'MANAGER') { toast.success(`To'lov qabul qilindi: ${formatSum(payment.amount)} (${method})`); playSound('cash'); }
      if (r === 'DIRECTOR') playSound('soft');
      store.dispatch(setHighlightPayment(payment.id));
      feed('payment', `${orderCode} to'landi · ${formatSum(payment.amount)} · ${method}`);
    });

    socket.on('points:new', ({ userId, points, description }) => {
      inv(['Points', 'Staff']);
      const sign = points > 0 ? `+${points}` : `${points}`;
      if (userId === me()?.id) {
        const fn = points > 0 ? toast.success : toast.error;
        fn(`${sign} ball: ${description}`);
      }
      if (role() === 'DIRECTOR') feed('points', `${sign} ball — ${description}`);
    });

    socket.on('menu:updated', () => inv(['Menu', 'Categories']));
    socket.on('settings:updated', () => inv(['Settings']));
    socket.on('tip:new', ({ orderCode, tip }) => {
      toast.success(`Choy puli: ${tip.toLocaleString('ru-RU').replace(/,/g, ' ')} so'm · ${orderCode}`, { icon: '🙏' });
      inv(['Points', 'Payments']);
    });
    socket.on('table:updated', () => inv(['Tables']));
    socket.on('notification:new', () => { store.dispatch(incUnread()); inv(['Notifications']); });
    socket.on('candidate:new', ({ candidate }) => {
      inv(['Candidates', 'Vacancies']);
      if (role() === 'DIRECTOR') { toast(`Yangi nomzod: ${candidate.fullName}`); playSound('soft'); }
    });
    socket.on('reservation:updated', ({ reservation }) => {
      inv(['Reservations', 'Tables']);
      const r = role();
      if (reservation.status === 'PENDING' && (r === 'MANAGER' || r === 'DIRECTOR')) {
        toast(`Yangi bron: ${reservation.guestName} · ${reservation.guests} kishi`);
        if (r === 'MANAGER') playSound('soft');
      }
      if (r === 'CUSTOMER' && reservation.customerId === me()?.id && reservation.status === 'CONFIRMED') {
        toast.success(`Bron tasdiqlandi: ${reservation.table?.number}-stol`);
      }
    });
    socket.on('customer:new', ({ customer }) => {
      inv(['Analytics']);
      if (role() === 'MANAGER' || role() === 'DIRECTOR') toast(`Yangi mijoz: ${customer.fullName}`);
      feed('order', `${customer.fullName} — yangi mijoz ro'yxatdan o'tdi`);
    });
    socket.on('inventory:updated', () => inv(['Inventory']));
    socket.on('demo:status', () => inv(['Demo']));
  }

  return (next) => (action) => {
    const result = next(action);
    if (setSession.match(action) || clearSession.match(action)) {
      const uid = store.getState().auth.user?.id ?? null;
      if (!socket || uid !== lastUserId) { lastUserId = uid; connect(); }
    }
    return result;
  };
};
