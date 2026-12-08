import clsx from 'clsx';
import SmartImage from '../media/SmartImage';
import { formatSum } from '../../utils/formatSum';

export default function OrderItemsList({ items, withImages = false, withPrices = true, big = false }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((it) => (
        <li key={it.id} className="flex items-start gap-3">
          {withImages && <SmartImage src={it.menuItem.imageUrl} alt={it.menuItem.name} className="h-12 w-12 shrink-0 rounded-lg" />}
          <div className="min-w-0 flex-1">
            <div className={clsx('leading-snug', big ? 'text-xl font-bold' : 'text-sm')}>
              <span className="tabular text-saroy-gold">{it.quantity} ×</span> {it.menuItem.name}
            </div>
            {it.note && <div className={clsx('italic text-saroy-amber', big ? 'text-base' : 'text-xs')}>{it.note}</div>}
          </div>
          {withPrices && <span className="shrink-0 text-sm tabular text-saroy-muted">{formatSum(it.unitPrice * it.quantity)}</span>}
        </li>
      ))}
    </ul>
  );
}
