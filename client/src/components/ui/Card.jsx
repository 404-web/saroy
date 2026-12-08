import clsx from 'clsx';

export function Card({ as: Tag = 'div', className, children, padded = true, ...rest }) {
  return <Tag className={clsx('card', padded && 'p-5', className)} {...rest}>{children}</Tag>;
}
export function GlassCard({ className, children, ...rest }) {
  return <div className={clsx('glass rounded-card p-5 shadow-card', className)} {...rest}>{children}</div>;
}
export function CardHeader({ title, subtitle, action, icon: Icon }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="flex items-center gap-3">
        {Icon && <span className="flex h-9 w-9 items-center justify-center rounded-full bg-saroy-gold/15 text-saroy-gold"><Icon className="h-[18px] w-[18px]" aria-hidden /></span>}
        <div>
          <h3 className="font-display text-h4 text-saroy-cream">{title}</h3>
          {subtitle && <p className="text-sm text-saroy-muted">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}
export default Card;
