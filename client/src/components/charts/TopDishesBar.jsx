import SmartImage from '../media/SmartImage';
import { formatSum } from '../../utils/formatSum';

// Horizontal bars with dish thumbnails (HTML is clearer than SVG here).
export default function TopDishesBar({ data }) {
  const max = Math.max(1, ...data.map((d) => d.qty));
  return (
    <ol className="flex flex-col gap-2.5">
      {data.map((d, i) => (
        <li key={d.id} className="flex items-center gap-3">
          <span className="w-5 text-right text-xs text-saroy-muted tabular">{i + 1}</span>
          <SmartImage src={d.imageUrl} alt={d.name} className="h-9 w-9 shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1">
            <div className="flex justify-between gap-2 text-sm"><span className="truncate">{d.name}</span><span className="shrink-0 tabular text-saroy-muted">{d.qty} ta</span></div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-saroy-line" title={formatSum(d.revenue)}>
              <div className="h-full rounded-full bg-gradient-to-r from-saroy-goldDk to-saroy-gold" style={{ width: `${(d.qty / max) * 100}%` }} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
