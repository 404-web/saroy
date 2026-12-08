import { forwardRef, useId } from 'react';
import clsx from 'clsx';
import Field, { inputBase } from './Field';

const Textarea = forwardRef(function Textarea({ label, helper, error, className, id, rows = 3, maxLength, value, required, ...rest }, ref) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Field id={fid} label={label} helper={helper ?? (maxLength ? `${String(value ?? '').length}/${maxLength}` : undefined)} error={error} className={className} required={required}>
      <textarea
        ref={ref}
        id={fid}
        rows={rows}
        maxLength={maxLength}
        value={value}
        aria-invalid={error ? true : undefined}
        className={clsx(inputBase, 'resize-none px-3.5 py-2.5', error ? 'border-saroy-terra' : 'border-saroy-line')}
        {...rest}
      />
    </Field>
  );
});
export default Textarea;
