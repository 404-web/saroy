import { useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '../../components/ui/Modal';
import Select from '../../components/ui/Select';
import SegmentedControl from '../../components/ui/SegmentedControl';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import { useStaffQuery } from '../../features/staff/staffApi';
import { useManualPointsMutation } from '../../features/points/pointsApi';
import { errMsg } from '../../app/api';
import { uz } from '../../locales/uz';

export default function ManualPointsModal({ open, onClose, userId }) {
  const { data: staff = [] } = useStaffQuery();
  const [f, setF] = useState({ userId: userId ?? '', type: 'BONUS', points: 10, reason: '' });
  const [give, { isLoading }] = useManualPointsMutation();
  const people = staff.filter((s) => ['WAITER', 'CHEF', 'MANAGER'].includes(s.role) && s.isActive);
  const submit = async () => {
    try {
      await give({ userId: Number(f.userId || userId), type: f.type, points: Number(f.points), reason: f.reason.trim() }).unwrap();
      toast.success(f.type === 'BONUS' ? `+${f.points} ball berildi` : `−${f.points} ball jarima`);
      setF({ userId: userId ?? '', type: 'BONUS', points: 10, reason: '' });
      onClose();
    } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <Modal open={open} onClose={onClose} title="Ball berish / jarima" footer={<><Button variant="ghost" onClick={onClose}>Bekor qilish</Button><Button variant={f.type === 'BONUS' ? 'success' : 'danger'} loading={isLoading} disabled={!(f.userId || userId) || f.reason.trim().length < 5} onClick={submit}>{f.type === 'BONUS' ? `+${f.points} ball berish` : `−${f.points} jarima`}</Button></>}>
      <div className="flex flex-col gap-5">
        {!userId && (
          <Select label="Xodim" value={f.userId} onChange={(e) => setF({ ...f, userId: e.target.value })}>
            <option value="">Tanlang…</option>
            {people.map((p) => <option key={p.id} value={p.id}>{p.fullName} — {uz.roles[p.role]}</option>)}
          </Select>
        )}
        <SegmentedControl className="w-full" label="Turi" value={f.type} onChange={(v) => setF({ ...f, type: v })} options={[{ value: 'BONUS', label: "Rag'bat" }, { value: 'PENALTY', label: 'Jarima' }]} />
        <div>
          <label htmlFor="pts" className="mb-2 flex justify-between text-sm font-medium"><span>Ball</span><b className="text-saroy-gold tabular">{f.points}</b></label>
          <input id="pts" type="range" min={1} max={50} value={f.points} onChange={(e) => setF({ ...f, points: e.target.value })} className="w-full accent-[#C9A24A]" />
        </div>
        <Textarea label="Sabab" value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} maxLength={200} helper="Kamida 5 ta belgi — xodim buni ko'radi" required />
      </div>
    </Modal>
  );
}
