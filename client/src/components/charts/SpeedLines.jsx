import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { axis, grid, tooltipStyle } from './theme';

const NAMES = { dispatch: 'Yuborish', cooking: 'Pishirish', delivery: 'Yetkazish' };

export default function SpeedLines({ data, height = 280 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid {...grid} />
        <XAxis dataKey="label" {...axis} minTickGap={16} />
        <YAxis {...axis} unit=" d" />
        <Tooltip {...tooltipStyle} formatter={(v, n) => [v == null ? '—' : `${v} daq`, NAMES[n]]} />
        <Legend formatter={(v) => NAMES[v]} iconType="plainline" wrapperStyle={{ fontSize: 12, color: '#B3A898' }} />
        <Line type="monotone" dataKey="dispatch" stroke="#C9A24A" strokeWidth={2} dot={false} connectNulls />
        <Line type="monotone" dataKey="cooking" stroke="#D98A3D" strokeWidth={2} dot={false} connectNulls />
        <Line type="monotone" dataKey="delivery" stroke="#4F8A5B" strokeWidth={2} dot={false} connectNulls />
      </LineChart>
    </ResponsiveContainer>
  );
}
