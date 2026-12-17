import { useEffect, useState } from 'react';
import { Check, TicketPercent, X } from 'lucide-react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { useCheckPromoMutation } from '../../features/settings/settingsApi';
import { errMsg } from '../../app/api';

// Promo code in the cart. Only a preview — the server recomputes the discount on order.
// `applied` = { code, discount, label } | null
export default function PromoField({ subtotal, applied, onChange }) {
  const [code, setCode] = useState(applied?.code ?? '');
  const [error, setError] = useState('');
  const [check, { isLoading }] = useCheckPromoMutation();

  const apply = async (c = code) => {
    if (!c.trim()) return;
    try {
      const res = await check({ code: c, subtotal }).unwrap();
      setError('');
      onChange(res);
    } catch (e) {
      setError(errMsg(e));
      onChange(null);
    }
  };

  // basket changed → the discount (or the minimum) may have changed too
  useEffect(() => {
    if (applied) apply(applied.code);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-check only when the subtotal changes
  }, [subtotal]);

  if (applied) {
    return (
      <div className="flex items-center justify-between rounded-ctl border border-saroy-gold/40 bg-saroy-gold/5 px-3.5 py-2.5 text-sm">
        <span className="flex items-center gap-2"><Check className="h-4 w-4 text-saroy-gold" aria-hidden /><b>{applied.code}</b> <span className="text-saroy-muted">{applied.label}</span></span>
        <button type="button" className="rounded p-1 text-saroy-muted hover:text-saroy-cream" aria-label="Promokodni olib tashlash" onClick={() => { onChange(null); setCode(''); }}>
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
    );
  }

  return (
    <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); apply(); }}>
      <Input
        className="flex-1"
        label="Promokod"
        icon={TicketPercent}
        value={code}
        onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(''); }}
        error={error}
        maxLength={20}
        autoComplete="off"
        placeholder="SAROY10"
      />
      <Button type="submit" variant="secondary" loading={isLoading} disabled={!code.trim()} className={error ? 'mb-6' : undefined}>Qo'llash</Button>
    </form>
  );
}
