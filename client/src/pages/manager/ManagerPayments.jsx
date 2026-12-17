import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Banknote, CreditCard, Download, Receipt, Wallet, HandHeart } from 'lucide-react';
import clsx from 'clsx';
import StatCard from '../../components/ui/StatCard';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import SegmentedControl from '../../components/ui/SegmentedControl';
import Input from '../../components/ui/Input';
import Pagination from '../../components/ui/Pagination';
import ErrorState from '../../components/ui/ErrorState';
import { SkeletonList } from '../../components/ui/Skeleton';
import { usePaymentsQuery } from '../../features/payments/paymentsApi';
import { setHighlightPayment } from '../../features/notifications/notificationsSlice';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatSum } from '../../utils/formatSum';
import { formatDateTime, tz } from '../../utils/formatDate';

function range(preset, custom) {
  const now = tz(new Date());
  if (preset === 'today') return { from: now.startOf('day'), to: now.endOf('day') };
  if (preset === 'yesterday') return { from: now.subtract(1, 'day').startOf('day'), to: now.subtract(1, 'day').endOf('day') };
  if (preset === '7d') return { from: now.subtract(6, 'day').startOf('day'), to: now.endOf('day') };
  if (preset === 'month') return { from: now.startOf('month'), to: now.endOf('day') };
  return { from: tz(custom.from).startOf('day'), to: tz(custom.to).endOf('day') };
}

export default function ManagerPayments() {
  useDocumentTitle("To'lovlar");
  const [preset, setPreset] = useState('today');
  const [custom, setCustom] = useState({ from: tz(new Date()).format('YYYY-MM-DD'), to: tz(new Date()).format('YYYY-MM-DD') });
  const [method, setMethod] = useState('');
  const [page, setPage] = useState(1);
  const highlight = useSelector((s) => s.notifications.highlightPayment);
  const dispatch = useDispatch();
  const r = useMemo(() => range(preset, custom), [preset, custom]);
  const params = { from: r.from.toISOString(), to: r.to.toISOString(), page, limit: 25, ...(method && { method }) };
  const { data, isLoading, isError, refetch } = usePaymentsQuery(params);
  useEffect(() => setPage(1), [preset, method, custom]);
  useEffect(() => {
    if (!highlight) return undefined;
    const t = setTimeout(() => dispatch(setHighlightPayment(null)), 3000);
    return () => clearTimeout(t);
  }, [highlight, dispatch]);
  const csvUrl = `/api/payments/export.csv?${new URLSearchParams({ from: params.from, to: params.to, ...(method && { method }) })}`;
  const s = data?.summary;

  const columns = [
    { key: 'time', header: 'Vaqt', render: (p) => <span className="tabular">{formatDateTime(p.createdAt)}</span> },
    { key: 'code', header: 'Buyurtma', render: (p) => <b className="tabular">{p.order.code}</b> },
    { key: 'table', header: 'Stol', render: (p) => (p.order.table ? `${p.order.table.number}-stol` : 'Olib ketish') },
    { key: 'method', header: 'Usul', render: (p) => (p.method === 'CASH' ? <Badge tone="olive" icon={Banknote}>Naqd</Badge> : <Badge tone="sky" icon={CreditCard}>Karta · {p.cardType} •••• {p.cardLast4}</Badge>) },
    { key: 'amount', header: 'Summa', align: 'right', render: (p) => <b>{formatSum(p.amount)}</b> },
    { key: 'tip', header: 'Choy puli', align: 'right', render: (p) => (p.tip > 0 ? <span className="text-saroy-gold">{formatSum(p.tip)}</span> : <span className="text-saroy-muted">—</span>) },
    { key: 'by', header: 'Qabul qildi', render: (p) => p.receivedBy?.fullName ?? <span className="text-saroy-muted">Mijoz (onlayn)</span> },
    { key: 'receipt', header: 'Chek', render: (p) => <Link to={`/chek/${p.orderId}`} aria-label={`${p.order.code} cheki`} className="inline-flex rounded p-1.5 text-saroy-gold hover:bg-white/5"><Receipt className="h-4 w-4" /></Link> },
  ];

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={Wallet} label="Jami" value={s?.total ?? 0} format={formatSum} />
        <StatCard icon={Banknote} label="Naqd" value={s?.cash ?? 0} format={formatSum} />
        <StatCard icon={CreditCard} label="Karta" value={s?.card ?? 0} format={formatSum} />
        <StatCard icon={Receipt} label="To'lovlar soni" value={s?.count ?? 0} />
        <StatCard icon={HandHeart} label="Choy puli (afitsantlarga)" value={s?.tips ?? 0} format={formatSum} />
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <SegmentedControl label="Davr" value={preset} onChange={setPreset} options={[{ value: 'today', label: 'Bugun' }, { value: 'yesterday', label: 'Kecha' }, { value: '7d', label: '7 kun' }, { value: 'month', label: 'Oy' }, { value: 'custom', label: 'Tanlash' }]} />
        {preset === 'custom' && (
          <div className="flex gap-2">
            <Input type="date" label="Dan" value={custom.from} onChange={(e) => setCustom({ ...custom, from: e.target.value })} />
            <Input type="date" label="Gacha" value={custom.to} onChange={(e) => setCustom({ ...custom, to: e.target.value })} />
          </div>
        )}
        <SegmentedControl label="Usul" value={method} onChange={setMethod} options={[{ value: '', label: 'Hammasi' }, { value: 'CASH', label: 'Naqd' }, { value: 'CARD', label: 'Karta' }]} />
        <a href={csvUrl} className="ml-auto" download><Button variant="secondary" icon={Download}>CSV yuklab olish</Button></a>
      </div>
      {isError ? <ErrorState onRetry={refetch} /> : isLoading ? <SkeletonList rows={6} className="h-12" /> : (
        <>
          <Table columns={columns} rows={data.items} empty="Bu davrda to'lov yo'q" rowClassName={(p) => clsx(p.id === highlight && 'animate-flash')} caption="To'lovlar" />
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
