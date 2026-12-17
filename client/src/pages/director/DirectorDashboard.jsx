import { useState } from 'react';
import { useSettings } from '../../features/settings/settingsApi';
import { useSelector } from 'react-redux';
import { Clock, PanelRightClose, PanelRightOpen, Receipt, Star, Wallet, ShoppingBag, UserPlus } from 'lucide-react';
import VideoBackground from '../../components/media/VideoBackground';
import StatCard from '../../components/ui/StatCard';
import SegmentedControl from '../../components/ui/SegmentedControl';
import Skeleton from '../../components/ui/Skeleton';
import ErrorState from '../../components/ui/ErrorState';
import { CardHeader } from '../../components/ui/Card';
import RevenueLine from '../../components/charts/RevenueLine';
import HourlyBar from '../../components/charts/HourlyBar';
import CategoryPie from '../../components/charts/CategoryPie';
import MethodDonut from '../../components/charts/MethodDonut';
import TopDishesBar from '../../components/charts/TopDishesBar';
import SpeedLines from '../../components/charts/SpeedLines';
import EmployeeOfMonth from '../../components/points/EmployeeOfMonth';
import LiveFeed from './dashboard/LiveFeed';
import Warnings from './dashboard/Warnings';
import { useByCategoryQuery, useOverviewQuery, usePaymentMethodsQuery, useRevenueByDayQuery, useRevenueByHourQuery, useSpeedQuery, useTopDishesQuery } from '../../features/analytics/analyticsApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatSum } from '../../utils/formatSum';
import { M } from '../../utils/media';

const DAYS = { today: 7, '7d': 7, '30d': 30, year: 365 };

function ChartCard({ title, subtitle, children, loading, className = '' }) {
  return <div className={`card p-5 ${className}`}><CardHeader title={title} subtitle={subtitle} />{loading ? <Skeleton className="h-64" /> : children}</div>;
}

export default function DirectorDashboard() {
  const { restaurantName } = useSettings();
  useDocumentTitle('Boshqaruv paneli');
  const [period, setPeriod] = useState('30d');
  const [feed, setFeed] = useState(true);
  const name = useSelector((st) => st.auth.user?.fullName?.split(' ')[0]);
  const ov = useOverviewQuery({ period });
  const rev = useRevenueByDayQuery({ days: DAYS[period] });
  const hour = useRevenueByHourQuery({ period });
  const cat = useByCategoryQuery({ period });
  const pm = usePaymentMethodsQuery({ period });
  const top = useTopDishesQuery({ period, limit: 10 });
  const speed = useSpeedQuery({ days: Math.min(DAYS[period], 90) });
  const c = ov.data?.current;
  const ch = ov.data?.change;

  return (
    <div className="flex flex-col">
      <VideoBackground src={M.video('director')} poster={M.poster('director')} opacity={0.25} overlay="none" className="h-[140px] border-b border-saroy-line">
        <div className="flex h-full flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-saroy-black via-saroy-black/70 to-transparent px-4 md:px-6">
          <div><span className="caption">{restaurantName} · Direktor</span><h2 className="font-display text-h2">Xush kelibsiz, {name}</h2></div>
          <div className="flex items-center gap-2">
            <SegmentedControl label="Davr" value={period} onChange={setPeriod} options={[{ value: 'today', label: 'Bugun' }, { value: '7d', label: '7 kun' }, { value: '30d', label: '30 kun' }, { value: 'year', label: 'Yil' }]} />
            <button type="button" onClick={() => setFeed((v) => !v)} className="hidden h-11 w-11 items-center justify-center rounded-ctl border border-saroy-line hover:border-saroy-gold/50 xl:flex" aria-label={feed ? 'Jonli lentani yashirish' : 'Jonli lentani ochish'}>{feed ? <PanelRightClose className="h-5 w-5" /> : <PanelRightOpen className="h-5 w-5" />}</button>
          </div>
        </div>
      </VideoBackground>
      <div className="flex gap-6 p-4 md:p-6">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {ov.isError ? <ErrorState onRetry={ov.refetch} /> : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
              <StatCard icon={Wallet} label="Tushum" value={c?.revenue} format={formatSum} trend={ch?.revenue} />
              <StatCard icon={ShoppingBag} label="Buyurtmalar" value={c?.orders} trend={ch?.orders} />
              <StatCard icon={Receipt} label="O'rtacha chek" value={c?.avgCheck} format={formatSum} trend={ch?.avgCheck} />
              <StatCard icon={Star} label="O'rtacha baho" value={c?.avgRating} format={(v) => `${v.toFixed(1)} ★`} trend={ch?.avgRating} />
              <StatCard icon={Clock} label="O'rtacha xizmat vaqti" value={c?.avgServiceMinutes} format={(v) => `${v.toFixed(1)} daq`} trend={ch?.avgServiceMinutes} invertTrend />
              <StatCard icon={UserPlus} label={`Mijozlar · jami ${c?.totalCustomers ?? 0}`} value={c?.newCustomers} format={(v) => `+${Math.round(v)} yangi`} trend={ch?.newCustomers} />
            </div>
          )}
          <div className="flex flex-col gap-6 xl:flex-row">
            <ChartCard title="Kunlik tushum" subtitle={`So'nggi ${DAYS[period]} kun`} loading={rev.isLoading} className="xl:w-2/3"><RevenueLine data={rev.data ?? []} /></ChartCard>
            <div className="xl:w-1/3"><EmployeeOfMonth /></div>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <ChartCard title="Soatlar bo'yicha buyurtmalar" subtitle="Eng band soatlar oltin rangda" loading={hour.isLoading}><HourlyBar data={hour.data ?? []} /></ChartCard>
            <ChartCard title="Kategoriyalar ulushi" loading={cat.isLoading}><CategoryPie data={cat.data ?? []} /></ChartCard>
            <ChartCard title="To'lov usullari" loading={pm.isLoading}><MethodDonut data={pm.data ?? []} /></ChartCard>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="Top 10 taom" loading={top.isLoading}><TopDishesBar data={top.data ?? []} /></ChartCard>
            <ChartCard title="Xizmat tezligi" subtitle="Daqiqalarda, kunlik o'rtacha" loading={speed.isLoading}><SpeedLines data={speed.data ?? []} /></ChartCard>
          </div>
          <Warnings />
        </div>
        {feed && <aside className="hidden w-[320px] shrink-0 xl:block"><LiveFeed /></aside>}
      </div>
    </div>
  );
}
