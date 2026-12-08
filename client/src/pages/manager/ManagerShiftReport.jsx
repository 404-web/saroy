import { Ban, ChefHat, Clock, HandPlatter, Printer, Receipt, Send, Wallet } from 'lucide-react';
import StatCard from '../../components/ui/StatCard';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Skeleton from '../../components/ui/Skeleton';
import ErrorState from '../../components/ui/ErrorState';
import TopDishesBar from '../../components/charts/TopDishesBar';
import { useShiftReportQuery } from '../../features/analytics/analyticsApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatSum } from '../../utils/formatSum';
import { formatLongDate, formatTime, minutesLabel } from '../../utils/formatDate';
import { uz } from '../../locales/uz';

export default function ManagerShiftReport() {
  useDocumentTitle('Smena hisoboti');
  const { data, isLoading, isError, refetch } = useShiftReportQuery();
  if (isLoading) return <div className="p-6"><Skeleton className="h-96" /></div>;
  if (isError) return <div className="p-6"><ErrorState onRetry={refetch} /></div>;
  const print = () => { document.body.dataset.print = 'report'; window.print(); delete document.body.dataset.print; };
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6" data-print-target="report">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="font-display text-h3">Bugungi smena</h2><p className="capitalize text-saroy-muted">{formatLongDate(data.date)}</p></div>
        <Button icon={Printer} className="no-print" onClick={print}>Chop etish</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Receipt} label="Buyurtmalar" value={data.ordersTotal} />
        <StatCard icon={Wallet} label="Tushum" value={data.revenue} format={formatSum} />
        <StatCard icon={Receipt} label="O'rtacha chek" value={data.avgCheck} format={formatSum} />
        <StatCard icon={Ban} label="Bekor qilingan" value={data.cancelled.length} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[[Send, 'Oshxonaga yuborish', data.avgDispatch], [ChefHat, 'Pishirish', data.avgCooking], [HandPlatter, 'Yetkazish', data.avgDelivery]].map(([Icon, label, v]) => (
          <div key={label} className="card flex items-center gap-4 p-5"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-saroy-gold/15 text-saroy-gold"><Icon className="h-5 w-5" /></span><div><p className="text-sm text-saroy-muted">O'rtacha {label.toLowerCase()}</p><p className="font-display text-2xl tabular">{minutesLabel(v)}</p></div></div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-1"><h3 className="mb-4 font-display text-h4">Bugungi top 5 taom</h3>{data.topDishes.length ? <TopDishesBar data={data.topDishes} /> : <p className="text-saroy-muted">Hali to'langan buyurtma yo'q</p>}</div>
        <div className="card p-5"><h3 className="mb-4 font-display text-h4">Kun xodimlari</h3>
          {data.staffOfDay.length ? <ul className="flex flex-col gap-3">{data.staffOfDay.map((r, i) => <li key={r.user.id} className="flex items-center gap-3"><span className="font-display text-xl text-saroy-gold">{i + 1}</span><Avatar name={r.user.fullName} src={r.user.avatarUrl} size="sm" /><span className="flex-1"><span className="block text-sm font-medium">{r.user.fullName}</span><span className="text-xs text-saroy-muted">{uz.roles[r.user.role]}</span></span><b className="tabular">+{r.points}</b></li>)}</ul> : <p className="text-saroy-muted">Bugun hali ball yo'q</p>}
        </div>
        <div className="card p-5"><h3 className="mb-4 flex items-center gap-2 font-display text-h4"><Clock className="h-5 w-5 text-saroy-terra" />Bekor qilinganlar</h3>
          {data.cancelled.length ? <ul className="flex flex-col gap-2 text-sm">{data.cancelled.map((c) => <li key={c.code} className="flex justify-between gap-2"><span><b>{c.code}</b> — {c.cancelReason}</span><span className="text-saroy-muted tabular">{formatTime(c.cancelledAt)}</span></li>)}</ul> : <p className="text-saroy-muted">Bekor qilingan buyurtma yo'q</p>}
        </div>
      </div>
    </div>
  );
}
