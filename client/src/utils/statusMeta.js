import { Sparkles, CheckCircle2, ChefHat, Flame, BellRing, HandPlatter, BadgeCheck, XCircle } from 'lucide-react';

// Same labels as server/src/utils/statusMeta.js
export const STATUS_META = {
  NEW: { label: 'Yangi', color: '#C9A24A', icon: Sparkles },
  CONFIRMED: { label: 'Qabul qilindi', color: '#5B8DB8', icon: CheckCircle2 },
  IN_KITCHEN: { label: 'Oshxonada', color: '#8B6BB8', icon: ChefHat },
  COOKING: { label: 'Tayyorlanmoqda', color: '#D98A3D', icon: Flame },
  READY: { label: 'Tayyor', color: '#4F8A5B', icon: BellRing, pulse: true },
  SERVED: { label: 'Yetkazildi', color: '#3D8C8C', icon: HandPlatter },
  PAID: { label: "To'landi", color: '#2F7A4F', icon: BadgeCheck },
  CANCELLED: { label: 'Bekor qilindi', color: '#C4553A', icon: XCircle },
};

export const TRACK_STEPS = ['CONFIRMED', 'IN_KITCHEN', 'COOKING', 'READY', 'SERVED', 'PAID'];
export const ACTIVE = ['NEW', 'CONFIRMED', 'IN_KITCHEN', 'COOKING', 'READY', 'SERVED'];
export const placeLabel = (o) => (o?.table ? `${o.table.number}-stol` : 'Olib ketish');
