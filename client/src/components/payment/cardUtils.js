// Same rules as server/src/services/paymentService.js
export function luhn(num) {
  const d = String(num).replace(/\D/g, '');
  if (!d) return false;
  let sum = 0;
  let alt = false;
  for (let i = d.length - 1; i >= 0; i--) {
    let x = Number(d[i]);
    if (alt) { x *= 2; if (x > 9) x -= 9; }
    sum += x;
    alt = !alt;
  }
  return sum % 10 === 0;
}
export function cardType(num) {
  const n = String(num).replace(/\D/g, '');
  if (n.startsWith('8600')) return 'UZCARD';
  if (n.startsWith('9860')) return 'HUMO';
  if (n.startsWith('4')) return 'VISA';
  const p2 = Number(n.slice(0, 2));
  const p4 = Number(n.slice(0, 4));
  if ((p2 >= 51 && p2 <= 55) || (p4 >= 2221 && p4 <= 2720)) return 'MASTERCARD';
  return null;
}
export const formatCardNumber = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
export function formatExpiry(v) {
  const d = v.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}
export function validateCard({ number, holder, expiry, cvv }, now = new Date()) {
  const errors = {};
  const digits = number.replace(/\D/g, '');
  if (digits.length !== 16 || !luhn(digits)) errors.number = "Karta raqami noto'g'ri";
  if (!/^[A-Z][A-Z .'-]{1,40}$/.test(holder.trim())) errors.holder = 'Karta egasini lotin harflarida yozing';
  const [mm, yy] = expiry.split('/');
  const m = Number(mm);
  if (!(m >= 1 && m <= 12) || !/^\d{2}$/.test(yy ?? '')) errors.expiry = "Muddatni MM/YY ko'rinishida kiriting";
  else if (new Date(2000 + Number(yy), m, 1) <= now) errors.expiry = "Karta muddati o'tgan";
  if (!/^\d{3}$/.test(cvv)) errors.cvv = "CVV 3 ta raqam";
  return errors;
}
export const TEST_CARDS = [
  { number: '8600 0000 0000 0007', label: 'Muvaffaqiyatli (Uzcard)', ok: true },
  { number: '9860 0000 0000 0000', label: 'Muvaffaqiyatli (Humo)', ok: true },
  { number: '4242 4242 4242 4242', label: 'Muvaffaqiyatli (Visa)', ok: true },
  { number: '5555 5555 5555 4444', label: 'Muvaffaqiyatli (Mastercard)', ok: true },
  { number: '4000 0000 0000 0002', label: "Rad etildi — Kartada mablag' yetarli emas", ok: false },
  { number: '4000 0000 0000 0069', label: 'Rad etildi — Karta bloklangan', ok: false },
];
export const CARD_GRADIENTS = {
  UZCARD: 'from-[#0E4F8B] via-[#1B6F9A] to-[#1C9A8E]',
  HUMO: 'from-[#0F3B2A] via-[#1B5B3E] to-[#8C7430]',
  VISA: 'from-[#0B1E4A] via-[#16306E] to-[#23418F]',
  MASTERCARD: 'from-[#111111] via-[#2A1A10] to-[#C2571B]',
  null: 'from-[#2A2A2A] via-[#333] to-[#1A1A1A]',
};
