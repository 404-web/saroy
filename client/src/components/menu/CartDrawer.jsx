import { useDispatch, useSelector } from 'react-redux';
import Drawer from '../ui/Drawer';
import CartContent from './CartContent';
import { closeDrawer } from '../../features/cart/cartSlice';
import { uz } from '../../locales/uz';

export default function CartDrawer() {
  const open = useSelector((s) => s.cart.drawerOpen);
  const dispatch = useDispatch();
  return (
    <Drawer open={open} onClose={() => dispatch(closeDrawer())} title={uz.cart.title}>
      <CartContent />
    </Drawer>
  );
}
