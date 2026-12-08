import Drawer from '../ui/Drawer';
import StatusBadge from '../ui/StatusBadge';
import Skeleton from '../ui/Skeleton';
import OrderItemsList from './OrderItemsList';
import OrderTotals from './OrderTotals';
import { useOrderQuery } from '../../features/orders/ordersApi';
import { STATUS_META, placeLabel } from '../../utils/statusMeta';
import { formatDateTime, formatTime } from '../../utils/formatDate';
import { formatSum } from '../../utils/formatSum';
import { Link } from 'react-router-dom';

export default function OrderDrawer({ orderId, onClose, footer }) {
  const { data: o, isLoading } = useOrderQuery(orderId, { skip: !orderId });
  return (
    <Drawer open={Boolean(orderId)} onClose={onClose} title={o ? `Buyurtma ${o.code}` : 'Buyurtma'} footer={footer?.(o)} width="max-w-[480px]">
      {isLoading || !o ? <Skeleton className="h-64" /> : (
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={o.status} size="md" />
            <span className="text-sm text-saroy-muted">{placeLabel(o)} · {formatDateTime(o.createdAt)}</span>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-saroy-muted">Mijoz</dt><dd>{o.customer?.fullName ?? o.guestName ?? '—'}</dd></div>
            <div><dt className="text-saroy-muted">Manba</dt><dd>{{ APP: 'Ilova', QR: 'QR kod', WAITER: 'Afitsant', DEMO: 'Simulyatsiya' }[o.source]}</dd></div>
            <div><dt className="text-saroy-muted">Afitsant</dt><dd>{o.waiter?.fullName ?? '—'}</dd></div>
            <div><dt className="text-saroy-muted">Oshpaz</dt><dd>{o.chef?.fullName ?? '—'}</dd></div>
          </dl>
          <section><h3 className="mb-3 font-display text-h4">Taomlar</h3><OrderItemsList items={o.items} withImages /></section>
          <OrderTotals order={o} />
          {o.payment && (
            <div className="rounded-ctl border border-saroy-olive/40 bg-saroy-olive/10 p-3 text-sm">
              To'lov: {o.payment.method === 'CASH' ? `Naqd · berildi ${formatSum(o.payment.cashGiven)}, qaytim ${formatSum(o.payment.change)}` : `Karta · ${o.payment.cardType} •••• ${o.payment.cardLast4}`}
              {' · '}<Link className="text-saroy-gold underline" to={`/chek/${o.id}`}>Chek</Link>
            </div>
          )}
          {o.cancelReason && <div className="rounded-ctl border border-saroy-terra/40 bg-saroy-terra/10 p-3 text-sm">Bekor qilish sababi: {o.cancelReason}</div>}
          <section>
            <h3 className="mb-3 font-display text-h4">Vaqt chizig'i</h3>
            <ol className="flex flex-col gap-3 border-l border-saroy-line pl-5">
              {o.timeline.map((t) => {
                const m = STATUS_META[t.status];
                return (
                  <li key={t.status} className="relative">
                    <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-saroy-black" style={{ backgroundColor: m.color }} aria-hidden />
                    <div className="text-sm font-medium">{m.label}</div>
                    <div className="text-xs text-saroy-muted tabular">{formatTime(t.at)}{t.by ? ` · ${t.by}` : ''}</div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      )}
    </Drawer>
  );
}
