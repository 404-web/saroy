import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import Table from '../ui/Table';
import Avatar from '../ui/Avatar';
import BadgeChip from './BadgeChip';
import { uz } from '../../locales/uz';

export default function Leaderboard({ rows, onRowClick, highlightId }) {
  const columns = [
    { key: 'rank', header: "O'rin", render: (r) => <span className="font-display text-lg tabular text-saroy-gold">{r.rank}</span> },
    {
      key: 'user', header: 'Xodim', render: (r) => (
        <span className="flex items-center gap-3">
          <Avatar name={r.user.fullName} src={r.user.avatarUrl} size="sm" />
          <span><span className="block font-medium">{r.user.fullName}</span><span className="text-xs text-saroy-gold">{r.level?.name}</span></span>
        </span>
      ),
    },
    { key: 'role', header: 'Rol', render: (r) => uz.roles[r.user.role] },
    { key: 'points', header: 'Ball', align: 'right', render: (r) => <b className={r.points >= 0 ? 'text-saroy-cream' : 'text-[#E58C76]'}>{r.points}</b> },
    { key: 'orders', header: 'Buyurtmalar', align: 'right' },
    { key: 'avgRating', header: "O'rtacha baho", align: 'right', render: (r) => (r.avgRating ? `${r.avgRating.toFixed(1)} ★` : '—') },
    { key: 'avgTime', header: "O'rtacha vaqt", align: 'right', render: (r) => (r.avgTime ? `${r.avgTime.toFixed(1)} daq` : '—') },
    { key: 'badges', header: 'Nishonlar', render: (r) => <span className="flex flex-wrap gap-1">{r.badges.map((b) => <BadgeChip key={b} code={b} compact />)}</span> },
    {
      key: 'trend', header: '', render: (r) => (r.trend > 0 ? <ArrowUp className="h-4 w-4 text-[#8BC497]" aria-label="O'smoqda" /> : r.trend < 0 ? <ArrowDown className="h-4 w-4 text-[#E58C76]" aria-label="Pasaymoqda" /> : <Minus className="h-4 w-4 text-saroy-muted" aria-label="O'zgarmagan" />),
    },
  ];
  return (
    <Table
      columns={columns}
      rows={rows}
      rowKey="rank"
      onRowClick={onRowClick}
      rowClassName={(r) => (r.user.id === highlightId ? 'bg-saroy-gold/10' : '')}
      caption="Xodimlar reytingi"
    />
  );
}
