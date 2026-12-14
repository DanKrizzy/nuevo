import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import FullPageLoader from '../ui/FullPageLoader.jsx';

export default function ProtectedRoute({ roles }) {
  const { user, loading, isAdmin, canList } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageLoader label="Checking your session…" />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }

  if (roles) {
    const allowed = Array.isArray(roles) ? roles : [roles];
    const okay = allowed.includes(user.role) || (allowed.includes('seller') && canList);
    if (!okay) {
      const fallback = isAdmin ? '/dashboard/admin' : canList ? '/dashboard/agent' : '/dashboard/buyer';
      return <Navigate to={fallback} replace />;
    }
  }

  return <Outlet />;
}

export function RoleGate({ roles }) {
  const { user, isAdmin, canList } = useAuth();
  const allowed = Array.isArray(roles) ? roles : [roles];
  const okay = Boolean(user) && (allowed.includes(user.role) || (allowed.includes('seller') && canList));
  if (!okay) {
    const fallback = isAdmin ? '/dashboard/admin' : canList ? '/dashboard/agent' : '/dashboard/buyer';
    return <Navigate to={fallback} replace />;
  }
  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { user, loading, isAdmin, canList } = useAuth();
  if (loading) return <FullPageLoader />;
  if (user) {
    const fallback = isAdmin ? '/dashboard/admin' : canList ? '/dashboard/agent' : '/dashboard/buyer';
    return <Navigate to={fallback} replace />;
  }
  return <Outlet />;
}
