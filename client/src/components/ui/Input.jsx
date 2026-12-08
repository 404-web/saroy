import { forwardRef, useId } from 'react';
import clsx from 'clsx';
import Field, { inputBase } from './Field';

const Input = forwardRef(function Input({ label, helper, error, icon: Icon, right, className, inputClassName, id, required, ...rest }, ref) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Field id={fid} label={label} helper={helper} error={error} className={className} required={required}>
      <div className="relative flex items-center">
        {Icon && <Icon className="pointer-events-none absolute left-3 h-[18px] w-[18px] text-saroy-muted" aria-hidden />}
        <input
          ref={ref}
          id={fid}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${fid}-error` : helper ? `${fid}-helper` : undefined}
          className={clsx(inputBase, 'h-11 px-3.5', Icon && 'pl-10', right && 'pr-11', error ? 'border-saroy-terra' : 'border-saroy-line', inputClassName)}
          {...rest}
        />
        {right && <div className="absolute right-1.5 flex items-center">{right}</div>}
      </div>
    </Field>
  );
});
export default Input;
