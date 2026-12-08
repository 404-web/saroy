import { forwardRef, useId } from 'react';
import clsx from 'clsx';
import Field, { inputBase } from './Field';

const Select = forwardRef(function Select({ label, helper, error, className, children, id, required, ...rest }, ref) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Field id={fid} label={label} helper={helper} error={error} className={className} required={required}>
      <select
        ref={ref}
        id={fid}
        aria-invalid={error ? true : undefined}
        className={clsx(inputBase, 'h-11 px-3.5', error ? 'border-saroy-terra' : 'border-saroy-line')}
        {...rest}
      >
        {children}
      </select>
    </Field>
  );
});
export default Select;
