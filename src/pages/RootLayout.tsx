import { Outlet } from "react-router-dom";
import { AuthProvider } from "@/auth";
import ModalFrame from "@/components/modal/ModalFrame";
import { AlertProvider } from "@/components/common/AlertProvider";

export default function RootLayout() {
  return (
    <AuthProvider>
      <AlertProvider>
        <Outlet />
        <ModalFrame />
      </AlertProvider>
    </AuthProvider>
  );
}

