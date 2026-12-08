import { Star8 } from './Logo';

export default function PageLoader({ full }) {
  return (
    <div className={full ? 'flex h-screen items-center justify-center' : 'flex min-h-[60vh] items-center justify-center'} role="status" aria-label="Yuklanmoqda…">
      <Star8 className="h-10 w-10 animate-spin text-saroy-gold [animation-duration:2.4s]" />
    </div>
  );
}
