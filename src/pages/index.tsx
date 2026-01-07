import { createBrowserRouter, Navigate } from "react-router-dom";
import RootLayout from "./RootLayout";
import LoginPage from "./auth/login/LoginPage";
import SignupPage from "./auth/signup/SignupPage";
import FindIdPage from "./auth/find-id/FindIdPage";
import FindPasswordPage from "./auth/find-password/FindPasswordPage";
import Layout from "./Layout";
import RecordingTest from "./RecordingTest";
import DashboardPage from "./meeting/dashboard/DashboardPage";
import RecordingPage from "./meeting/recording/RecordingPage";
import TemplateSelectionPage from "./meeting/recording/TemplateSelectionPage";
import MeetingDocumentPage from "./meeting/[id]/MeetingDocumentPage";
import MeetingDetailPage from "./meeting/detail/MeetingDetailPage";
import ProfilePage from "./user/profile/ProfilePage";
import TemplatesPage from "./user/templates/TemplatesPage";
import PasswordPage from "./user/password/PasswordPage";
import CreditPage from "./user/credit/CreditPage";
import CreditPurchasePage from "./user/credit/CreditPurchasePage";
import UsagePage from "./user/usage/UsagePage";
import RecordsPage from "./user/records/RecordsPage";
import CalendarPage from "./calendar/CalendarPage";
import StoragePage from "./storage/StoragePage";
import TemplateCreationPage from "./meeting/new/TemplateCreationPage";
import PreviewPage from "./meeting/preview/PreviewPage";
import PromptsPage from "./prompts/PromptsPage";

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: "/",
        element: <Navigate to="/login" replace />,
      },
      {
        path: "/login",
        element: <LoginPage />,
      },
      {
        path: "/signup",
        element: <SignupPage />,
      },
      {
        path: "/find-id",
        element: <FindIdPage />,
      },
      {
        path: "/find-password",
        element: <FindPasswordPage />,
      },
      {
        path: "/recording-stt",
        element: <RecordingTest />,
      },
      {
        element: <Layout />,
        children: [
          {
            path: "/main",
            element: <DashboardPage />,
          },
          {
            path: "/dashboard",
            element: <DashboardPage />,
          },
          {
            path: "/recording",
            element: <RecordingPage />,
          },
          {
            path: "/meeting/template-selection",
            element: <TemplateSelectionPage />,
          },
          {
            path: "/meeting/new/template",
            element: <TemplateCreationPage />,
          },
          {
            path: "/meeting/preview",
            element: <PreviewPage />,
          },
          {
            path: "/meeting/detail/:meetingId",
            element: <MeetingDetailPage />,
          },
          {
            path: "/meeting/:id",
            element: <MeetingDocumentPage />,
          },
          {
            path: "/profile",
            element: <ProfilePage />,
          },
          {
            path: "/templates",
            element: <TemplatesPage />,
          },
          {
            path: "/password",
            element: <PasswordPage />,
          },
          {
            path: "/credit",
            element: <CreditPage />,
          },
          {
            path: "/credit/purchase",
            element: <CreditPurchasePage />,
          },
          {
            path: "/usage",
            element: <UsagePage />,
          },
          {
            path: "/records",
            element: <RecordsPage />,
          },
          {
            path: "/calendar",
            element: <CalendarPage />,
          },
          {
            path: "/storage",
            element: <StoragePage />,
          },
          {
            path: "/prompts",
            element: <PromptsPage />,
          },
        ],
      },
      {
        path: "*",
        element: <Navigate to="/login" replace />,
      },
    ],
  },
]);

export default router;

