import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { tooltipStyle } from './theme';
import { formatSum } from '../../utils/formatSum';

const COLORS = { CASH: '#4F8A5B', CARD: '#5B8DB8' };

export default function MethodDonut({ data, height = 260 }) {
  const total = data.reduce((s, d) => s + d.amount, 0) || 1;
  return (
    <div className="flex flex-col items-center gap-3">
      <ResponsiveContainer width="100%" height={height - 60}>
        <PieChart>
          <Pie data={data} dataKey="amount" nameKey="label" innerRadius={55} outerRadius={80} paddingAngle={3} stroke="#1C1612">
            {data.map((d) => <Cell key={d.method} fill={COLORS[d.method]} />)}
          </Pie>
          <Tooltip {...tooltipStyle} formatter={(v) => formatSum(v)} />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex gap-6 text-sm">
        {data.map((d) => (
          <div key={d.method} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[d.method] }} aria-hidden />
            <span className="text-saroy-muted">{d.label}</span>
            <b className="tabular">{Math.round((d.amount / total) * 100)}%</b>
          </div>
        ))}
      </div>
    </div>
  );
}
