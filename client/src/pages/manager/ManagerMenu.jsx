import { useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import Tabs from '../../components/ui/Tabs';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import IconButton from '../../components/ui/IconButton';
import Toggle from '../../components/ui/Toggle';
import SearchInput from '../../components/ui/SearchInput';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import SmartImage from '../../components/media/SmartImage';
import { SkeletonList } from '../../components/ui/Skeleton';
import DishFormModal from './DishFormModal';
import CategoriesTab from './CategoriesTab';
import { useDeleteDishMutation, useMenuQuery, useSetAvailabilityMutation, useUpdateDishMutation } from '../../features/menu/menuApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatSum } from '../../utils/formatSum';

export default function ManagerMenu() {
  useDocumentTitle('Menyu');
  const [tab, setTab] = useState('dishes');
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null);
  const [del, setDel] = useState(null);
  const { data = [], isLoading } = useMenuQuery({});
  const [setAvail] = useSetAvailabilityMutation();
  const [update] = useUpdateDishMutation();
  const [remove, { isLoading: removing }] = useDeleteDishMutation();
  const list = data.filter((d) => d.name.toLowerCase().includes(q.toLowerCase()));
  const run = (p, ok) => p.unwrap().then(() => ok && toast.success(ok)).catch((e) => toast.error(errMsg(e)));

  const columns = [
    { key: 'photo', header: '', render: (d) => <SmartImage src={d.imageUrl} alt={d.name} className="h-12 w-16 rounded-lg" /> },
    { key: 'name', header: 'Nomi', render: (d) => <span className="font-medium">{d.name}</span> },
    { key: 'category', header: 'Kategoriya', render: (d) => d.category.name },
    { key: 'price', header: 'Narx', align: 'right', render: (d) => formatSum(d.price) },
    { key: 'prep', header: 'Tayyorlash', align: 'right', render: (d) => `${d.prepMinutes} daq` },
    { key: 'avail', header: 'Mavjud', render: (d) => <Toggle checked={d.isAvailable} label={`${d.name} mavjud`} onChange={(v) => run(setAvail({ id: d.id, isAvailable: v }))} /> },
    { key: 'pop', header: 'Mashhur', render: (d) => <Toggle checked={d.isPopular} label={`${d.name} mashhur`} onChange={(v) => run(update({ id: d.id, body: { isPopular: v } }))} /> },
    {
      key: 'act', header: '', render: (d) => (
        <div className="flex justify-end gap-1">
          <IconButton size="sm" icon={Pencil} label={`${d.name} tahrirlash`} onClick={() => setForm(d)} />
          <IconButton size="sm" icon={Trash2} label={`${d.name} o'chirish`} onClick={() => setDel(d)} />
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5 p-4 md:p-6">
      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'dishes', label: 'Taomlar', count: data.length }, { value: 'categories', label: 'Kategoriyalar' }]} />
      {tab === 'dishes' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SearchInput value={q} onChange={setQ} placeholder="Taom qidirish…" className="w-full sm:w-80" />
            <Button icon={Plus} onClick={() => setForm({})}>Yangi taom</Button>
          </div>
          {isLoading ? <SkeletonList rows={8} className="h-14" /> : <Table columns={columns} rows={list} caption="Taomlar" />}
        </>
      ) : <CategoriesTab />}
      <DishFormModal dish={form} onClose={() => setForm(null)} />
      <ConfirmDialog open={Boolean(del)} onClose={() => setDel(null)} variant="danger" loading={removing} title={`«${del?.name}» o'chirilsinmi?`} text="Buyurtmalarda ishtirok etgan taomni o'chirib bo'lmaydi — uni «mavjud emas» qiling." confirmText="O'chirish"
        onConfirm={async () => { await run(remove(del.id), "O'chirildi"); setDel(null); }} />
    </div>
  );
}
