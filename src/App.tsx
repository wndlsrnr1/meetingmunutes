import { Suspense } from "react";
import { Provider } from "react-redux";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { store } from "./store";
import { AuthProvider, useAuth } from "./auth/AuthProvider";
import { ModalProvider } from "./components/modals/ModalProvider";
import LoginPage from "./pages/auth/login/LoginPage";
import SignupPage from "./pages/auth/signup/SignupPage";
import FindIdPage from "./pages/auth/find-id/FindIdPage";
import FindPasswordPage from "./pages/auth/find-password/FindPasswordPage";
import ResetPasswordPage from "./pages/auth/reset-password/ResetPasswordPage";
import Layout from "./pages/Layout";
import DashboardPage from "./pages/meeting/dashboard/DashboardPage";
import RecordingPage from "./pages/meeting/recording/RecordingPage";
import TemplateSelectionPage from "./pages/meeting/recording/TemplateSelectionPage";
import MeetingDocumentPage from "./pages/meeting/[id]/MeetingDocumentPage";
import MeetingDetailPage from "./pages/meeting/detail/MeetingDetailPage";
import ProfilePage from "./pages/user/profile/ProfilePage";
import TemplatesPage from "./pages/user/templates/TemplatesPage";
import PasswordPage from "./pages/user/password/PasswordPage";
import CreditPage from "./pages/user/credit/CreditPage";
import CreditPurchasePage from "./pages/user/credit/CreditPurchasePage";
import UsagePage from "./pages/user/usage/UsagePage";
import RecordsPage from "./pages/user/records/RecordsPage";
import CalendarPage from "./pages/calendar/CalendarPage";
import StoragePage from "./pages/storage/StoragePage";
import TemplateCreationPage from "./pages/meeting/new/TemplateCreationPage";
import PreviewPage from "./pages/meeting/preview/PreviewPage";
import PromptsPage from "./pages/prompts/PromptsPage";
import "./styles/globals.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime in v4)
    },
  },
});

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );
}

// 루트 경로 리다이렉션 컴포넌트
function RootRedirect() {
  const { isLogin, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingFallback />;
  }

  return <Navigate to={isLogin ? "/main" : "/login"} replace />;
}

export default function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <ModalProvider>
              <Suspense fallback={<LoadingFallback />}>
                <Routes>
                  {/* Public routes */}
                  <Route path="/" element={<RootRedirect />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                  <Route path="/find-id" element={<FindIdPage />} />
                  <Route path="/find-password" element={<FindPasswordPage />} />
                  <Route
                    path="/reset-password"
                    element={<ResetPasswordPage />}
                  />

                  {/* Protected routes */}
                  <Route element={<Layout />}>
                    <Route path="/main" element={<DashboardPage />} />
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/recording" element={<RecordingPage />} />
                    <Route
                      path="/meeting/template-selection"
                      element={<TemplateSelectionPage />}
                    />
                    <Route
                      path="/meeting/new/template"
                      element={<TemplateCreationPage />}
                    />
                    <Route path="/meeting/preview" element={<PreviewPage />} />
                    <Route
                      path="/meeting/detail/:meetingId"
                      element={<MeetingDetailPage />}
                    />
                    <Route
                      path="/meeting/:id"
                      element={<MeetingDocumentPage />}
                    />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/templates" element={<TemplatesPage />} />
                    <Route path="/password" element={<PasswordPage />} />
                    <Route path="/credit" element={<CreditPage />} />
                    <Route
                      path="/credit/purchase"
                      element={<CreditPurchasePage />}
                    />
                    <Route path="/usage" element={<UsagePage />} />
                    <Route path="/records" element={<RecordsPage />} />
                    <Route path="/calendar" element={<CalendarPage />} />
                    <Route path="/storage" element={<StoragePage />} />
                    <Route path="/prompts" element={<PromptsPage />} />
                  </Route>

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </ModalProvider>
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  );
}
