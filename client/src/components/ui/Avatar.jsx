import clsx from 'clsx';
import { initials } from '../../utils/media';

const sizes = { xs: 'h-6 w-6 text-[10px]', sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-lg', xl: 'h-24 w-24 text-2xl', '2xl': 'h-32 w-32 text-3xl' };

export default function Avatar({ name = '', src, size = 'md', className, ring }) {
  return (
    <span className={clsx('relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-saroy-wood font-semibold text-saroy-gold', sizes[size], ring && 'ring-2 ring-saroy-gold ring-offset-2 ring-offset-saroy-black', className)}>
      {src ? <img src={src} alt={name} className="h-full w-full object-cover" loading="lazy" /> : <span aria-hidden>{initials(name)}</span>}
      {!src && <span className="sr-only">{name}</span>}
    </span>
  );
}
