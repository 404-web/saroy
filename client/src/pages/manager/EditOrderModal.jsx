import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Stepper from '../../components/ui/Stepper';
import Select from '../../components/ui/Select';
import { useMenuQuery } from '../../features/menu/menuApi';
import { useEditItemsMutation } from '../../features/orders/ordersApi';
import { errMsg } from '../../app/api';
import { formatSum } from '../../utils/formatSum';

export default function EditOrderModal({ order, onClose }) {
  const { data: menu = [] } = useMenuQuery({});
  const [lines, setLines] = useState([]);
  const [addId, setAddId] = useState('');
  const [save, { isLoading }] = useEditItemsMutation();
  useEffect(() => {
    if (order) setLines(order.items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity, note: i.note, name: i.menuItem.name, price: i.unitPrice })));
  }, [order]);
  const total = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const add = () => {
    const m = menu.find((x) => x.id === Number(addId));
    if (!m) return;
    setLines((ls) => (ls.some((l) => l.menuItemId === m.id) ? ls.map((l) => (l.menuItemId === m.id ? { ...l, quantity: l.quantity + 1 } : l)) : [...ls, { menuItemId: m.id, quantity: 1, name: m.name, price: m.price }]));
    setAddId('');
  };
  const submit = async () => {
    try { await save({ id: order.id, items: lines.map(({ menuItemId, quantity, note }) => ({ menuItemId, quantity, note: note || null })) }).unwrap(); toast.success('Buyurtma yangilandi'); onClose(); } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <Modal open={Boolean(order)} onClose={onClose} title={`${order?.code ?? ''} — tahrirlash`} footer={<><Button variant="ghost" onClick={onClose}>Bekor qilish</Button><Button loading={isLoading} disabled={!lines.length} onClick={submit}>Saqlash</Button></>}>
      <ul className="flex flex-col gap-2">
        {lines.map((l) => (
          <li key={l.menuItemId} className="flex items-center gap-3 rounded-ctl border border-saroy-line p-2">
            <span className="flex-1 text-sm">{l.name}</span>
            <Stepper size="sm" min={1} value={l.quantity} onChange={(q) => setLines((ls) => ls.map((x) => (x.menuItemId === l.menuItemId ? { ...x, quantity: q } : x)))} />
            <button type="button" aria-label={`${l.name} o'chirish`} className="rounded p-2 text-saroy-muted hover:text-saroy-terra" onClick={() => setLines((ls) => ls.filter((x) => x.menuItemId !== l.menuItemId))}><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-end gap-2">
        <Select label="Taom qo'shish" className="flex-1" value={addId} onChange={(e) => setAddId(e.target.value)}>
          <option value="">Tanlang…</option>
          {menu.filter((m) => m.isAvailable).map((m) => <option key={m.id} value={m.id}>{m.name} — {formatSum(m.price)}</option>)}
        </Select>
        <Button variant="secondary" icon={Plus} onClick={add} disabled={!addId}>Qo'shish</Button>
      </div>
      <p className="mt-4 text-right text-sm text-saroy-muted">Taomlar: <b className="text-saroy-cream tabular">{formatSum(total)}</b> (xizmat haqi server tomonidan qayta hisoblanadi)</p>
    </Modal>
  );
}
