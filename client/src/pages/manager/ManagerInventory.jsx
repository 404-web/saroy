import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { AlertTriangle, ArrowDownToLine, Ban, ClipboardCheck, History, Package, Plus, Trash2, Wallet } from 'lucide-react';
import Button from '../../components/ui/Button';
import IconButton from '../../components/ui/IconButton';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import Drawer from '../../components/ui/Drawer';
import Table from '../../components/ui/Table';
import Tabs from '../../components/ui/Tabs';
import Toggle from '../../components/ui/Toggle';
import SearchInput from '../../components/ui/SearchInput';
import StatCard from '../../components/ui/StatCard';
import ErrorState from '../../components/ui/ErrorState';
import { SkeletonList } from '../../components/ui/Skeleton';
import {
  useCreateIngredientMutation, useInventoryQuery, useInventorySummaryQuery, useMovementsQuery, useRecipeQuery,
  useSaveRecipeMutation, useStockMoveMutation,
} from '../../features/inventory/inventoryApi';
import { useMenuQuery } from '../../features/menu/menuApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatSum } from '../../utils/formatSum';
import { formatDateTime } from '../../utils/formatDate';

const qty = (n, unit) => `${Number(n.toFixed(unit === 'dona' ? 0 : 2))} ${unit}`;
const MOVE = {
  IN: { title: 'Kirim (yetkazib berish)', label: 'Kelgan miqdor', ok: "Omborga qo'shildi", tone: 'olive', short: 'Kirim' },
  WASTE: { title: 'Hisobdan chiqarish', label: 'Yaroqsiz miqdor', ok: 'Hisobdan chiqarildi', tone: 'terra', short: 'Isrof' },
  ADJUST: { title: 'Inventarizatsiya', label: 'Haqiqiy qoldiq', ok: 'Qoldiq yangilandi', tone: 'sky', short: 'Inventarizatsiya' },
  OUT: { short: 'Buyurtma', tone: 'muted' },
};

export default function ManagerInventory() {
  useDocumentTitle('Ombor');
  const [tab, setTab] = useState('stock');
  const { data: summary } = useInventorySummaryQuery();

  return (
    <div className="flex flex-col gap-5 p-4 md:p-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Wallet} label="Ombor qiymati" value={summary?.totalValue ?? 0} format={formatSum} hint="tannarx bo'yicha" />
        <StatCard icon={AlertTriangle} label="Kam qolgan mahsulotlar" value={summary?.lowCount ?? 0} hint="minimal darajadan past" />
        <StatCard icon={Ban} label="Avtomatik stop-list" value={summary?.autoStopped.length ?? 0} hint={summary?.autoStopped.join(', ') || "mahsulot yetarli"} />
        <StatCard icon={Trash2} label="Isrof (7 kun)" value={summary?.weekWasteValue ?? 0} format={formatSum} hint={`sarf: ${formatSum(summary?.weekUsedValue ?? 0)}`} />
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'stock', label: 'Mahsulotlar' },
        { value: 'cost', label: 'Tannarx' },
        { value: 'recipes', label: 'Retseptlar' },
      ]} />
      {tab === 'stock' && <StockTab />}
      {tab === 'cost' && <CostTab rows={summary?.foodCost} />}
      {tab === 'recipes' && <RecipesTab />}
    </div>
  );
}

function StockTab() {
  const { data = [], isLoading, isError, refetch } = useInventoryQuery();
  const [search, setSearch] = useState('');
  const [lowOnly, setLowOnly] = useState(false);
  const [move, setMove] = useState(null); // { ing, type, amount, note }
  const [history, setHistory] = useState(null);
  const [creating, setCreating] = useState(null);
  const [stockMove, { isLoading: moving }] = useStockMoveMutation();
  const [createIng, { isLoading: saving }] = useCreateIngredientMutation();

  const rows = useMemo(() => data
    .filter((i) => (!lowOnly || i.isLow) && i.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => Number(b.isLow) - Number(a.isLow) || a.name.localeCompare(b.name)), [data, search, lowOnly]);

  const submitMove = async () => {
    try {
      const res = await stockMove({ id: move.ing.id, type: move.type, amount: Number(move.amount), note: move.note || null }).unwrap();
      toast.success(MOVE[move.type].ok);
      if (res.resumed?.length) toast.success(`Menyuga qaytdi: ${res.resumed.join(', ')}`);
      if (res.stopped?.length) toast.error(`Stop-listga tushdi: ${res.stopped.join(', ')}`);
      setMove(null);
    } catch (e) { toast.error(errMsg(e)); }
  };
  const submitCreate = async () => {
    try {
      await createIng({ ...creating, stock: Number(creating.stock), minStock: Number(creating.minStock), costPerUnit: Number(creating.costPerUnit) }).unwrap();
      toast.success("Mahsulot qo'shildi"); setCreating(null);
    } catch (e) { toast.error(errMsg(e)); }
  };

  const columns = [
    { key: 'name', header: 'Mahsulot', render: (i) => (
      <div className="flex flex-col"><span className="font-medium">{i.name}</span><span className="text-xs text-saroy-muted">{i.usedIn.length} taomda</span></div>
    ) },
    { key: 'stock', header: 'Qoldiq', render: (i) => {
      const pct = Math.min(100, (i.stock / Math.max(i.minStock * 3, 0.001)) * 100);
      return (
        <div className="flex min-w-[150px] flex-col gap-1">
          <span className={clsx('tabular font-medium', i.stock <= 0 ? 'text-saroy-terra' : i.isLow && 'text-[#F0B475]')}>{qty(i.stock, i.unit)}</span>
          <div className="h-1.5 w-full rounded-full bg-white/10" aria-hidden>
            <div className={clsx('h-full rounded-full', i.stock <= 0 ? 'bg-saroy-terra' : i.isLow ? 'bg-saroy-amber' : 'bg-saroy-olive')} style={{ width: `${pct}%` }} />
          </div>
        </div>
      );
    } },
    { key: 'min', header: 'Minimal', align: 'right', render: (i) => <span className="whitespace-nowrap tabular text-saroy-muted">{qty(i.minStock, i.unit)}</span> },
    { key: 'cost', header: 'Narx / birlik', align: 'right', render: (i) => <span className="whitespace-nowrap tabular">{formatSum(i.costPerUnit)}</span> },
    { key: 'value', header: 'Qiymati', align: 'right', render: (i) => <span className="whitespace-nowrap tabular">{formatSum(i.value)}</span> },
    { key: 'status', header: 'Holat', render: (i) => (i.stock <= 0 ? <Badge tone="terra">Tugagan</Badge> : i.isLow ? <Badge tone="amber">Kam qoldi</Badge> : <Badge tone="olive">Yetarli</Badge>) },
    { key: 'actions', header: '', render: (i) => (
      <div className="flex justify-end gap-1">
        <Button size="sm" variant="secondary" icon={ArrowDownToLine} onClick={() => setMove({ ing: i, type: 'IN', amount: '', note: '' })}>Kirim</Button>
        <IconButton size="sm" icon={Trash2} label={`${i.name}: hisobdan chiqarish`} onClick={() => setMove({ ing: i, type: 'WASTE', amount: '', note: '' })} />
        <IconButton size="sm" icon={ClipboardCheck} label={`${i.name}: inventarizatsiya`} onClick={() => setMove({ ing: i, type: 'ADJUST', amount: String(i.stock), note: '' })} />
        <IconButton size="sm" icon={History} label={`${i.name}: harakatlar tarixi`} onClick={() => setHistory(i)} />
      </div>
    ) },
  ];

  const amountOk = move && move.amount !== '' && Number(move.amount) >= 0 && (move.type === 'ADJUST' || Number(move.amount) > 0);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Mahsulot qidirish…" className="w-full sm:w-72" />
        <Toggle checked={lowOnly} onChange={setLowOnly} label="Faqat kam qolganlar" showLabel onLabel="Faqat kam qolganlar" offLabel="Faqat kam qolganlar" />
        <Button className="ml-auto" icon={Plus} onClick={() => setCreating({ name: '', unit: 'kg', stock: '', minStock: '', costPerUnit: '' })}>Yangi mahsulot</Button>
      </div>
      {isLoading ? <SkeletonList rows={8} className="h-12" /> : isError ? <ErrorState onRetry={refetch} /> : (
        <Table columns={columns} rows={rows} caption="Ombordagi mahsulotlar" empty="Mahsulot topilmadi" />
      )}

      <Modal open={Boolean(move)} onClose={() => setMove(null)} size="sm" title={move ? `${MOVE[move.type].title}: ${move.ing.name}` : ''}
        footer={<><Button variant="ghost" onClick={() => setMove(null)}>Bekor qilish</Button><Button loading={moving} disabled={!amountOk} onClick={submitMove}>Saqlash</Button></>}>
        {move && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-saroy-muted">Hozirgi qoldiq: <b className="tabular text-saroy-cream">{qty(move.ing.stock, move.ing.unit)}</b></p>
            <Input type="number" step="0.01" min="0" label={`${MOVE[move.type].label} (${move.ing.unit})`} value={move.amount} autoFocus
              onChange={(e) => setMove({ ...move, amount: e.target.value })} />
            {move.type === 'IN' && move.amount > 0 && <p className="text-sm text-saroy-muted">Summa: <b className="tabular text-saroy-cream">{formatSum(Math.round(move.amount * move.ing.costPerUnit))}</b></p>}
            <Input label="Izoh" maxLength={200} value={move.note} onChange={(e) => setMove({ ...move, note: e.target.value })}
              placeholder={move.type === 'IN' ? 'Yetkazib beruvchi, hujjat raqami' : move.type === 'WASTE' ? "Muddati o'tgan, buzilgan…" : 'Oylik sanoq'} />
          </div>
        )}
      </Modal>

      <Modal open={Boolean(creating)} onClose={() => setCreating(null)} size="sm" title="Yangi mahsulot"
        footer={<><Button variant="ghost" onClick={() => setCreating(null)}>Bekor qilish</Button><Button loading={saving} disabled={!creating?.name || creating?.stock === '' || creating?.minStock === '' || creating?.costPerUnit === ''} onClick={submitCreate}>Saqlash</Button></>}>
        {creating && (
          <div className="grid grid-cols-2 gap-4">
            <Input className="col-span-2" label="Nomi" value={creating.name} onChange={(e) => setCreating({ ...creating, name: e.target.value })} />
            <Select label="Birlik" value={creating.unit} onChange={(e) => setCreating({ ...creating, unit: e.target.value })}>
              <option value="kg">kg</option><option value="l">litr</option><option value="dona">dona</option>
            </Select>
            <Input type="number" min="0" label="Narx / birlik (so'm)" value={creating.costPerUnit} onChange={(e) => setCreating({ ...creating, costPerUnit: e.target.value })} />
            <Input type="number" min="0" step="0.01" label="Boshlang'ich qoldiq" value={creating.stock} onChange={(e) => setCreating({ ...creating, stock: e.target.value })} />
            <Input type="number" min="0" step="0.01" label="Minimal daraja" value={creating.minStock} onChange={(e) => setCreating({ ...creating, minStock: e.target.value })} />
          </div>
        )}
      </Modal>

      <Drawer open={Boolean(history)} onClose={() => setHistory(null)} title={history ? `${history.name} — harakatlar` : ''}>
        {history && <Movements ing={history} />}
      </Drawer>
    </>
  );
}

function Movements({ ing }) {
  const { data = [], isLoading } = useMovementsQuery(ing.id);
  if (isLoading) return <SkeletonList rows={6} className="h-14" />;
  if (!data.length) return <p className="text-saroy-muted">Hali harakat yo&apos;q.</p>;
  return (
    <ul className="flex flex-col gap-2">
      {data.map((m) => (
        <li key={m.id} className="flex items-start justify-between gap-3 rounded-ctl border border-saroy-line p-3">
          <div className="flex flex-col gap-1">
            <Badge tone={MOVE[m.type].tone}>{MOVE[m.type].short}</Badge>
            <span className="text-xs text-saroy-muted">{formatDateTime(m.createdAt)}{m.user ? ` · ${m.user.fullName}` : ''}</span>
            {m.note && <span className="text-sm">{m.note}</span>}
          </div>
          <div className="flex flex-col items-end">
            <span className={clsx('tabular font-medium', m.amount >= 0 ? 'text-[#8BC497]' : 'text-[#E58C76]')}>{m.amount >= 0 ? '+' : ''}{qty(m.amount, ing.unit)}</span>
            <span className="text-xs tabular text-saroy-muted">qoldiq {qty(m.balance, ing.unit)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

function CostTab({ rows }) {
  if (!rows) return <SkeletonList rows={8} className="h-12" />;
  const avg = Math.round(rows.reduce((s, r) => s + r.percent, 0) / Math.max(rows.length, 1));
  const columns = [
    { key: 'name', header: 'Taom' },
    { key: 'price', header: 'Sotuv narxi', align: 'right', render: (r) => <span className="whitespace-nowrap tabular">{formatSum(r.price)}</span> },
    { key: 'cost', header: 'Tannarx', align: 'right', render: (r) => <span className="whitespace-nowrap tabular">{formatSum(r.cost)}</span> },
    { key: 'margin', header: 'Foyda', align: 'right', render: (r) => <span className="whitespace-nowrap tabular">{formatSum(r.price - r.cost)}</span> },
    { key: 'percent', header: 'Food-cost', align: 'right', render: (r) => (
      <Badge tone={r.percent > 40 ? 'terra' : r.percent > 30 ? 'amber' : 'olive'}>{r.percent}%</Badge>
    ) },
  ];
  return (
    <>
      <p className="text-sm text-saroy-muted">
        Food-cost — taom tannarxining sotuv narxiga nisbati. Restoranlarda odatda <b className="text-saroy-cream">25–35%</b>. O&apos;rtacha: <b className="text-saroy-cream">{avg}%</b>.
      </p>
      <Table columns={columns} rows={rows} caption="Taomlar tannarxi" />
    </>
  );
}

function RecipesTab() {
  const { data: menu = [] } = useMenuQuery({});
  const { data: ingredients = [] } = useInventoryQuery();
  const [dishId, setDishId] = useState('');
  const { data: recipe, isFetching } = useRecipeQuery(dishId, { skip: !dishId });
  const [rows, setRows] = useState([]);
  const [save, { isLoading }] = useSaveRecipeMutation();
  const dish = menu.find((d) => String(d.id) === String(dishId));

  // Reset the editable rows whenever another dish's recipe arrives.
  useEffect(() => { if (recipe) setRows(recipe.map((r) => ({ ingredientId: String(r.ingredientId), amount: String(r.amount) }))); }, [recipe]);

  const byId = new Map(ingredients.map((i) => [String(i.id), i]));
  const cost = rows.reduce((s, r) => s + (byId.get(r.ingredientId)?.costPerUnit ?? 0) * (Number(r.amount) || 0), 0);
  const valid = rows.every((r) => r.ingredientId && Number(r.amount) > 0) && new Set(rows.map((r) => r.ingredientId)).size === rows.length;

  const submit = async () => {
    try {
      await save({ menuItemId: Number(dishId), items: rows.map((r) => ({ ingredientId: Number(r.ingredientId), amount: Number(r.amount) })) }).unwrap();
      toast.success('Retsept saqlandi');
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
      <div className="card flex h-fit flex-col gap-3 p-5">
        <Select label="Taom" value={dishId} onChange={(e) => setDishId(e.target.value)}>
          <option value="">— taomni tanlang —</option>
          {menu.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </Select>
        {dish && (
          <div className="flex flex-col gap-1 text-sm">
            <div className="flex justify-between"><span className="text-saroy-muted">Sotuv narxi</span><span className="tabular">{formatSum(dish.price)}</span></div>
            <div className="flex justify-between"><span className="text-saroy-muted">Tannarx</span><span className="tabular">{formatSum(Math.round(cost))}</span></div>
            <div className="flex justify-between"><span className="text-saroy-muted">Food-cost</span><span className="tabular">{Math.round((cost / dish.price) * 100)}%</span></div>
          </div>
        )}
      </div>
      <div className="card flex flex-col gap-3 p-5">
        {!dishId ? <p className="text-saroy-muted"><Package className="mr-2 inline h-4 w-4" />Bir porsiya uchun qancha mahsulot ketishini kiriting — buyurtma oshxonada boshlanganda shu miqdor ombordan avtomatik ayriladi.</p>
          : isFetching ? <SkeletonList rows={4} className="h-11" /> : (
            <>
              {rows.map((r, idx) => (
                <div key={idx} className="flex items-end gap-2">
                  <Select className="flex-1" label={idx === 0 ? 'Mahsulot' : undefined} aria-label="Mahsulot" value={r.ingredientId}
                    onChange={(e) => setRows(rows.map((x, j) => (j === idx ? { ...x, ingredientId: e.target.value } : x)))}>
                    <option value="">—</option>
                    {ingredients.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>)}
                  </Select>
                  <Input className="w-32" type="number" step="0.001" min="0" label={idx === 0 ? '1 porsiyaga' : undefined} aria-label="Miqdor" value={r.amount}
                    onChange={(e) => setRows(rows.map((x, j) => (j === idx ? { ...x, amount: e.target.value } : x)))} />
                  <span className="w-10 pb-3 text-sm text-saroy-muted">{byId.get(r.ingredientId)?.unit ?? ''}</span>
                  <IconButton icon={Trash2} label="Qatorni o'chirish" onClick={() => setRows(rows.filter((_, j) => j !== idx))} />
                </div>
              ))}
              <div className="flex flex-wrap gap-2 pt-2">
                <Button variant="dark" icon={Plus} onClick={() => setRows([...rows, { ingredientId: '', amount: '' }])}>Mahsulot qo&apos;shish</Button>
                <Button className="ml-auto" loading={isLoading} disabled={!valid} onClick={submit}>Retseptni saqlash</Button>
              </div>
              {!valid && rows.length > 0 && <p className="text-sm text-saroy-terra">Har qatorda mahsulot va musbat miqdor bo&apos;lsin, mahsulotlar takrorlanmasin.</p>}
            </>
          )}
      </div>
    </div>
  );
}
