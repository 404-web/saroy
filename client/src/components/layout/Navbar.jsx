import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Menu as MenuIcon, ShoppingBag, X } from 'lucide-react';
import clsx from 'clsx';
import Logo from './Logo';
import UserMenu from './UserMenu';
import Button from '../ui/Button';
import IconButton from '../ui/IconButton';
import { cartCount, openDrawer } from '../../features/cart/cartSlice';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { M } from '../../utils/media';
import { uz } from '../../locales/uz';

const links = [
  { to: '/', label: uz.nav.home, end: true },
  { to: '/menyu', label: uz.nav.menu },
  { to: '/bron', label: uz.nav.booking },
  { to: '/#biz-haqimizda', label: uz.nav.about, hash: true },
  { to: '/ish-orinlari', label: uz.nav.careers },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const user = useSelector((s) => s.auth.user);
  const count = useSelector(cartCount);
  const dispatch = useDispatch();
  const location = useLocation();
  const desktop = useMediaQuery('(min-width: 768px)');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  const openCart = () => (desktop ? dispatch(openDrawer()) : null);
  const linkCls = ({ isActive }) => clsx('relative py-2 text-sm font-medium transition hover:text-saroy-gold', isActive ? 'text-saroy-gold' : 'text-saroy-cream/90');

  return (
    <header className={clsx('fixed inset-x-0 top-0 z-50 transition-all duration-300', scrolled || open ? 'bg-saroy-black/80 shadow-card backdrop-blur-xl' : 'bg-transparent')}>
      <nav className="container-x flex h-[72px] items-center justify-between gap-4" aria-label="Asosiy menyu">
        <Logo size="sm" />
        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (l.hash
            ? <a key={l.to} href={l.to} className="py-2 text-sm font-medium text-saroy-cream/90 transition hover:text-saroy-gold">{l.label}</a>
            : <NavLink key={l.to} to={l.to} end={l.end} className={linkCls}>{l.label}</NavLink>))}
        </div>
        <div className="flex items-center gap-2">
          {desktop
            ? <IconButton icon={ShoppingBag} label={uz.nav.cart} badge={count} onClick={openCart} />
            : <Link to="/savat" aria-label={uz.nav.cart} className="relative inline-flex h-11 w-11 items-center justify-center rounded-ctl hover:bg-white/5"><ShoppingBag className="h-5 w-5" />{count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-saroy-gold px-1 text-[11px] font-bold text-saroy-black">{count}</span>}</Link>}
          {user ? <UserMenu /> : <Link to="/kirish" className="hidden sm:block"><Button size="sm">{uz.nav.login}</Button></Link>}
          <IconButton className="md:hidden" icon={open ? X : MenuIcon} label={open ? uz.nav.closeMenu : uz.nav.openMenu} onClick={() => setOpen((v) => !v)} aria-expanded={open} />
        </div>
      </nav>
      {open && (
        <div className="fixed inset-0 top-[72px] z-40 md:hidden">
          <img src={M.ui('interior-2')} alt="" className="absolute inset-0 h-full w-full object-cover" aria-hidden />
          <div className="absolute inset-0 bg-saroy-black/90" />
          <div className="relative flex h-full flex-col gap-2 px-6 py-8">
            {links.map((l) => (l.hash
              ? <a key={l.to} href={l.to} className="border-b border-saroy-line py-4 font-display text-h3">{l.label}</a>
              : <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => clsx('border-b border-saroy-line py-4 font-display text-h3', isActive && 'text-saroy-gold')}>{l.label}</NavLink>))}
            {!user && <Link to="/kirish" className="mt-6"><Button size="lg" full>{uz.nav.login}</Button></Link>}
          </div>
        </div>
      )}
    </header>
  );
}
