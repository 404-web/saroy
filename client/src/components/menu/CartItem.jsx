import { useDispatch } from 'react-redux';
import { X } from 'lucide-react';
import SmartImage from '../media/SmartImage';
import Stepper from '../ui/Stepper';
import Price from '../ui/Price';
import { removeItem, setQuantity } from '../../features/cart/cartSlice';
import { uz } from '../../locales/uz';

export default function CartItem({ item }) {
  const dispatch = useDispatch();
  return (
    <li className="flex gap-3 border-b border-saroy-line/70 py-3">
      <SmartImage src={item.imageUrl} alt={item.name} className="h-16 w-16 shrink-0 rounded-ctl" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <span className="font-medium leading-tight">{item.name}</span>
          <button type="button" onClick={() => dispatch(removeItem(item.key))} aria-label={`${item.name} — ${uz.cart.remove}`} className="rounded p-1 text-saroy-muted hover:text-saroy-terra"><X className="h-4 w-4" /></button>
        </div>
        {item.note && <span className="text-xs italic text-saroy-amber">{item.note}</span>}
        <div className="flex items-center justify-between">
          <Stepper size="sm" value={item.quantity} onChange={(q) => dispatch(setQuantity({ key: item.key, quantity: q }))} />
          <Price value={item.price * item.quantity} />
        </div>
      </div>
    </li>
  );
}
