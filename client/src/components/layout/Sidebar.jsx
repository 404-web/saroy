import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ChevronsLeft, ChevronsRight, LogOut } from 'lucide-react';
import clsx from 'clsx';
import Logo, { Star8 } from './Logo';
import Avatar from '../ui/Avatar';
import { useLogoutMutation } from '../../features/auth/authApi';
import { uz } from '../../locales/uz';

// items: [{ to, label, icon, end?, badge?, children? }]
export default function Sidebar({ items, collapsed, onToggle, onNavigate }) {
  const user = useSelector((s) => s.auth.user);
  const [logout] = useLogoutMutation();
  const navigate = useNavigate();
  const onLogout = async () => { await logout(); navigate('/kirish'); };

  return (
    <aside className={clsx('ornament-bg flex h-full flex-col border-r border-saroy-line bg-saroy-coal transition-[width] duration-200', collapsed ? 'w-[76px]' : 'w-[264px]')}>
      <div className={clsx('flex h-[72px] items-center border-b border-saroy-line', collapsed ? 'justify-center' : 'justify-between px-5')}>
        {collapsed ? <Star8 className="h-7 w-7 text-saroy-gold" /> : <Logo size="sm" />}
      </div>
      {!collapsed && (
        <div className="px-5 pt-4">
          <span className="inline-flex rounded-full border border-saroy-gold/40 bg-saroy-gold/10 px-3 py-1 text-xs font-semibold text-saroy-gold">{uz.roles[user?.role]}</span>
        </div>
      )}
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Panel menyusi">
        <ul className="flex flex-col gap-1">
          {items.map((it) => (
            <li key={it.to + it.label}>
              {it.section && !collapsed && <div className="px-3 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-saroy-muted/70">{it.section}</div>}
              <NavLink
                to={it.to}
                end={it.end}
                onClick={onNavigate}
                title={collapsed ? it.label : undefined}
                className={({ isActive }) => clsx(
                  'group flex h-11 items-center gap-3 rounded-ctl px-3 text-sm font-medium transition',
                  collapsed && 'justify-center px-0',
                  isActive ? 'bg-saroy-gold/15 text-saroy-gold' : 'text-saroy-cream/80 hover:bg-white/5 hover:text-saroy-cream',
                  it.indent && !collapsed && 'pl-9',
                )}
              >
                <it.icon className="h-5 w-5 shrink-0" aria-hidden />
                {!collapsed && <span className="flex-1 truncate">{it.label}</span>}
                {it.badge > 0 && (
                  <span className={clsx('flex h-5 min-w-5 items-center justify-center rounded-full bg-saroy-gold px-1.5 text-[11px] font-bold text-saroy-black tabular', collapsed && 'absolute ml-7 -mt-6')}>{it.badge}</span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-t border-saroy-line p-3">
        <div className={clsx('flex items-center gap-3 rounded-ctl p-2', collapsed && 'justify-center')}>
          <Avatar name={user?.fullName} src={user?.avatarUrl} size="sm" />
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{user?.fullName}</div>
              <div className="text-xs text-saroy-muted">{uz.roles[user?.role]}</div>
            </div>
          )}
        </div>
        <div className={clsx('mt-1 flex gap-1', collapsed ? 'flex-col items-center' : 'items-center')}>
          <button type="button" onClick={onLogout} className={clsx('flex h-10 items-center gap-2 rounded-ctl px-3 text-sm text-[#E58C76] hover:bg-white/5', !collapsed && 'flex-1')} aria-label={uz.nav.logout}>
            <LogOut className="h-4 w-4" aria-hidden /> {!collapsed && uz.nav.logout}
          </button>
          {onToggle && (
            <button type="button" onClick={onToggle} className="hidden h-10 w-10 items-center justify-center rounded-ctl text-saroy-muted hover:bg-white/5 lg:flex" aria-label={collapsed ? uz.staff.expand : uz.staff.collapse}>
              {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
