import { forwardRef } from 'react';
import clsx from 'clsx';
import Spinner from './Spinner';

const variants = {
  primary: 'bg-saroy-gold text-saroy-black hover:bg-saroy-goldLt active:bg-saroy-goldDk',
  secondary: 'border border-saroy-gold/70 text-saroy-gold hover:bg-saroy-gold/10',
  ghost: 'text-saroy-cream hover:bg-white/5',
  danger: 'bg-saroy-terra text-white hover:brightness-110',
  success: 'bg-saroy-olive text-white hover:brightness-110',
  dark: 'bg-saroy-wood text-saroy-cream border border-saroy-line hover:border-saroy-gold/50',
};
const sizes = {
  sm: 'h-9 px-3 text-sm gap-1.5',
  md: 'h-11 px-5 text-[15px] gap-2',
  lg: 'h-[52px] px-6 text-base gap-2',
  xl: 'h-16 px-8 text-lg gap-3',
};

const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', loading = false, icon: Icon, iconRight: IconRight, className, children, disabled, type = 'button', full, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={clsx(
        'inline-flex select-none items-center justify-center rounded-ctl font-semibold transition duration-150 active:scale-[.98]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saroy-gold focus-visible:ring-offset-2 focus-visible:ring-offset-saroy-black',
        'disabled:pointer-events-none disabled:opacity-40',
        variants[variant], sizes[size], full && 'w-full', className,
      )}
      {...rest}
    >
      {loading ? <Spinner className="h-4 w-4" /> : Icon && <Icon className={size === 'xl' ? 'h-6 w-6' : 'h-[18px] w-[18px]'} aria-hidden />}
      {children}
      {IconRight && !loading && <IconRight className="h-[18px] w-[18px]" aria-hidden />}
    </button>
  );
});
export default Button;
