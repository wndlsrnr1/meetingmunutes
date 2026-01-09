import { Outlet, Navigate } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import { Header } from "../components/common/Header";

export default function Layout() {
  const isAuthenticated = useAppSelector((state) => state.user.isAuthenticated);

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
