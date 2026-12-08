import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { RotateCcw } from 'lucide-react';
import Tabs from '../../components/ui/Tabs';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import Price from '../../components/ui/Price';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import { SkeletonList } from '../../components/ui/Skeleton';
import SmartImage from '../../components/media/SmartImage';
import { useMyOrdersQuery } from '../../features/orders/ordersApi';
import { useMenuQuery } from '../../features/menu/menuApi';
import { addItem } from '../../features/cart/cartSlice';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { ACTIVE, placeLabel } from '../../utils/statusMeta';
import { formatDateTime } from '../../utils/formatDate';
import { uz } from '../../locales/uz';

export default function MyOrdersPage() {
  useDocumentTitle(uz.myOrders.title);
  const [tab, setTab] = useState('active');
  const { data = [], isLoading, isError, refetch } = useMyOrdersQuery();
  const { data: menu = [] } = useMenuQuery({});
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const active = data.filter((o) => ACTIVE.includes(o.status));
  const history = data.filter((o) => !ACTIVE.includes(o.status));
  const list = tab === 'active' ? active : history;

  const reorder = (o) => {
    let added = 0;
    for (const it of o.items) {
      const m = menu.find((x) => x.id === it.menuItemId);
      if (m?.isAvailable) { dispatch(addItem({ item: m, quantity: it.quantity })); added += 1; }
    }
    if (added) { toast.success(uz.myOrders.added); navigate('/menyu'); } else toast.error('Bu taomlar hozir mavjud emas');
  };

  return (
    <section className="container-x max-w-4xl pb-20 pt-28">
      <h1 className="mb-6 font-display text-h1">{uz.myOrders.title}</h1>
      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'active', label: uz.myOrders.active, count: active.length }, { value: 'history', label: uz.myOrders.history, count: history.length }]} className="mb-6" />
      {isError ? <ErrorState onRetry={refetch} /> : isLoading ? <SkeletonList rows={3} className="h-36" /> : !list.length ? (
        <EmptyState title={uz.myOrders.empty} text={uz.myOrders.emptyText} action={uz.cart.toMenu} onAction={() => navigate('/menyu')} />
      ) : (
        <ul className="flex flex-col gap-4">
          {list.map((o) => (
            <li key={o.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <div className="flex -space-x-3">
                {o.items.slice(0, 3).map((it) => <SmartImage key={it.id} src={it.menuItem.imageUrl} alt={it.menuItem.name} className="h-14 w-14 rounded-full border-2 border-saroy-coal" />)}
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3"><span className="font-display text-xl tabular">{o.code}</span><StatusBadge status={o.status} /></div>
                <p className="text-sm text-saroy-muted">{formatDateTime(o.createdAt)} · {placeLabel(o)} · {o.items.length} ta taom</p>
              </div>
              <Price value={o.total} className="text-lg" />
              <div className="flex gap-2">
                {tab === 'history' && <Button variant="secondary" size="sm" icon={RotateCcw} onClick={() => reorder(o)}>{uz.myOrders.reorder}</Button>}
                <Link to={`/buyurtma/${o.id}`}><Button size="sm">{uz.common.details}</Button></Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
