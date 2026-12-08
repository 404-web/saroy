import { useSelector } from 'react-redux';
import clsx from 'clsx';
import { uz } from '../../locales/uz';

const META = {
  online: { cls: 'bg-saroy-olive', label: uz.common.online },
  connecting: { cls: 'bg-saroy-amber animate-pulse', label: uz.common.connecting },
  offline: { cls: 'bg-saroy-terra', label: uz.common.offline },
};

export default function ConnectionDot({ showLabel = true }) {
  const status = useSelector((s) => s.notifications.socket);
  const m = META[status] ?? META.connecting;
  return (
    <span className="inline-flex items-center gap-2 text-xs text-saroy-muted" role="status" aria-live="polite">
      <span className={clsx('h-2.5 w-2.5 rounded-full', m.cls)} aria-hidden />
      {showLabel ? m.label : <span className="sr-only">{m.label}</span>}
    </span>
  );
}
