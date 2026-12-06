import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Aurora, Logo } from "./ui.jsx";

// Wraps pages that need a login. Optional "roles" limits the page to certain roles.
// NOTE: this only improves the user experience. The real security is on the server,
// which checks the role again on every API call.
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Aurora />
        <Logo size={72} />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;

  return children;
}
