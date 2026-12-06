import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Login and register pages: a logged-in user is sent straight to the dashboard
export default function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}
