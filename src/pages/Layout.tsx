import { Outlet, Navigate } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import { useAuth } from "../auth/AuthProvider";

export default function Layout() {
  const isAuthenticated = useAppSelector((state) => state.user.isAuthenticated);
  const { isLoading } = useAuth();

  // Show loading while auth is being checked
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <main>
        <Outlet />
      </main>
    </div>
  );
}
