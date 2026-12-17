import { QRCodeSVG } from 'qrcode.react';
import Logo from '../layout/Logo';
import { formatDateTime } from '../../utils/formatDate';
import { formatNumber } from '../../utils/formatSum';
import { placeLabel } from '../../utils/statusMeta';
import { uz } from '../../locales/uz';
import { useSettings } from '../../features/settings/settingsApi';

const Row = ({ l, r, bold }) => (
  <div className={`flex items-baseline gap-2 ${bold ? 'text-base font-bold' : ''}`}>
    <span className="shrink-0">{l}</span>
    <span className="flex-1 overflow-hidden whitespace-nowrap text-[#B5AA98]" aria-hidden>{'.'.repeat(80)}</span>
    <span className="shrink-0 font-mono tabular">{r}</span>
  </div>
);

export default function Receipt({ order }) {
  const p = order.payment;
  const s = useSettings();
  const url = `${window.location.origin}/buyurtma/${order.id}`;
  return (
    <div className="print-area paper-edge mx-auto w-full max-w-[380px] bg-saroy-paper px-6 pt-7 text-[13px] leading-6 text-[#2A211B] shadow-card">
      <div className="flex flex-col items-center gap-1 text-center">
        <Logo size="sm" to={null} />
        <p className="mt-2 text-xs">{s.address}</p>
        <p className="text-xs">{s.phone}</p>
      </div>
      <div className="my-4 border-t border-dashed border-[#B5AA98]" />
      <Row l={uz.receipt.no} r={order.code} />
      <Row l="Sana" r={formatDateTime(p?.createdAt ?? order.paidAt)} />
      <Row l="Joy" r={placeLabel(order)} />
      {order.waiter && <Row l={uz.receipt.waiter} r={order.waiter.fullName} />}
      {order.chef && <Row l={uz.receipt.chef} r={order.chef.fullName} />}
      <div className="my-4 border-t border-dashed border-[#B5AA98]" />
      {order.items.map((it) => <Row key={it.id} l={`${it.menuItem.name} × ${it.quantity}`} r={formatNumber(it.unitPrice * it.quantity)} />)}
      <div className="my-4 border-t border-dashed border-[#B5AA98]" />
      <Row l={uz.receipt.subtotal} r={formatNumber(order.subtotal)} />
      {order.discount > 0 && <Row l={`${uz.receipt.discount}${order.promoCode ? ` ${order.promoCode}` : ''}`} r={`−${formatNumber(order.discount)}`} />}
      {order.serviceFee > 0 && <Row l={uz.receipt.fee} r={formatNumber(order.serviceFee)} />}
      <Row l={uz.receipt.total} r={`${formatNumber(order.total)} so'm`} bold />
      <div className="my-4 border-t border-dashed border-[#B5AA98]" />
      {p && (p.method === 'CASH' ? (
        <>
          <Row l={uz.receipt.method} r="Naqd" />
          <Row l={uz.receipt.given} r={formatNumber(p.cashGiven)} />
          <Row l={uz.receipt.change} r={formatNumber(p.change)} />
        </>
      ) : <Row l={uz.receipt.method} r={`${p.cardType} •••• ${p.cardLast4}`} />)}
      {p?.tip > 0 && <Row l={uz.receipt.tip} r={formatNumber(p.tip)} />}
      <div className="mt-5 flex flex-col items-center gap-2 text-center">
        <QRCodeSVG value={url} size={96} bgColor="#FBF8F2" fgColor="#2A211B" aria-label="Buyurtma havolasi QR kodi" />
        <p className="font-display text-base font-semibold">{uz.receipt.thanks}</p>
        <p className="pb-2 text-[11px] text-[#7A6F60]">{uz.brand.testMode}. {uz.brand.simulation}</p>
      </div>
    </div>
  );
}
