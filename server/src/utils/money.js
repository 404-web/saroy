// All money is integer so'm.
export const roundTo100 = (n) => Math.round(n / 100) * 100;
export const serviceFeeFor = (subtotal, type, percent = 10) =>
  type === 'DINE_IN' ? roundTo100((subtotal * percent) / 100) : 0;
export const formatSum = (n) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm`;
