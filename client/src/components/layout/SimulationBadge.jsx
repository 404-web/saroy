import { FlaskConical } from 'lucide-react';
import clsx from 'clsx';
import { uz } from '../../locales/uz';

export default function SimulationBadge({ className, fixed }) {
  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded-full bg-[#F2C94C] px-3 py-1 text-xs font-semibold text-[#2A2000] shadow', fixed && 'fixed bottom-4 left-1/2 z-[60] -translate-x-1/2', className)} role="note">
      <FlaskConical className="h-3.5 w-3.5" aria-hidden />
      {uz.brand.testMode}
    </span>
  );
}
