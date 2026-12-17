import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, LogIn, ShoppingBag, Store, Utensils } from 'lucide-react';
import toast from 'react-hot-toast';
import CartItem from './CartItem';
import PromoField from './PromoField';
import Button from '../ui/Button';
import SegmentedControl from '../ui/SegmentedControl';
import Select from '../ui/Select';
import Textarea from '../ui/Textarea';
import EmptyState from '../ui/EmptyState';
import { useFreeTablesQuery } from '../../features/menu/menuApi';
import { useCreateOrderMutation } from '../../features/orders/ordersApi';
import { cartSubtotal, clearCart, closeDrawer, serviceFee, setNote, setTable, setType } from '../../features/cart/cartSlice';
import { errMsg } from '../../app/api';
import { formatSum } from '../../utils/formatSum';
import { ZONES } from './zones';
import { uz } from '../../locales/uz';
import { useSettings } from '../../features/settings/settingsApi';

export default function CartContent() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const cart = useSelector((s) => s.cart);
  const user = useSelector((s) => s.auth.user);
  const subtotal = useSelector(cartSubtotal);
  const { serviceFeePercent } = useSettings();
  const [promo, setPromo] = useState(null);
  const discount = promo?.discount ?? 0;
  const fee = serviceFee(subtotal - discount, cart.type, serviceFeePercent);
  const { data: free = [] } = useFreeTablesQuery();
  const [createOrder, { isLoading }] = useCreateOrderMutation();
  const [done, setDone] = useState(null);

  const tables = cart.table && !free.some((t) => t.id === cart.table.id) ? [cart.table, ...free] : free;
  const canOrder = user?.role === 'CUSTOMER';

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-4 py-16 text-center">
        <CheckCircle2 className="h-16 w-16 text-saroy-gold" aria-hidden />
        <div className="font-display text-[56px] leading-none text-saroy-gold tabular">{done.code}</div>
        <p className="text-lg">{uz.cart.success}</p>
      </motion.div>
    );
  }

  if (!cart.items.length) {
    return <EmptyState title={uz.cart.empty} text={uz.cart.emptyText} action={uz.cart.toMenu} onAction={() => { dispatch(closeDrawer()); navigate('/menyu'); }} compact />;
  }

  const submit = async () => {
    if (cart.type === 'DINE_IN' && !cart.table) { toast.error(uz.cart.chooseTable); return; }
    try {
      const order = await createOrder({
        type: cart.type,
        tableId: cart.type === 'DINE_IN' ? cart.table.id : null,
        items: cart.items.map((i) => ({ menuItemId: i.id, quantity: i.quantity, note: i.note || null })),
        note: cart.note || null,
        fromQr: Boolean(cart.table?.fromQr),
        promoCode: promo?.code ?? null,
      }).unwrap();
      setPromo(null);
      setDone(order);
      dispatch(clearCart());
      dispatch(setTable(null));
      setTimeout(() => { dispatch(closeDrawer()); setDone(null); navigate(`/buyurtma/${order.id}`); }, 1800);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <ul aria-label="Savatdagi taomlar">
        <AnimatePresence initial={false}>
          {cart.items.map((i) => (
            <motion.div key={i.key} layout exit={{ opacity: 0, x: 40 }}><CartItem item={i} /></motion.div>
          ))}
        </AnimatePresence>
      </ul>
      <SegmentedControl
        label="Buyurtma turi"
        className="w-full"
        value={cart.type}
        onChange={(v) => dispatch(setType(v))}
        options={[{ value: 'DINE_IN', label: uz.cart.dineIn, icon: Utensils }, { value: 'TAKEAWAY', label: uz.cart.takeaway, icon: Store }]}
      />
      {cart.type === 'DINE_IN' && (
        <Select
          label={uz.cart.table}
          value={cart.table?.id ?? ''}
          onChange={(e) => {
            const t = tables.find((x) => x.id === Number(e.target.value));
            dispatch(setTable(t ? { ...t, fromQr: cart.table?.id === t.id ? cart.table.fromQr : false } : null));
          }}
        >
          <option value="">{uz.cart.chooseTable}</option>
          {ZONES.map((z) => {
            const list = tables.filter((t) => t.zone === z);
            if (!list.length) return null;
            return (
              <optgroup key={z} label={z}>
                {list.map((t) => <option key={t.id} value={t.id}>{t.number}-stol · {t.seats} kishilik</option>)}
              </optgroup>
            );
          })}
        </Select>
      )}
      <Textarea label={uz.cart.generalNote} value={cart.note} onChange={(e) => dispatch(setNote(e.target.value))} maxLength={200} rows={2} />
      {canOrder && <PromoField subtotal={subtotal} applied={promo} onChange={setPromo} />}
      <dl className="flex flex-col gap-2 rounded-card border border-saroy-line bg-saroy-wood/40 p-4 text-sm">
        <div className="flex justify-between"><dt className="text-saroy-muted">{uz.cart.dishes}</dt><dd className="tabular">{formatSum(subtotal)}</dd></div>
        {discount > 0 && <div className="flex justify-between text-saroy-gold"><dt>Chegirma ({promo.code})</dt><dd className="tabular">−{formatSum(discount)}</dd></div>}
        {cart.type === 'DINE_IN' && fee > 0 && <div className="flex justify-between"><dt className="text-saroy-muted">{uz.cart.serviceFee} ({serviceFeePercent}%)</dt><dd className="tabular">{formatSum(fee)}</dd></div>}
        <div className="flex justify-between border-t border-saroy-line pt-2 text-lg font-semibold"><dt>{uz.cart.total}</dt><dd className="text-saroy-gold tabular">{formatSum(subtotal - discount + fee)}</dd></div>
      </dl>
      {canOrder ? (
        <Button size="lg" full icon={ShoppingBag} loading={isLoading} onClick={submit}>{uz.cart.order}</Button>
      ) : user ? (
        <p className="rounded-ctl border border-saroy-line p-3 text-center text-sm text-saroy-muted">Buyurtmani mijoz akkaunti orqali bering.</p>
      ) : (
        <div className="flex flex-col gap-3 rounded-card border border-saroy-gold/40 bg-saroy-gold/5 p-4 text-center">
          <p className="font-medium">{uz.cart.loginNeeded}</p>
          <p className="text-sm text-saroy-muted">{uz.cart.loginNeededText}</p>
          <Link to={`/kirish?keyin=${encodeURIComponent(location.pathname === '/savat' ? '/savat' : '/menyu')}`} onClick={() => dispatch(closeDrawer())}>
            <Button full icon={LogIn}>{uz.nav.login}</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
