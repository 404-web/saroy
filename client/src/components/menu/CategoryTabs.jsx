import clsx from 'clsx';
import SmartImage from '../media/SmartImage';

export default function CategoryTabs({ categories, value, onChange }) {
  const all = [{ slug: '', name: 'Hammasi', imageUrl: '/media/ui/interior-1.webp' }, ...categories];
  return (
    <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Kategoriyalar">
      {all.map((c) => {
        const active = (value || '') === c.slug;
        return (
          <button
            key={c.slug || 'all'}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(c.slug)}
            className={clsx('relative flex shrink-0 items-center gap-2.5 rounded-full border py-1.5 pl-1.5 pr-4 text-sm font-medium transition', active ? 'border-saroy-gold bg-saroy-gold/10 text-saroy-gold' : 'border-saroy-line bg-saroy-coal text-saroy-cream/85 hover:border-saroy-gold/40')}
          >
            <SmartImage src={c.imageUrl} alt="" className="h-8 w-8 rounded-full" />
            {c.name}
            {c.itemCount != null && <span className="text-xs text-saroy-muted tabular">{c.itemCount}</span>}
          </button>
        );
      })}
    </div>
  );
}
