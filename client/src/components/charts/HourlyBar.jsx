import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { GOLD, axis, grid, tooltipStyle } from './theme';

export default function HourlyBar({ data, height = 260 }) {
  const max = Math.max(0, ...data.map((d) => d.orders));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid {...grid} />
        <XAxis dataKey="label" {...axis} interval={1} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip {...tooltipStyle} formatter={(v) => [v, 'Buyurtmalar']} />
        <Bar dataKey="orders" radius={[6, 6, 0, 0]}>
          {data.map((d) => <Cell key={d.hour} fill={d.orders >= max * 0.8 ? GOLD : '#5A4A3A'} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
