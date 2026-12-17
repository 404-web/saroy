import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useMeQuery } from './features/auth/authApi';
import { useNotificationsQuery } from './features/notifications/notificationsApi';
import PublicLayout from './components/layout/PublicLayout';
import RequireRole from './components/layout/RequireRole';
import PageLoader from './components/layout/PageLoader';

const L = (f) => lazy(f);
// public
const HomePage = L(() => import('./pages/public/HomePage'));
const MenuPage = L(() => import('./pages/public/MenuPage'));
const CartPage = L(() => import('./pages/public/CartPage'));
const ReservationPage = L(() => import('./pages/public/ReservationPage'));
const MyReservationsPage = L(() => import('./pages/public/MyReservationsPage'));
const MyOrdersPage = L(() => import('./pages/public/MyOrdersPage'));
const OrderDetailPage = L(() => import('./pages/public/OrderDetailPage'));
const ReceiptPage = L(() => import('./pages/public/ReceiptPage'));
const ProfilePage = L(() => import('./pages/public/ProfilePage'));
const CareersPage = L(() => import('./pages/public/CareersPage'));
const VacancyPage = L(() => import('./pages/public/VacancyPage'));
const AboutProjectPage = L(() => import('./pages/public/AboutProjectPage'));
const TableEntryPage = L(() => import('./pages/public/TableEntryPage'));
const LoginPage = L(() => import('./pages/public/LoginPage'));
const RegisterPage = L(() => import('./pages/public/RegisterPage'));
const DemoLoginPage = L(() => import('./pages/public/DemoLoginPage'));
const NotFound = L(() => import('./pages/public/NotFound'));
const Forbidden = L(() => import('./pages/public/Forbidden'));
// waiter
const WaiterLayout = L(() => import('./components/layout/WaiterLayout'));
const WaiterOrders = L(() => import('./pages/waiter/WaiterOrders'));
const WaiterReady = L(() => import('./pages/waiter/WaiterReady'));
const WaiterTables = L(() => import('./pages/waiter/WaiterTables'));
const WaiterNewOrder = L(() => import('./pages/waiter/WaiterNewOrder'));
const WaiterPayment = L(() => import('./pages/waiter/WaiterPayment'));
const WaiterPoints = L(() => import('./pages/waiter/WaiterPoints'));
// kitchen
const KitchenLayout = L(() => import('./components/layout/KitchenLayout'));
const KitchenBoard = L(() => import('./pages/chef/KitchenBoard'));
const KitchenStopList = L(() => import('./pages/chef/KitchenStopList'));
const KitchenStats = L(() => import('./pages/chef/KitchenStats'));
// manager / director
const StaffLayout = L(() => import('./components/layout/StaffLayout'));
const ManagerLive = L(() => import('./pages/manager/ManagerLive'));
const ManagerPayments = L(() => import('./pages/manager/ManagerPayments'));
const ManagerMenu = L(() => import('./pages/manager/ManagerMenu'));
const ManagerTables = L(() => import('./pages/manager/ManagerTables'));
const ManagerStaff = L(() => import('./pages/manager/ManagerStaff'));
const ManagerReservations = L(() => import('./pages/manager/ManagerReservations'));
const ManagerInventory = L(() => import('./pages/manager/ManagerInventory'));
const ManagerShiftReport = L(() => import('./pages/manager/ManagerShiftReport'));
const ManagerPromos = L(() => import('./pages/manager/ManagerPromos'));
const DirectorSettings = L(() => import('./pages/director/DirectorSettings'));
const DirectorDashboard = L(() => import('./pages/director/DirectorDashboard'));
const DirectorRanking = L(() => import('./pages/director/DirectorRanking'));
const DirectorStaff = L(() => import('./pages/director/DirectorStaff'));
const DirectorStaffProfile = L(() => import('./pages/director/DirectorStaffProfile'));
const DirectorVacancies = L(() => import('./pages/director/DirectorVacancies'));
const DirectorCandidates = L(() => import('./pages/director/DirectorCandidates'));
const DirectorAudit = L(() => import('./pages/director/DirectorAudit'));
const PresentationPage = L(() => import('./pages/director/PresentationPage'));

function NotificationsLoader() {
  const user = useSelector((s) => s.auth.user);
  useNotificationsQuery(undefined, { skip: !user });
  return null;
}

export default function App() {
  useMeQuery();
  const checked = useSelector((s) => s.auth.checked);
  if (!checked) return <PageLoader full />;
  return (
    <Suspense fallback={<PageLoader full />}>
      <NotificationsLoader />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="menyu" element={<MenuPage />} />
          <Route path="savat" element={<CartPage />} />
          <Route path="bron" element={<ReservationPage />} />
          <Route path="ish-orinlari" element={<CareersPage />} />
          <Route path="ish-orinlari/:id" element={<VacancyPage />} />
          <Route path="loyiha-haqida" element={<AboutProjectPage />} />
          <Route path="stol/:token" element={<TableEntryPage />} />
          <Route path="ruxsat-yoq" element={<Forbidden />} />
          <Route element={<RequireRole roles={['CUSTOMER']} />}>
            <Route path="buyurtmalarim" element={<MyOrdersPage />} />
            <Route path="profil" element={<ProfilePage />} />
            <Route path="bronlarim" element={<MyReservationsPage />} />
          </Route>
          <Route element={<RequireRole />}>
            <Route path="buyurtma/:id" element={<OrderDetailPage />} />
            <Route path="chek/:orderId" element={<ReceiptPage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="kirish" element={<LoginPage />} />
        <Route path="royxatdan-otish" element={<RegisterPage />} />
        <Route path="demo-kirish" element={<DemoLoginPage />} />
        <Route element={<RequireRole roles={['WAITER']} />}>
          <Route path="afitsant" element={<WaiterLayout />}>
            <Route index element={<WaiterOrders />} />
            <Route path="tayyor" element={<WaiterReady />} />
            <Route path="stollar" element={<WaiterTables />} />
            <Route path="yangi" element={<WaiterNewOrder />} />
            <Route path="tolov/:orderId" element={<WaiterPayment />} />
            <Route path="ballarim" element={<WaiterPoints />} />
          </Route>
        </Route>
        <Route element={<RequireRole roles={['CHEF']} />}>
          <Route path="oshxona" element={<KitchenLayout />}>
            <Route index element={<KitchenBoard />} />
            <Route path="stop-list" element={<KitchenStopList />} />
            <Route path="statistika" element={<KitchenStats />} />
          </Route>
        </Route>
        <Route element={<RequireRole roles={['MANAGER', 'DIRECTOR']} />}>
          <Route path="menejer" element={<StaffLayout variant="manager" />}>
            <Route index element={<ManagerLive />} />
            <Route path="tolovlar" element={<ManagerPayments />} />
            <Route path="menyu" element={<ManagerMenu />} />
            <Route path="stollar" element={<ManagerTables />} />
            <Route path="bronlar" element={<ManagerReservations />} />
            <Route path="ombor" element={<ManagerInventory />} />
            <Route path="xodimlar" element={<ManagerStaff />} />
            <Route path="hisobot" element={<ManagerShiftReport />} />
            <Route path="promokodlar" element={<ManagerPromos />} />
          </Route>
        </Route>
        <Route element={<RequireRole roles={['DIRECTOR']} />}>
          <Route path="direktor" element={<StaffLayout variant="director" />}>
            <Route index element={<DirectorDashboard />} />
            <Route path="reyting" element={<DirectorRanking />} />
            <Route path="xodimlar" element={<DirectorStaff />} />
            <Route path="xodimlar/:id" element={<DirectorStaffProfile />} />
            <Route path="vakansiyalar" element={<DirectorVacancies />} />
            <Route path="nomzodlar" element={<DirectorCandidates />} />
            <Route path="audit" element={<DirectorAudit />} />
            <Route path="sozlamalar" element={<DirectorSettings />} />
            <Route path="taqdimot" element={<PresentationPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
