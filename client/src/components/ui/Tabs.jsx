import clsx from 'clsx';

// tabs: [{ value, label, count? }]
export default function Tabs({ tabs, value, onChange, className, size = 'md' }) {
  return (
    <div role="tablist" className={clsx('scrollbar-none flex gap-1 overflow-x-auto border-b border-saroy-line', className)}>
      {tabs.map((t) => {
        const active = t.value === value;
        return (
          <button
            key={t.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(t.value)}
            className={clsx(
              'relative flex shrink-0 items-center gap-2 whitespace-nowrap px-4 font-medium transition',
              size === 'lg' ? 'h-12 text-base' : 'h-11 text-sm',
              active ? 'text-saroy-gold' : 'text-saroy-muted hover:text-saroy-cream',
            )}
          >
            {t.icon && <t.icon className="h-4 w-4" aria-hidden />}
            {t.label}
            {t.count != null && <span className={clsx('rounded-full px-1.5 text-xs tabular', active ? 'bg-saroy-gold text-saroy-black' : 'bg-white/10')}>{t.count}</span>}
            {active && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-saroy-gold" />}
          </button>
        );
      })}
    </div>
  );
}
