import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { axis, tooltipStyle } from './theme';
import { dayjs } from '../../utils/formatDate';

export default function PointsBars({ data, height = 140 }) {
  const rows = data.map((d) => ({ ...d, label: dayjs(d.date).format('dd') }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={rows} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
        <XAxis dataKey="label" {...axis} />
        <Tooltip {...tooltipStyle} formatter={(v) => [`${v} ball`, '']} />
        <Bar dataKey="points" radius={[5, 5, 5, 5]}>
          {rows.map((r) => <Cell key={r.date} fill={r.points >= 0 ? '#C9A24A' : '#C4553A'} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
