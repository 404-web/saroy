import clsx from 'clsx';

// Shared label/helper/error wrapper for inputs.
export default function Field({ id, label, helper, error, children, className, required }) {
  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-saroy-cream">
          {label} {required && <span className="text-saroy-gold" aria-hidden>*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-saroy-terra" role="alert">{error}</p>
      ) : helper ? (
        <p id={`${id}-helper`} className="text-sm text-saroy-muted">{helper}</p>
      ) : null}
    </div>
  );
}

export const inputBase =
  'w-full rounded-ctl border bg-saroy-wood text-saroy-cream placeholder:text-saroy-muted/70 transition focus:border-saroy-gold focus:ring-1 focus:ring-saroy-gold';
