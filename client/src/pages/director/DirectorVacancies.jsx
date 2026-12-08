import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Globe, Pencil, Plus, Users } from 'lucide-react';
import Button from '../../components/ui/Button';
import Toggle from '../../components/ui/Toggle';
import SmartImage from '../../components/media/SmartImage';
import ErrorState from '../../components/ui/ErrorState';
import { SkeletonGrid } from '../../components/ui/Skeleton';
import VacancyForm from '../../components/hiring/VacancyForm';
import WebSearchPanel from '../../components/hiring/WebSearchPanel';
import { useUpdateVacancyMutation, useVacanciesQuery } from '../../features/hiring/hiringApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatNumber } from '../../utils/formatSum';

const COUNTS = [['NEW', 'Yangi', 'text-saroy-gold'], ['REVIEWING', "Ko'rilmoqda", 'text-[#9CC1E2]'], ['INTERVIEW', 'Suhbat', 'text-[#B9A3DC]'], ['HIRED', 'Olindi', 'text-[#8BC497]'], ['REJECTED', 'Rad', 'text-[#E58C76]']];

export default function DirectorVacancies() {
  useDocumentTitle('Vakansiyalar');
  const { data = [], isLoading, isError, refetch } = useVacanciesQuery();
  const [update] = useUpdateVacancyMutation();
  const [form, setForm] = useState(null);
  const [search, setSearch] = useState(null);
  return (
    <div className="flex flex-col gap-5 p-4 md:p-6">
      <div className="flex justify-end"><Button icon={Plus} onClick={() => setForm({})}>Yangi vakansiya</Button></div>
      {isError ? <ErrorState onRetry={refetch} /> : isLoading ? <SkeletonGrid count={3} /> : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {data.map((v) => (
            <article key={v.id} className="card flex flex-col overflow-hidden">
              <div className="relative">
                <SmartImage src={v.imageUrl} alt={v.title} className="aspect-[16/9]" grayscale={!v.isOpen} />
                <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${v.isOpen ? 'bg-saroy-olive text-white' : 'bg-black/70 text-saroy-muted'}`}>{v.isOpen ? 'Ochiq' : 'Yopiq'}</span>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-2"><h3 className="font-display text-h3">{v.title}</h3><Toggle checked={v.isOpen} label="Vakansiya ochiq" onChange={(x) => update({ id: v.id, isOpen: x }).unwrap().then(() => toast.success(x ? 'Ochildi' : 'Yopildi')).catch((e) => toast.error(errMsg(e)))} /></div>
                <p className="text-sm text-saroy-gold">{formatNumber(v.salaryFrom)} – {formatNumber(v.salaryTo)} so'm · {v.schedule}</p>
                <div className="grid grid-cols-5 gap-1 rounded-ctl bg-saroy-wood/60 p-2 text-center">
                  {COUNTS.map(([k, l, cls]) => <div key={k}><div className={`font-display text-xl tabular ${cls}`}>{v.counts?.[k] ?? 0}</div><div className="text-[10px] text-saroy-muted">{l}</div></div>)}
                </div>
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  <Button size="sm" icon={Globe} onClick={() => setSearch(v)}>Internetdan qidirish</Button>
                  <Link to={`/direktor/nomzodlar?vakansiya=${v.id}`}><Button size="sm" variant="secondary" icon={Users}>Nomzodlar</Button></Link>
                  <Button size="sm" variant="ghost" icon={Pencil} onClick={() => setForm(v)}>Tahrirlash</Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <VacancyForm vacancy={form} onClose={() => setForm(null)} />
      <WebSearchPanel vacancy={search} onClose={() => setSearch(null)} />
    </div>
  );
}
