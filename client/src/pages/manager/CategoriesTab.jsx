import { useEffect, useState } from 'react';
import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd';
import toast from 'react-hot-toast';
import { ArrowDown, ArrowUp, GripVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import IconButton from '../../components/ui/IconButton';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import SmartImage from '../../components/media/SmartImage';
import { useCategoriesQuery, useCreateCategoryMutation, useDeleteCategoryMutation, useReorderCategoriesMutation, useUpdateCategoryMutation } from '../../features/menu/menuApi';
import { errMsg } from '../../app/api';

export default function CategoriesTab() {
  const { data = [] } = useCategoriesQuery();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(null);
  const [reorder] = useReorderCategoriesMutation();
  const [create] = useCreateCategoryMutation();
  const [update] = useUpdateCategoryMutation();
  const [remove] = useDeleteCategoryMutation();
  useEffect(() => setItems(data), [data]);

  const commit = async (next) => {
    setItems(next);
    try { await reorder(next.map((c) => c.id)).unwrap(); toast.success('Tartib saqlandi'); } catch (e) { toast.error(errMsg(e)); setItems(data); }
  };
  const onDragEnd = ({ source, destination }) => {
    if (!destination || destination.index === source.index) return;
    const next = [...items];
    const [m] = next.splice(source.index, 1);
    next.splice(destination.index, 0, m);
    commit(next);
  };
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    commit(next);
  };
  const save = async () => {
    try {
      const body = { name: form.name.trim(), imageUrl: form.imageUrl.trim() };
      if (form.id) await update({ id: form.id, body }).unwrap(); else await create(body).unwrap();
      toast.success('Saqlandi'); setForm(null);
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <div className="flex justify-between gap-3">
        <p className="text-sm text-saroy-muted">Tartibni sudrab yoki strelkalar bilan o'zgartiring — menyuda shu tartibda chiqadi.</p>
        <Button icon={Plus} onClick={() => setForm({ name: '', imageUrl: '' })}>Kategoriya</Button>
      </div>
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="cats">
          {(p) => (
            <ul ref={p.innerRef} {...p.droppableProps} className="flex flex-col gap-2">
              {items.map((c, i) => (
                <Draggable key={c.id} draggableId={String(c.id)} index={i}>
                  {(d, s) => (
                    <li ref={d.innerRef} {...d.draggableProps} className={`flex items-center gap-3 rounded-card border bg-saroy-coal p-3 ${s.isDragging ? 'border-saroy-gold shadow-gold-glow' : 'border-saroy-line'}`}>
                      <span {...d.dragHandleProps} className="cursor-grab text-saroy-muted" aria-label="Sudrash"><GripVertical className="h-5 w-5" /></span>
                      <SmartImage src={c.imageUrl} alt={c.name} className="h-12 w-12 rounded-lg" />
                      <span className="flex-1 font-medium">{c.name} <span className="text-sm text-saroy-muted">· {c.itemCount} ta</span></span>
                      <IconButton size="sm" icon={ArrowUp} label="Yuqoriga" disabled={i === 0} onClick={() => move(i, -1)} />
                      <IconButton size="sm" icon={ArrowDown} label="Pastga" disabled={i === items.length - 1} onClick={() => move(i, 1)} />
                      <IconButton size="sm" icon={Pencil} label={`${c.name} tahrirlash`} onClick={() => setForm({ ...c })} />
                      <IconButton size="sm" icon={Trash2} label={`${c.name} o'chirish`} onClick={() => remove(c.id).unwrap().then(() => toast.success("O'chirildi")).catch((e) => toast.error(errMsg(e)))} />
                    </li>
                  )}
                </Draggable>
              ))}
              {p.placeholder}
            </ul>
          )}
        </Droppable>
      </DragDropContext>
      <Modal open={Boolean(form)} onClose={() => setForm(null)} size="sm" title={form?.id ? 'Kategoriyani tahrirlash' : 'Yangi kategoriya'} footer={<><Button variant="ghost" onClick={() => setForm(null)}>Bekor qilish</Button><Button onClick={save} disabled={!form?.name?.trim() || !form?.imageUrl?.trim()}>Saqlash</Button></>}>
        {form && (
          <div className="flex flex-col gap-4">
            <Input label="Nomi" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Rasm havolasi" placeholder="/media/categories/..." value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
          </div>
        )}
      </Modal>
    </div>
  );
}
