import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { CalendarCheck, CalendarClock, Minus, Phone, Plus, Users } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import IconButton from '../../components/ui/IconButton';
import Skeleton from '../../components/ui/Skeleton';
import { useCreateReservationMutation, useReservationSlotsQuery } from '../../features/reservations/reservationsApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { tz } from '../../utils/formatDate';
import { M } from '../../utils/media';

const DAYS = 14;
const PHONE_RE = /^\+998\d{9}$/;

export default function ReservationPage() {
  useDocumentTitle('Stol bron qilish');
  const user = useSelector((s) => s.auth.user);
  const isCustomer = user?.role === 'CUSTOMER';
  const days = useMemo(() => Array.from({ length: DAYS }, (_, i) => tz(new Date()).add(i, 'day')), []);
  const [date, setDate] = useState(days[0].format('YYYY-MM-DD'));
  const [guests, setGuests] = useState(2);
  const [slot, setSlot] = useState(null);
  const [form, setForm] = useState({ guestName: isCustomer ? user.fullName : '', phone: isCustomer ? user.phone : '+998', note: '' });
  const [done, setDone] = useState(null);
  const { data: slots, isFetching, isError, refetch } = useReservationSlotsQuery({ date, guests });
  const [create, { isLoading }] = useCreateReservationMutation();

  const pickDate = (d) => { setDate(d); setSlot(null); };
  const changeGuests = (n) => { setGuests(Math.min(20, Math.max(1, n))); setSlot(null); };
  const phoneOk = PHONE_RE.test(form.phone.replace(/\s/g, ''));
  const canSubmit = slot && form.guestName.trim().length >= 2 && phoneOk;

  const submit = async (e) => {
    e.preventDefault();
    try {
      const r = await create({
        guestName: form.guestName.trim(), phone: form.phone.replace(/\s/g, ''), guests, startsAt: slot.startsAt, note: form.note || null,
      }).unwrap();
      setDone(r);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) { toast.error(errMsg(err)); setSlot(null); refetch(); }
  };

  if (done) {
    return (
      <section className="container-x flex max-w-xl flex-col items-center gap-5 pb-24 pt-32 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-saroy-gold/15 text-saroy-gold"><CalendarCheck className="h-8 w-8" /></span>
        <h1 className="font-display text-h1">Bron qabul qilindi</h1>
        <p className="text-saroy-muted">Menejer stolni tasdiqlagach sizga xabar beramiz. Bron raqami:</p>
        <div className="rounded-card border border-saroy-gold/40 px-6 py-3 font-display text-3xl tabular text-saroy-gold">{done.code}</div>
        <div className="card w-full p-5 text-left">
          <Row k="Sana" v={tz(done.startsAt).format('D MMMM, dddd')} />
          <Row k="Vaqt" v={tz(done.startsAt).format('HH:mm')} />
          <Row k="Mehmonlar" v={`${done.guests} kishi`} />
          <Row k="Ism" v={done.guestName} />
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {isCustomer && <Link to="/bronlarim"><Button variant="secondary">Bronlarim</Button></Link>}
          <Link to="/menyu"><Button>Menyuni ko&apos;rish</Button></Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="relative flex min-h-[320px] items-end overflow-hidden pb-10 pt-32">
        <img src={M.ui('set-table')} alt="" className="absolute inset-0 h-full w-full object-cover" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-t from-saroy-black via-saroy-black/70 to-saroy-black/40" />
        <div className="container-x relative">
          <p className="mb-2 text-sm uppercase tracking-[0.2em] text-saroy-gold">Saroy · Toshkent</p>
          <h1 className="font-display text-display-sm md:text-display">Stol bron qilish</h1>
          <p className="mt-3 max-w-xl text-saroy-cream/80">Har kuni 10:00 dan 23:00 gacha. Bron 2 soatga beriladi, 30 kungacha oldindan.</p>
        </div>
      </section>

      <form onSubmit={submit} className="container-x grid max-w-5xl grid-cols-1 gap-8 pb-24 md:grid-cols-[1.4fr_1fr]">
        <div className="flex min-w-0 flex-col gap-8">
          <fieldset className="min-w-0">
            <legend className="mb-3 font-display text-h4">1. Sana</legend>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2" role="radiogroup" aria-label="Sana">
              {days.map((d, i) => {
                const v = d.format('YYYY-MM-DD');
                const active = v === date;
                return (
                  <button key={v} type="button" role="radio" aria-checked={active} onClick={() => pickDate(v)}
                    className={clsx('flex min-w-[68px] flex-col items-center rounded-ctl border px-3 py-2 transition',
                      active ? 'border-saroy-gold bg-saroy-gold text-saroy-black' : 'border-saroy-line hover:border-saroy-gold/60')}>
                    <span className="text-xs">{i === 0 ? 'Bugun' : i === 1 ? 'Ertaga' : d.format('dd')}</span>
                    <span className="font-display text-xl tabular">{d.format('D')}</span>
                    <span className="text-xs opacity-80">{d.format('MMM')}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="min-w-0">
            <legend className="mb-3 font-display text-h4">2. Mehmonlar soni</legend>
            <div className="flex flex-wrap items-center gap-4">
              <IconButton icon={Minus} label="Kamaytirish" onClick={() => changeGuests(guests - 1)} disabled={guests <= 1} className="border border-saroy-line" />
              <span className="flex min-w-[96px] items-center justify-center gap-2 font-display text-2xl tabular"><Users className="h-5 w-5 text-saroy-gold" />{guests}</span>
              <IconButton icon={Plus} label="Ko'paytirish" onClick={() => changeGuests(guests + 1)} disabled={guests >= 20} className="border border-saroy-line" />
              <span className="text-sm text-saroy-muted">12 dan ortiq bo&apos;lsa — VIP xona yoki qo&apos;ng&apos;iroq</span>
            </div>
          </fieldset>

          <fieldset className="min-w-0">
            <legend className="mb-3 font-display text-h4">3. Vaqt</legend>
            {isError ? (
              <p className="text-saroy-terra">Vaqtlarni yuklab bo&apos;lmadi. <button type="button" className="underline" onClick={refetch}>Qayta urinish</button></p>
            ) : !slots || isFetching ? (
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">{Array.from({ length: 12 }, (_, i) => <Skeleton key={i} className="h-11" />)}</div>
            ) : slots.every((s) => !s.available) ? (
              <p className="rounded-card border border-saroy-line p-4 text-saroy-muted">Bu kunga {guests} kishilik bo&apos;sh vaqt qolmadi — boshqa kunni tanlang.</p>
            ) : (
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6" role="radiogroup" aria-label="Vaqt">
                {slots.map((s) => {
                  const active = slot?.startsAt === s.startsAt;
                  return (
                    <button key={s.startsAt} type="button" role="radio" aria-checked={active} disabled={!s.available} onClick={() => setSlot(s)}
                      className={clsx('h-11 rounded-ctl border text-sm font-medium tabular transition',
                        active ? 'border-saroy-gold bg-saroy-gold text-saroy-black'
                          : s.available ? 'border-saroy-line hover:border-saroy-gold/60' : 'cursor-not-allowed border-transparent bg-white/[0.03] text-saroy-muted/50 line-through')}>
                      {s.time}
                    </button>
                  );
                })}
              </div>
            )}
          </fieldset>
        </div>

        <aside className="card flex h-fit flex-col gap-4 p-6 md:sticky md:top-24">
          <h2 className="font-display text-h4">4. Aloqa ma&apos;lumotlari</h2>
          <Input label="Ismingiz" value={form.guestName} onChange={(e) => setForm({ ...form, guestName: e.target.value })} required minLength={2} maxLength={80} autoComplete="name" />
          <Input label="Telefon" icon={Phone} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required inputMode="tel" autoComplete="tel"
            error={form.phone.length > 4 && !phoneOk ? '+998XXXXXXXXX ko\'rinishida' : undefined} />
          <Textarea label="Izoh (ixtiyoriy)" rows={2} maxLength={200} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Tug'ilgan kun, bolalar stuli…" />
          <div className="rounded-ctl border border-saroy-line p-4 text-sm">
            <div className="mb-1 flex items-center gap-2 text-saroy-gold"><CalendarClock className="h-4 w-4" /> Tanlovingiz</div>
            {slot
              ? <p>{tz(slot.startsAt).format('D MMMM, dddd')} · <b className="tabular">{slot.time}</b> · {guests} kishi</p>
              : <p className="text-saroy-muted">Sana va vaqtni tanlang</p>}
          </div>
          <Button type="submit" size="lg" full loading={isLoading} disabled={!canSubmit}>Bron qilish</Button>
          {!user && <p className="text-center text-xs text-saroy-muted"><Link to="/kirish" className="text-saroy-gold underline">Kirsangiz</Link>, bronlaringiz profilingizda saqlanadi.</p>}
        </aside>
      </form>
    </>
  );
}

function Row({ k, v }) {
  return <div className="flex justify-between border-b border-saroy-line py-2 last:border-0"><span className="text-saroy-muted">{k}</span><span className="font-medium">{v}</span></div>;
}
