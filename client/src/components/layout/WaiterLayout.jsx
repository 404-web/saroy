import { Suspense, useEffect } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import { Armchair, BellRing, ClipboardList, HandCoins, Plus, Trophy, X } from 'lucide-react';
import BottomNav from './BottomNav';
import Logo from './Logo';
import NotificationBell from './NotificationBell';
import ConnectionDot from './ConnectionDot';
import SoundPill from './SoundPill';
import OfflineBanner from './OfflineBanner';
import PageLoader from './PageLoader';
import UserMenu from './UserMenu';
import { useActiveOrdersQuery } from '../../features/orders/ordersApi';
import { setReadyBanner, setCashRequest } from '../../features/notifications/notificationsSlice';

function TopBanner({ tone, icon: Icon, title, text, onOpen, onClose }) {
  return (
    <motion.div initial={{ y: -80 }} animate={{ y: 0 }} exit={{ y: -80 }} className={`fixed inset-x-0 top-0 z-[85] flex items-center gap-3 px-4 py-3 text-white shadow-card ${tone}`} role="alert">
      <Icon className="h-7 w-7 shrink-0" aria-hidden />
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 flex-col text-left">
        <span className="text-lg font-bold">{title}</span>
        <span className="text-sm opacity-90">{text}</span>
      </button>
      <button type="button" onClick={onClose} aria-label="Yopish" className="rounded-full p-2 hover:bg-white/15"><X className="h-5 w-5" /></button>
    </motion.div>
  );
}

export default function WaiterLayout() {
  const { data: orders = [] } = useActiveOrdersQuery();
  const ready = orders.filter((o) => o.status === 'READY').length;
  const banner = useSelector((s) => s.notifications.readyBanner);
  const cash = useSelector((s) => s.notifications.cashRequest);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (!banner) return undefined;
    const t = setTimeout(() => dispatch(setReadyBanner(null)), 12000);
    return () => clearTimeout(t);
  }, [banner, dispatch]);

  const items = [
    { to: '/afitsant', end: true, label: 'Buyurtmalar', icon: ClipboardList },
    { to: '/afitsant/tayyor', label: 'Tayyor', icon: BellRing, badge: ready, pulse: ready > 0 },
    { to: '/afitsant/yangi', label: 'Yangi buyurtma', icon: Plus, center: true },
    { to: '/afitsant/stollar', label: 'Stollar', icon: Armchair },
    { to: '/afitsant/ballarim', label: 'Ballarim', icon: Trophy },
  ];

  return (
    <div className="min-h-screen bg-saroy-black pb-24">
      <OfflineBanner />
      <AnimatePresence>
        {banner && (
          <TopBanner key="ready" tone="bg-saroy-olive" icon={BellRing} title={`${banner.code} tayyor!`} text={`${banner.place} — olib boring`}
            onOpen={() => { dispatch(setReadyBanner(null)); navigate('/afitsant/tayyor'); }} onClose={() => dispatch(setReadyBanner(null))} />
        )}
        {!banner && cash && (
          <TopBanner key="cash" tone="bg-saroy-goldDk" icon={HandCoins} title={`${cash.place} naqd to'lamoqchi`} text={`${cash.code} · hisobni olib boring`}
            onOpen={() => { dispatch(setCashRequest(null)); navigate(`/afitsant/tolov/${cash.orderId}`); }} onClose={() => dispatch(setCashRequest(null))} />
        )}
      </AnimatePresence>
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-saroy-line bg-saroy-black/85 px-4 backdrop-blur">
        <Link to="/afitsant" aria-label="Afitsant paneli"><Logo size="sm" to={null} line={false} /></Link>
        <div className="flex items-center gap-2">
          <ConnectionDot showLabel={false} />
          <NotificationBell />
          <UserMenu />
        </div>
      </header>
      <main id="main" className="mx-auto max-w-2xl px-4 py-4">
        <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
      </main>
      <BottomNav items={items} />
      <SoundPill />
    </div>
  );
}
