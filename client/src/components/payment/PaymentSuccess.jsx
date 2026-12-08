import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Receipt as ReceiptIcon } from 'lucide-react';
import Button from '../ui/Button';
import { formatSum } from '../../utils/formatSum';
import { uz } from '../../locales/uz';

// Elegant gold check that draws itself.
export default function PaymentSuccess({ payment, orderId, extra }) {
  return (
    <div className="flex flex-col items-center gap-5 py-10 text-center">
      <svg viewBox="0 0 96 96" className="h-28 w-28" aria-hidden>
        <motion.circle cx="48" cy="48" r="44" fill="none" stroke="#C9A24A" strokeWidth="3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />
        <motion.path d="M28 50 l13 13 l27 -29" fill="none" stroke="#C9A24A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, delay: 0.5 }} />
      </svg>
      <h2 className="font-display text-h2">{uz.payment.success}</h2>
      <p className="text-xl tabular text-saroy-gold">{formatSum(payment.amount)}</p>
      <p className="text-sm text-saroy-muted">
        {payment.method === 'CASH' ? `Naqd · qaytim ${formatSum(payment.change)}` : `${payment.cardType} •••• ${payment.cardLast4}`}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to={`/chek/${orderId}`}><Button icon={ReceiptIcon}>{uz.payment.toReceipt}</Button></Link>
        {extra}
      </div>
    </div>
  );
}
