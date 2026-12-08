import { Check } from 'lucide-react';
import clsx from 'clsx';
import { STATUS_META } from '../../utils/statusMeta';
import { formatTime } from '../../utils/formatDate';
import { uz } from '../../locales/uz';

const STEPS = [
  { status: 'CONFIRMED', at: (o) => o.confirmedAt },
  { status: 'IN_KITCHEN', at: (o) => o.sentToKitchenAt },
  { status: 'COOKING', at: (o) => o.cookingStartedAt },
  { status: 'READY', at: (o) => o.readyAt },
  { status: 'SERVED', at: (o) => o.servedAt },
  { status: 'PAID', at: (o) => (o.status === 'PAID' ? o.paidAt : null) },
];
const ORDER = ['NEW', 'CONFIRMED', 'IN_KITCHEN', 'COOKING', 'READY', 'SERVED', 'PAID'];

export default function OrderTracker({ order }) {
  const idx = ORDER.indexOf(order.status);
  return (
    <ol className="flex flex-col gap-0 md:flex-row md:items-start md:justify-between">
      {STEPS.map((s, i) => {
        const stepIdx = ORDER.indexOf(s.status);
        const done = idx >= stepIdx;
        const current = idx >= 0 && !done && stepIdx === idx + 1;
        const Icon = STATUS_META[s.status].icon;
        const t = s.at(order);
        return (
          <li key={s.status} className="relative flex flex-1 gap-4 pb-6 md:flex-col md:items-center md:pb-0 md:text-center">
            {i < STEPS.length - 1 && (
              <span className={clsx('absolute left-[19px] top-10 h-[calc(100%-40px)] w-0.5 md:left-[calc(50%+24px)] md:top-[19px] md:h-0.5 md:w-[calc(100%-48px)]', done ? 'bg-saroy-gold' : 'bg-saroy-line')} aria-hidden />
            )}
            <span className={clsx(
              'relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition',
              done ? 'border-saroy-gold bg-saroy-gold text-saroy-black' : current ? 'animate-pulse-gold border-saroy-gold bg-saroy-black text-saroy-gold' : 'border-saroy-line bg-saroy-coal text-saroy-muted',
            )}>
              {done ? <Check className="h-5 w-5" aria-hidden /> : <Icon className="h-5 w-5" aria-hidden />}
            </span>
            <div className="flex flex-col pt-1.5 md:pt-3">
              <span className={clsx('text-sm font-semibold', done || current ? 'text-saroy-cream' : 'text-saroy-muted')}>{uz.order.steps[i]}</span>
              <span className="text-xs text-saroy-muted tabular">{t ? formatTime(t) : current ? 'Jarayonda…' : ''}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
