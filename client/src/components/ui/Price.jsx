import clsx from 'clsx';
import { formatSum } from '../../utils/formatSum';

export default function Price({ value, className }) {
  return <span className={clsx('whitespace-nowrap font-semibold tabular text-saroy-gold', className)}>{formatSum(value)}</span>;
}
