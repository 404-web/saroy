import clsx from 'clsx';
import { STATUS_META } from '../../utils/statusMeta';

export default function StatusBadge({ status, size = 'sm', className }) {
  const meta = STATUS_META[status] ?? STATUS_META.NEW;
  const Icon = meta.icon;
  return (
    <span
      className={clsx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-semibold', size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3.5 py-1 text-sm', className)}
      style={{ color: meta.color, borderColor: `${meta.color}66`, backgroundColor: `${meta.color}1F` }}
    >
      <span className={clsx('h-2 w-2 rounded-full', meta.pulse && 'animate-pulse-ring')} style={{ backgroundColor: meta.color }} aria-hidden />
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {meta.label}
    </span>
  );
}
