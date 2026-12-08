// 45000 → "45 000 so'm"
export const formatNumber = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const formatSum = (n) => `${formatNumber(n)} so'm`;
export const formatShortSum = (n) => {
  const v = Number(n) || 0;
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(v >= 10_000_000 ? 0 : 1).replace('.', ',')} mln`;
  if (v >= 1000) return `${Math.round(v / 1000)} ming`;
  return formatNumber(v);
};
