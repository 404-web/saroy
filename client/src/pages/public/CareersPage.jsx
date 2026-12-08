import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, Wallet } from 'lucide-react';
import VideoBackground from '../../components/media/VideoBackground';
import SmartImage from '../../components/media/SmartImage';
import SectionTitle from '../../components/ui/SectionTitle';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import { SkeletonGrid } from '../../components/ui/Skeleton';
import { useVacanciesQuery } from '../../features/hiring/hiringApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatNumber } from '../../utils/formatSum';
import { M } from '../../utils/media';
import { uz } from '../../locales/uz';

const BENEFIT_PHOTOS = ['benefit-salary', 'benefit-meal', 'benefit-awards', 'benefit-growth'];

export default function CareersPage() {
  useDocumentTitle(uz.nav.careers);
  const { data = [], isLoading, isError, refetch } = useVacanciesQuery();
  return (
    <>
      <VideoBackground src={M.video('careers')} poster={M.poster('careers')} className="h-[60vh] min-h-[380px]">
        <div className="container-x flex h-full flex-col justify-end gap-4 pb-12 pt-24">
          <span className="caption">{uz.nav.careers}</span>
          <h1 className="max-w-3xl font-display text-display-sm md:text-display">{uz.careers.title}</h1>
          <p className="max-w-xl text-lg text-saroy-cream/85">{uz.careers.subtitle}</p>
        </div>
      </VideoBackground>
      <section className="container-x py-20">
        <SectionTitle caption="Afzalliklar" title={uz.careers.why} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {uz.careers.benefits.map(([title, text], i) => (
            <article key={title} className="card overflow-hidden">
              <SmartImage src={M.ui(BENEFIT_PHOTOS[i])} alt={title} className="aspect-[4/3]" />
              <div className="p-5"><h3 className="font-display text-h4">{title}</h3><p className="mt-1 text-sm text-saroy-muted">{text}</p></div>
            </article>
          ))}
        </div>
      </section>
      <section className="container-x pb-24">
        <SectionTitle align="left" caption="Vakansiyalar" title={uz.careers.open} />
        {isError ? <ErrorState onRetry={refetch} /> : isLoading ? <SkeletonGrid count={3} /> : !data.length ? <EmptyState title={uz.careers.noVacancies} /> : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.map((v) => (
              <article key={v.id} className="card group flex flex-col overflow-hidden">
                <SmartImage src={v.imageUrl} alt={v.title} className="aspect-[16/10]" hoverZoom />
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <h3 className="font-display text-h3">{v.title}</h3>
                  <p className="flex items-center gap-2 text-saroy-gold"><Wallet className="h-4 w-4" />{uz.careers.salary(formatNumber(v.salaryFrom), formatNumber(v.salaryTo))} so'm</p>
                  <p className="flex items-center gap-2 text-sm text-saroy-muted"><CalendarClock className="h-4 w-4" />{v.schedule}</p>
                  <p className="line-clamp-2 text-sm text-saroy-cream/80">{v.description}</p>
                  <Link to={`/ish-orinlari/${v.id}`} className="mt-auto"><Button variant="secondary" full iconRight={ArrowRight}>{uz.common.details}</Button></Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
