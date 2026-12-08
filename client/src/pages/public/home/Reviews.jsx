import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import SectionTitle from '../../../components/ui/SectionTitle';
import Rating from '../../../components/ui/Rating';
import Avatar from '../../../components/ui/Avatar';
import IconButton from '../../../components/ui/IconButton';
import Skeleton from '../../../components/ui/Skeleton';
import { usePublicRatingsQuery } from '../../../features/menu/menuApi';
import { formatDate } from '../../../utils/formatDate';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import { uz } from '../../../locales/uz';

export default function Reviews() {
  const { data = [], isLoading } = usePublicRatingsQuery();
  const desktop = useMediaQuery('(min-width: 1024px)');
  const per = desktop ? 3 : 1;
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(data.length / per));
  useEffect(() => {
    const t = setInterval(() => setPage((p) => (p + 1) % pages), 7000);
    return () => clearInterval(t);
  }, [pages]);
  const shown = data.slice(page * per, page * per + per);
  return (
    <section className="border-y border-saroy-line bg-saroy-coal/40 py-20">
      <div className="container-x">
        <SectionTitle caption="Fikrlar" title={uz.home.reviews} />
        {isLoading ? <Skeleton className="h-48" /> : (
          <div className="flex flex-col gap-6">
            <div className="grid min-h-[220px] gap-5 lg:grid-cols-3">
              <AnimatePresence mode="wait">
                {shown.map((r) => (
                  <motion.figure key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card flex flex-col gap-4 p-6">
                    <Quote className="h-7 w-7 text-saroy-gold/60" aria-hidden />
                    <blockquote className="flex-1 font-display text-lg italic leading-relaxed">«{r.comment}»</blockquote>
                    <figcaption className="flex items-center gap-3">
                      <Avatar name={r.name} size="sm" />
                      <div className="flex-1"><div className="font-medium">{r.name}</div><div className="text-xs text-saroy-muted">{formatDate(r.createdAt)}</div></div>
                      <Rating value={(r.foodStars + r.serviceStars) / 2} size="sm" />
                    </figcaption>
                  </motion.figure>
                ))}
              </AnimatePresence>
            </div>
            {pages > 1 && (
              <div className="flex items-center justify-center gap-3">
                <IconButton icon={ChevronLeft} label="Oldingi fikrlar" variant="dark" onClick={() => setPage((p) => (p - 1 + pages) % pages)} />
                <span className="text-sm text-saroy-muted tabular">{page + 1} / {pages}</span>
                <IconButton icon={ChevronRight} label="Keyingi fikrlar" variant="dark" onClick={() => setPage((p) => (p + 1) % pages)} />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
