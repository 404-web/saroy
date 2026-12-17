import { formatSum } from '../../utils/formatSum';

export default function OrderTotals({ order }) {
  return (
    <dl className="flex flex-col gap-1.5 text-sm">
      <div className="flex justify-between"><dt className="text-saroy-muted">Taomlar</dt><dd className="tabular">{formatSum(order.subtotal)}</dd></div>
      {order.discount > 0 && <div className="flex justify-between text-saroy-gold"><dt>Chegirma{order.promoCode ? ` (${order.promoCode})` : ''}</dt><dd className="tabular">−{formatSum(order.discount)}</dd></div>}
      {order.serviceFee > 0 && <div className="flex justify-between"><dt className="text-saroy-muted">Xizmat haqi</dt><dd className="tabular">{formatSum(order.serviceFee)}</dd></div>}
      <div className="flex justify-between border-t border-saroy-line pt-2 text-base font-semibold"><dt>Jami</dt><dd className="tabular text-saroy-gold">{formatSum(order.total)}</dd></div>
      {order.payment?.tip > 0 && <div className="flex justify-between text-saroy-muted"><dt>Choy puli</dt><dd className="tabular">{formatSum(order.payment.tip)}</dd></div>}
    </dl>
  );
}
