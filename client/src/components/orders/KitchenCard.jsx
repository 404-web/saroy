import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ChefHat, Flame, Play } from 'lucide-react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import Button from '../ui/Button';
import Timer from '../ui/Timer';
import ConfirmDialog from '../ui/ConfirmDialog';
import { useMarkReadyMutation, useSetItemStatusMutation, useStartCookingMutation } from '../../features/orders/ordersApi';
import { errMsg } from '../../app/api';
import { placeLabel } from '../../utils/statusMeta';

export default function KitchenCard({ order, faded }) {
  const [start, { isLoading: starting }] = useStartCookingMutation();
  const [ready, { isLoading: finishing }] = useMarkReadyMutation();
  const [setItem] = useSetItemStatusMutation();
  const [confirm, setConfirm] = useState(false);
  const cooking = order.status === 'COOKING';
  const allReady = order.items.every((i) => i.itemStatus === 'READY');
  const timerStart = cooking ? order.cookingStartedAt : order.status === 'IN_KITCHEN' ? order.sentToKitchenAt : order.readyAt;

  const run = (fn) => fn().unwrap().catch((e) => toast.error(errMsg(e)));
  const toggle = (it) => {
    if (!cooking) return;
    run(() => setItem({ id: order.id, itemId: it.id, itemStatus: it.itemStatus === 'READY' ? 'COOKING' : 'READY' }));
  };
  const finish = () => (allReady ? run(() => ready({ id: order.id })) : setConfirm(true));

  return (
    <motion.article
      layout
      layoutId={`k-${order.id}`}
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: faded ? 0.55 : 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className={clsx('card flex flex-col gap-4 p-4', order.status === 'READY' && 'border-saroy-olive/50')}
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="font-display text-2xl tabular">{order.code}</div>
          <div className="text-lg font-semibold text-saroy-gold">{placeLabel(order)}</div>
          {order.waiter && <div className="text-sm text-saroy-muted">Afitsant: {order.waiter.fullName}</div>}
          {order.chef && cooking && <div className="flex items-center gap-1 text-sm text-saroy-muted"><ChefHat className="h-4 w-4" />{order.chef.fullName}</div>}
        </div>
        <div className="flex flex-col items-end">
          {order.status === 'READY' ? <span className="text-sm font-semibold text-[#8BC497]">Tayyor</span> : <Timer start={timerStart} targetMinutes={order.targetMinutes} big />}
          <span className="text-xs text-saroy-muted">Maqsad: {order.targetMinutes} daq</span>
        </div>
      </header>
      <ul className="flex flex-col gap-2">
        {order.items.map((it) => {
          const done = it.itemStatus === 'READY';
          return (
            <li key={it.id}>
              <button
                type="button"
                onClick={() => toggle(it)}
                disabled={!cooking}
                aria-pressed={done}
                className={clsx('flex w-full items-start gap-3 rounded-ctl border px-3 py-2.5 text-left transition', cooking ? 'hover:border-saroy-gold/50' : 'cursor-default', done ? 'border-saroy-olive/50 bg-saroy-olive/10' : 'border-saroy-line bg-saroy-wood/50')}
              >
                <span className={clsx('mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2', done ? 'border-saroy-olive bg-saroy-olive text-white' : 'border-saroy-line')}>{done && <Check className="h-4 w-4" />}</span>
                <span className="flex-1">
                  <span className={clsx('block text-xl font-bold leading-snug', done && 'text-saroy-muted line-through')}><span className="text-saroy-gold">{it.quantity} ×</span> {it.menuItem.name}</span>
                  {it.note && <span className="block text-base italic text-saroy-amber">{it.note}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {order.note && <p className="rounded-lg bg-saroy-amber/10 px-3 py-2 italic text-saroy-amber">{order.note}</p>}
      {order.status === 'IN_KITCHEN' && <Button size="xl" icon={Play} full loading={starting} onClick={() => run(() => start({ id: order.id }))}>Boshlash</Button>}
      {cooking && <Button size="xl" variant="success" icon={Flame} full loading={finishing} onClick={finish}>Tayyor</Button>}
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Hamma taomlar tayyormi?"
        text="Ba'zi taomlar hali belgilanmagan. Tasdiqlasangiz, barchasi tayyor deb belgilanadi."
        confirmText="Ha, hammasi tayyor"
        variant="success"
        loading={finishing}
        onConfirm={async () => { await run(() => ready({ id: order.id })); setConfirm(false); }}
      />
    </motion.article>
  );
}
