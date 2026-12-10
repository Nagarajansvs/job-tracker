import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import Loader from './Loader.jsx';

// Wraps Login/Register/Forgot password: a user who is already logged in is
// sent on to where they were going (or the dashboard).
export default function PublicOnlyRoute() {
  const { isAuthenticated, checkingSession } = useAuth();
  const location = useLocation();

  if (checkingSession) return <Loader />;
  if (isAuthenticated) {
    const from = location.state?.from;
    return <Navigate to={from ? `${from.pathname}${from.search ?? ''}` : '/dashboard'} replace />;
  }

  return <Outlet />;
}
