export default function LevelBar({ level, total }) {
  if (!level) return null;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-saroy-gold">{level.name}</span>
        {level.next && <span className="text-saroy-muted tabular">{total ?? ''}{total != null ? ' / ' : ''}{level.nextAt} → {level.next}</span>}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-saroy-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level.progress * 100)} aria-label="Keyingi darajagacha">
        <div className="h-full rounded-full bg-gradient-to-r from-saroy-goldDk to-saroy-goldLt transition-all duration-700" style={{ width: `${Math.round(level.progress * 100)}%` }} />
      </div>
    </div>
  );
}
