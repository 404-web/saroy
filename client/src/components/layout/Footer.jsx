import { Link } from 'react-router-dom';
import { Clock, MapPin, Phone } from 'lucide-react';
import Logo from './Logo';
import { uz } from '../../locales/uz';
import { useSettings } from '../../features/settings/settingsApi';

export default function Footer() {
  const s = useSettings();
  return (
    <footer className="ornament-bg border-t border-saroy-line bg-saroy-coal/40">
      <div className="container-x flex flex-col gap-10 py-14 md:flex-row md:justify-between">
        <div className="flex max-w-sm flex-col gap-4">
          <Logo size="md" />
          <p className="font-display text-lg italic text-saroy-goldLt">{s.slogan}</p>
          <p className="text-sm text-saroy-muted">{uz.footer.about}</p>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="caption">{uz.footer.pages}</h2>
          <Link className="text-sm hover:text-saroy-gold" to="/">{uz.nav.home}</Link>
          <Link className="text-sm hover:text-saroy-gold" to="/menyu">{uz.nav.menu}</Link>
          <Link className="text-sm hover:text-saroy-gold" to="/ish-orinlari">{uz.nav.careers}</Link>
          <Link className="text-sm hover:text-saroy-gold" to="/loyiha-haqida">{uz.nav.project}</Link>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="caption">{uz.footer.contact}</h2>
          <p className="flex items-start gap-2 text-sm"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-saroy-gold" aria-hidden />{s.address}</p>
          <a className="flex items-center gap-2 text-sm hover:text-saroy-gold" href={`tel:${s.phone.replace(/[^\d+]/g, '')}`}><Phone className="h-4 w-4 text-saroy-gold" aria-hidden />{s.phone}</a>
          <p className="flex items-center gap-2 text-sm"><Clock className="h-4 w-4 text-saroy-gold" aria-hidden />{uz.brand.hours}</p>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="caption">{uz.footer.follow}</h2>
          <a href="#" aria-disabled="true" onClick={(e) => e.preventDefault()} className="text-sm text-saroy-muted">Instagram</a>
          <a href="#" aria-disabled="true" onClick={(e) => e.preventDefault()} className="text-sm text-saroy-muted">Telegram</a>
        </div>
      </div>
      <div className="border-t border-saroy-line">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-saroy-muted md:flex-row md:items-center md:justify-between">
          <span>{uz.footer.rights}</span>
          <span>{uz.brand.simulation} <Link to="/loyiha-haqida" className="text-saroy-gold hover:underline">{uz.nav.project}</Link></span>
        </div>
      </div>
    </footer>
  );
}
