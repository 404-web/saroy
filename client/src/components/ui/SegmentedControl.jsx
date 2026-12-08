import clsx from 'clsx';

export default function SegmentedControl({ options, value, onChange, className, size = 'md', label }) {
  return (
    <div role="radiogroup" aria-label={label} className={clsx('inline-flex rounded-ctl border border-saroy-line bg-saroy-wood p-1', className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={clsx(
              'flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[9px] font-medium transition',
              size === 'sm' ? 'h-8 px-3 text-xs' : size === 'lg' ? 'h-11 px-5 text-base' : 'h-9 px-4 text-sm',
              active ? 'bg-saroy-gold text-saroy-black shadow' : 'text-saroy-muted hover:text-saroy-cream',
            )}
          >
            {o.icon && <o.icon className="h-4 w-4" aria-hidden />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
