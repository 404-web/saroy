import { useEffect, useRef, useState } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import clsx from 'clsx';
import { useReducedMotion } from '../../hooks/useReducedMotion';

// Counts up to `value` in 800 ms.
export function useCountUp(value, duration = 800) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? value : 0);
  const from = useRef(0);
  useEffect(() => {
    if (reduce || typeof value !== 'number') { setV(value); return undefined; }
    const start = performance.now();
    const a = from.current;
    let raf;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - (1 - p) ** 3;
      setV(a + (value - a) * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration, reduce]);
  return v;
}

export default function StatCard({ icon: Icon, label, value, format = (x) => Math.round(x), trend, invertTrend, hint = "o'tgan davrga nisbatan", className }) {
  const shown = useCountUp(Number(value) || 0);
  const good = trend == null ? null : invertTrend ? trend <= 0 : trend >= 0;
  return (
    <div className={clsx('card flex flex-col gap-3 p-5', className)}>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-saroy-gold/15 text-saroy-gold">{Icon && <Icon className="h-5 w-5" aria-hidden />}</span>
        <span className="text-sm text-saroy-muted">{label}</span>
      </div>
      <div className="font-display text-[28px] leading-9 tabular text-saroy-cream">{value == null ? '—' : format(shown)}</div>
      {trend != null && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className={clsx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold', good ? 'bg-saroy-olive/20 text-[#8BC497]' : 'bg-saroy-terra/20 text-[#E58C76]')}>
            {trend >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            {trend > 0 ? '+' : trend < 0 ? '−' : ''}{Math.abs(trend)}%
          </span>
          <span className="text-saroy-muted">{hint}</span>
        </div>
      )}
    </div>
  );
}
