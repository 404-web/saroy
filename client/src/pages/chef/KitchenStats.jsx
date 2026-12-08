import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import Table from '../../components/ui/Table';
import MyPointsPanel from '../shared/MyPointsPanel';
import { useMyPointsQuery } from '../../features/points/pointsApi';
import { useStaffProfileOwnQuery } from './kitchenApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { minutesBetween } from './time';

export default function KitchenStats() {
  useDocumentTitle('Statistika');
  const user = useSelector((s) => s.auth.user);
  useMyPointsQuery();
  const { data: orders = [] } = useStaffProfileOwnQuery();
  const today = new Date().toDateString();
  const mine = orders.filter((o) => o.chefId === user.id && o.readyAt);
  const todayCount = mine.filter((o) => new Date(o.readyAt).toDateString() === today).length;
  const perDish = useMemo(() => {
    const m = new Map();
    for (const o of mine) {
      const t = minutesBetween(o.cookingStartedAt, o.readyAt);
      for (const it of o.items) {
        const d = m.get(it.menuItem.name) ?? { name: it.menuItem.name, target: it.menuItem.prepMinutes + 2, times: [] };
        d.times.push(t);
        m.set(it.menuItem.name, d);
      }
    }
    return [...m.values()].map((d) => ({ ...d, avg: d.times.reduce((a, b) => a + b, 0) / d.times.length, count: d.times.length })).sort((a, b) => b.count - a.count).slice(0, 15);
  }, [mine]);
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 lg:flex-row">
      <div className="flex flex-1 flex-col gap-4">
        <div className="card p-5"><p className="text-sm text-saroy-muted">Bugun tayyorlagan buyurtmalarim</p><p className="font-display text-[48px] leading-none text-saroy-gold tabular">{todayCount}</p></div>
        <h2 className="font-display text-h3">Taomlar bo'yicha o'rtacha vaqt</h2>
        <Table
          rowKey="name"
          rows={perDish}
          columns={[
            { key: 'name', header: 'Taom' },
            { key: 'count', header: 'Soni', align: 'right' },
            { key: 'avg', header: "O'rtacha", align: 'right', render: (r) => `${r.avg.toFixed(1)} daq` },
            { key: 'target', header: 'Maqsad', align: 'right', render: (r) => `${r.target} daq` },
            { key: 'st', header: '', render: (r) => <span className={r.avg <= r.target ? 'text-[#8BC497]' : r.avg <= r.target * 1.2 ? 'text-[#F0B475]' : 'text-[#E58C76]'}>{r.avg <= r.target ? 'Vaqtida' : r.avg <= r.target * 1.2 ? 'Biroz kech' : 'Kech'}</span> },
          ]}
        />
      </div>
      <div className="lg:w-[420px]"><MyPointsPanel role="CHEF" /></div>
    </div>
  );
}
