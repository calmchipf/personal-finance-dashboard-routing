import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { can } from './permissions.js';

export default function ProtectedRoute({ permission }) {
  const role = useSelector(state => state.session.role);
  const location = useLocation();
  const from = location.pathname + location.search;
  if (!role) return <Navigate to="/login" replace state={{ from }} />;
  if (permission && !can(role, permission)) {
    return <Navigate to="/forbidden" replace state={{ from }} />;
  }
  return <Outlet />;
}
