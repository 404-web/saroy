import { useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { ChefHat, MoreHorizontal, Pencil, XCircle } from 'lucide-react';
import OrderCard from '../../components/orders/OrderCard';
import OrderDrawer from '../../components/orders/OrderDrawer';
import AssignWaiterSelect from '../../components/orders/AssignWaiterSelect';
import Button from '../../components/ui/Button';
import SearchInput from '../../components/ui/SearchInput';
import SegmentedControl from '../../components/ui/SegmentedControl';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Textarea from '../../components/ui/Textarea';
import ErrorState from '../../components/ui/ErrorState';
import { SkeletonList } from '../../components/ui/Skeleton';
import EditOrderModal from './EditOrderModal';
import DispatchTimer from './DispatchTimer';
import { useActiveOrdersQuery, useCancelOrderMutation, useSendToKitchenMutation } from '../../features/orders/ordersApi';
import { useStaffQuery } from '../../features/staff/staffApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useNow } from '../../hooks/useNow';

const COLS = [
  { key: 'new', title: 'Yangi', statuses: ['NEW', 'CONFIRMED'], tone: 'border-t-saroy-gold' },
  { key: 'kitchen', title: 'Oshxonada', statuses: ['IN_KITCHEN', 'COOKING'], tone: 'border-t-[#8B6BB8]' },
  { key: 'ready', title: 'Tayyor', statuses: ['READY'], tone: 'border-t-saroy-olive' },
  { key: 'served', title: "Yetkazildi — to'lov kutilmoqda", statuses: ['SERVED'], tone: 'border-t-[#3D8C8C]' },
];

function NewOrderActions({ order, waiters, onEdit, onCancel }) {
  const [waiterId, setWaiterId] = useState(null);
  const [menu, setMenu] = useState(false);
  const [send, { isLoading }] = useSendToKitchenMutation();
  const go = async () => {
    try { await send({ id: order.id, waiterId }).unwrap(); } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <>
      <div className="flex gap-2">
        <div className="min-w-0 flex-1"><AssignWaiterSelect waiters={waiters} value={waiterId} onChange={setWaiterId} compact /></div>
        <div className="relative">
          <Button variant="dark" className="h-10 px-3" aria-label="Boshqa amallar" aria-expanded={menu} onClick={() => setMenu((v) => !v)}><MoreHorizontal className="h-5 w-5" /></Button>
          {menu && (
            <div className="absolute right-0 top-full z-20 mt-1 w-44 overflow-hidden rounded-ctl border border-saroy-line bg-saroy-coal py-1 shadow-card" onMouseLeave={() => setMenu(false)}>
              <button type="button" className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-white/5" onClick={() => { setMenu(false); onEdit(order); }}><Pencil className="h-4 w-4" />Tahrirlash</button>
              <button type="button" className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-[#E58C76] hover:bg-white/5" onClick={() => { setMenu(false); onCancel(order); }}><XCircle className="h-4 w-4" />Bekor qilish</button>
            </div>
          )}
        </div>
      </div>
      <Button full icon={ChefHat} disabled={!waiterId} loading={isLoading} onClick={go}>Oshxonaga yuborish</Button>
    </>
  );
}

export default function ManagerLive() {
  useDocumentTitle('Jonli buyurtmalar');
  const now = useNow(1000);
  const { data = [], isLoading, isError, refetch } = useActiveOrdersQuery();
  const { data: staff = [] } = useStaffQuery();
  const waiters = staff.filter((s) => s.role === 'WAITER');
  const [q, setQ] = useState('');
  const [type, setType] = useState('ALL');
  const [open, setOpen] = useState(null);
  const [editing, setEditing] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const [reason, setReason] = useState('');
  const [cancel, { isLoading: cancelLoading }] = useCancelOrderMutation();

  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    const digits = n.replace(/\D/g, '');
    return data.filter((o) => (type === 'ALL' || o.type === type)
      && (!n || o.code.toLowerCase().includes(n) || (digits !== '' && String(o.table?.number ?? '') === digits)));
  }, [data, q, type]);

  const doCancel = async () => {
    try { await cancel({ id: cancelling.id, reason }).unwrap(); toast.success(`${cancelling.code} bekor qilindi`); setCancelling(null); setReason(''); } catch (e) { toast.error(errMsg(e)); }
  };

  if (isError) return <div className="p-6"><ErrorState onRetry={refetch} /></div>;
  return (
    <div className="flex h-full flex-col gap-4 p-4 md:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput value={q} onChange={setQ} placeholder="Kod yoki stol raqami…" className="sm:w-72" />
        <SegmentedControl size="sm" label="Turi" value={type} onChange={setType} options={[{ value: 'ALL', label: 'Hammasi' }, { value: 'DINE_IN', label: 'Restoranda' }, { value: 'TAKEAWAY', label: 'Olib ketish' }]} />
      </div>
      <div className="scrollbar-none -mx-4 flex flex-1 gap-4 overflow-x-auto px-4 pb-4 md:-mx-6 md:px-6">
        {COLS.map((c) => {
          const list = filtered.filter((o) => c.statuses.includes(o.status)).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
          return (
            <section key={c.key} className={clsx('flex w-[320px] shrink-0 flex-col gap-3 rounded-card border border-t-4 border-saroy-line bg-saroy-coal/40 p-3 xl:w-auto xl:flex-1', c.tone)} aria-label={c.title}>
              <header className="flex items-center justify-between px-1">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-saroy-muted">{c.title}</h2>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-sm font-bold tabular">{list.length}</span>
              </header>
              {isLoading ? <SkeletonList rows={2} className="h-48" /> : (
                <div className="flex flex-col gap-3">
                  <AnimatePresence initial={false}>
                    {list.map((o) => {
                      const age = now - new Date(o.createdAt).getTime();
                      return (
                        <OrderCard
                          key={o.id}
                          order={o}
                          onClick={() => setOpen(o.id)}
                          late={(c.key === 'new' && age > 5 * 60000) || (o.status === 'COOKING' && now - new Date(o.cookingStartedAt) > o.targetMinutes * 60000) || (o.status === 'READY' && now - new Date(o.readyAt) > 7 * 60000)}
                          header={c.key === 'new' ? <DispatchTimer createdAt={o.createdAt} now={now} /> : undefined}
                          actions={c.key === 'new' ? <NewOrderActions order={o} waiters={waiters} onEdit={setEditing} onCancel={setCancelling} /> : undefined}
                        />
                      );
                    })}
                  </AnimatePresence>
                  {!list.length && <p className="py-8 text-center text-sm text-saroy-muted">Bo'sh</p>}
                </div>
              )}
            </section>
          );
        })}
      </div>
      <OrderDrawer orderId={open} onClose={() => setOpen(null)} />
      <EditOrderModal order={editing} onClose={() => setEditing(null)} />
      <ConfirmDialog open={Boolean(cancelling)} onClose={() => setCancelling(null)} onConfirm={doCancel} loading={cancelLoading} variant="danger" title={`${cancelling?.code ?? ''} bekor qilinsinmi?`} confirmText="Bekor qilish" confirmDisabled={reason.trim().length < 5}>
        <Textarea label="Sabab" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} helper="Kamida 5 ta belgi" placeholder="Masalan: Taom tugab qolgan" />
      </ConfirmDialog>
    </div>
  );
}
