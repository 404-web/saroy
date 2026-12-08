import { Link, useParams } from 'react-router-dom';
import { CalendarClock, CheckCircle2, Wallet } from 'lucide-react';
import SmartImage from '../../components/media/SmartImage';
import Skeleton from '../../components/ui/Skeleton';
import ErrorState from '../../components/ui/ErrorState';
import ApplyForm from '../../components/hiring/ApplyForm';
import { useVacancyQuery } from '../../features/hiring/hiringApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatNumber } from '../../utils/formatSum';
import { uz } from '../../locales/uz';

export default function VacancyPage() {
  const { id } = useParams();
  const { data: v, isLoading, isError, refetch } = useVacancyQuery(id);
  useDocumentTitle(v?.title ?? uz.nav.careers);
  if (isLoading) return <div className="container-x pt-28"><Skeleton className="h-96" /></div>;
  if (isError) return <div className="container-x pt-28"><ErrorState onRetry={refetch} message="Vakansiya topilmadi yoki yopilgan" /></div>;
  return (
    <>
      <div className="relative h-[42vh] min-h-[300px]">
        <SmartImage src={v.imageUrl} alt={v.title} className="absolute inset-0 h-full w-full" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-saroy-black via-saroy-black/60 to-black/30" />
        <div className="container-x relative flex h-full flex-col justify-end gap-3 pb-10">
          <nav className="text-sm text-saroy-muted"><Link to="/ish-orinlari" className="hover:text-saroy-gold">{uz.nav.careers}</Link> / {v.title}</nav>
          <h1 className="font-display text-display-sm">{v.title}</h1>
          <div className="flex flex-wrap gap-5 text-saroy-cream/90">
            <span className="flex items-center gap-2"><Wallet className="h-5 w-5 text-saroy-gold" />{formatNumber(v.salaryFrom)} – {formatNumber(v.salaryTo)} so'm</span>
            <span className="flex items-center gap-2"><CalendarClock className="h-5 w-5 text-saroy-gold" />{v.schedule}</span>
          </div>
        </div>
      </div>
      <section className="container-x flex flex-col gap-10 py-14 lg:flex-row">
        <div className="flex flex-col gap-8 lg:w-1/2">
          <p className="text-lg leading-relaxed text-saroy-cream/90">{v.description}</p>
          <div>
            <h2 className="mb-4 font-display text-h3">{uz.careers.requirements}</h2>
            <ul className="flex flex-col gap-3">
              {v.requirements.split('\n').filter(Boolean).map((r) => <li key={r} className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-saroy-gold" />{r}</li>)}
            </ul>
          </div>
        </div>
        <div className="lg:w-1/2"><ApplyForm vacancy={v} /></div>
      </section>
    </>
  );
}
