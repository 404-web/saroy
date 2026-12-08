import { useState } from 'react';
import clsx from 'clsx';
import SegmentedControl from '../ui/SegmentedControl';
import { formatDateTime } from '../../utils/formatDate';

export default function PointsTimeline({ events = [], filterable = false, limit = 50 }) {
  const [f, setF] = useState('all');
  const list = events.filter((e) => (f === 'plus' ? e.points > 0 : f === 'minus' ? e.points < 0 : true)).slice(0, limit);
  return (
    <div className="flex flex-col gap-3">
      {filterable && (
        <SegmentedControl size="sm" value={f} onChange={setF} label="Filtr" options={[{ value: 'all', label: 'Hammasi' }, { value: 'plus', label: '+ Rag\'bat' }, { value: 'minus', label: '− Jarima' }]} />
      )}
      {!list.length && <p className="py-6 text-center text-sm text-saroy-muted">Hozircha ball yo'q</p>}
      <ol className="flex flex-col">
        {list.map((e) => (
          <li key={e.id} className="flex items-start gap-3 border-b border-saroy-line/60 py-2.5 last:border-0">
            <span className={clsx('mt-0.5 min-w-12 rounded-full px-2 py-0.5 text-center text-sm font-bold tabular', e.points > 0 ? 'bg-saroy-olive/20 text-[#8BC497]' : 'bg-saroy-terra/20 text-[#E58C76]')}>
              {e.points > 0 ? '+' : ''}{e.points}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-snug">{e.description}</p>
              <p className="text-xs text-saroy-muted tabular">{formatDateTime(e.createdAt)}{e.order?.code ? ` · ${e.order.code}` : ''}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
