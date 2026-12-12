import { Phone } from 'lucide-react';
import Input from '../../../components/ui/Input';

// "+998 90 123 45 67" mask; value kept as +998XXXXXXXXX
export const toE164 = (display) => `+${display.replace(/\D/g, '').slice(0, 12)}`;
export function formatPhone(raw) {
  let d = raw.replace(/\D/g, '');
  // Pasting a full number into the prefilled "+998 " gives "998998…": keep one country code.
  while (d.length > 12 && d.startsWith('998998')) d = d.slice(3);
  if (!d.startsWith('998')) d = `998${d}`;
  d = d.slice(0, 12);
  const p = [d.slice(0, 3), d.slice(3, 5), d.slice(5, 8), d.slice(8, 10), d.slice(10, 12)].filter(Boolean);
  return `+${p.join(' ')}`;
}

export default function PhoneInput({ value, onChange, error, label = 'Telefon raqami' }) {
  return (
    <Input
      label={label}
      icon={Phone}
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      placeholder="+998 90 123 45 67"
      value={value}
      onFocus={() => { if (!value) onChange('+998 '); }}
      onChange={(e) => onChange(formatPhone(e.target.value))}
      error={error}
      required
    />
  );
}
