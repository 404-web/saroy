import { useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, UserPlus } from 'lucide-react';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import IconButton from '../../components/ui/IconButton';
import Toggle from '../../components/ui/Toggle';
import Avatar from '../../components/ui/Avatar';
import Tabs from '../../components/ui/Tabs';
import { SkeletonList } from '../../components/ui/Skeleton';
import StaffFormModal from '../shared/StaffFormModal';
import TempPasswordModal from '../shared/TempPasswordModal';
import { useStaffQuery, useUpdateStaffMutation } from '../../features/staff/staffApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { uz } from '../../locales/uz';

const ROLES = ['WAITER', 'CHEF'];

export default function ManagerStaff() {
  useDocumentTitle('Xodimlar');
  const { data = [], isLoading } = useStaffQuery();
  const [update] = useUpdateStaffMutation();
  const [role, setRole] = useState('ALL');
  const [form, setForm] = useState(null);
  const [temp, setTemp] = useState(null);
  const list = data.filter((s) => ROLES.includes(s.role) && (role === 'ALL' || s.role === role));
  const columns = [
    { key: 'name', header: 'Xodim', render: (s) => <span className="flex items-center gap-3"><Avatar name={s.fullName} src={s.avatarUrl} size="sm" /><span><span className="block font-medium">{s.fullName}</span><span className="text-xs text-saroy-gold">{s.level?.name}</span></span></span> },
    { key: 'role', header: 'Rol', render: (s) => uz.roles[s.role] },
    { key: 'phone', header: 'Telefon', className: 'tabular' },
    { key: 'todayOrders', header: 'Bugungi buyurtmalar', align: 'right' },
    { key: 'todayPoints', header: 'Bugungi ball', align: 'right', render: (s) => <b className={s.todayPoints >= 0 ? 'text-[#8BC497]' : 'text-[#E58C76]'}>{s.todayPoints > 0 ? '+' : ''}{s.todayPoints}</b> },
    { key: 'active', header: 'Faol', render: (s) => <Toggle checked={s.isActive} label={`${s.fullName} faol`} onChange={(v) => update({ id: s.id, isActive: v }).unwrap().then(() => toast.success(v ? 'Faollashtirildi' : "O'chirildi")).catch((e) => toast.error(errMsg(e)))} /> },
    { key: 'act', header: '', render: (s) => <IconButton size="sm" icon={Pencil} label={`${s.fullName} tahrirlash`} onClick={() => setForm(s)} /> },
  ];
  return (
    <div className="flex flex-col gap-5 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={role} onChange={setRole} tabs={[{ value: 'ALL', label: 'Hammasi' }, { value: 'WAITER', label: 'Afitsantlar' }, { value: 'CHEF', label: 'Oshpazlar' }]} className="border-0" />
        <Button icon={UserPlus} onClick={() => setForm({})}>Yangi xodim</Button>
      </div>
      {isLoading ? <SkeletonList rows={6} className="h-14" /> : <Table columns={columns} rows={list} caption="Xodimlar" />}
      <StaffFormModal staff={form} roles={ROLES} onClose={() => setForm(null)} onCreated={setTemp} />
      <TempPasswordModal data={temp} onClose={() => setTemp(null)} />
    </div>
  );
}
