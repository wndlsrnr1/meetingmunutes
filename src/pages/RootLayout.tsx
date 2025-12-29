import { Outlet } from "react-router-dom";
import { AuthProvider } from "@/auth";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import ModalFrame from "@/components/modal/ModalFrame";
import { AlertProvider } from "@/components/common/AlertProvider";

export default function RootLayout() {
  return (
    <AuthProvider>
      <AlertProvider>
        <Outlet />
        <ModalFrame />
        <LoadingSpinner />
      </AlertProvider>
    </AuthProvider>
  );
}

