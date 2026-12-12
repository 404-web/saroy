import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import SearchInput from '../../components/ui/SearchInput';
import Toggle from '../../components/ui/Toggle';
import SmartImage from '../../components/media/SmartImage';
import { SkeletonList } from '../../components/ui/Skeleton';
import { useMenuQuery, useSetAvailabilityMutation } from '../../features/menu/menuApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export default function KitchenStopList() {
  useDocumentTitle('Stop-list');
  const [q, setQ] = useState('');
  const { data = [], isLoading } = useMenuQuery({});
  const [setAvail] = useSetAvailabilityMutation();
  const list = useMemo(() => data.filter((d) => d.name.toLowerCase().includes(q.trim().toLowerCase())), [data, q]);
  const off = data.filter((d) => !d.isAvailable).length;
  const toggle = async (d, v) => {
    try { await setAvail({ id: d.id, isAvailable: v }).unwrap(); toast.success(`${d.name}: ${v ? 'mavjud' : 'mavjud emas'}`); } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="font-display text-h2">Stop-list</h1><p className="text-sm text-saroy-muted">Mavjud emas: <b className="text-[#E58C76]">{off}</b> ta taom. O'zgarish mijozlarga darhol ko'rinadi.</p></div>
        <SearchInput value={q} onChange={setQ} placeholder="Taom qidirish…" className="w-full sm:w-80" />
      </div>
      {isLoading ? <SkeletonList rows={6} /> : (
        <ul className="grid gap-2 md:grid-cols-2">
          {list.map((d) => (
            <li key={d.id} className="flex items-center gap-4 rounded-card border border-saroy-line bg-saroy-coal p-3">
              <SmartImage src={d.imageUrl} alt={d.name} className="h-16 w-16 shrink-0 rounded-ctl" grayscale={!d.isAvailable} />
              <div className="min-w-0 flex-1"><div className="truncate text-lg font-semibold">{d.name}</div><div className="text-xs text-saroy-muted">{d.category.name}{d.autoStopped && !d.isAvailable && <span className="ml-2 text-[#E58C76]">· omborda mahsulot tugagan</span>}</div></div>
              <Toggle size="lg" checked={d.isAvailable} onChange={(v) => toggle(d, v)} label={`${d.name} mavjudligi`} showLabel onLabel="Mavjud" offLabel="Mavjud emas" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
