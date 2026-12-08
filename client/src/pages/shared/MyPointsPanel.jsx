import { Trophy } from 'lucide-react';
import LevelBar from '../../components/points/LevelBar';
import BadgeChip from '../../components/points/BadgeChip';
import PointsTimeline from '../../components/points/PointsTimeline';
import PointsBars from '../../components/charts/PointsBars';
import Skeleton from '../../components/ui/Skeleton';
import ErrorState from '../../components/ui/ErrorState';
import { useMyPointsQuery } from '../../features/points/pointsApi';
import { uz } from '../../locales/uz';

// Used by the waiter "Ballarim" page and the kitchen statistics page.
export default function MyPointsPanel({ role }) {
  const { data, isLoading, isError, refetch } = useMyPointsQuery();
  if (isLoading) return <Skeleton className="h-96" />;
  if (isError) return <ErrorState onRetry={refetch} />;
  const roleWord = role === 'CHEF' ? 'Oshpazlar' : role === 'MANAGER' ? 'Menejerlar' : 'Afitsantlar';
  return (
    <div className="flex flex-col gap-5">
      <div className="card relative overflow-hidden p-6">
        <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-saroy-gold/10" aria-hidden />
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-saroy-muted">Jami ball</p>
            <p className="font-display text-[56px] leading-none text-saroy-gold tabular">{data.total}</p>
            <p className="mt-2 text-sm">Bu oy: <b className="tabular">{data.monthPoints}</b> · Bugun: <b className="tabular">{data.todayPoints}</b></p>
          </div>
          <div className="flex flex-col items-end gap-1 text-right">
            <Trophy className="h-8 w-8 text-saroy-gold" aria-hidden />
            {data.rank && <p className="text-sm">{roleWord} orasida <b className="text-saroy-gold">{data.rank}-o'rin</b></p>}
          </div>
        </div>
        <div className="mt-5"><LevelBar level={data.level} total={data.total} /></div>
        {data.badges.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{data.badges.map((b) => <BadgeChip key={b} code={b} />)}</div>}
      </div>
      <div className="card p-5"><h2 className="mb-2 font-display text-h4">So'nggi 7 kun</h2><PointsBars data={data.last7} /></div>
      <div className="card p-5"><h2 className="mb-3 font-display text-h4">Ball tarixi</h2><PointsTimeline events={data.events} filterable /></div>
      <p className="text-center text-xs text-saroy-muted">{uz.roles[role]} · ballar avtomatik hisoblanadi</p>
    </div>
  );
}
