import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { Clock, Flame, Leaf, Scale, Sparkles } from 'lucide-react';
import Modal from '../ui/Modal';
import SmartImage from '../media/SmartImage';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Stepper from '../ui/Stepper';
import Textarea from '../ui/Textarea';
import Price from '../ui/Price';
import Skeleton from '../ui/Skeleton';
import { useDishQuery } from '../../features/menu/menuApi';
import { addItem } from '../../features/cart/cartSlice';
import { formatSum } from '../../utils/formatSum';
import { uz } from '../../locales/uz';

export default function DishModal({ dish, onClose, onOpen }) {
  const dispatch = useDispatch();
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');
  const { data, isFetching } = useDishQuery(dish?.slug, { skip: !dish });
  useEffect(() => { setQty(1); setNote(''); }, [dish?.slug]);
  const d = data ?? dish;
  const add = () => {
    dispatch(addItem({ item: d, quantity: qty, note: note.trim() }));
    toast.success(`${d.name} savatga qo'shildi`);
    onClose();
  };
  return (
    <Modal open={Boolean(dish)} onClose={onClose} size="lg" title={d?.name}>
      {d && (
        <div className="flex flex-col gap-5">
          <SmartImage src={d.imageUrl} alt={d.name} className="-mx-6 -mt-5 aspect-[16/10]" grayscale={!d.isAvailable} priority />
          <div className="flex flex-wrap gap-2">
            {d.isPopular && <Badge tone="gold" icon={Sparkles}>{uz.menu.popularBadge}</Badge>}
            {d.isSpicy && <Badge tone="terra" icon={Flame}>{uz.menu.spicy}</Badge>}
            {d.isVegetarian && <Badge tone="olive" icon={Leaf}>{uz.menu.vegetarian}</Badge>}
            <Badge icon={Clock}>{uz.menu.prep(d.prepMinutes)}</Badge>
            {d.weight && <Badge icon={Scale}>{d.weight}</Badge>}
          </div>
          <p className="text-saroy-cream/90">{d.description}</p>
          {d.isAvailable ? (
            <>
              <Textarea label={uz.menu.note} placeholder={uz.menu.notePlaceholder} value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} rows={2} />
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Stepper value={qty} min={1} onChange={setQty} size="lg" />
                <div className="text-right"><div className="text-xs text-saroy-muted">{formatSum(d.price)} × {qty}</div><Price value={d.price * qty} className="text-xl" /></div>
              </div>
              <Button size="lg" full onClick={add}>{uz.menu.addToCartFull}</Button>
            </>
          ) : (
            <div className="rounded-ctl border border-saroy-terra/40 bg-saroy-terra/10 p-4 text-center font-semibold text-[#E58C76]">{uz.menu.unavailable}</div>
          )}
          <div>
            <h3 className="mb-3 font-display text-h4">{uz.menu.together}</h3>
            {isFetching && !data ? <Skeleton className="h-20" /> : (
              <div className="flex flex-col gap-2 sm:flex-row">
                {(data?.suggestions ?? []).map((s) => (
                  <button key={s.id} type="button" onClick={() => onOpen(s)} className="flex flex-1 items-center gap-3 rounded-ctl border border-saroy-line p-2 text-left hover:border-saroy-gold/50">
                    <SmartImage src={s.imageUrl} alt={s.name} className="h-14 w-14 shrink-0 rounded-lg" />
                    <span className="min-w-0"><span className="block truncate text-sm font-medium">{s.name}</span><Price value={s.price} className="text-sm" /></span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
