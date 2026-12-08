import clsx from 'clsx';
import { useCountdown } from '../../hooks/useCountdown';
import { mmss } from '../../utils/formatDate';

// Elapsed timer: cream → amber at warnAt × target → terra + blink when late.
export default function Timer({ start, targetMinutes, warnAt = 0.8, className, big }) {
  const { elapsed, state } = useCountdown(start, targetMinutes, warnAt);
  return (
    <span
      className={clsx(
        'tabular font-semibold',
        big ? 'text-2xl' : 'text-sm',
        state === 'ok' && 'text-saroy-cream',
        state === 'warn' && 'text-saroy-amber',
        state === 'late' && 'animate-blink text-saroy-terra',
        className,
      )}
      aria-label={`O'tgan vaqt ${mmss(elapsed)}`}
    >
      {mmss(elapsed)}
    </span>
  );
}
