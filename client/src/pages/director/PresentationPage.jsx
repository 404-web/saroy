import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ExternalLink, MonitorPlay, Play, RotateCcw, Square, Users } from 'lucide-react';
import Button from '../../components/ui/Button';
import Toggle from '../../components/ui/Toggle';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import SimulationBadge from '../../components/layout/SimulationBadge';
import { useDemoResetMutation, useDemoStartMutation, useDemoStatusQuery, useDemoStopMutation, useImpersonateLinksMutation } from '../../features/staff/staffApi';
import { api, errMsg } from '../../app/api';
import { useDispatch } from 'react-redux';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useNow } from '../../hooks/useNow';
import { mmss } from '../../utils/formatDate';
import { uz } from '../../locales/uz';

const SCRIPT = [
  ['Mijoz sifatida buyurtma bering', '/menyu'],
  ['Menejer panelida qabul qiling va afitsant tayinlang', '/menejer'],
  ['Oshpaz panelida tayyorlang', '/oshxona'],
  ['Afitsant yetkazsin', '/afitsant/tayyor'],
  ["Karta bilan to'lang (test karta 8600 0000 0000 0007)", '/buyurtmalarim'],
  ["Menejerda to'lovni ko'ring", '/menejer/tolovlar'],
  ["Direktorda ballar va reytingni ko'ring", '/direktor/reyting'],
  ["Ish o'rinlari sahifasidan ariza topshiring va nomzodni ishga oling", '/ish-orinlari'],
];

export default function PresentationPage() {
  useDocumentTitle('Taqdimot rejimi');
  const dispatch = useDispatch();
  const now = useNow(1000);
  const { data: st } = useDemoStatusQuery(undefined, { pollingInterval: 15000 });
  const [start, { isLoading: starting }] = useDemoStartMutation();
  const [stop, { isLoading: stopping }] = useDemoStopMutation();
  const [reset, { isLoading: resetting }] = useDemoResetMutation();
  const [links, { isLoading: linking }] = useImpersonateLinksMutation();
  const [autoStaff, setAutoStaff] = useState(true);
  const [panelLinks, setPanelLinks] = useState([]);
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState([]);

  const openAll = async () => {
    try {
      const { links: list } = await links().unwrap();
      setPanelLinks(list);
      let blocked = false;
      for (const l of list) { const w = window.open(l.url, `_saroy_${l.role}`); if (!w) blocked = true; }
      if (blocked) toast('Brauzer oynalarni to\'sdi — pastdagi havolalarni bosing');
    } catch (e) { toast.error(errMsg(e)); }
  };
  const doReset = async () => {
    try { await reset().unwrap(); dispatch(api.util.resetApiState()); toast.success("Ma'lumotlar qayta tiklandi"); setConfirm(false); window.location.assign('/kirish'); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="card relative overflow-hidden p-6">
        <div className="absolute inset-0 bg-gradient-to-br from-saroy-gold/10 to-transparent" aria-hidden />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-h2">Simulyatsiya</h2>
            <p className="max-w-xl text-saroy-muted">Har 20–40 soniyada demo mijozlardan buyurtma keladi. Avtomatlashtirish yoqilsa, menejer, oshpaz va afitsant ham o'zi harakat qiladi — buyurtmalar barcha panellardan oqib o'tadi. 30 daqiqadan keyin o'zi to'xtaydi.</p>
            <div className="mt-4 flex items-center gap-3"><Toggle checked={autoStaff} onChange={setAutoStaff} label="Xodimlar harakatini avtomatlashtirish" /><span className="text-sm">Xodimlar harakatini avtomatlashtirish</span></div>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            {st?.running ? (
              <>
                <span className="inline-flex items-center gap-2 rounded-full bg-saroy-olive/20 px-3 py-1 text-sm font-semibold text-[#8BC497]"><span className="h-2 w-2 animate-pulse rounded-full bg-saroy-olive" />Ishlamoqda · {st.ordersCreated} ta buyurtma{st.stopAt ? ` · ${mmss(new Date(st.stopAt) - now)} qoldi` : ''}</span>
                <Button size="lg" variant="danger" icon={Square} loading={stopping} onClick={() => stop()}>To'xtatish</Button>
              </>
            ) : <Button size="lg" icon={Play} loading={starting} onClick={() => start({ autoStaff }).unwrap().then(() => toast.success('Simulyatsiya boshlandi')).catch((e) => toast.error(errMsg(e)))}>Simulyatsiyani boshlash</Button>}
            <SimulationBadge />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card flex flex-col gap-4 p-6">
          <h2 className="flex items-center gap-2 font-display text-h3"><MonitorPlay className="h-6 w-6 text-saroy-gold" />Hamma panellarni ochish</h2>
          <p className="text-sm text-saroy-muted">5 ta yangi oyna ochiladi — har biri boshqa rol bilan avtomatik kiradi (havolalar 2 daqiqa amal qiladi). Har bir rol alohida manzilda (masalan, <code>menejer.localhost</code>) ochiladi, shuning uchun bir-biriga xalaqit bermaydi.</p>
          <Button icon={Users} loading={linking} onClick={openAll}>Hamma panellarni ochish</Button>
          {panelLinks.length > 0 && (
            <ul className="flex flex-col gap-1.5">
              {panelLinks.map((l) => <li key={l.role}><a href={l.url} target={`_saroy_${l.role}`} rel="noopener" className="inline-flex items-center gap-2 text-sm text-saroy-gold hover:underline"><ExternalLink className="h-4 w-4" />{uz.roles[l.role]} paneli</a></li>)}
            </ul>
          )}
          <div className="mt-auto border-t border-saroy-line pt-4">
            {!st?.locked && <Button variant="ghost" icon={RotateCcw} className="text-[#E58C76]" onClick={() => setConfirm(true)}>Ma'lumotlarni qayta tiklash</Button>}
          </div>
        </div>
        <div className="card p-6">
          <h2 className="mb-4 font-display text-h3">Taqdimot ssenariysi</h2>
          <ol className="flex flex-col gap-2">
            {SCRIPT.map(([text, to], i) => (
              <li key={text} className="flex items-center gap-3 rounded-ctl border border-saroy-line p-3">
                <button type="button" onClick={() => setDone((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i]))} aria-pressed={done.includes(i)} aria-label={`${i + 1}-qadam bajarildi`}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold ${done.includes(i) ? 'bg-saroy-gold text-saroy-black' : 'border border-saroy-gold/60 text-saroy-gold'}`}>{i + 1}</button>
                <span className={`flex-1 text-sm ${done.includes(i) ? 'text-saroy-muted line-through' : ''}`}>{text}</span>
                <Link to={to}><Button size="sm" variant="secondary">Ochish</Button></Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} onConfirm={doReset} loading={resetting} variant="danger" title="Ma'lumotlarni qayta tiklaysizmi?"
        text="Barcha buyurtmalar, to'lovlar, ballar va nomzodlar boshlang'ich holatga qaytadi (60 kunlik tarix qayta yaratiladi). Siz tizimdan chiqasiz." confirmText="Qayta tiklash" />
    </div>
  );
}
