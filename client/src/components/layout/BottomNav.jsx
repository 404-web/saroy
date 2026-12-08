import { NavLink } from 'react-router-dom';
import clsx from 'clsx';

// items: [{ to, label, icon, end?, badge?, center?, pulse? }]
export default function BottomNav({ items }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-saroy-line bg-saroy-coal/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl" aria-label="Afitsant menyusi">
      <ul className="mx-auto flex h-[68px] max-w-lg items-stretch justify-around">
        {items.map((it) => (
          <li key={it.to} className="flex flex-1 items-center justify-center">
            {it.center ? (
              <NavLink to={it.to} aria-label={it.label} className="-mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-saroy-gold text-saroy-black shadow-gold-glow transition active:scale-95">
                <it.icon className="h-8 w-8" aria-hidden />
              </NavLink>
            ) : (
              <NavLink
                to={it.to}
                end={it.end}
                className={({ isActive }) => clsx('relative flex h-full w-full flex-col items-center justify-center gap-1 text-[11px] font-medium', isActive ? 'text-saroy-gold' : 'text-saroy-muted')}
              >
                <span className="relative">
                  <it.icon className="h-6 w-6" aria-hidden />
                  {it.badge > 0 && (
                    <span className={clsx('absolute -right-2.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-saroy-olive px-1 text-[11px] font-bold text-white', it.pulse && 'animate-pulse-ring')}>{it.badge}</span>
                  )}
                </span>
                {it.label}
              </NavLink>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
