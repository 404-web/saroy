import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarPlus, Clock, Users } from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { SkeletonList } from '../../components/ui/Skeleton';
import { useMyReservationsQuery, useSetReservationStatusMutation } from '../../features/reservations/reservationsApi';
import { RES_STATUS } from '../../components/reservations/reservationMeta';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { tz } from '../../utils/formatDate';

export default function MyReservationsPage() {
  useDocumentTitle('Bronlarim');
  const { data = [], isLoading, isError, refetch } = useMyReservationsQuery();
  const [setStatus, { isLoading: cancelling }] = useSetReservationStatusMutation();
  const [cancel, setCancel] = useState(null);
  const now = Date.now();
  const upcoming = data.filter((r) => ['PENDING', 'CONFIRMED'].includes(r.status) && new Date(r.startsAt) > now - 3600000);
  const past = data.filter((r) => !upcoming.includes(r));

  const doCancel = async () => {
    try {
      await setStatus({ id: cancel.id, status: 'CANCELLED', reason: 'Mijoz bekor qildi' }).unwrap();
      toast.success('Bron bekor qilindi');
    } catch (e) { toast.error(errMsg(e)); }
    setCancel(null);
  };

  return (
    <section className="container-x max-w-3xl pb-20 pt-28">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-h1">Bronlarim</h1>
        <Link to="/bron"><Button icon={CalendarPlus}>Yangi bron</Button></Link>
      </div>
      {isLoading ? <SkeletonList rows={3} className="h-28" /> : isError ? <ErrorState onRetry={refetch} /> : !data.length ? (
        <EmptyState image="/media/ui/set-table.webp" title="Hali bron yo'q" text="Do'stlar yoki oila bilan kechki ovqat uchun stolni oldindan band qiling." action="Stol bron qilish" actionTo="/bron" />
      ) : (
        <div className="flex flex-col gap-8">
          {upcoming.length > 0 && <List title="Kelgusi" items={upcoming} onCancel={setCancel} />}
          {past.length > 0 && <List title="Tarix" items={past} />}
        </div>
      )}
      <ConfirmDialog open={Boolean(cancel)} onClose={() => setCancel(null)} variant="danger" loading={cancelling}
        title={`${cancel?.code} bekor qilinsinmi?`} text="Stol boshqa mehmonlarga beriladi." confirmText="Bekor qilish" onConfirm={doCancel} />
    </section>
  );
}

function List({ title, items, onCancel }) {
  return (
    <div>
      <h2 className="mb-3 font-display text-h4">{title}</h2>
      <ul className="flex flex-col gap-3">
        {items.map((r) => {
          const s = RES_STATUS[r.status];
          return (
            <li key={r.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-3"><span className="font-display text-xl">{tz(r.startsAt).format('D MMMM, dddd')}</span><Badge tone={s.tone}>{s.label}</Badge></div>
                <div className="flex flex-wrap gap-4 text-sm text-saroy-muted">
                  <span className="flex items-center gap-1 tabular"><Clock className="h-4 w-4" />{tz(r.startsAt).format('HH:mm')}</span>
                  <span className="flex items-center gap-1"><Users className="h-4 w-4" />{r.guests} kishi</span>
                  {r.table && <span>{r.table.number}-stol · {r.table.zone}</span>}
                  <span className="tabular">{r.code}</span>
                </div>
                {r.status === 'CANCELLED' && r.cancelReason && <p className="text-sm text-[#E58C76]">Sabab: {r.cancelReason}</p>}
              </div>
              {onCancel && <Button size="sm" variant="ghost" onClick={() => onCancel(r)}>Bekor qilish</Button>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
