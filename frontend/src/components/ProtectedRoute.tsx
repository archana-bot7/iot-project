import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export const ProtectedRoute = ({ children, requiredRole }: { children?: React.ReactNode; requiredRole?: "admin" | "employee" }) => {
  const { uid, role } = useAuth();

  if (!uid) return <Navigate to="/login" replace />;
  if (requiredRole && role !== requiredRole) return <Navigate to="/" replace />;

  return <>{children ?? <Outlet />}</>;
};
