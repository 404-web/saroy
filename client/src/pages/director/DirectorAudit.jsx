import { useState } from 'react';
import { Link } from 'react-router-dom';
import Table from '../../components/ui/Table';
import Select from '../../components/ui/Select';
import Input from '../../components/ui/Input';
import Pagination from '../../components/ui/Pagination';
import Avatar from '../../components/ui/Avatar';
import ErrorState from '../../components/ui/ErrorState';
import { SkeletonList } from '../../components/ui/Skeleton';
import { useAuditQuery, useStaffQuery } from '../../features/staff/staffApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatDateTime, tz } from '../../utils/formatDate';
import { uz } from '../../locales/uz';

const META_LABELS = { code: 'Kod', name: 'Nomi', fullName: 'Ism', role: 'Rol', points: 'Ball', reason: 'Sabab', from: 'Dan', to: 'Ga', total: 'Summa', amount: 'Summa', isAvailable: 'Mavjud', title: 'Nomi', status: 'Holat', number: 'Stol', last4: 'Karta' };
function describe(meta) {
  if (!meta) return '—';
  return Object.entries(meta).filter(([k]) => META_LABELS[k]).map(([k, v]) => `${META_LABELS[k]}: ${typeof v === 'boolean' ? (v ? 'ha' : "yo'q") : v}`).join(' · ') || '—';
}
const entityLink = (i) => (i.entity === 'User' && i.entityId ? `/direktor/xodimlar/${i.entityId}` : i.entity === 'Order' && i.entityId ? `/buyurtma/${i.entityId}` : null);

export default function DirectorAudit() {
  useDocumentTitle('Audit jurnali');
  const [f, setF] = useState({ action: '', userId: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  const params = { page, limit: 25, ...(f.action && { action: f.action }), ...(f.userId && { userId: f.userId }), ...(f.from && { from: tz(f.from).startOf('day').toISOString() }), ...(f.to && { to: tz(f.to).endOf('day').toISOString() }) };
  const { data, isLoading, isError, refetch } = useAuditQuery(params);
  const { data: staff = [] } = useStaffQuery();
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setPage(1); };
  const columns = [
    { key: 'time', header: 'Vaqt', render: (i) => <span className="whitespace-nowrap tabular">{formatDateTime(i.createdAt)}</span> },
    { key: 'user', header: 'Foydalanuvchi', render: (i) => (i.user ? <span className="flex items-center gap-2"><Avatar name={i.user.fullName} size="xs" />{i.user.fullName} <span className="text-xs text-saroy-muted">({uz.roles[i.user.role]})</span></span> : 'Tizim') },
    { key: 'label', header: 'Amal', render: (i) => <span className="font-medium">{i.label}</span> },
    { key: 'entity', header: 'Obyekt', render: (i) => { const l = entityLink(i); return l ? <Link to={l} className="text-saroy-gold hover:underline">{i.entity} #{i.entityId}</Link> : `${i.entity}${i.entityId ? ` #${i.entityId}` : ''}`; } },
    { key: 'meta', header: 'Tafsilot', render: (i) => <span className="text-sm text-saroy-muted">{describe(i.meta)}</span> },
  ];
  return (
    <div className="flex flex-col gap-5 p-4 md:p-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Select label="Amal" value={f.action} onChange={set('action')}><option value="">Hammasi</option>{Object.entries(data?.actions ?? {}).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
        <Select label="Foydalanuvchi" value={f.userId} onChange={set('userId')}><option value="">Hammasi</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.fullName}</option>)}</Select>
        <Input type="date" label="Dan" value={f.from} onChange={set('from')} />
        <Input type="date" label="Gacha" value={f.to} onChange={set('to')} />
      </div>
      {isError ? <ErrorState onRetry={refetch} /> : isLoading ? <SkeletonList rows={10} className="h-12" /> : (
        <>
          <Table columns={columns} rows={data.items} empty="Yozuv topilmadi" caption="Audit jurnali" />
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
