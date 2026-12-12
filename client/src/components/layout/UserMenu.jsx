import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CalendarClock, ChevronDown, LayoutDashboard, LogOut, Receipt, User } from 'lucide-react';
import Avatar from '../ui/Avatar';
import { useLogoutMutation } from '../../features/auth/authApi';
import { roleHome } from '../../utils/roleHome';
import { uz } from '../../locales/uz';

export default function UserMenu() {
  const user = useSelector((s) => s.auth.user);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const [logout] = useLogoutMutation();

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);

  if (!user) return null;
  const items = user.role === 'CUSTOMER'
    ? [{ to: '/buyurtmalarim', label: uz.nav.myOrders, icon: Receipt }, { to: '/bronlarim', label: uz.nav.myBookings, icon: CalendarClock }, { to: '/profil', label: uz.nav.profile, icon: User }]
    : [{ to: roleHome(user.role), label: uz.nav.myPanel, icon: LayoutDashboard }];

  const onLogout = async () => { setOpen(false); await logout(); navigate('/'); };

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="menu" className="flex items-center gap-2 rounded-ctl p-1 pr-2 hover:bg-white/5">
        <Avatar name={user.fullName} src={user.avatarUrl} size="sm" />
        <span className="hidden max-w-[140px] truncate text-sm font-medium lg:block">{user.fullName}</span>
        <ChevronDown className="h-4 w-4 text-saroy-muted" aria-hidden />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-card border border-saroy-line bg-saroy-coal py-2 shadow-card">
          <div className="border-b border-saroy-line px-4 pb-3 pt-1">
            <div className="truncate font-semibold">{user.fullName}</div>
            <div className="text-xs text-saroy-gold">{uz.roles[user.role]}</div>
          </div>
          {items.map((i) => (
            <Link key={i.to} to={i.to} role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-white/5">
              <i.icon className="h-4 w-4 text-saroy-muted" aria-hidden /> {i.label}
            </Link>
          ))}
          <button type="button" role="menuitem" onClick={onLogout} className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-[#E58C76] hover:bg-white/5">
            <LogOut className="h-4 w-4" aria-hidden /> {uz.nav.logout}
          </button>
        </div>
      )}
    </div>
  );
}
