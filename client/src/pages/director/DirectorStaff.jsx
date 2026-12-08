import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { KeyRound, Pencil, UserPlus } from 'lucide-react';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import IconButton from '../../components/ui/IconButton';
import Toggle from '../../components/ui/Toggle';
import Avatar from '../../components/ui/Avatar';
import Tabs from '../../components/ui/Tabs';
import SearchInput from '../../components/ui/SearchInput';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { SkeletonList } from '../../components/ui/Skeleton';
import StaffFormModal from '../shared/StaffFormModal';
import TempPasswordModal from '../shared/TempPasswordModal';
import { useResetPasswordMutation, useStaffQuery, useUpdateStaffMutation } from '../../features/staff/staffApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatDate } from '../../utils/formatDate';
import { uz } from '../../locales/uz';

const ROLES = ['WAITER', 'CHEF', 'MANAGER', 'DIRECTOR'];

export default function DirectorStaff() {
  useDocumentTitle('Xodimlar');
  const navigate = useNavigate();
  const { data = [], isLoading } = useStaffQuery();
  const [update] = useUpdateStaffMutation();
  const [reset, { isLoading: resetting }] = useResetPasswordMutation();
  const [role, setRole] = useState('');
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null);
  const [temp, setTemp] = useState(null);
  const [resetFor, setResetFor] = useState(null);
  const list = data.filter((s) => (!role || s.role === role) && s.fullName.toLowerCase().includes(q.toLowerCase()));

  const columns = [
    { key: 'name', header: 'Xodim', render: (s) => <span className="flex items-center gap-3"><Avatar name={s.fullName} src={s.avatarUrl} size="sm" /><span><span className="block font-medium">{s.fullName}</span><span className="text-xs text-saroy-gold">{s.level?.name}</span></span></span> },
    { key: 'role', header: 'Rol', render: (s) => uz.roles[s.role] },
    { key: 'phone', header: 'Telefon', className: 'tabular' },
    { key: 'hiredAt', header: 'Ishga kirgan', render: (s) => formatDate(s.hiredAt) },
    { key: 'todayPoints', header: 'Bugun', align: 'right', render: (s) => (s.role === 'DIRECTOR' ? '—' : `${s.todayPoints > 0 ? '+' : ''}${s.todayPoints}`) },
    { key: 'active', header: 'Faol', render: (s) => <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}><Toggle checked={s.isActive} label={`${s.fullName} faol`} onChange={(v) => update({ id: s.id, isActive: v }).unwrap().catch((e) => toast.error(errMsg(e)))} /></span> },
    {
      key: 'act', header: '', render: (s) => (
        <span className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
          <IconButton size="sm" icon={Pencil} label={`${s.fullName} tahrirlash`} onClick={() => setForm(s)} />
          <IconButton size="sm" icon={KeyRound} label={`${s.fullName} parolini tiklash`} onClick={() => setResetFor(s)} />
        </span>
      ),
    },
  ];
  return (
    <div className="flex flex-col gap-5 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchInput value={q} onChange={setQ} placeholder="Ism bo'yicha qidirish…" className="w-full sm:w-72" />
        <Button icon={UserPlus} onClick={() => setForm({})}>Yangi xodim</Button>
      </div>
      <Tabs value={role} onChange={setRole} tabs={[{ value: '', label: 'Hammasi', count: data.length }, ...ROLES.map((r) => ({ value: r, label: uz.roles[r], count: data.filter((s) => s.role === r).length }))]} />
      {isLoading ? <SkeletonList rows={8} className="h-14" /> : <Table columns={columns} rows={list} onRowClick={(s) => navigate(`/direktor/xodimlar/${s.id}`)} caption="Barcha xodimlar" />}
      <StaffFormModal staff={form} roles={ROLES} onClose={() => setForm(null)} onCreated={setTemp} />
      <TempPasswordModal data={temp} onClose={() => setTemp(null)} />
      <ConfirmDialog open={Boolean(resetFor)} onClose={() => setResetFor(null)} loading={resetting} title="Parolni tiklash" text={`${resetFor?.fullName} uchun yangi vaqtinchalik parol yaratiladi. Eski parol ishlamay qoladi.`} confirmText="Tiklash"
        onConfirm={async () => { try { const r = await reset(resetFor.id).unwrap(); setTemp({ name: resetFor.fullName, phone: resetFor.phone, password: r.tempPassword }); setResetFor(null); } catch (e) { toast.error(errMsg(e)); } }} />
    </div>
  );
}
