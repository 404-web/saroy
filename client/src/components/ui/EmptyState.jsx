import clsx from 'clsx';
import Button from './Button';
import SmartImage from '../media/SmartImage';

export default function EmptyState({ image = '/media/ui/empty-plate.webp', title, text, action, onAction, actionTo, className, compact }) {
  return (
    <div className={clsx('flex flex-col items-center justify-center text-center', compact ? 'gap-3 py-8' : 'gap-4 py-14', className)}>
      {image && (
        <div className={clsx('overflow-hidden rounded-full border border-saroy-line', compact ? 'h-24 w-24' : 'h-40 w-40')}>
          <SmartImage src={image} alt="" className="h-full w-full" />
        </div>
      )}
      <h3 className={clsx('font-display', compact ? 'text-h4' : 'text-h3')}>{title}</h3>
      {text && <p className="max-w-md text-saroy-muted">{text}</p>}
      {action && (actionTo ? <a href={actionTo}><Button>{action}</Button></a> : <Button onClick={onAction}>{action}</Button>)}
    </div>
  );
}
