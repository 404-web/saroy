import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ImagePlus } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Textarea from '../../components/ui/Textarea';
import Toggle from '../../components/ui/Toggle';
import Button from '../../components/ui/Button';
import SegmentedControl from '../../components/ui/SegmentedControl';
import { useCategoriesQuery, useCreateDishMutation, useUpdateDishMutation } from '../../features/menu/menuApi';
import { errMsg } from '../../app/api';

const EMPTY = { name: '', categoryId: '', price: '', unit: 'porsiya', weight: '', prepMinutes: '10', description: '', imageUrl: '', isAvailable: true, isPopular: false, isSpicy: false, isVegetarian: false };

export default function DishFormModal({ dish, onClose }) {
  const { data: cats = [] } = useCategoriesQuery();
  const [f, setF] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [mode, setMode] = useState('url');
  const [errors, setErrors] = useState({});
  const [create, { isLoading: c }] = useCreateDishMutation();
  const [update, { isLoading: u }] = useUpdateDishMutation();
  useEffect(() => {
    if (!dish) return;
    setF(dish.id ? { ...EMPTY, ...dish, categoryId: String(dish.categoryId), price: String(dish.price), prepMinutes: String(dish.prepMinutes), weight: dish.weight ?? '' } : { ...EMPTY, categoryId: String(cats[0]?.id ?? '') });
    setPreview(dish.imageUrl ?? '');
    setFile(null);
    setErrors({});
  }, [dish, cats]);
  useEffect(() => () => { if (preview.startsWith('blob:')) URL.revokeObjectURL(preview); }, [preview]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const pickFile = (fl) => {
    if (!fl) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(fl.type)) { setErrors({ ...errors, image: 'Faqat JPG, PNG yoki WEBP' }); return; }
    if (fl.size > 3 * 1024 * 1024) { setErrors({ ...errors, image: 'Rasm 3 MB dan katta' }); return; }
    setFile(fl);
    setPreview(URL.createObjectURL(fl));
    setErrors({ ...errors, image: undefined });
  };

  const submit = async () => {
    const errs = {};
    if (f.name.trim().length < 2) errs.name = 'Nomini kiriting';
    if (!(Number(f.price) > 0)) errs.price = 'Narx musbat son';
    if (!(Number(f.prepMinutes) >= 1)) errs.prepMinutes = 'Kamida 1 daqiqa';
    if (f.description.trim().length < 5) errs.description = 'Tavsif yozing';
    if (!file && !f.imageUrl.trim()) errs.image = 'Rasm yuklang yoki havola kiriting';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const fields = { categoryId: f.categoryId, name: f.name.trim(), price: f.price, unit: f.unit, weight: f.weight, prepMinutes: f.prepMinutes, description: f.description.trim(), isAvailable: f.isAvailable, isPopular: f.isPopular, isSpicy: f.isSpicy, isVegetarian: f.isVegetarian };
    let body;
    if (file) {
      body = new FormData();
      Object.entries(fields).forEach(([k, v]) => body.append(k, String(v ?? '')));
      body.append('photo', file);
    } else {
      body = { ...fields, categoryId: Number(f.categoryId), price: Number(f.price), prepMinutes: Number(f.prepMinutes), imageUrl: f.imageUrl.trim() };
    }
    try {
      if (dish.id) await update({ id: dish.id, body }).unwrap(); else await create(body).unwrap();
      toast.success('Saqlandi');
      onClose();
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <Modal open={Boolean(dish)} onClose={onClose} size="lg" title={dish?.id ? 'Taomni tahrirlash' : 'Yangi taom'} footer={<><Button variant="ghost" onClick={onClose}>Bekor qilish</Button><Button loading={c || u} onClick={submit}>Saqlash</Button></>}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-card border border-dashed border-saroy-line bg-saroy-wood sm:w-52">
            {preview ? <img src={preview} alt="Rasm ko'rinishi" className="h-full w-full object-cover" /> : <ImagePlus className="h-10 w-10 text-saroy-muted" />}
          </div>
          <div className="flex flex-1 flex-col gap-3">
            <SegmentedControl size="sm" label="Rasm manbasi" value={mode} onChange={setMode} options={[{ value: 'url', label: 'Havola' }, { value: 'file', label: 'Fayl yuklash' }]} />
            {mode === 'url'
              ? <Input label="Rasm havolasi" placeholder="/media/food/osh-toshkent.webp" value={f.imageUrl} onChange={(e) => { setF({ ...f, imageUrl: e.target.value }); setPreview(e.target.value); setFile(null); }} error={errors.image} />
              : <Input type="file" label="Rasm (JPG/PNG/WEBP, 3 MB gacha)" accept="image/jpeg,image/png,image/webp" onChange={(e) => pickFile(e.target.files[0])} error={errors.image} inputClassName="py-2" />}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Nomi" value={f.name} onChange={set('name')} error={errors.name} required />
          <Select label="Kategoriya" value={f.categoryId} onChange={set('categoryId')}>{cats.map((ct) => <option key={ct.id} value={ct.id}>{ct.name}</option>)}</Select>
          <Input type="number" label="Narx (so'm)" min={100} step={500} value={f.price} onChange={set('price')} error={errors.price} required />
          <Input type="number" label="Tayyorlash vaqti (daq)" min={1} max={120} value={f.prepMinutes} onChange={set('prepMinutes')} error={errors.prepMinutes} />
          <Select label="O'lchov" value={f.unit} onChange={set('unit')}>{['porsiya', 'dona', 'six', 'choynak', 'stakan'].map((x) => <option key={x}>{x}</option>)}</Select>
          <Input label="Og'irligi / hajmi" placeholder="350 g" value={f.weight} onChange={set('weight')} />
        </div>
        <Textarea label="Tavsif" value={f.description} onChange={set('description')} maxLength={400} error={errors.description} />
        <div className="flex flex-wrap gap-5">
          {[['isAvailable', 'Mavjud'], ['isPopular', 'Mashhur'], ['isSpicy', 'Achchiq'], ['isVegetarian', 'Vegetarian']].map(([k, l]) => (
            <span key={k} className="flex items-center gap-2 text-sm"><Toggle checked={f[k]} label={l} onChange={(v) => setF({ ...f, [k]: v })} />{l}</span>
          ))}
        </div>
      </div>
    </Modal>
  );
}
