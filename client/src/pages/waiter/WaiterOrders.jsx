import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AnimatePresence } from 'framer-motion';
import { HandCoins, HandPlatter } from 'lucide-react';
import OrderCard from '../../components/orders/OrderCard';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import { SkeletonList } from '../../components/ui/Skeleton';
import { useActiveOrdersQuery } from '../../features/orders/ordersApi';
import { useMyPointsQuery } from '../../features/points/pointsApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useServe } from './useWaiterActions';
import { tz } from '../../utils/formatDate';

const PRIORITY = { READY: 0, SERVED: 1, COOKING: 2, IN_KITCHEN: 3, NEW: 4 };
const greet = () => {
  const h = tz(new Date()).hour();
  return h < 11 ? 'Xayrli tong' : h < 17 ? 'Xayrli kun' : 'Xayrli kech';
};

export default function WaiterOrders() {
  useDocumentTitle('Buyurtmalarim');
  const user = useSelector((s) => s.auth.user);
  const { data = [], isLoading, isError, refetch } = useActiveOrdersQuery();
  const { data: pts } = useMyPointsQuery();
  const { serve, servingId } = useServe();
  const list = [...data].sort((a, b) => (PRIORITY[a.status] ?? 9) - (PRIORITY[b.status] ?? 9) || new Date(a.createdAt) - new Date(b.createdAt));

  return (
    <div className="flex flex-col gap-5">
      <div className="card flex items-center justify-between gap-4 p-5">
        <div>
          <p className="text-sm text-saroy-muted">{greet()},</p>
          <h1 className="font-display text-h3">{user.fullName.split(' ')[0]}</h1>
        </div>
        <div className="text-right text-sm">
          <div>Bu oy: <b className="tabular">{pts?.stats?.orders ?? 0}</b> ta buyurtma</div>
          <div className="text-saroy-gold">Bugun <b className="tabular">{(pts?.todayPoints ?? 0) >= 0 ? '+' : ''}{pts?.todayPoints ?? 0}</b> ball</div>
        </div>
      </div>
      {isError ? <ErrorState onRetry={refetch} /> : isLoading ? <SkeletonList rows={3} className="h-48" /> : !list.length ? (
        <EmptyState title="Faol buyurtma yo'q" text="Menejer sizga buyurtma biriktirganda shu yerda paydo bo'ladi." compact />
      ) : (
        <div className="flex flex-col gap-4">
          <AnimatePresence initial={false}>
            {list.map((o) => (
              <OrderCard
                key={o.id}
                order={o}
                late={o.status === 'READY' && Date.now() - new Date(o.readyAt) > 7 * 60000}
                actions={
                  o.status === 'READY' ? <Button size="xl" variant="success" icon={HandPlatter} full loading={servingId === o.id} onClick={() => serve(o)}>Yetkazildi</Button>
                    : o.status === 'SERVED' ? <Link to={`/afitsant/tolov/${o.id}`}><Button size="xl" icon={HandCoins} full>To'lov qabul qilish</Button></Link>
                      : null
                }
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
