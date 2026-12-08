import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Download, ExternalLink, FileText, UserCheck } from 'lucide-react';
import Select from '../../components/ui/Select';
import Drawer from '../../components/ui/Drawer';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Textarea from '../../components/ui/Textarea';
import Input from '../../components/ui/Input';
import ErrorState from '../../components/ui/ErrorState';
import Skeleton from '../../components/ui/Skeleton';
import CandidateKanban, { CAND_COLS } from '../../components/hiring/CandidateKanban';
import TempPasswordModal from '../shared/TempPasswordModal';
import { useCandidatesQuery, useHireMutation, useUpdateCandidateMutation, useVacanciesQuery } from '../../features/hiring/hiringApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatDateTime, tz } from '../../utils/formatDate';
import { uz } from '../../locales/uz';

const ROLE_FROM_VACANCY = { WAITER: 'WAITER', CHEF: 'CHEF', MANAGER: 'MANAGER', OTHER: 'WAITER' };

export default function DirectorCandidates() {
  useDocumentTitle('Nomzodlar');
  const [params, setParams] = useSearchParams();
  const vacancyId = params.get('vakansiya') ?? '';
  const { data: vacancies = [] } = useVacanciesQuery();
  const { data = [], isLoading, isError, refetch } = useCandidatesQuery(vacancyId ? { vacancyId } : {});
  const [update] = useUpdateCandidateMutation();
  const [hire, { isLoading: hiring }] = useHireMutation();
  const [openId, setOpenId] = useState(null);
  const [hireFor, setHireFor] = useState(null);
  const [hireRole, setHireRole] = useState('WAITER');
  const [temp, setTemp] = useState(null);
  const [note, setNote] = useState('');
  const noteTimer = useRef(null);
  const open = data.find((c) => c.id === openId);
  // Reset the note field only when another candidate is opened (not after our own autosave).
  useEffect(() => { setNote(data.find((c) => c.id === openId)?.directorNote ?? ''); }, [openId]);

  const move = (id, status) => {
    const c = data.find((x) => x.id === id);
    if (status === 'HIRED') { setHireFor(c); setHireRole(ROLE_FROM_VACANCY[c.vacancy?.role] ?? 'WAITER'); return; }
    update({ id, status }).unwrap().then(() => { if (status === 'INTERVIEW') { setOpenId(id); toast('Suhbat vaqtini belgilang'); } }).catch((e) => toast.error(errMsg(e)));
  };
  const saveNote = (v) => {
    setNote(v);
    clearTimeout(noteTimer.current);
    noteTimer.current = setTimeout(() => update({ id: open.id, directorNote: v }).unwrap().catch((e) => toast.error(errMsg(e))), 700);
  };
  const doHire = async () => {
    try {
      const r = await hire({ id: hireFor.id, role: hireRole }).unwrap();
      setTemp({ name: r.user.fullName, phone: r.user.phone, password: r.tempPassword });
      setHireFor(null);
      toast.success(`${r.user.fullName} ishga olindi`);
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="flex flex-col gap-5 p-4 md:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Select label="Vakansiya" value={vacancyId} onChange={(e) => setParams(e.target.value ? { vakansiya: e.target.value } : {})} className="w-full sm:w-72">
          <option value="">Barcha vakansiyalar</option>
          {vacancies.map((v) => <option key={v.id} value={v.id}>{v.title}</option>)}
        </Select>
        <p className="text-sm text-saroy-muted">Kartani ustunga sudrang (yoki kartani ochib holatini tanlang).</p>
      </div>
      {isError ? <ErrorState onRetry={refetch} /> : isLoading ? <Skeleton className="h-96" /> : <CandidateKanban candidates={data} onMove={move} onOpen={(c) => setOpenId(c.id)} />}

      <Drawer open={Boolean(open)} onClose={() => setOpenId(null)} title={open?.fullName ?? ''} width="max-w-[520px]">
        {open && (
          <div className="flex flex-col gap-5">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-saroy-muted">Vakansiya</dt><dd>{open.vacancy?.title}</dd></div>
              <div><dt className="text-saroy-muted">Telefon</dt><dd className="tabular"><a href={`tel:${open.phone}`} className="hover:text-saroy-gold">{open.phone}</a></dd></div>
              <div><dt className="text-saroy-muted">Yosh</dt><dd>{open.age ?? '—'}</dd></div>
              <div><dt className="text-saroy-muted">Tajriba</dt><dd>{open.experienceYears} yil</dd></div>
              <div><dt className="text-saroy-muted">Manba</dt><dd>{{ SITE: 'Sayt', WEB_SEARCH: 'Internet', MANUAL: "Qo'lda" }[open.source]}</dd></div>
              <div><dt className="text-saroy-muted">Ariza sanasi</dt><dd>{formatDateTime(open.createdAt)}</dd></div>
            </dl>
            {open.about && <p className="rounded-ctl bg-saroy-wood/60 p-3 text-sm">{open.about}</p>}
            {open.profileUrl && <a href={open.profileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-saroy-gold hover:underline"><ExternalLink className="h-4 w-4" />Profil havolasi</a>}
            {open.cvFileUrl ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-sm font-medium"><FileText className="h-4 w-4 text-saroy-gold" />Rezyume</span><a href={open.cvFileUrl} download><Button size="sm" variant="secondary" icon={Download}>Yuklab olish</Button></a></div>
                <iframe src={open.cvFileUrl} title={`${open.fullName} rezyumesi`} className="h-80 w-full rounded-ctl border border-saroy-line bg-white" />
              </div>
            ) : <p className="text-sm text-saroy-muted">Rezyume biriktirilmagan.</p>}
            <Select label="Holat" value={open.status} onChange={(e) => move(open.id, e.target.value)} disabled={open.status === 'HIRED'}>
              {CAND_COLS.map((c) => <option key={c.key} value={c.key}>{c.title}</option>)}
            </Select>
            {(open.status === 'INTERVIEW' || open.interviewAt) && (
              <Input type="datetime-local" label="Suhbat vaqti" value={open.interviewAt ? tz(open.interviewAt).format('YYYY-MM-DDTHH:mm') : ''}
                onChange={(e) => update({ id: open.id, interviewAt: e.target.value ? tz(e.target.value).toISOString() : null }).unwrap().catch((err) => toast.error(errMsg(err)))} />
            )}
            <Textarea label="Direktor izohi (avtomatik saqlanadi)" value={note} onChange={(e) => saveNote(e.target.value)} maxLength={2000} rows={4} />
          </div>
        )}
      </Drawer>

      <Modal open={Boolean(hireFor)} onClose={() => setHireFor(null)} size="sm" title="Akkaunt yaratish" footer={<><Button variant="ghost" onClick={() => setHireFor(null)}>Bekor qilish</Button><Button variant="success" icon={UserCheck} loading={hiring} onClick={doHire}>Ishga olish</Button></>}>
        {hireFor && (
          <div className="flex flex-col gap-4">
            <p><b>{hireFor.fullName}</b> ishga olinadi va tizimga kirish uchun akkaunt yaratiladi.</p>
            <Input label="Telefon (login)" value={hireFor.phone} disabled />
            <Select label="Rol" value={hireRole} onChange={(e) => setHireRole(e.target.value)}>{['WAITER', 'CHEF', 'MANAGER'].map((r) => <option key={r} value={r}>{uz.roles[r]}</option>)}</Select>
          </div>
        )}
      </Modal>
      <TempPasswordModal data={temp} onClose={() => setTemp(null)} />
    </div>
  );
}
