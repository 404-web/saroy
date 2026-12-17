import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Activity, BarChart3, BookOpen, Briefcase, ClipboardList, CreditCard, LayoutDashboard, Presentation, Receipt,
  ScrollText, ShieldCheck, Trophy, Users, UtensilsCrossed, Armchair, UserSearch, CalendarClock, Package, TicketPercent, Settings2,
} from 'lucide-react';
import { useActiveOrdersQuery } from '../../features/orders/ordersApi';
import { useReservationsQuery } from '../../features/reservations/reservationsApi';
import { useInventorySummaryQuery } from '../../features/inventory/inventoryApi';

export function useStaffNav(variant) {
  const { pathname } = useLocation();
  const role = useSelector((s) => s.auth.user?.role);
  const { data: active = [] } = useActiveOrdersQuery(undefined, { skip: !role || !['MANAGER', 'DIRECTOR'].includes(role) });
  const live = active.filter((o) => o.status !== 'SERVED').length;
  const staff = !role || !['MANAGER', 'DIRECTOR'].includes(role);
  const { data: pendingRes = [] } = useReservationsQuery({ status: 'PENDING' }, { skip: staff });
  const { data: inv } = useInventorySummaryQuery(undefined, { skip: staff });
  const pending = pendingRes.length;
  const low = inv?.lowCount ?? 0;

  const manager = [
    { to: '/menejer', end: true, label: 'Jonli buyurtmalar', icon: Activity, badge: live },
    { to: '/menejer/tolovlar', label: "To'lovlar", icon: CreditCard },
    { to: '/menejer/menyu', label: 'Menyu', icon: UtensilsCrossed },
    { to: '/menejer/stollar', label: 'Stollar', icon: Armchair },
    { to: '/menejer/bronlar', label: 'Bronlar', icon: CalendarClock, badge: pending },
    { to: '/menejer/ombor', label: 'Ombor', icon: Package, badge: low },
    { to: '/menejer/promokodlar', label: 'Promokodlar', icon: TicketPercent },
    { to: '/menejer/xodimlar', label: 'Xodimlar', icon: Users },
    { to: '/menejer/hisobot', label: 'Smena hisoboti', icon: ClipboardList },
  ];
  const director = [
    { to: '/direktor', end: true, label: 'Boshqaruv paneli', icon: LayoutDashboard },
    { to: '/direktor/reyting', label: 'Reyting va ballar', icon: Trophy },
    { to: '/direktor/xodimlar', label: 'Xodimlar', icon: Users },
    { to: '/direktor/vakansiyalar', label: 'Vakansiyalar', icon: Briefcase, section: 'Yangi xodim topish' },
    { to: '/direktor/nomzodlar', label: 'Nomzodlar', icon: UserSearch },
    { to: '/menejer', end: true, label: 'Buyurtmalar', icon: Receipt, badge: live, section: 'Restoran' },
    { to: '/menejer/tolovlar', label: "To'lovlar", icon: CreditCard },
    { to: '/menejer/menyu', label: 'Menyu', icon: UtensilsCrossed },
    { to: '/menejer/stollar', label: 'Stollar', icon: Armchair },
    { to: '/menejer/bronlar', label: 'Bronlar', icon: CalendarClock, badge: pending },
    { to: '/menejer/ombor', label: 'Ombor', icon: Package, badge: low },
    { to: '/menejer/promokodlar', label: 'Promokodlar', icon: TicketPercent },
    { to: '/menejer/hisobot', label: 'Smena hisoboti', icon: BarChart3 },
    { to: '/direktor/sozlamalar', label: 'Restoran sozlamalari', icon: Settings2, section: 'Tizim' },
    { to: '/direktor/audit', label: 'Audit jurnali', icon: ScrollText },
    { to: '/direktor/taqdimot', label: 'Taqdimot rejimi', icon: Presentation },
    { to: '/loyiha-haqida', label: 'Loyiha haqida', icon: BookOpen },
  ];
  const items = role === 'DIRECTOR' ? director : manager;
  const titles = {
    '/menejer': 'Jonli buyurtmalar', '/menejer/tolovlar': "To'lovlar", '/menejer/menyu': 'Menyu', '/menejer/stollar': 'Stollar', '/menejer/bronlar': 'Bronlar', '/menejer/ombor': 'Ombor',
    '/menejer/xodimlar': 'Xodimlar', '/menejer/hisobot': 'Smena hisoboti', '/direktor': 'Boshqaruv paneli', '/direktor/reyting': 'Reyting va ballar',
    '/direktor/xodimlar': 'Xodimlar', '/direktor/vakansiyalar': 'Vakansiyalar', '/direktor/nomzodlar': 'Nomzodlar', '/direktor/audit': 'Audit jurnali',
    '/direktor/taqdimot': 'Taqdimot rejimi', '/menejer/promokodlar': 'Promokodlar', '/direktor/sozlamalar': 'Restoran sozlamalari',
  };
  const title = titles[pathname] ?? (pathname.startsWith('/direktor/xodimlar/') ? 'Xodim profili' : variant === 'director' ? 'Direktor' : 'Menejer');
  return { items, title, ShieldCheck };
}
