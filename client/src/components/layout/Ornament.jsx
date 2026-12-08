import clsx from 'clsx';
import { Star8 } from './Logo';

// Gold divider with the 8-pointed star.
export default function Ornament({ className }) {
  return (
    <div className={clsx('flex items-center justify-center gap-4 text-saroy-gold', className)} aria-hidden>
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-saroy-gold/70" />
      <Star8 className="h-5 w-5" />
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-saroy-gold/70" />
    </div>
  );
}
