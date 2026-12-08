import { motion } from 'framer-motion';
import { Clock, ShoppingBag, Utensils } from 'lucide-react';
import clsx from 'clsx';
import StatusBadge from '../ui/StatusBadge';
import Avatar from '../ui/Avatar';
import Price from '../ui/Price';
import OrderItemsList from './OrderItemsList';
import { useNow } from '../../hooks/useNow';
import { timeAgo } from '../../utils/formatDate';
import { placeLabel } from '../../utils/statusMeta';

// Generic order card (manager kanban, waiter list). `late` adds the terra left border.
export default function OrderCard({ order, onClick, actions, header, late, maxItems = 4, className, showStatus = true }) {
  const now = useNow(30000);
  const TypeIcon = order.type === 'DINE_IN' ? Utensils : ShoppingBag;
  const items = order.items.slice(0, maxItems);
  const more = order.items.length - items.length;
  return (
    <motion.article
      layout
      layoutId={`order-${order.id}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.25 }}
      className={clsx('card flex flex-col gap-3 p-4', late && 'border-l-4 border-l-saroy-terra', onClick && 'cursor-pointer hover:border-saroy-gold/40', className)}
      onClick={onClick}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onClick(); } : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={`Buyurtma ${order.code}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col">
          <span className="font-display text-xl tabular">{order.code}</span>
          <span className="flex flex-wrap items-center gap-x-1.5 whitespace-nowrap text-sm text-saroy-muted">
            <TypeIcon className="h-4 w-4" aria-hidden />{placeLabel(order)}
            {order.guestName && <span>· {order.guestName}</span>}
          </span>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          {header ?? (showStatus && <StatusBadge status={order.status} />)}
          <span className="flex items-center gap-1 text-xs text-saroy-muted"><Clock className="h-3.5 w-3.5" aria-hidden />{timeAgo(order.createdAt, now)}</span>
        </div>
      </div>
      <OrderItemsList items={items} withPrices={false} />
      {more > 0 && <span className="text-xs text-saroy-muted">+ yana {more} ta taom</span>}
      {order.note && <p className="rounded-lg bg-saroy-amber/10 px-3 py-2 text-xs italic text-saroy-amber">{order.note}</p>}
      <div className="flex items-center justify-between gap-2 border-t border-saroy-line pt-3">
        <Price value={order.total} />
        {order.waiter && (
          <span className="flex items-center gap-1.5 text-xs text-saroy-muted"><Avatar name={order.waiter.fullName} src={order.waiter.avatarUrl} size="xs" />{order.waiter.fullName.split(' ')[0]}</span>
        )}
      </div>
      {actions && <div className="flex flex-col gap-2" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>{actions}</div>}
    </motion.article>
  );
}
