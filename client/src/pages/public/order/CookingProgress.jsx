import { useNow } from '../../../hooks/useNow';
import { uz } from '../../../locales/uz';

export default function CookingProgress({ order }) {
  const now = useNow(5000);
  const total = order.targetMinutes * 60000;
  const elapsed = now - new Date(order.cookingStartedAt).getTime();
  const p = Math.min(1, elapsed / total);
  const left = Math.max(0, Math.ceil((total - elapsed) / 60000));
  return (
    <div className="mt-6 flex flex-col gap-2">
      <div className="h-2.5 overflow-hidden rounded-full bg-saroy-line" role="progressbar" aria-valuenow={Math.round(p * 100)} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-gradient-to-r from-saroy-amber to-saroy-gold transition-all duration-1000" style={{ width: `${p * 100}%` }} />
      </div>
      <p className="text-sm text-saroy-muted">{left > 0 ? uz.order.left(left) : uz.order.almost}</p>
    </div>
  );
}
