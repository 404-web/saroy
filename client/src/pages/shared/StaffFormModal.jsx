import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import PhoneInput, { formatPhone, toE164 } from '../public/auth/PhoneInput';
import { useCreateStaffMutation, useUpdateStaffMutation } from '../../features/staff/staffApi';
import { errMsg } from '../../app/api';
import { uz } from '../../locales/uz';

export default function StaffFormModal({ staff, roles, onClose, onCreated }) {
  const [f, setF] = useState({ fullName: '', phone: '', role: roles[0] });
  const [create, { isLoading: c }] = useCreateStaffMutation();
  const [update, { isLoading: u }] = useUpdateStaffMutation();
  useEffect(() => {
    if (staff) setF(staff.id ? { fullName: staff.fullName, phone: formatPhone(staff.phone), role: staff.role } : { fullName: '', phone: '', role: roles[0] });
  }, [staff, roles]);
  const submit = async () => {
    const body = { fullName: f.fullName.trim(), phone: toE164(f.phone), role: f.role };
    try {
      if (staff.id) { await update({ id: staff.id, ...body }).unwrap(); toast.success('Saqlandi'); onClose(); }
      else { const res = await create(body).unwrap(); onClose(); onCreated?.({ name: res.user.fullName, phone: res.user.phone, password: res.tempPassword }); }
    } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <Modal open={Boolean(staff)} onClose={onClose} size="sm" title={staff?.id ? 'Xodimni tahrirlash' : 'Yangi xodim'} footer={<><Button variant="ghost" onClick={onClose}>Bekor qilish</Button><Button loading={c || u} disabled={f.fullName.trim().length < 2 || toE164(f.phone).length !== 13} onClick={submit}>Saqlash</Button></>}>
      <div className="flex flex-col gap-4">
        <Input label="Ism va familiya" value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} />
        <PhoneInput value={f.phone} onChange={(v) => setF({ ...f, phone: v })} />
        <Select label="Rol" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} disabled={roles.length === 1}>
          {roles.map((r) => <option key={r} value={r}>{uz.roles[r]}</option>)}
        </Select>
      </div>
    </Modal>
  );
}
