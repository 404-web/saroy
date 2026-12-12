import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { Armchair, Check, Clock, MessageSquare, Phone, UserCheck, UserX, Users, XCircle } from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Select from '../../components/ui/Select';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import SegmentedControl from '../../components/ui/SegmentedControl';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import StatCard from '../../components/ui/StatCard';
import { SkeletonList } from '../../components/ui/Skeleton';
import {
  useConfirmReservationMutation, useReservationsQuery, useSetReservationStatusMutation,
} from '../../features/reservations/reservationsApi';
import { useTablesQuery } from '../../features/menu/menuApi';
import { RES_STATUS } from '../../components/reservations/reservationMeta';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { tz } from '../../utils/formatDate';

const FILTERS = [
  { value: 'active', label: 'Faol' },
  { value: 'PENDING', label: 'Tasdiq kutilmoqda' },
  { value: 'all', label: 'Hammasi' },
];
const overlaps = (a, b) => Math.abs(new Date(a).getTime() - new Date(b).getTime()) < 120 * 60000;

export default function ManagerReservations() {
  useDocumentTitle('Bronlar');
  const today = tz(new Date());
  const [date, setDate] = useState(today.format('YYYY-MM-DD'));
  const [filter, setFilter] = useState('active');
  const { data = [], isLoading, isError, refetch } = useReservationsQuery({ date });
  const { data: tables = [] } = useTablesQuery();
  const [confirmRes, { isLoading: confirming }] = useConfirmReservationMutation();
  const [setStatus, { isLoading: saving }] = useSetReservationStatusMutation();
  const [assign, setAssign] = useState(null); // { r, tableId }
  const [cancel, setCancel] = useState(null); // { r, reason }

  const list = useMemo(() => data.filter((r) => (filter === 'all' ? true
    : filter === 'active' ? ['PENDING', 'CONFIRMED', 'SEATED'].includes(r.status) : r.status === filter)), [data, filter]);
  const stats = useMemo(() => ({
    total: data.filter((r) => !['CANCELLED'].includes(r.status)).length,
    pending: data.filter((r) => r.status === 'PENDING').length,
    guests: data.filter((r) => ['PENDING', 'CONFIRMED', 'SEATED'].includes(r.status)).reduce((s, r) => s + r.guests, 0),
  }), [data]);

  // Tables that fit the party and are not held by another confirmed reservation in the same 2-hour window.
  const options = useMemo(() => {
    if (!assign) return [];
    const r = assign.r;
    return tables
      .filter((t) => t.seats >= r.guests)
      .map((t) => {
        const clash = data.find((x) => x.id !== r.id && x.table?.id === t.id && ['CONFIRMED', 'SEATED'].includes(x.status) && overlaps(x.startsAt, r.startsAt));
        return { ...t, clash };
      })
      .sort((a, b) => Boolean(a.clash) - Boolean(b.clash) || a.seats - b.seats);
  }, [assign, tables, data]);

  const act = async (fn, ok) => {
    try { await fn().unwrap(); toast.success(ok); } catch (e) { toast.error(errMsg(e)); }
  };
  const doConfirm = async () => {
    await act(() => confirmRes({ id: assign.r.id, tableId: Number(assign.tableId) }), 'Bron tasdiqlandi');
    setAssign(null);
  };
  const doCancel = async () => {
    await act(() => setStatus({ id: cancel.r.id, status: 'CANCELLED', reason: cancel.reason || null }), 'Bron bekor qilindi');
    setCancel(null);
  };

  const quick = [0, 1, 2].map((i) => today.add(i, 'day'));

  return (
    <div className="flex flex-col gap-5 p-4 md:p-6">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex gap-2">
          {quick.map((d, i) => {
            const v = d.format('YYYY-MM-DD');
            return (
              <Button key={v} size="sm" variant={date === v ? 'primary' : 'dark'} onClick={() => setDate(v)}>
                {i === 0 ? 'Bugun' : i === 1 ? 'Ertaga' : d.format('D MMM')}
              </Button>
            );
          })}
        </div>
        <Input type="date" aria-label="Sana" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className="w-[170px]" />
        <SegmentedControl size="sm" options={FILTERS} value={filter} onChange={setFilter} className="ml-auto" />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Clock} label={`Bronlar · ${tz(date).format('D MMMM')}`} value={stats.total} hint="bekor qilinganlarsiz" />
        <StatCard icon={MessageSquare} label="Tasdiq kutilmoqda" value={stats.pending} hint="stol biriktiring" />
        <StatCard icon={Users} label="Kutilayotgan mehmonlar" value={stats.guests} hint="faol bronlar bo'yicha" />
      </div>

      {isLoading ? <SkeletonList rows={4} className="h-24" /> : isError ? <ErrorState onRetry={refetch} /> : !list.length ? (
        <EmptyState compact image="/media/ui/set-table.webp" title="Bron yo'q" text="Bu kunga tanlangan holatdagi bron topilmadi." />
      ) : (
        <ul className="flex flex-col gap-3">
          {list.map((r) => {
            const s = RES_STATUS[r.status];
            const late = r.status === 'CONFIRMED' && new Date(r.startsAt).getTime() < Date.now() - 15 * 60000;
            return (
              <li key={r.id} className={clsx('card flex flex-wrap items-center gap-4 p-4 md:p-5', r.status === 'PENDING' && 'border-saroy-amber/40')}>
                <div className="flex w-[84px] flex-col items-center rounded-ctl border border-saroy-line py-2">
                  <span className="font-display text-2xl tabular">{tz(r.startsAt).format('HH:mm')}</span>
                  <span className="text-xs text-saroy-muted">2 soat</span>
                </div>
                <div className="flex min-w-[220px] flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{r.guestName}</span>
                    <Badge tone={s.tone}>{s.label}</Badge>
                    {late && <Badge tone="terra">15 daqiqadan ko&apos;p kechikmoqda</Badge>}
                    <span className="text-xs tabular text-saroy-muted">{r.code}</span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-saroy-muted">
                    <span className="flex items-center gap-1"><Users className="h-4 w-4" />{r.guests} kishi</span>
                    <a href={`tel:${r.phone}`} className="flex items-center gap-1 tabular hover:text-saroy-gold"><Phone className="h-4 w-4" />{r.phone}</a>
                    {r.table && <span className="flex items-center gap-1 text-saroy-cream"><Armchair className="h-4 w-4 text-saroy-gold" />{r.table.number}-stol · {r.table.zone}</span>}
                  </div>
                  {r.note && <p className="text-sm italic text-saroy-cream/80">«{r.note}»</p>}
                  {r.cancelReason && <p className="text-sm text-saroy-terra">Sabab: {r.cancelReason}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {r.status === 'PENDING' && <Button size="sm" icon={Check} onClick={() => setAssign({ r, tableId: '' })}>Stol biriktirish</Button>}
                  {r.status === 'CONFIRMED' && (
                    <>
                      <Button size="sm" variant="success" icon={UserCheck} loading={saving} onClick={() => act(() => setStatus({ id: r.id, status: 'SEATED' }), "Mehmonlar o'tqazildi")}>Keldi</Button>
                      <Button size="sm" variant="dark" icon={UserX} onClick={() => act(() => setStatus({ id: r.id, status: 'NO_SHOW' }), 'Kelmadi deb belgilandi')}>Kelmadi</Button>                    </>
                  )}
                  {r.status === 'SEATED' && <Button size="sm" variant="secondary" onClick={() => act(() => setStatus({ id: r.id, status: 'COMPLETED' }), 'Bron yakunlandi')}>Yakunlash</Button>}
                  {['PENDING', 'CONFIRMED'].includes(r.status) && (
                    <Button size="sm" variant="ghost" icon={XCircle} onClick={() => setCancel({ r, reason: '' })}>Bekor</Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal open={Boolean(assign)} onClose={() => setAssign(null)} size="sm" title={assign ? `${assign.r.guestName} · ${assign.r.guests} kishi · ${tz(assign.r.startsAt).format('HH:mm')}` : ''}
        footer={<><Button variant="ghost" onClick={() => setAssign(null)}>Bekor qilish</Button><Button loading={confirming} disabled={!assign?.tableId} onClick={doConfirm}>Tasdiqlash</Button></>}>
        {assign && (
          <div className="flex flex-col gap-3">
            <Select label="Stol" value={assign.tableId} onChange={(e) => setAssign({ ...assign, tableId: e.target.value })}>
              <option value="">— stolni tanlang —</option>
              {options.map((t) => (
                <option key={t.id} value={t.id} disabled={Boolean(t.clash)}>
                  {t.number}-stol · {t.zone} · {t.seats} kishilik{t.clash ? ` — band (${t.clash.code})` : ''}
                </option>
              ))}
            </Select>
            <p className="text-sm text-saroy-muted">Faqat {assign.r.guests} kishi sig&apos;adigan stollar ko&apos;rsatilgan. Tasdiqlanganda mijozga xabar boradi.</p>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={Boolean(cancel)} onClose={() => setCancel(null)} variant="danger" loading={saving} onConfirm={doCancel}
        title={`${cancel?.r.code} bekor qilinsinmi?`} confirmText="Bekor qilish">
        {cancel && <Textarea label="Sabab (mijozga yuboriladi)" rows={2} maxLength={200} value={cancel.reason} onChange={(e) => setCancel({ ...cancel, reason: e.target.value })} />}
      </ConfirmDialog>
    </div>
  );
}
