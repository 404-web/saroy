import { Suspense, useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { BarChart3, ListX, Maximize, Minimize, Volume2, VolumeX, LayoutGrid } from 'lucide-react';
import clsx from 'clsx';
import Logo from './Logo';
import LiveClock from './LiveClock';
import ConnectionDot from './ConnectionDot';
import NotificationBell from './NotificationBell';
import SoundPill from './SoundPill';
import OfflineBanner from './OfflineBanner';
import PageLoader from './PageLoader';
import UserMenu from './UserMenu';
import { isMuted, setMuted, onAudioChange, unlockAudio } from '../../hooks/useSound';
import { useMyPointsQuery } from '../../features/points/pointsApi';
import { useActiveOrdersQuery } from '../../features/orders/ordersApi';

export default function KitchenLayout() {
  const user = useSelector((s) => s.auth.user);
  const [muted, setM] = useState(isMuted());
  const [fs, setFs] = useState(Boolean(document.fullscreenElement));
  const { data: pts } = useMyPointsQuery();
  useActiveOrdersQuery();
  useEffect(() => onAudioChange(() => setM(isMuted())), []);
  useEffect(() => {
    const on = () => setFs(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);
  const toggleFs = () => {
    const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
    p?.catch?.(() => {}); // fullscreen can be refused by the browser
  };
  const navCls = ({ isActive }) => clsx('inline-flex h-10 items-center gap-2 rounded-ctl px-3 text-sm font-medium', isActive ? 'bg-saroy-gold/15 text-saroy-gold' : 'text-saroy-muted hover:text-saroy-cream');
  const stats = pts?.stats;

  return (
    <div className="flex min-h-screen flex-col bg-saroy-black">
      <OfflineBanner />
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-saroy-line bg-saroy-coal/70 px-4 py-3 backdrop-blur lg:px-6">
        <div className="flex items-center gap-4">
          <Logo size="sm" to="/oshxona" line={false} />
          <span className="hidden text-sm text-saroy-muted sm:inline">Oshpaz: <b className="text-saroy-cream">{user?.fullName}</b></span>
        </div>
        <nav className="flex items-center gap-1" aria-label="Oshxona menyusi">
          <NavLink to="/oshxona" end className={navCls}><LayoutGrid className="h-4 w-4" />Navbat</NavLink>
          <NavLink to="/oshxona/stop-list" className={navCls}><ListX className="h-4 w-4" />Stop-list</NavLink>
          <NavLink to="/oshxona/statistika" className={navCls}><BarChart3 className="h-4 w-4" />Statistika</NavLink>
        </nav>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-white/5 px-3 py-1.5 tabular">Bugun: {pts?.stats ? stats.orders : 0} ta · O'rtacha {stats?.avgTime ? Math.round(stats.avgTime) : '—'} daq · <span className={(pts?.todayPoints ?? 0) >= 0 ? 'text-[#8BC497]' : 'text-[#E58C76]'}>{(pts?.todayPoints ?? 0) >= 0 ? '+' : ''}{pts?.todayPoints ?? 0} ball</span></span>
          <button type="button" onClick={() => { unlockAudio(); setMuted(!muted); }} className="inline-flex h-10 items-center gap-2 rounded-ctl border border-saroy-line px-3 text-sm hover:border-saroy-gold/50" aria-pressed={!muted}>
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-saroy-gold" />}{muted ? "Ovoz o'chiq" : 'Ovoz yoqilgan'}
          </button>
          <button type="button" onClick={toggleFs} className="inline-flex h-10 w-10 items-center justify-center rounded-ctl border border-saroy-line hover:border-saroy-gold/50" aria-label={fs ? "To'liq ekrandan chiqish" : "To'liq ekran"}>
            {fs ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
          </button>
          <ConnectionDot showLabel={false} />
          <LiveClock compact />
          <NotificationBell />
          <UserMenu />
        </div>
      </header>
      <main id="main" className="flex-1 p-3 lg:p-5">
        <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
      </main>
      <SoundPill />
    </div>
  );
}
