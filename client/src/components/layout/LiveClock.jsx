import { useNow } from '../../hooks/useNow';
import { formatClock, formatLongDate } from '../../utils/formatDate';

export default function LiveClock({ compact }) {
  const now = useNow(1000);
  return (
    <div className="flex flex-col items-end leading-tight" aria-label="Toshkent vaqti">
      <span className="font-semibold tabular text-saroy-cream">{formatClock(now)}</span>
      {!compact && <span className="text-xs capitalize text-saroy-muted">{formatLongDate(now)}</span>}
    </div>
  );
}
