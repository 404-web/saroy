import { Briefcase, Calendar, Globe, PenLine, MonitorSmartphone } from 'lucide-react';
import Badge from '../ui/Badge';
import { formatDate } from '../../utils/formatDate';

const SOURCE = { SITE: ['gold', 'Sayt', MonitorSmartphone], WEB_SEARCH: ['sky', 'Internet', Globe], MANUAL: ['muted', "Qo'lda", PenLine] };

export default function CandidateCard({ c, onOpen, dragging }) {
  const [tone, label, Icon] = SOURCE[c.source] ?? SOURCE.MANUAL;
  return (
    <button type="button" onClick={() => onOpen(c)} className={`card flex w-full flex-col gap-2 p-3.5 text-left transition hover:border-saroy-gold/40 ${dragging ? 'rotate-1 border-saroy-gold shadow-gold-glow' : ''}`}>
      <div className="flex items-start justify-between gap-2"><span className="font-semibold leading-tight">{c.fullName}</span><Badge tone={tone} icon={Icon}>{label}</Badge></div>
      <span className="text-sm text-saroy-gold">{c.vacancy?.title}</span>
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-saroy-muted">
        <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{c.experienceYears} yil</span>
        {c.age && <span>{c.age} yosh</span>}
        <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{formatDate(c.createdAt)}</span>
      </div>
      {c.interviewAt && c.status === 'INTERVIEW' && <span className="text-xs text-[#B9A3DC]">Suhbat: {formatDate(c.interviewAt)}</span>}
    </button>
  );
}
