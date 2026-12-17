import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { useSettings } from '../../features/settings/settingsApi';

export function Star8({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
      <rect x="6" y="6" width="12" height="12" />
      <rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)" />
      <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

const sizes = {
  sm: { text: 'text-lg', star: 'h-5 w-5', gap: 'gap-2' },
  md: { text: 'text-2xl', star: 'h-7 w-7', gap: 'gap-2.5' },
  lg: { text: 'text-5xl', star: 'h-12 w-12', gap: 'gap-4' },
};

export default function Logo({ size = 'md', to = '/', className, line = true }) {
  const s = sizes[size];
  const { restaurantName } = useSettings();
  const inner = (
    <span className={clsx('inline-flex items-center text-saroy-gold', s.gap, className)}>
      <Star8 className={s.star} />
      <span className="flex flex-col">
        <span className={clsx('font-display font-semibold leading-none tracking-[0.3em]', s.text)}>{restaurantName.toUpperCase()}</span>
        {line && <span className="mt-1.5 h-px w-full bg-gradient-to-r from-saroy-gold via-saroy-gold/60 to-transparent" />}
      </span>
    </span>
  );
  return to ? <Link to={to} aria-label={`${restaurantName} — bosh sahifa`} className="rounded focus-visible:outline-offset-4">{inner}</Link> : inner;
}
