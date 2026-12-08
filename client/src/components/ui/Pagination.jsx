import { ChevronLeft, ChevronRight } from 'lucide-react';
import IconButton from './IconButton';

export default function Pagination({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;
  return (
    <nav className="flex items-center justify-end gap-3 pt-4 text-sm text-saroy-muted" aria-label="Sahifalar">
      <IconButton icon={ChevronLeft} label="Oldingi sahifa" variant="dark" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)} />
      <span className="tabular">{page} / {pages}</span>
      <IconButton icon={ChevronRight} label="Keyingi sahifa" variant="dark" size="sm" disabled={page >= pages} onClick={() => onChange(page + 1)} />
    </nav>
  );
}
