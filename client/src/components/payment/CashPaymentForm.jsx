import { useMemo, useState } from 'react';
import { Banknote } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import Button from '../ui/Button';
import Input from '../ui/Input';
import ConfirmDialog from '../ui/ConfirmDialog';
import SimulationBadge from '../layout/SimulationBadge';
import { usePayCashMutation } from '../../features/payments/paymentsApi';
import { errMsg } from '../../app/api';
import { formatNumber, formatSum } from '../../utils/formatSum';
import { playSound } from '../../hooks/useSound';
import { uz } from '../../locales/uz';
import TipPicker from './TipPicker';

// Suggest the next common bills above the total.
function quickBills(total) {
  const steps = [10000, 50000, 100000];
  const set = new Set();
  for (const s of steps) set.add(Math.ceil(total / s) * s);
  set.add(Math.ceil(total / 100000) * 100000 + 100000);
  return [...set].filter((v) => v >= total).sort((a, b) => a - b).slice(0, 3);
}

export default function CashPaymentForm({ order, onSuccess }) {
  const [given, setGiven] = useState('');
  const [tip, setTip] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const [pay, { isLoading }] = usePayCashMutation();
  const amount = Number(given.replace(/\D/g, '')) || 0;
  const due = order.total + tip; // the tip is paid on top of the bill
  const diff = amount - due;
  const bills = useMemo(() => quickBills(due), [due]);

  const submit = async () => {
    try {
      const res = await pay({ orderId: order.id, cashGiven: amount, tip }).unwrap();
      playSound('cash');
      setConfirm(false);
      onSuccess?.(res);
    } catch (e) {
      toast.error(errMsg(e));
      setConfirm(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-card border border-saroy-gold/30 bg-saroy-gold/5 p-5 text-center">
        <div className="text-sm text-saroy-muted">To'lanadigan summa</div>
        <div className="font-display text-[44px] leading-tight text-saroy-gold tabular">{formatSum(due)}</div>
        {tip > 0 && <div className="text-xs text-saroy-muted">{formatSum(order.total)} + choy puli {formatSum(tip)}</div>}
      </div>
      <TipPicker total={order.total} value={tip} onChange={setTip} waiterName={order.waiter?.fullName?.split(' ')[0]} />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {bills.map((b) => <Button key={b} variant="dark" size="lg" onClick={() => setGiven(formatNumber(b))}>{formatNumber(b)}</Button>)}
        <Button variant="secondary" size="lg" onClick={() => setGiven(formatNumber(due))}>{uz.payment.exact}</Button>
      </div>
      <Input label={uz.payment.given} icon={Banknote} inputMode="numeric" placeholder="0" value={given} onChange={(e) => setGiven(formatNumber(e.target.value.replace(/\D/g, '').slice(0, 9)))} inputClassName="h-14 text-2xl tabular" />
      {amount > 0 && (
        <p className={clsx('rounded-ctl px-4 py-3 text-lg font-semibold', diff >= 0 ? 'bg-saroy-olive/15 text-[#8BC497]' : 'bg-saroy-terra/15 text-[#E58C76]')} aria-live="polite">
          {diff >= 0 ? uz.payment.change(formatSum(diff)) : uz.payment.short(formatSum(-diff))}
        </p>
      )}
      <Button size="xl" variant="success" full disabled={amount < due} onClick={() => setConfirm(true)}>{uz.payment.confirm}</Button>
      <div className="flex justify-center"><SimulationBadge /></div>
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} onConfirm={submit} loading={isLoading} variant="success" title={uz.payment.confirmTitle} confirmText={uz.common.confirm}>
        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between"><dt className="text-saroy-muted">Buyurtma</dt><dd>{order.code}</dd></div>
          <div className="flex justify-between"><dt className="text-saroy-muted">Jami</dt><dd className="tabular">{formatSum(order.total)}</dd></div>
          {tip > 0 && <div className="flex justify-between"><dt className="text-saroy-muted">Choy puli</dt><dd className="tabular">{formatSum(tip)}</dd></div>}
          <div className="flex justify-between"><dt className="text-saroy-muted">Berildi</dt><dd className="tabular">{formatSum(amount)}</dd></div>
          <div className="flex justify-between font-semibold"><dt>Qaytim</dt><dd className="tabular text-[#8BC497]">{formatSum(Math.max(0, diff))}</dd></div>
        </dl>
      </ConfirmDialog>
    </div>
  );
}
