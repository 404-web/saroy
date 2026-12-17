import { useState } from 'react';
import TipPicker from './TipPicker';
import { CreditCard, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import CreditCard3D from './CreditCard3D';
import Input from '../ui/Input';
import Button from '../ui/Button';
import SimulationBadge from '../layout/SimulationBadge';
import { usePayCardMutation } from '../../features/payments/paymentsApi';
import { formatSum } from '../../utils/formatSum';
import { playSound } from '../../hooks/useSound';
import { TEST_CARDS, cardType, formatCardNumber, formatExpiry, validateCard } from './cardUtils';
import { uz } from '../../locales/uz';

export default function CardPaymentForm({ order, onSuccess }) {
  const [f, setF] = useState({ number: '', holder: '', expiry: '', cvv: '' });
  const [errors, setErrors] = useState({});
  const [flipped, setFlipped] = useState(false);
  const [shake, setShake] = useState(false);
  const [serverError, setServerError] = useState('');
  const [pay, { isLoading }] = usePayCardMutation();
  const [tip, setTip] = useState(0);
  const type = cardType(f.number);
  const set = (k, v) => { setF((s) => ({ ...s, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); setServerError(''); };

  const fail = (msg) => {
    setServerError(msg);
    setShake(true);
    playSound('error');
    setTimeout(() => setShake(false), 600);
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validateCard(f);
    setErrors(errs);
    if (Object.keys(errs).length) { fail(Object.values(errs)[0]); return; }
    const [mm, yy] = f.expiry.split('/');
    try {
      const res = await pay({ orderId: order.id, cardNumber: f.number.replace(/\s/g, ''), holder: f.holder.trim(), expMonth: Number(mm), expYear: Number(yy), cvv: f.cvv, tip }).unwrap();
      playSound('cash');
      onSuccess?.(res);
    } catch (err) {
      const msg = err?.data?.error?.message ?? "To'lov amalga oshmadi";
      fail(msg);
      if (err?.status !== 402) toast.error(msg);
    }
  };

  const fillTest = (n) => {
    setF({ number: n, holder: 'TEST MIJOZ', expiry: '12/29', cvv: '123' });
    setErrors({});
    setServerError('');
  };

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <div className="flex flex-col gap-4 lg:w-[400px] lg:shrink-0">
        <CreditCard3D number={f.number} holder={f.holder} expiry={f.expiry} cvv={f.cvv} type={type} flipped={flipped} shake={shake} />
        <div className="flex justify-center"><SimulationBadge /></div>
      </div>
      <form onSubmit={submit} className="flex flex-1 flex-col gap-4" noValidate>
        <Input label={uz.payment.cardNumber} icon={CreditCard} inputMode="numeric" autoComplete="off" placeholder="0000 0000 0000 0000" value={f.number} onChange={(e) => set('number', formatCardNumber(e.target.value))} error={errors.number} />
        <Input label={uz.payment.holder} autoComplete="off" placeholder={uz.payment.holderPh} value={f.holder} onChange={(e) => set('holder', e.target.value.toUpperCase().replace(/[^A-Z .'-]/g, ''))} error={errors.holder} />
        <div className="flex gap-3">
          <Input className="flex-1" label={uz.payment.expiry} inputMode="numeric" autoComplete="off" placeholder="MM/YY" value={f.expiry} onChange={(e) => set('expiry', formatExpiry(e.target.value))} error={errors.expiry} />
          <Input className="w-32" label={uz.payment.cvv} type="password" inputMode="numeric" autoComplete="off" placeholder="•••" maxLength={3} value={f.cvv}
            onFocus={() => setFlipped(true)} onBlur={() => setFlipped(false)} onChange={(e) => set('cvv', e.target.value.replace(/\D/g, '').slice(0, 3))} error={errors.cvv} />
        </div>
        <TipPicker total={order.total} value={tip} onChange={setTip} waiterName={order.waiter?.fullName?.split(' ')[0]} />
        {serverError && <p role="alert" className="rounded-ctl border border-saroy-terra/50 bg-saroy-terra/10 px-4 py-3 text-sm font-medium text-[#E58C76]">{serverError}</p>}
        <Button type="submit" size="lg" icon={Lock} loading={isLoading} full>{isLoading ? uz.payment.processing : uz.payment.payBtn(formatSum(order.total + tip))}</Button>
        <div className="rounded-card border border-dashed border-saroy-line p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-saroy-muted">{uz.payment.testCards}</p>
          <ul className="flex flex-col">
            {TEST_CARDS.map((c) => (
              <li key={c.number}>
                <button type="button" onClick={() => fillTest(c.number)} className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-white/5">
                  <span className="font-mono tabular">{c.number}</span>
                  <span className={clsx('text-xs', c.ok ? 'text-[#8BC497]' : 'text-[#E58C76]')}>{c.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </form>
    </div>
  );
}
