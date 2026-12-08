import { AnimatePresence, motion } from 'framer-motion';
import { HandPlatter } from 'lucide-react';
import clsx from 'clsx';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonList } from '../../components/ui/Skeleton';
import OrderItemsList from '../../components/orders/OrderItemsList';
import { useActiveOrdersQuery } from '../../features/orders/ordersApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useNow } from '../../hooks/useNow';
import { mmss } from '../../utils/formatDate';
import { useServe } from './useWaiterActions';

export default function WaiterReady() {
  useDocumentTitle('Tayyor buyurtmalar');
  const { data = [], isLoading } = useActiveOrdersQuery();
  const now = useNow(1000);
  const { serve, servingId } = useServe();
  const ready = data.filter((o) => o.status === 'READY').sort((a, b) => new Date(a.readyAt) - new Date(b.readyAt));
  if (isLoading) return <SkeletonList rows={2} className="h-64" />;
  if (!ready.length) return <EmptyState title="Tayyor taom yo'q" text="Oshpaz taomni tayyorlaganda shu yerda katta karta paydo bo'ladi va telefon ovoz chiqaradi." compact />;
  return (
    <div className="flex flex-col gap-4">
      <AnimatePresence initial={false}>
        {ready.map((o) => {
          const waited = now - new Date(o.readyAt).getTime();
          const late = waited > 7 * 60000;
          return (
            <motion.article key={o.id} layout initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 60 }} className={clsx('card flex flex-col gap-4 border-2 p-5', late ? 'border-saroy-terra' : 'border-saroy-olive/60')}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-display text-[64px] leading-none text-saroy-gold">{o.table ? o.table.number : '—'}</div>
                  <div className="text-sm text-saroy-muted">{o.table ? `${o.table.zone} · stol` : 'Olib ketish'} · {o.code}</div>
                </div>
                <div className="text-right">
                  <div className={clsx('font-display text-3xl tabular', late ? 'animate-blink text-saroy-terra' : 'text-[#8BC497]')}>{mmss(waited)}</div>
                  <div className="text-xs text-saroy-muted">tayyor bo'lganiga</div>
                </div>
              </div>
              <OrderItemsList items={o.items} withPrices={false} big />
              <Button size="xl" variant="success" icon={HandPlatter} full loading={servingId === o.id} onClick={() => serve(o)}>Yetkazildi</Button>
            </motion.article>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
