import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { Plus } from 'lucide-react';
import Tabs from '../../components/ui/Tabs';
import Drawer from '../../components/ui/Drawer';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import Price from '../../components/ui/Price';
import { SkeletonGrid } from '../../components/ui/Skeleton';
import { useTablesQuery } from '../../features/menu/menuApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { ZONES } from '../../components/menu/zones';
import { formatTime } from '../../utils/formatDate';

const COLORS = { FREE: 'border-saroy-olive/70 bg-saroy-olive/15 text-[#8BC497]', OCCUPIED: 'border-saroy-amber/70 bg-saroy-amber/15 text-[#F0B475]', RESERVED: 'border-white/15 bg-white/5 text-saroy-muted' };
const LABELS = { FREE: "Bo'sh", OCCUPIED: 'Band', RESERVED: 'Bron' };

export default function WaiterTables() {
  useDocumentTitle('Stollar');
  const [zone, setZone] = useState(ZONES[0]);
  const [sel, setSel] = useState(null);
  const navigate = useNavigate();
  const { data = [], isLoading } = useTablesQuery();
  const tables = data.filter((t) => t.zone === zone);
  const selected = data.find((t) => t.id === sel);
  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-h3">Stollar</h1>
      <Tabs value={zone} onChange={setZone} tabs={ZONES.map((z) => ({ value: z, label: z, count: data.filter((t) => t.zone === z).length }))} />
      <div className="flex gap-4 text-xs text-saroy-muted">{Object.entries(LABELS).map(([k, l]) => <span key={k} className="flex items-center gap-1.5"><span className={clsx('h-3 w-3 rounded border', COLORS[k])} />{l}</span>)}</div>
      {isLoading ? <SkeletonGrid count={6} className="h-24" /> : (
        <div className="flex flex-wrap gap-3">
          {tables.map((t) => {
            const size = t.seats >= 8 ? 'h-32 w-32' : t.seats >= 6 ? 'h-28 w-28' : t.seats >= 4 ? 'h-24 w-24' : 'h-20 w-20';
            return (
              <button key={t.id} type="button" onClick={() => setSel(t.id)} className={clsx('flex flex-col items-center justify-center rounded-[22px] border-2 transition active:scale-95', size, COLORS[t.status])} aria-label={`${t.number}-stol, ${LABELS[t.status]}, ${t.seats} kishilik`}>
                <span className="font-display text-3xl">{t.number}</span>
                <span className="text-[11px]">{t.seats} kishi</span>
                {t.upcomingReservation && <span className="mt-0.5 rounded-full bg-saroy-gold/20 px-1.5 text-[10px] tabular text-saroy-goldLt">bron {formatTime(t.upcomingReservation.startsAt)}</span>}
              </button>
            );
          })}
        </div>
      )}
      <Drawer open={Boolean(selected)} onClose={() => setSel(null)} side="bottom" title={selected ? `${selected.number}-stol · ${selected.zone}` : ''}>
        {selected && (
          <div className="flex flex-col gap-4 pb-4">
            <p className="text-sm text-saroy-muted">{selected.seats} kishilik · {LABELS[selected.status]}</p>
            {selected.upcomingReservation && <p className="rounded-ctl border border-saroy-gold/40 p-3 text-sm">Bron: <b className="tabular">{formatTime(selected.upcomingReservation.startsAt)}</b> · {selected.upcomingReservation.guestName} · {selected.upcomingReservation.guests} kishi</p>}
            {selected.orders.length ? selected.orders.map((o) => (
              <div key={o.id} className="flex items-center justify-between rounded-ctl border border-saroy-line p-3">
                <div><div className="font-semibold">{o.code}</div><div className="text-xs text-saroy-muted">{o.waiter?.fullName ?? 'Afitsant tayinlanmagan'}</div></div>
                <div className="flex flex-col items-end gap-1"><StatusBadge status={o.status} /><Price value={o.total} className="text-sm" /></div>
              </div>
            )) : <p className="text-saroy-muted">Faol buyurtma yo'q.</p>}
            <Button size="xl" icon={Plus} full onClick={() => navigate(`/afitsant/yangi?stol=${selected.id}`)}>Buyurtma ochish</Button>
          </div>
        )}
      </Drawer>
    </div>
  );
}
