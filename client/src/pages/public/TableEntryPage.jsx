import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import SmartImage from '../../components/media/SmartImage';
import EmptyState from '../../components/ui/EmptyState';
import PageLoader from '../../components/layout/PageLoader';
import { Star8 } from '../../components/layout/Logo';
import { useTableByTokenQuery } from '../../features/menu/menuApi';
import { setTable } from '../../features/cart/cartSlice';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { M } from '../../utils/media';
import { uz } from '../../locales/uz';

export default function TableEntryPage() {
  useDocumentTitle('Xush kelibsiz');
  const { token } = useParams();
  const { data, isLoading, isError } = useTableByTokenQuery(token);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  useEffect(() => {
    if (!data) return undefined;
    dispatch(setTable({ ...data, fromQr: true }));
    const t = setTimeout(() => navigate('/menyu', { replace: true }), 2000);
    return () => clearTimeout(t);
  }, [data, dispatch, navigate]);

  if (isLoading) return <PageLoader />;
  if (isError) return <div className="container-x pt-28"><EmptyState title={uz.table.invalid} text={uz.table.invalidText} action={uz.cart.toMenu} onAction={() => navigate('/menyu')} /></div>;
  return (
    <section className="relative flex min-h-screen items-center justify-center">
      <SmartImage src={M.ui('set-table')} alt="" className="absolute inset-0 h-full w-full" priority />
      <div className="absolute inset-0 bg-black/65" />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative flex flex-col items-center gap-4 text-center">
        <Star8 className="h-12 w-12 text-saroy-gold" />
        <h1 className="font-display text-display-sm">{uz.table.welcome}</h1>
        <p className="text-2xl text-saroy-goldLt">{uz.table.youAt(data.number)}</p>
        <p className="text-saroy-muted">{data.zone} · {data.seats} kishilik</p>
      </motion.div>
    </section>
  );
}
