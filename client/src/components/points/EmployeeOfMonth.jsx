import { Crown } from 'lucide-react';
import Avatar from '../ui/Avatar';
import Skeleton from '../ui/Skeleton';
import { useEmployeeOfMonthQuery } from '../../features/points/pointsApi';
import { uz } from '../../locales/uz';

export default function EmployeeOfMonth() {
  const { data, isLoading } = useEmployeeOfMonthQuery();
  if (isLoading) return <Skeleton className="h-full min-h-[320px] rounded-card" />;
  return (
    <div className="card relative flex h-full flex-col items-center gap-4 overflow-hidden p-6 text-center">
      <div className="absolute inset-0 bg-gradient-to-b from-saroy-gold/15 via-transparent to-transparent" aria-hidden />
      <span className="caption relative">Oyning eng yaxshi xodimi</span>
      {!data ? <p className="relative py-10 text-saroy-muted">Bu oy hali ball yo'q</p> : (
        <>
          <div className="relative mt-2">
            <Crown className="absolute -top-7 left-1/2 h-8 w-8 -translate-x-1/2 fill-saroy-gold text-saroy-gold" aria-hidden />
            <div className="rounded-full border-4 border-saroy-gold p-1 shadow-gold-glow"><Avatar name={data.user.fullName} src={data.user.avatarUrl} size="xl" /></div>
          </div>
          <div className="relative">
            <h3 className="font-display text-h3">{data.user.fullName}</h3>
            <p className="text-sm text-saroy-gold">{uz.roles[data.user.role]} · {data.level.name}</p>
          </div>
          <div className="relative font-display text-[40px] leading-none text-saroy-gold tabular">{data.points} <span className="text-base text-saroy-muted">ball</span></div>
          <dl className="relative grid w-full grid-cols-3 gap-2 border-t border-saroy-line pt-4 text-sm">
            <div><dt className="text-xs text-saroy-muted">Buyurtma</dt><dd className="font-semibold tabular">{data.orders}</dd></div>
            <div><dt className="text-xs text-saroy-muted">Baho</dt><dd className="font-semibold tabular">{data.avgRating ? data.avgRating.toFixed(1) : '—'}</dd></div>
            <div><dt className="text-xs text-saroy-muted">Vaqt</dt><dd className="font-semibold tabular">{data.avgTime ? `${data.avgTime.toFixed(1)} d` : '—'}</dd></div>
          </dl>
        </>
      )}
    </div>
  );
}
