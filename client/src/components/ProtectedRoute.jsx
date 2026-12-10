import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import Loader from './Loader.jsx';

// Wraps pages that need a logged-in user. Not logged in -> go to /login,
// remembering where they wanted to go so Login can send them back after.
export default function ProtectedRoute() {
  const { isAuthenticated, checkingSession } = useAuth();
  const location = useLocation();

  if (checkingSession) return <Loader text="Loading your account…" />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;

  return <Outlet />; // render the matching child route
}
