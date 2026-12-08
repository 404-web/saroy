import clsx from 'clsx';

export default function Skeleton({ className }) {
  return <div className={clsx('animate-pulse rounded-ctl bg-white/[.06]', className)} aria-hidden />;
}
export function SkeletonList({ rows = 4, className = 'h-20' }) {
  return (
    <div className="flex flex-col gap-3" role="status" aria-label="Yuklanmoqda…">
      {Array.from({ length: rows }, (_, i) => <Skeleton key={i} className={className} />)}
    </div>
  );
}
export function SkeletonGrid({ count = 8, className = 'h-80' }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" role="status" aria-label="Yuklanmoqda…">
      {Array.from({ length: count }, (_, i) => <Skeleton key={i} className={clsx('rounded-card', className)} />)}
    </div>
  );
}
