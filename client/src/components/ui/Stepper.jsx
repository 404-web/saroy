import { Minus, Plus } from 'lucide-react';
import clsx from 'clsx';

export default function Stepper({ value, onChange, min = 0, max = 50, size = 'md', label = 'Miqdor' }) {
  const h = size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12' : 'h-10';
  const w = size === 'sm' ? 'w-8' : size === 'lg' ? 'w-12' : 'w-10';
  return (
    <div className={clsx('inline-flex items-center rounded-ctl border border-saroy-gold/50 bg-saroy-wood', h)} role="group" aria-label={label}>
      <button type="button" className={clsx('flex h-full items-center justify-center text-saroy-gold hover:bg-white/5 disabled:opacity-40', w)} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Kamaytirish">
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-8 text-center font-semibold tabular" aria-live="polite">{value}</span>
      <button type="button" className={clsx('flex h-full items-center justify-center text-saroy-gold hover:bg-white/5 disabled:opacity-40', w)} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Ko'paytirish">
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
