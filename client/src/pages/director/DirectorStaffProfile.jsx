import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowLeft, Gift, Phone, Receipt, Star, Timer, Trophy, CalendarDays } from 'lucide-react';
import Avatar from '../../components/ui/Avatar';
import StatCard from '../../components/ui/StatCard';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import StatusBadge from '../../components/ui/StatusBadge';
import Rating from '../../components/ui/Rating';
import Skeleton from '../../components/ui/Skeleton';
import ErrorState from '../../components/ui/ErrorState';
import LevelBar from '../../components/points/LevelBar';
import BadgeChip from '../../components/points/BadgeChip';
import PointsTimeline from '../../components/points/PointsTimeline';
import ManualPointsModal from './ManualPointsModal';
import { axis, grid, tooltipStyle } from '../../components/charts/theme';
import { useStaffProfileQuery } from '../../features/staff/staffApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { dayjs, formatDate, formatDateTime } from '../../utils/formatDate';
import { formatSum } from '../../utils/formatSum';
import { placeLabel } from '../../utils/statusMeta';
import { uz } from '../../locales/uz';

export default function DirectorStaffProfile() {
  const { id } = useParams();
  const { data: p, isLoading, isError, refetch } = useStaffProfileQuery(id);
  useDocumentTitle(p ? p.user.fullName : 'Xodim profili');
  const [modal, setModal] = useState(false);
  if (isLoading) return <div className="p-6"><Skeleton className="h-[600px]" /></div>;
  if (isError) return <div className="p-6"><ErrorState onRetry={refetch} /></div>;
  const u = p.user;
  const series = Array.from({ length: 30 }, (_, i) => {
    const d = dayjs().subtract(29 - i, 'day').format('YYYY-MM-DD');
    return { date: d, label: dayjs(d).format('DD.MM'), points: p.daily[d] ?? 0 };
  });
  const st = p.monthStats;
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <Link to="/direktor/xodimlar" className="inline-flex items-center gap-1 text-sm text-saroy-muted hover:text-saroy-gold"><ArrowLeft className="h-4 w-4" />Xodimlar</Link>
      <div className="card flex flex-col gap-5 p-6 md:flex-row md:items-center">
        <Avatar name={u.fullName} src={u.avatarUrl} size="2xl" ring />
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3"><h2 className="font-display text-h2">{u.fullName}</h2>{!u.isActive && <span className="rounded-full bg-saroy-terra/20 px-2 py-0.5 text-xs text-[#E58C76]">Faol emas</span>}</div>
          <p className="text-saroy-gold">{uz.roles[u.role]}</p>
          <div className="flex flex-wrap gap-4 text-sm text-saroy-muted"><span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" />Ishga kirgan: {formatDate(u.hiredAt)}</span><span className="flex items-center gap-1.5 tabular"><Phone className="h-4 w-4" />{u.phone}</span></div>
          <div className="max-w-md pt-1"><LevelBar level={p.level} total={p.totalPoints} /></div>
          {p.badges.length > 0 && <div className="flex flex-wrap gap-2 pt-1">{p.badges.map((b) => <BadgeChip key={b} code={b} />)}</div>}
        </div>
        {u.role !== 'DIRECTOR' && <Button icon={Gift} onClick={() => setModal(true)}>Ball berish / jarima</Button>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={Trophy} label="Jami ball" value={p.totalPoints} />
        <StatCard icon={Trophy} label="Oy balli" value={p.monthPoints} />
        <StatCard icon={Receipt} label="Buyurtmalar (oy)" value={st?.orders ?? 0} />
        <StatCard icon={Star} label="O'rtacha baho" value={st?.avgRating ?? null} format={(v) => (v ? `${v.toFixed(1)} ★` : '—')} />
        <StatCard icon={Timer} label="O'rtacha vaqt" value={st?.avgTime ?? null} format={(v) => (v ? `${v.toFixed(1)} daq` : '—')} />
      </div>
      <div className="flex flex-col gap-6 xl:flex-row">
        <div className="card p-5 xl:w-2/3">
          <h3 className="mb-4 font-display text-h4">Kunlik ballar (30 kun)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={series} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid {...grid} /><XAxis dataKey="label" {...axis} minTickGap={16} /><YAxis {...axis} />
              <Tooltip {...tooltipStyle} formatter={(v) => [`${v} ball`, 'Ball']} />
              <Line type="monotone" dataKey="points" stroke="#C9A24A" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card max-h-[340px] overflow-y-auto p-5 xl:w-1/3"><h3 className="mb-3 font-display text-h4">Ball tarixi</h3><PointsTimeline events={p.events} filterable /></div>
      </div>
      <div className="flex flex-col gap-6 xl:flex-row">
        <div className="xl:w-2/3">
          <h3 className="mb-3 font-display text-h4">So'nggi 50 buyurtma</h3>
          <Table rows={p.orders} columns={[
            { key: 'code', header: 'Kod', render: (o) => <b className="tabular">{o.code}</b> },
            { key: 'date', header: 'Sana', render: (o) => <span className="tabular">{formatDateTime(o.createdAt)}</span> },
            { key: 'place', header: 'Joy', render: (o) => placeLabel(o) },
            { key: 'status', header: 'Holat', render: (o) => <StatusBadge status={o.status} /> },
            { key: 'total', header: 'Summa', align: 'right', render: (o) => formatSum(o.total) },
          ]} />
        </div>
        <div className="card p-5 xl:w-1/3">
          <h3 className="mb-3 font-display text-h4">Mijozlar fikri</h3>
          {!p.ratings.length && <p className="text-sm text-saroy-muted">Izohli baho yo'q</p>}
          <ul className="flex flex-col gap-3">
            {p.ratings.map((r) => (
              <li key={r.id} className="border-b border-saroy-line/60 pb-3 last:border-0">
                <Rating value={u.role === 'WAITER' ? r.serviceStars : r.foodStars} size="sm" />
                <p className="mt-1 text-sm italic">«{r.comment}»</p>
                <p className="text-xs text-saroy-muted">{r.customer?.fullName?.split(' ')[0] ?? 'Mehmon'} · {r.order.code} · {formatDate(r.createdAt)}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <ManualPointsModal open={modal} onClose={() => setModal(false)} userId={u.id} />
    </div>
  );
}
