import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Not logged in → /kirish?keyin=<path>; wrong role → /ruxsat-yoq
export default function RequireRole({ roles }) {
  const { user } = useSelector((s) => s.auth);
  const location = useLocation();
  if (!user) return <Navigate to={`/kirish?keyin=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/ruxsat-yoq" replace />;
  return <Outlet />;
}
