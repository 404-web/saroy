import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { Check, ChevronLeft, Minus, Plus, Send } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Price from '../../components/ui/Price';
import SmartImage from '../../components/media/SmartImage';
import { SkeletonList } from '../../components/ui/Skeleton';
import { useCategoriesQuery, useMenuQuery, useTablesQuery } from '../../features/menu/menuApi';
import { useCreateOrderMutation } from '../../features/orders/ordersApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatSum } from '../../utils/formatSum';
import { ZONES } from '../../components/menu/zones';

const STEPS = ['Stol', 'Taomlar', "Ko'rib chiqish"];

export default function WaiterNewOrder() {
  useDocumentTitle('Yangi buyurtma');
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(params.get('stol') ? 1 : 0);
  const [tableId, setTableId] = useState(params.get('stol') ? Number(params.get('stol')) : null);
  const [guest, setGuest] = useState('');
  const [cat, setCat] = useState('');
  const [lines, setLines] = useState({});
  const [note, setNote] = useState('');
  const { data: tables = [] } = useTablesQuery();
  const { data: menu = [], isLoading } = useMenuQuery({});
  const { data: categories = [] } = useCategoriesQuery();
  const [create, { isLoading: sending }] = useCreateOrderMutation();

  const items = useMemo(() => Object.entries(lines).filter(([, q]) => q > 0).map(([id, q]) => ({ dish: menu.find((m) => m.id === Number(id)), quantity: q })).filter((x) => x.dish), [lines, menu]);
  const subtotal = items.reduce((s, i) => s + i.dish.price * i.quantity, 0);
  const fee = Math.round(subtotal / 10 / 100) * 100;
  const table = tables.find((t) => t.id === tableId);
  const change = (id, d) => setLines((l) => ({ ...l, [id]: Math.max(0, Math.min(50, (l[id] ?? 0) + d)) }));

  const submit = async () => {
    try {
      const o = await create({ type: 'DINE_IN', tableId, guestName: guest || null, note: note || null, items: items.map((i) => ({ menuItemId: i.dish.id, quantity: i.quantity })) }).unwrap();
      toast.success(`${o.code} menejerga yuborildi`);
      navigate('/afitsant');
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="flex flex-col gap-5">
      <ol className="flex items-center gap-2" aria-label="Bosqichlar">
        {STEPS.map((s, i) => (
          <li key={s} className="flex flex-1 items-center gap-2">
            <span className={clsx('flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold', i < step ? 'bg-saroy-gold text-saroy-black' : i === step ? 'border-2 border-saroy-gold text-saroy-gold' : 'border border-saroy-line text-saroy-muted')}>{i < step ? <Check className="h-4 w-4" /> : i + 1}</span>
            <span className={clsx('text-sm', i === step ? 'text-saroy-cream' : 'text-saroy-muted')}>{s}</span>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="flex flex-col gap-5">
          {ZONES.map((z) => (
            <section key={z}>
              <h2 className="mb-2 text-sm font-semibold text-saroy-muted">{z}</h2>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                {tables.filter((t) => t.zone === z).map((t) => (
                  <button key={t.id} type="button" onClick={() => setTableId(t.id)} className={clsx('flex aspect-square flex-col items-center justify-center rounded-ctl border-2 transition', tableId === t.id ? 'border-saroy-gold bg-saroy-gold/15 text-saroy-gold' : t.status === 'FREE' ? 'border-saroy-olive/50 text-saroy-cream' : 'border-saroy-amber/40 text-saroy-muted')} aria-pressed={tableId === t.id}>
                    <span className="font-display text-2xl">{t.number}</span><span className="text-[10px]">{t.seats} kishi</span>
                  </button>
                ))}
              </div>
            </section>
          ))}
          <Input label="Mehmon ismi (ixtiyoriy)" value={guest} onChange={(e) => setGuest(e.target.value)} maxLength={60} />
          <Button size="xl" full disabled={!tableId} onClick={() => setStep(1)}>Davom etish</Button>
        </div>
      )}

      {step === 1 && (
        <div className="flex flex-col gap-4">
          <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4">
            {[{ slug: '', name: 'Hammasi' }, ...categories].map((c) => (
              <button key={c.slug || 'all'} type="button" onClick={() => setCat(c.slug)} className={clsx('h-9 shrink-0 rounded-full border px-4 text-sm', cat === c.slug ? 'border-saroy-gold bg-saroy-gold/15 text-saroy-gold' : 'border-saroy-line')}>{c.name}</button>
            ))}
          </div>
          {isLoading ? <SkeletonList /> : (
            <ul className="flex flex-col gap-2">
              {menu.filter((m) => !cat || m.category.slug === cat).map((m) => (
                <li key={m.id} className={clsx('flex items-center gap-3 rounded-ctl border border-saroy-line bg-saroy-coal p-2', !m.isAvailable && 'opacity-50')}>
                  <SmartImage src={m.imageUrl} alt={m.name} className="h-14 w-14 shrink-0 rounded-lg" grayscale={!m.isAvailable} />
                  <div className="min-w-0 flex-1"><div className="truncate font-medium">{m.name}</div><Price value={m.price} className="text-sm" /></div>
                  {m.isAvailable ? (
                    <div className="flex items-center gap-1">
                      {(lines[m.id] ?? 0) > 0 && <><button type="button" onClick={() => change(m.id, -1)} className="flex h-11 w-11 items-center justify-center rounded-ctl border border-saroy-line" aria-label={`${m.name} kamaytirish`}><Minus className="h-4 w-4" /></button><span className="w-6 text-center font-bold tabular">{lines[m.id]}</span></>}
                      <button type="button" onClick={() => change(m.id, 1)} className="flex h-11 w-11 items-center justify-center rounded-ctl bg-saroy-gold text-saroy-black" aria-label={`${m.name} qo'shish`}><Plus className="h-5 w-5" /></button>
                    </div>
                  ) : <span className="text-xs text-saroy-terra">Mavjud emas</span>}
                </li>
              ))}
            </ul>
          )}
          <div className="sticky bottom-24 flex gap-2">
            <Button variant="dark" size="xl" icon={ChevronLeft} onClick={() => setStep(0)} aria-label="Orqaga" />
            <Button size="xl" className="flex-1" disabled={!items.length} onClick={() => setStep(2)}>{items.length ? `${items.reduce((s, i) => s + i.quantity, 0)} ta · ${formatSum(subtotal)}` : 'Taom tanlang'}</Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <div className="card p-5">
            <div className="mb-3 flex justify-between"><span className="font-display text-h4">{table?.number}-stol</span><span className="text-sm text-saroy-muted">{table?.zone}{guest ? ` · ${guest}` : ''}</span></div>
            <ul className="flex flex-col gap-2 border-y border-saroy-line py-3">
              {items.map((i) => <li key={i.dish.id} className="flex justify-between text-sm"><span><b className="text-saroy-gold">{i.quantity} ×</b> {i.dish.name}</span><span className="tabular">{formatSum(i.dish.price * i.quantity)}</span></li>)}
            </ul>
            <dl className="mt-3 flex flex-col gap-1 text-sm">
              <div className="flex justify-between"><dt className="text-saroy-muted">Xizmat haqi (10%)</dt><dd className="tabular">{formatSum(fee)}</dd></div>
              <div className="flex justify-between text-base font-semibold"><dt>Jami</dt><dd className="tabular text-saroy-gold">{formatSum(subtotal + fee)}</dd></div>
            </dl>
          </div>
          <Textarea label="Izoh" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} rows={2} />
          <div className="flex gap-2">
            <Button variant="dark" size="xl" icon={ChevronLeft} onClick={() => setStep(1)} aria-label="Orqaga" />
            <Button size="xl" icon={Send} className="flex-1" loading={sending} onClick={submit}>Menejerga yuborish</Button>
          </div>
        </div>
      )}
    </div>
  );
}
