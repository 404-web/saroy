import { Link, useParams } from 'react-router-dom';
import { Home, Printer } from 'lucide-react';
import Receipt from '../../components/payment/Receipt';
import Button from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';
import ErrorState from '../../components/ui/ErrorState';
import SimulationBadge from '../../components/layout/SimulationBadge';
import { useReceiptQuery } from '../../features/orders/ordersApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { errMsg } from '../../app/api';
import { uz } from '../../locales/uz';

export default function ReceiptPage() {
  const { orderId } = useParams();
  const { data, isLoading, isError, error, refetch } = useReceiptQuery(Number(orderId));
  useDocumentTitle(data ? `Chek ${data.code}` : uz.receipt.title);
  return (
    <section className="container-x flex flex-col items-center gap-6 pb-20 pt-28">
      <div className="no-print"><SimulationBadge /></div>
      {isLoading ? <Skeleton className="h-[600px] w-full max-w-[380px]" /> : isError ? <ErrorState onRetry={refetch} message={errMsg(error)} /> : <Receipt order={data} />}
      <div className="no-print flex gap-3">
        <Button icon={Printer} onClick={() => window.print()} disabled={!data}>{uz.common.print}</Button>
        <Link to="/"><Button variant="secondary" icon={Home}>{uz.receipt.home}</Button></Link>
      </div>
    </section>
  );
}
