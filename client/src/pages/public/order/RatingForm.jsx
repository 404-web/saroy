import { useState } from 'react';
import toast from 'react-hot-toast';
import { Heart } from 'lucide-react';
import Rating from '../../../components/ui/Rating';
import Textarea from '../../../components/ui/Textarea';
import Button from '../../../components/ui/Button';
import { useRateMutation } from '../../../features/orders/ordersApi';
import { errMsg } from '../../../app/api';
import { uz } from '../../../locales/uz';

export default function RatingForm({ order }) {
  const [food, setFood] = useState(0);
  const [service, setService] = useState(0);
  const [comment, setComment] = useState('');
  const [rate, { isLoading }] = useRateMutation();
  if (order.rating) {
    return (
      <div className="card flex flex-col items-center gap-3 p-6 text-center">
        <Heart className="h-8 w-8 fill-saroy-gold text-saroy-gold" aria-hidden />
        <p className="font-medium">{uz.order.thanks}</p>
        <div className="flex gap-6 text-sm"><span>{uz.order.food}: <Rating value={order.rating.foodStars} size="sm" /></span></div>
        <div className="text-sm">{uz.order.service}: <Rating value={order.rating.serviceStars} size="sm" /></div>
      </div>
    );
  }
  const submit = async () => {
    try { await rate({ orderId: order.id, foodStars: food, serviceStars: service, comment: comment.trim() || null }).unwrap(); } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <div className="card flex flex-col gap-4 p-5">
      <h2 className="font-display text-h4">{uz.order.rateTitle}</h2>
      <div className="flex flex-col gap-1"><span className="text-sm text-saroy-muted">{uz.order.food}</span><Rating value={food} onChange={setFood} size="lg" label={uz.order.food} /></div>
      <div className="flex flex-col gap-1"><span className="text-sm text-saroy-muted">{uz.order.service}</span><Rating value={service} onChange={setService} size="lg" label={uz.order.service} /></div>
      <Textarea label={uz.order.comment} value={comment} onChange={(e) => setComment(e.target.value)} maxLength={300} rows={3} />
      <Button full disabled={!food || !service} loading={isLoading} onClick={submit}>{uz.order.send}</Button>
    </div>
  );
}
