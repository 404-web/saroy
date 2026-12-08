import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, Gift } from 'lucide-react';
import clsx from 'clsx';
import Tabs from '../../components/ui/Tabs';
import SegmentedControl from '../../components/ui/SegmentedControl';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Table from '../../components/ui/Table';
import Skeleton from '../../components/ui/Skeleton';
import ErrorState from '../../components/ui/ErrorState';
import Leaderboard from '../../components/points/Leaderboard';
import ManualPointsModal from './ManualPointsModal';
import { useLeaderboardQuery, usePointRulesQuery } from '../../features/points/pointsApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { uz } from '../../locales/uz';

const RING = ['ring-[#C9A24A]', 'ring-[#C0C0C0]', 'ring-[#CD7F32]'];

function Podium({ rows }) {
  const order = [rows[1], rows[0], rows[2]].filter(Boolean);
  const height = (r) => (r === rows[0] ? 'h-40' : r === rows[1] ? 'h-28' : 'h-20');
  return (
    <div className="flex items-end justify-center gap-3 pt-6 sm:gap-6">
      {order.map((r) => {
        const place = rows.indexOf(r);
        return (
          <div key={r.user.id} className="flex w-28 flex-col items-center gap-2 sm:w-40">
            <Avatar name={r.user.fullName} src={r.user.avatarUrl} size={place === 0 ? 'xl' : 'lg'} className={clsx('ring-4 ring-offset-4 ring-offset-saroy-black', RING[place])} />
            <div className="text-center"><div className="text-sm font-semibold leading-tight">{r.user.fullName}</div><div className="text-xs text-saroy-muted">{uz.roles[r.user.role]}</div></div>
            <div className={clsx('flex w-full flex-col items-center justify-start rounded-t-card border border-b-0 border-saroy-line bg-gradient-to-b pt-3', height(r), place === 0 ? 'from-saroy-gold/30 to-saroy-coal' : 'from-white/10 to-saroy-coal')}>
              <span className="font-display text-3xl">{place + 1}</span>
              <span className="text-sm font-bold text-saroy-gold tabular">{r.points} ball</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function DirectorRanking() {
  useDocumentTitle('Reyting va ballar');
  const navigate = useNavigate();
  const [period, setPeriod] = useState('month');
  const [role, setRole] = useState('');
  const [modal, setModal] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const { data = [], isLoading, isError, refetch } = useLeaderboardQuery({ period, ...(role && { role }) });
  const { data: rules = [] } = usePointRulesQuery();

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl label="Davr" value={period} onChange={setPeriod} options={[{ value: 'today', label: 'Bugun' }, { value: 'week', label: 'Hafta' }, { value: 'month', label: 'Oy' }, { value: 'all', label: 'Hammasi' }]} />
        <Button icon={Gift} onClick={() => setModal(true)}>Ball berish / jarima</Button>
      </div>
      <Tabs value={role} onChange={setRole} tabs={[{ value: '', label: 'Hammasi' }, { value: 'WAITER', label: 'Afitsantlar' }, { value: 'CHEF', label: 'Oshpazlar' }, { value: 'MANAGER', label: 'Menejerlar' }]} />
      {isError ? <ErrorState onRetry={refetch} /> : isLoading ? <Skeleton className="h-96" /> : (
        <>
          {data.length >= 3 && <Podium rows={data.slice(0, 3)} />}
          <Leaderboard rows={data} onRowClick={(r) => navigate(`/direktor/xodimlar/${r.user.id}`)} />
        </>
      )}
      <div className="card">
        <button type="button" onClick={() => setRulesOpen((v) => !v)} aria-expanded={rulesOpen} className="flex w-full items-center justify-between p-5 text-left">
          <span className="font-display text-h4">Ball qoidalari</span><ChevronDown className={clsx('h-5 w-5 transition', rulesOpen && 'rotate-180')} />
        </button>
        {rulesOpen && (
          <div className="px-5 pb-5">
            <Table rowKey="code" rows={rules} columns={[
              { key: 'role', header: 'Rol', render: (r) => (r.role === '*' ? 'Hamma' : uz.roles[r.role]) },
              { key: 'label', header: 'Qoida' },
              { key: 'points', header: 'Ball', align: 'right', render: (r) => (r.points == null ? '±1…50' : <b className={r.points > 0 ? 'text-[#8BC497]' : 'text-[#E58C76]'}>{r.points > 0 ? '+' : ''}{r.points}</b>) },
            ]} />
          </div>
        )}
      </div>
      <ManualPointsModal open={modal} onClose={() => setModal(false)} />
    </div>
  );
}
