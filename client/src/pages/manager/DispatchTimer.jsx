import clsx from 'clsx';
import { mmss } from '../../utils/formatDate';

// Dispatch timer on NEW cards: amber at 2:00, terra at 5:00.
export default function DispatchTimer({ createdAt, now }) {
  const ms = now - new Date(createdAt).getTime();
  return (
    <span className={clsx('rounded-full px-2.5 py-0.5 text-sm font-bold tabular', ms >= 300000 ? 'animate-blink bg-saroy-terra/20 text-[#E58C76]' : ms >= 120000 ? 'bg-saroy-amber/20 text-[#F0B475]' : 'bg-saroy-gold/15 text-saroy-goldLt')} aria-label={`Kutmoqda ${mmss(ms)}`}>
      {mmss(ms)}
    </span>
  );
}
