import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import KitchenCard from '../../components/orders/KitchenCard';
import ErrorState from '../../components/ui/ErrorState';
import { SkeletonList } from '../../components/ui/Skeleton';
import { useActiveOrdersQuery } from '../../features/orders/ordersApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

const COLS = [
  { key: 'IN_KITCHEN', title: 'Navbatda', tone: 'text-[#B9A3DC]' },
  { key: 'COOKING', title: 'Tayyorlanmoqda', tone: 'text-[#F0B475]' },
  { key: 'READY', title: 'Tayyor', tone: 'text-[#8BC497]' },
];

export default function KitchenBoard() {
  useDocumentTitle('Oshxona');
  const { data = [], isLoading, isError, refetch } = useActiveOrdersQuery(undefined, { pollingInterval: 0 });
  const [flash, setFlash] = useState(false);
  const prevQueue = useRef(null);
  const queue = data.filter((o) => o.status === 'IN_KITCHEN');

  // Flash the first column when a new order arrives.
  useEffect(() => {
    if (prevQueue.current !== null && queue.length > prevQueue.current) {
      setFlash(true);
      const t = setTimeout(() => setFlash(false), 3000);
      prevQueue.current = queue.length;
      return () => clearTimeout(t);
    }
    prevQueue.current = queue.length;
    return undefined;
  }, [queue.length]);

  if (isError) return <ErrorState onRetry={refetch} />;
  const byCol = (key) => data
    .filter((o) => (key === 'READY' ? ['READY', 'SERVED', 'PAID'].includes(o.status) : o.status === key))
    .sort((a, b) => new Date(a.sentToKitchenAt ?? a.createdAt) - new Date(b.sentToKitchenAt ?? b.createdAt));

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
      {COLS.map((c) => {
        const list = byCol(c.key);
        return (
          <section key={c.key} className={clsx('flex min-w-0 flex-1 flex-col gap-3 rounded-card border border-saroy-line bg-saroy-coal/40 p-3', c.key === 'IN_KITCHEN' && flash && 'animate-flash')} aria-label={c.title}>
            <header className="flex items-center justify-between px-1">
              <h2 className={clsx('font-display text-h3', c.tone)}>{c.title}</h2>
              <span className="flex h-9 min-w-9 items-center justify-center rounded-full bg-white/10 px-2 text-lg font-bold tabular">{list.length}</span>
            </header>
            {isLoading ? <SkeletonList rows={2} className="h-56" /> : (
              <div className="flex flex-col gap-3">
                <AnimatePresence initial={false}>
                  {list.map((o) => <KitchenCard key={o.id} order={o} faded={o.status !== 'READY' && c.key === 'READY'} />)}
                </AnimatePresence>
                {!list.length && <p className="py-10 text-center text-saroy-muted">Bo'sh</p>}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
