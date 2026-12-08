import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Copy, ExternalLink, Send, UserPlus } from 'lucide-react';
import Drawer from '../ui/Drawer';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';
import Skeleton from '../ui/Skeleton';
import PhoneInput, { toE164 } from '../../pages/public/auth/PhoneInput';
import { useCreateCandidateMutation, useSearchLinksQuery } from '../../features/hiring/hiringApi';
import { errMsg } from '../../app/api';

const KEYWORDS = { WAITER: 'ofitsiant', CHEF: 'oshpaz povar', MANAGER: 'restoran menejeri', OTHER: 'barista' };

// Generates search links (no scraping) + a form to add a found candidate.
export default function WebSearchPanel({ vacancy, onClose }) {
  const [city, setCity] = useState('Toshkent');
  const [q, setQ] = useState('');
  const [f, setF] = useState({ fullName: '', phone: '', profileUrl: '', experienceYears: '0', about: '' });
  useEffect(() => { if (vacancy) { setQ(KEYWORDS[vacancy.role] ?? vacancy.title); setF({ fullName: '', phone: '', profileUrl: '', experienceYears: '0', about: '' }); } }, [vacancy]);
  const { data, isFetching } = useSearchLinksQuery({ id: vacancy?.id, city, q }, { skip: !vacancy || !q });
  const [create, { isLoading }] = useCreateCandidateMutation();
  const copy = async (text) => { try { await navigator.clipboard.writeText(text); toast.success('Nusxa olindi'); } catch { toast.error("Nusxa olib bo'lmadi"); } };
  const add = async () => {
    try {
      await create({ vacancyId: vacancy.id, fullName: f.fullName.trim(), phone: toE164(f.phone), profileUrl: f.profileUrl.trim(), experienceYears: Number(f.experienceYears) || 0, about: f.about.trim() || null, source: 'WEB_SEARCH' }).unwrap();
      toast.success("Nomzod qo'shildi"); setF({ fullName: '', phone: '', profileUrl: '', experienceYears: '0', about: '' });
    } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <Drawer open={Boolean(vacancy)} onClose={onClose} title={`Internetdan qidirish · ${vacancy?.title ?? ''}`} width="max-w-[520px]">
      <div className="flex flex-col gap-5">
        <div className="flex gap-3"><Input className="flex-1" label="Shahar" value={city} onChange={(e) => setCity(e.target.value)} /><Input className="flex-1" label="Kalit so'z" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        {isFetching && !data ? <Skeleton className="h-64" /> : data && (
          <ul className="flex flex-col gap-2">
            {data.links.map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-card border border-saroy-line bg-saroy-wood/50 p-4 transition hover:border-saroy-gold/50">
                  <div className="flex-1"><div className="font-semibold">{l.site} <span className="font-normal text-saroy-muted">— {l.label}</span></div><div className="text-sm text-saroy-muted">{l.description}</div></div>
                  <ExternalLink className="h-5 w-5 text-saroy-gold" aria-label="Yangi oynada ochiladi" />
                </a>
              </li>
            ))}
            <li className="flex items-center gap-3 rounded-card border border-dashed border-saroy-line p-4">
              <Send className="h-5 w-5 text-saroy-gold" />
              <div className="flex-1 text-sm">Telegramda qidiring: <b>«{data.telegramHint}»</b></div>
              <Button size="sm" variant="secondary" icon={Copy} onClick={() => copy(data.telegramHint)}>Nusxa</Button>
            </li>
          </ul>
        )}
        <div className="border-t border-saroy-line pt-5">
          <h3 className="mb-3 font-display text-h4">Topilgan nomzodni qo'shish</h3>
          <div className="flex flex-col gap-3">
            <Input label="Ism va familiya" value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} />
            <PhoneInput value={f.phone} onChange={(v) => setF({ ...f, phone: v })} />
            <Input label="Profil havolasi" type="url" placeholder="https://hh.uz/resume/..." value={f.profileUrl} onChange={(e) => setF({ ...f, profileUrl: e.target.value })} />
            <Input type="number" min={0} label="Tajriba (yil)" value={f.experienceYears} onChange={(e) => setF({ ...f, experienceYears: e.target.value })} />
            <Textarea label="Izoh" value={f.about} onChange={(e) => setF({ ...f, about: e.target.value })} maxLength={1000} rows={2} />
            <Button icon={UserPlus} loading={isLoading} disabled={f.fullName.trim().length < 2 || toE164(f.phone).length !== 13} onClick={add}>Nomzodlarga qo'shish</Button>
          </div>
        </div>
      </div>
    </Drawer>
  );
}
