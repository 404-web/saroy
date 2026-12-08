import { RotateCw, TriangleAlert } from 'lucide-react';
import Button from './Button';

export default function ErrorState({ onRetry, message }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-saroy-terra/15 text-saroy-terra"><TriangleAlert className="h-7 w-7" /></span>
      <h3 className="font-display text-h4">Nimadir xato ketdi</h3>
      {message && <p className="max-w-sm text-sm text-saroy-muted">{message}</p>}
      {onRetry && <Button variant="secondary" icon={RotateCw} onClick={onRetry}>Qayta urinish</Button>}
    </div>
  );
}
