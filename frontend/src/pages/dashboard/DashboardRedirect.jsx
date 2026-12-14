import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import FullPageLoader from '../../components/ui/FullPageLoader.jsx';

export default function DashboardRedirect() {
  const { user, loading, isAdmin, canList } = useAuth();
  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={isAdmin ? '/dashboard/admin' : canList ? '/dashboard/agent' : '/dashboard/buyer'} replace />;
}
