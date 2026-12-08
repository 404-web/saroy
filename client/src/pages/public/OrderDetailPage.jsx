import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Banknote, ChefHat, CreditCard, Receipt as ReceiptIcon, XCircle } from 'lucide-react';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Textarea from '../../components/ui/Textarea';
import Skeleton from '../../components/ui/Skeleton';
import ErrorState from '../../components/ui/ErrorState';
import OrderTracker from '../../components/orders/OrderTracker';
import OrderItemsList from '../../components/orders/OrderItemsList';
import OrderTotals from '../../components/orders/OrderTotals';
import CardPaymentForm from '../../components/payment/CardPaymentForm';
import PaymentSuccess from '../../components/payment/PaymentSuccess';
import RatingForm from './order/RatingForm';
import CookingProgress from './order/CookingProgress';
import { useCallWaiterMutation, useCancelOrderMutation, useOrderQuery } from '../../features/orders/ordersApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatDateTime } from '../../utils/formatDate';
import { placeLabel } from '../../utils/statusMeta';
import { uz } from '../../locales/uz';

export default function OrderDetailPage() {
  const { id } = useParams();
  const user = useSelector((s) => s.auth.user);
  const { data: o, isLoading, isError, error, refetch } = useOrderQuery(Number(id));
  useDocumentTitle(o ? `Buyurtma ${o.code}` : 'Buyurtma');
  const [cancel, { isLoading: cancelling }] = useCancelOrderMutation();
  const [callWaiter, { isLoading: calling }] = useCallWaiterMutation();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [payOpen, setPayOpen] = useState(false);
  const [paid, setPaid] = useState(null);

  if (isLoading) return <div className="container-x max-w-4xl pt-28"><Skeleton className="h-96" /></div>;
  if (isError) return <div className="container-x pt-28"><ErrorState onRetry={refetch} message={errMsg(error)} /></div>;

  const isOwner = user?.id === o.customerId;
  const canPrepay = isOwner && !o.payment && ['NEW', 'IN_KITCHEN', 'COOKING', 'READY'].includes(o.status);
  const atServed = isOwner && !o.payment && o.status === 'SERVED';

  const doCancel = async () => {
    try { await cancel({ id: o.id, reason }).unwrap(); setCancelOpen(false); toast.success('Buyurtma bekor qilindi'); } catch (e) { toast.error(errMsg(e)); }
  };
  const doCall = async () => {
    try { await callWaiter({ id: o.id }).unwrap(); toast.success(uz.order.cashCalled); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <section className="container-x max-w-5xl pb-20 pt-28">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="caption">Buyurtma</span>
          <h1 className="font-display text-[48px] leading-none tabular">{o.code}</h1>
          <p className="mt-2 text-sm text-saroy-muted">{formatDateTime(o.createdAt)} · {placeLabel(o)}</p>
        </div>
        <StatusBadge status={o.status} size="md" />
      </div>

      {o.status === 'CANCELLED' ? (
        <div className="card mb-6 flex items-center gap-3 border-saroy-terra/40 p-5 text-[#E58C76]"><XCircle className="h-6 w-6" />{uz.order.cancelled}{o.cancelReason ? `: ${o.cancelReason}` : ''}</div>
      ) : (
        <div className="card mb-6 p-6"><OrderTracker order={o} />{o.status === 'COOKING' && <CookingProgress order={o} />}</div>
      )}

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex flex-1 flex-col gap-6">
          {(o.waiter || o.chef) && (
            <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              {o.waiter && <div className="flex flex-1 items-center gap-3"><Avatar name={o.waiter.fullName} src={o.waiter.avatarUrl} size="lg" /><span>{uz.order.servedBy(o.waiter.fullName.split(' ')[0])}</span></div>}
              {o.chef && <div className="flex items-center gap-2 text-sm text-saroy-muted"><ChefHat className="h-5 w-5 text-saroy-gold" />{uz.order.cookedBy(o.chef.fullName)}</div>}
            </div>
          )}
          <div className="card p-5"><h2 className="mb-4 font-display text-h4">Taomlar</h2><OrderItemsList items={o.items} withImages /><div className="mt-5"><OrderTotals order={o} /></div></div>
        </div>
        <aside className="flex flex-col gap-4 lg:w-[340px]">
          {o.payment && <div className="card border-saroy-olive/50 p-5 text-center"><p className="font-semibold text-[#8BC497]">{o.status === 'PAID' ? uz.order.paidNote : uz.order.prepaid}</p><Link to={`/chek/${o.id}`}><Button className="mt-3" variant="secondary" icon={ReceiptIcon} full>{uz.order.receipt}</Button></Link></div>}
          {atServed && (
            <div className="card flex flex-col gap-3 border-saroy-gold/50 p-5">
              <h2 className="font-display text-h4">{uz.order.pay}</h2>
              <Button icon={CreditCard} size="lg" full onClick={() => setPayOpen(true)}>{uz.order.payCard}</Button>
              <Button icon={Banknote} size="lg" variant="secondary" full loading={calling} onClick={doCall}>{uz.order.payCash}</Button>
            </div>
          )}
          {canPrepay && <Button icon={CreditCard} variant="secondary" size="lg" full onClick={() => setPayOpen(true)}>{uz.order.prepay}</Button>}
          {isOwner && o.status === 'NEW' && <Button icon={XCircle} variant="ghost" full className="text-[#E58C76]" onClick={() => setCancelOpen(true)}>{uz.order.cancel}</Button>}
          {isOwner && o.status === 'PAID' && <RatingForm order={o} />}
        </aside>
      </div>

      <ConfirmDialog open={cancelOpen} onClose={() => setCancelOpen(false)} onConfirm={doCancel} loading={cancelling} variant="danger" title={uz.order.cancelTitle} confirmText={uz.order.cancel} confirmDisabled={reason.trim().length < 5}>
        <Textarea label={uz.order.cancelReason} placeholder={uz.order.cancelReasonPh} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} helper="Kamida 5 ta belgi" />
      </ConfirmDialog>
      <Modal open={payOpen} onClose={() => { setPayOpen(false); setPaid(null); }} title={paid ? '' : `${uz.payment.card} · ${o.code}`} size="xl" dismissable={false}>
        {paid ? <PaymentSuccess payment={paid.payment} orderId={o.id} extra={<Button variant="ghost" onClick={() => { setPayOpen(false); setPaid(null); }}>{uz.common.close}</Button>} /> : <CardPaymentForm order={o} onSuccess={setPaid} />}
      </Modal>
    </section>
  );
}
