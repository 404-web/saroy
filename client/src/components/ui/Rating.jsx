import { useState } from 'react';
import { Star } from 'lucide-react';
import clsx from 'clsx';

// Read-only when onChange is absent.
export default function Rating({ value = 0, onChange, size = 'md', label = 'Baho' }) {
  const [hover, setHover] = useState(0);
  const s = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-9 w-9' : 'h-5 w-5';
  const shown = hover || value;
  if (!onChange) {
    return (
      <span className="inline-flex items-center gap-0.5" aria-label={`${label}: ${value} / 5`}>
        {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={clsx(s, i <= Math.round(value) ? 'fill-saroy-gold text-saroy-gold' : 'text-saroy-line')} aria-hidden />)}
      </span>
    );
  }
  return (
    <div className="inline-flex gap-1" role="radiogroup" aria-label={label} onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${i} yulduz`}
          onMouseEnter={() => setHover(i)}
          onClick={() => onChange(i)}
          className="rounded p-0.5 transition hover:scale-110"
        >
          <Star className={clsx(s, i <= shown ? 'fill-saroy-gold text-saroy-gold' : 'text-saroy-line')} />
        </button>
      ))}
    </div>
  );
}
