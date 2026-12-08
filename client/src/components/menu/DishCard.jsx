import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Clock, Flame, Leaf, ShoppingBag, Sparkles } from 'lucide-react';
import clsx from 'clsx';
import SmartImage from '../media/SmartImage';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Stepper from '../ui/Stepper';
import Price from '../ui/Price';
import { addItem, setQuantity } from '../../features/cart/cartSlice';
import { uz } from '../../locales/uz';

export default function DishCard({ dish, onOpen, index = 0 }) {
  const dispatch = useDispatch();
  const line = useSelector((s) => s.cart.items.find((i) => i.key === `${dish.id}:`));
  const off = !dish.isAvailable;
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.04 }}
      className={clsx('card group flex flex-col overflow-hidden', off && 'opacity-80')}
    >
      <button type="button" onClick={() => onOpen?.(dish)} className="relative block aspect-[4/3] w-full text-left" aria-label={`${dish.name} — batafsil`}>
        <SmartImage src={dish.imageUrl} alt={dish.name} className="h-full w-full" grayscale={off} hoverZoom={!off} width={1200} height={900} />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {dish.isPopular && <Badge tone="dark" icon={Sparkles} className="!text-saroy-goldLt">{uz.menu.popularBadge}</Badge>}
          {dish.isSpicy && <Badge tone="dark" icon={Flame} className="!text-[#F0A07F]">{uz.menu.spicy}</Badge>}
          {dish.isVegetarian && <Badge tone="dark" icon={Leaf} className="!text-[#9CD3A8]">{uz.menu.vegetarian}</Badge>}
        </div>
        <Badge tone="dark" icon={Clock} className="absolute right-3 top-3">{uz.menu.prep(dish.prepMinutes)}</Badge>
        {off && <div className="absolute inset-x-0 bottom-5 bg-saroy-terra/90 py-1.5 text-center text-sm font-semibold uppercase tracking-wider text-white">{uz.menu.unavailable}</div>}
      </button>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <button type="button" onClick={() => onOpen?.(dish)} className="text-left font-display text-h4 leading-tight hover:text-saroy-goldLt">{dish.name}</button>
        <p className="line-clamp-2 text-sm text-saroy-muted">{dish.description}</p>
        <p className="text-xs text-saroy-muted/80">{dish.weight}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <Price value={dish.price} className="text-lg" />
          {line ? (
            <Stepper size="sm" value={line.quantity} onChange={(q) => dispatch(setQuantity({ key: line.key, quantity: q }))} />
          ) : (
            <Button size="sm" icon={ShoppingBag} disabled={off} onClick={() => dispatch(addItem({ item: dish }))}>{uz.menu.addToCart}</Button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
