import toast from 'react-hot-toast';
import { useMarkServedMutation } from '../../features/orders/ordersApi';
import { errMsg } from '../../app/api';

export function useServe() {
  const [served, { isLoading, originalArgs }] = useMarkServedMutation();
  const serve = async (o) => {
    try {
      const res = await served({ id: o.id }).unwrap();
      toast.success(res.status === 'PAID' ? `${o.code} yetkazildi (oldindan to'langan)` : `${o.code} yetkazildi`);
    } catch (e) { toast.error(errMsg(e)); }
  };
  return { serve, servingId: isLoading ? originalArgs?.id : null };
}
