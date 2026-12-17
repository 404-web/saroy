import clsx from 'clsx';
import { HandHeart } from 'lucide-react';
import { formatSum } from '../../utils/formatSum';

const PERCENTS = [0, 5, 10, 15];
// Same rounding as money on the server: to 100 so'm.
export const tipFor = (total, percent) => Math.round((total * percent) / 100 / 100) * 100;

// Tip for the waiter: 0 / 5 / 10 / 15 % of the bill. It goes to the waiter, not to the restaurant.
export default function TipPicker({ total, value, onChange, waiterName }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 flex items-center gap-2 text-sm font-medium">
        <HandHeart className="h-4 w-4 text-saroy-gold" aria-hidden />
        Choy puli{waiterName ? ` — ${waiterName}ga` : ''}
      </legend>
      <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Choy puli foizi">
        {PERCENTS.map((p) => {
          const amount = tipFor(total, p);
          const active = value === amount;
          return (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(amount)}
              className={clsx(
                'flex flex-col items-center rounded-ctl border px-2 py-2 text-sm transition-colors',
                active ? 'border-saroy-gold bg-saroy-gold/10 text-saroy-gold' : 'border-saroy-line text-saroy-cream hover:border-saroy-gold/50',
              )}
            >
              <span className="font-semibold">{p === 0 ? "Yo'q" : `${p}%`}</span>
              {p > 0 && <span className="text-xs text-saroy-muted tabular">{formatSum(amount)}</span>}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
