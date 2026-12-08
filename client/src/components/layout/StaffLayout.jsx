import { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Menu as MenuIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from './Sidebar';
import NotificationBell from './NotificationBell';
import ConnectionDot from './ConnectionDot';
import LiveClock from './LiveClock';
import SoundPill from './SoundPill';
import OfflineBanner from './OfflineBanner';
import PageLoader from './PageLoader';
import IconButton from '../ui/IconButton';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useStaffNav } from './staffNav';

// Manager & director shell: sidebar (drawer on tablet) + top bar.
export default function StaffLayout({ variant }) {
  const desktop = useMediaQuery('(min-width: 1024px)');
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('saroy_sidebar') === '1');
  const [drawer, setDrawer] = useState(false);
  const { pathname } = useLocation();
  const { items, title } = useStaffNav(variant);
  useEffect(() => setDrawer(false), [pathname]);
  useEffect(() => { try { localStorage.setItem('saroy_sidebar', collapsed ? '1' : '0'); } catch { /* ignore */ } }, [collapsed]);

  return (
    <div className="flex h-screen overflow-hidden bg-saroy-black">
      <OfflineBanner />
      {desktop && <Sidebar items={items} collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />}
      <AnimatePresence>
        {!desktop && drawer && (
          <motion.div className="fixed inset-0 z-[70]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/60" onClick={() => setDrawer(false)} aria-hidden />
            <motion.div className="relative h-full w-[264px]" initial={{ x: -264 }} animate={{ x: 0 }} exit={{ x: -264 }} transition={{ type: 'tween', duration: 0.22 }}>
              <Sidebar items={items} onNavigate={() => setDrawer(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[72px] shrink-0 items-center justify-between gap-3 border-b border-saroy-line bg-saroy-black/80 px-4 backdrop-blur md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {!desktop && <IconButton icon={MenuIcon} label="Menyuni ochish" onClick={() => setDrawer(true)} />}
            <h1 className="truncate font-display text-h4 md:text-h3">{title}</h1>
          </div>
          <div className="flex items-center gap-3 md:gap-5">
            <div className="hidden md:block"><LiveClock /></div>
            <ConnectionDot showLabel={desktop} />
            <NotificationBell />
          </div>
        </header>
        <main id="main" className="flex-1 overflow-y-auto">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <SoundPill />
    </div>
  );
}
