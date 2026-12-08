import { Search, X } from 'lucide-react';
import clsx from 'clsx';

export default function SearchInput({ value, onChange, placeholder = 'Qidirish…', className, label }) {
  return (
    <div className={clsx('relative flex items-center', className)}>
      <Search className="pointer-events-none absolute left-3 h-[18px] w-[18px] text-saroy-muted" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label ?? placeholder}
        className="h-11 w-full rounded-ctl border border-saroy-line bg-saroy-wood pl-10 pr-10 text-saroy-cream placeholder:text-saroy-muted/70 focus:border-saroy-gold focus:ring-1 focus:ring-saroy-gold [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Tozalash" className="absolute right-2 rounded p-1.5 text-saroy-muted hover:text-saroy-cream"><X className="h-4 w-4" /></button>
      )}
    </div>
  );
}
