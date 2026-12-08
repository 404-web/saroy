import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { PALETTE, tooltipStyle } from './theme';
import { formatSum } from '../../utils/formatSum';

export default function CategoryPie({ data, height = 260 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie data={data} dataKey="revenue" nameKey="name" innerRadius={0} outerRadius={85} paddingAngle={2} stroke="#1C1612">
          {data.map((d, i) => <Cell key={d.slug} fill={PALETTE[i % PALETTE.length]} />)}
        </Pie>
        <Tooltip {...tooltipStyle} formatter={(v) => formatSum(v)} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: '#B3A898' }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
