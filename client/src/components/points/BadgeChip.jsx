import { Crown, Heart, ShieldCheck, Zap } from 'lucide-react';
import clsx from 'clsx';

export const BADGES = {
  CHAQQON: { label: 'Chaqqon', icon: Zap, cls: 'text-[#F0B475] border-saroy-amber/40 bg-saroy-amber/10', hint: "Rolida eng tez o'rtacha vaqt" },
  SEVIMLI: { label: 'Mijozlar sevimlisi', icon: Heart, cls: 'text-[#E58C76] border-saroy-terra/40 bg-saroy-terra/10', hint: "Eng yuqori o'rtacha baho" },
  INTIZOM: { label: 'Temir intizom', icon: ShieldCheck, cls: 'text-[#9CC1E2] border-[#5B8DB8]/40 bg-[#5B8DB8]/10', hint: "Oy davomida birorta jarima yo'q" },
  OY_XODIMI: { label: 'Oyning eng yaxshi xodimi', icon: Crown, cls: 'text-saroy-goldLt border-saroy-gold/50 bg-saroy-gold/15', hint: "Oy bo'yicha eng ko'p ball" },
};

export default function BadgeChip({ code, compact }) {
  const b = BADGES[code];
  if (!b) return null;
  return (
    <span title={b.hint} className={clsx('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium', b.cls)}>
      <b.icon className="h-3.5 w-3.5" aria-hidden />
      {compact ? <span className="sr-only">{b.label}</span> : b.label}
    </span>
  );
}
