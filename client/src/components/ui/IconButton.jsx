import clsx from 'clsx';

export default function IconButton({ icon: Icon, label, className, size = 'md', variant = 'ghost', badge, ...rest }) {
  const s = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-11 w-11';
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={clsx(
        'relative inline-flex items-center justify-center rounded-ctl transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saroy-gold disabled:opacity-40',
        variant === 'ghost' && 'text-saroy-cream hover:bg-white/5',
        variant === 'dark' && 'border border-saroy-line bg-saroy-wood text-saroy-cream hover:border-saroy-gold/50',
        variant === 'gold' && 'bg-saroy-gold text-saroy-black hover:bg-saroy-goldLt',
        s, className,
      )}
      {...rest}
    >
      <Icon className="h-5 w-5" aria-hidden />
      {badge > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-saroy-gold px-1 text-[11px] font-bold text-saroy-black tabular">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </button>
  );
}
