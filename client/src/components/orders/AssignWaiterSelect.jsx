import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import clsx from 'clsx';
import Avatar from '../ui/Avatar';

// waiters: staff list with activeOrders; sorted by fewest active.
export default function AssignWaiterSelect({ waiters, value, onChange, compact }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  const list = [...waiters].filter((w) => w.isActive).sort((a, b) => a.activeOrders - b.activeOrders || a.fullName.localeCompare(b.fullName));
  const selected = list.find((w) => w.id === value);
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={clsx('flex w-full items-center gap-2 rounded-ctl border bg-saroy-wood px-2.5 text-left text-sm', compact ? 'h-10' : 'h-11', selected ? 'border-saroy-gold/50' : 'border-saroy-line')}
      >
        {selected ? <><Avatar name={selected.fullName} src={selected.avatarUrl} size="xs" /><span className="flex-1 truncate">{selected.fullName}</span></> : <span className="flex-1 text-saroy-muted">Afitsantni tanlang</span>}
        <ChevronDown className="h-4 w-4 text-saroy-muted" aria-hidden />
      </button>
      {open && (
        <ul role="listbox" className="absolute z-30 mt-1 w-full min-w-[220px] overflow-hidden rounded-ctl border border-saroy-line bg-saroy-coal py-1 shadow-card">
          {list.map((w) => (
            <li key={w.id}>
              <button
                type="button"
                role="option"
                aria-selected={w.id === value}
                onClick={(e) => { e.stopPropagation(); onChange(w.id); setOpen(false); }}
                className={clsx('flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-white/5', w.id === value && 'bg-saroy-gold/10')}
              >
                <Avatar name={w.fullName} src={w.avatarUrl} size="sm" />
                <span className="flex-1">
                  <span className="block font-medium">{w.fullName}</span>
                  <span className="text-xs text-saroy-muted">{w.activeOrders} ta faol buyurtma</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
