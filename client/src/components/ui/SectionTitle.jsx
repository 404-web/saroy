import clsx from 'clsx';
import Ornament from '../layout/Ornament';

export default function SectionTitle({ caption, title, subtitle, align = 'center', action, className }) {
  return (
    <div className={clsx('mb-10 flex flex-col gap-3', align === 'center' ? 'items-center text-center' : 'items-start', className)}>
      {caption && <span className="caption">{caption}</span>}
      <div className={clsx('flex w-full gap-4', align === 'center' ? 'flex-col items-center' : 'flex-wrap items-end justify-between')}>
        <h2 className="font-display text-h2 md:text-h1">{title}</h2>
        {action}
      </div>
      {align === 'center' && <Ornament />}
      {subtitle && <p className="max-w-2xl text-saroy-muted">{subtitle}</p>}
    </div>
  );
}
