import { Navigate, Outlet, useLocation } from "react-router-dom";
import { homePathFor, useAuth } from "../../context/AuthContext";

// <ProtectedRoute />              any signed-in user
// <ProtectedRoute role="admin" /> admins only; everyone else goes to their own home
// <ProtectedRoute role="user" />  customers only; admins are sent to the admin console
export default function ProtectedRoute({ role }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (role && user.role !== role) {
    return <Navigate to={homePathFor(user)} replace />;
  }
  return <Outlet />;
}

// Keeps signed-in people away from /login and /register.
export function GuestRoute() {
  const { user, isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to={homePathFor(user)} replace />;
  return <Outlet />;
}
