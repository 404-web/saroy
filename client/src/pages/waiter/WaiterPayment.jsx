import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import Tabs from '../../components/ui/Tabs';
import Button from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';
import ErrorState from '../../components/ui/ErrorState';
import CashPaymentForm from '../../components/payment/CashPaymentForm';
import CardPaymentForm from '../../components/payment/CardPaymentForm';
import PaymentSuccess from '../../components/payment/PaymentSuccess';
import OrderItemsList from '../../components/orders/OrderItemsList';
import { useOrderQuery } from '../../features/orders/ordersApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { placeLabel } from '../../utils/statusMeta';
import { errMsg } from '../../app/api';

export default function WaiterPayment() {
  const { orderId } = useParams();
  const { data: o, isLoading, isError, error, refetch } = useOrderQuery(Number(orderId));
  useDocumentTitle("To'lov");
  const [tab, setTab] = useState('cash');
  const [done, setDone] = useState(null);
  if (isLoading) return <Skeleton className="h-96" />;
  if (isError) return <ErrorState onRetry={refetch} message={errMsg(error)} />;
  if (done || o.payment) {
    return <PaymentSuccess payment={done?.payment ?? o.payment} orderId={o.id} extra={<Link to="/afitsant"><Button variant="secondary">Buyurtmalarga qaytish</Button></Link>} />;
  }
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Link to="/afitsant" aria-label="Orqaga" className="rounded-ctl p-2 hover:bg-white/5"><ChevronLeft className="h-6 w-6" /></Link>
        <div><h1 className="font-display text-h3">{o.code}</h1><p className="text-sm text-saroy-muted">{placeLabel(o)}</p></div>
      </div>
      <details className="card p-4"><summary className="cursor-pointer text-sm text-saroy-muted">Buyurtma tarkibi ({o.items.length} ta)</summary><div className="mt-3"><OrderItemsList items={o.items} /></div></details>
      {o.status !== 'SERVED' && <p className="rounded-ctl border border-saroy-amber/40 bg-saroy-amber/10 p-3 text-sm text-[#F0B475]">Naqd to'lov faqat taom yetkazilgandan keyin. Karta bilan oldindan to'lash mumkin.</p>}
      <Tabs size="lg" value={tab} onChange={setTab} tabs={[{ value: 'cash', label: 'Naqd' }, { value: 'card', label: 'Karta' }]} />
      {tab === 'cash' ? <CashPaymentForm order={o} onSuccess={setDone} /> : <CardPaymentForm order={o} onSuccess={setDone} />}
    </div>
  );
}
