import { Link } from 'react-router-dom';
import { AlertTriangle, Clock, TrendingDown, UtensilsCrossed } from 'lucide-react';
import Skeleton from '../../../components/ui/Skeleton';
import { useWarningsQuery } from '../../../features/analytics/analyticsApi';
import { STATUS_META } from '../../../utils/statusMeta';
import { uz } from '../../../locales/uz';

export default function Warnings() {
  const { data, isLoading } = useWarningsQuery(undefined, { pollingInterval: 60000 });
  if (isLoading) return <Skeleton className="h-40" />;
  const empty = !data.staff.length && !data.lowDishes.length && !data.late.length;
  return (
    <div className="card p-5">
      <h3 className="mb-4 flex items-center gap-2 font-display text-h4"><AlertTriangle className="h-5 w-5 text-saroy-amber" />Ogohlantirishlar</h3>
      {empty ? <p className="text-sm text-[#8BC497]">Hammasi joyida — ogohlantirish yo'q.</p> : (
        <div className="grid gap-5 md:grid-cols-3">
          <div><p className="mb-2 flex items-center gap-2 text-sm text-saroy-muted"><TrendingDown className="h-4 w-4" />Haftalik balli manfiy</p>
            <ul className="flex flex-col gap-1.5 text-sm">{data.staff.map((s) => <li key={s.id}><Link className="hover:text-saroy-gold" to={`/direktor/xodimlar/${s.id}`}>{s.fullName}</Link> <span className="text-saroy-muted">({uz.roles[s.role]})</span> <b className="text-[#E58C76] tabular">{s.points}</b></li>)}{!data.staff.length && <li className="text-saroy-muted">Yo'q</li>}</ul></div>
          <div><p className="mb-2 flex items-center gap-2 text-sm text-saroy-muted"><UtensilsCrossed className="h-4 w-4" />Bahosi 3.5 dan past taomlar</p>
            <ul className="flex flex-col gap-1.5 text-sm">{data.lowDishes.map((d) => <li key={d.name}>{d.name} <b className="text-[#E58C76]">{d.avg} ★</b></li>)}{!data.lowDishes.length && <li className="text-saroy-muted">Yo'q</li>}</ul></div>
          <div><p className="mb-2 flex items-center gap-2 text-sm text-saroy-muted"><Clock className="h-4 w-4" />Hozir kechikayotgan buyurtmalar</p>
            <ul className="flex flex-col gap-1.5 text-sm">{data.late.map((o) => <li key={o.id}><b>{o.code}</b> · {STATUS_META[o.status].label}{o.table ? ` · ${o.table}-stol` : ''}</li>)}{!data.late.length && <li className="text-saroy-muted">Yo'q</li>}</ul></div>
        </div>
      )}
    </div>
  );
}
