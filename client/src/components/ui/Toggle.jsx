import clsx from 'clsx';

export default function Toggle({ checked, onChange, label, size = 'md', disabled, showLabel = false, onLabel, offLabel }) {
  const big = size === 'lg';
  return (
    <label className={clsx('inline-flex cursor-pointer items-center gap-3', disabled && 'cursor-not-allowed opacity-50')}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={clsx(
          'relative shrink-0 rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saroy-gold',
          big ? 'h-9 w-16' : 'h-6 w-11',
          checked ? 'bg-saroy-olive' : 'bg-saroy-line',
        )}
      >
        <span className={clsx('absolute top-1 rounded-full bg-white shadow transition-all', big ? 'h-7 w-7' : 'h-4 w-4', checked ? (big ? 'left-8' : 'left-6') : 'left-1')} />
      </button>
      {showLabel && <span className={clsx('text-sm font-medium', checked ? 'text-[#8BC497]' : 'text-saroy-muted')}>{checked ? onLabel : offLabel}</span>}
    </label>
  );
}
