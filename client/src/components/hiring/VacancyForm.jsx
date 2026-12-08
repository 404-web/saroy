import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';
import { useCreateVacancyMutation, useUpdateVacancyMutation } from '../../features/hiring/hiringApi';
import { errMsg } from '../../app/api';

const ROLE_IMG = { WAITER: '/media/ui/vacancy-waiter.webp', CHEF: '/media/ui/vacancy-cook.webp', MANAGER: '/media/ui/vacancy-waiter.webp', OTHER: '/media/ui/vacancy-barista.webp' };
const EMPTY = { title: '', role: 'WAITER', salaryFrom: '4000000', salaryTo: '6000000', schedule: '2/2, 10:00–23:00', description: '', requirements: '', imageUrl: '' };

export default function VacancyForm({ vacancy, onClose }) {
  const [f, setF] = useState(EMPTY);
  const [create, { isLoading: c }] = useCreateVacancyMutation();
  const [update, { isLoading: u }] = useUpdateVacancyMutation();
  useEffect(() => { if (vacancy) setF(vacancy.id ? { ...vacancy, salaryFrom: String(vacancy.salaryFrom), salaryTo: String(vacancy.salaryTo) } : EMPTY); }, [vacancy]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async () => {
    const body = { title: f.title.trim(), role: f.role, salaryFrom: Number(f.salaryFrom), salaryTo: Number(f.salaryTo), schedule: f.schedule.trim(), description: f.description.trim(), requirements: f.requirements.trim(), imageUrl: f.imageUrl.trim() || ROLE_IMG[f.role] };
    try {
      if (vacancy.id) await update({ id: vacancy.id, ...body }).unwrap(); else await create(body).unwrap();
      toast.success('Vakansiya saqlandi'); onClose();
    } catch (e) { toast.error(errMsg(e)); }
  };
  const valid = f.title.trim().length >= 3 && f.description.trim().length >= 10 && f.requirements.trim().length >= 3 && Number(f.salaryTo) >= Number(f.salaryFrom);
  return (
    <Modal open={Boolean(vacancy)} onClose={onClose} size="lg" title={vacancy?.id ? 'Vakansiyani tahrirlash' : 'Yangi vakansiya'} footer={<><Button variant="ghost" onClick={onClose}>Bekor qilish</Button><Button loading={c || u} disabled={!valid} onClick={submit}>Saqlash</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Lavozim nomi" value={f.title} onChange={set('title')} required />
        <Select label="Rol" value={f.role} onChange={set('role')}><option value="WAITER">Afitsant</option><option value="CHEF">Oshpaz</option><option value="MANAGER">Menejer</option><option value="OTHER">Boshqa</option></Select>
        <Input type="number" step={100000} label="Maosh (dan), so'm" value={f.salaryFrom} onChange={set('salaryFrom')} />
        <Input type="number" step={100000} label="Maosh (gacha), so'm" value={f.salaryTo} onChange={set('salaryTo')} error={Number(f.salaryTo) < Number(f.salaryFrom) ? "Oraliq noto'g'ri" : undefined} />
        <Input label="Ish jadvali" value={f.schedule} onChange={set('schedule')} className="sm:col-span-2" />
        <Textarea label="Tavsif" value={f.description} onChange={set('description')} maxLength={1000} rows={3} className="sm:col-span-2" />
        <Textarea label="Talablar (har biri yangi qatorda)" value={f.requirements} onChange={set('requirements')} maxLength={1000} rows={4} className="sm:col-span-2" />
        <Input label="Rasm havolasi (ixtiyoriy)" placeholder={ROLE_IMG[f.role]} value={f.imageUrl} onChange={set('imageUrl')} className="sm:col-span-2" />
      </div>
    </Modal>
  );
}
