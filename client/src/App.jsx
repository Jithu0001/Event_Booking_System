import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute, { GuestRoute } from "./components/auth/ProtectedRoute";
import DashboardLayout from "./components/layout/DashboardLayout";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import NotFoundPage from "./pages/NotFoundPage";
import DashboardPage from "./pages/user/DashboardPage";
import EventsPage from "./pages/user/EventsPage";
import EventDetailsPage from "./pages/user/EventDetailsPage";
import MyBookingsPage from "./pages/user/MyBookingsPage";
import BookingDetailsPage from "./pages/user/BookingDetailsPage";
import OverviewPage from "./pages/admin/OverviewPage";
import ManageEventsPage from "./pages/admin/ManageEventsPage";
import EventEditorPage from "./pages/admin/EventEditorPage";
import BookingsPage from "./pages/admin/BookingsPage";
import { RowsSkeleton } from "./components/ui/Skeleton";

// Recharts is the heaviest dependency and only the analytics page uses it.
const AnalyticsPage = lazy(() => import("./pages/admin/AnalyticsPage"));

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute role="user" />}>
        <Route path="/app" element={<DashboardLayout variant="user" />}>
          <Route index element={<DashboardPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="events/:id" element={<EventDetailsPage />} />
          <Route path="bookings" element={<MyBookingsPage />} />
          <Route path="bookings/:id" element={<BookingDetailsPage />} />
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<DashboardLayout variant="admin" />}>
          <Route index element={<OverviewPage />} />
          <Route path="events" element={<ManageEventsPage />} />
          <Route path="events/new" element={<EventEditorPage mode="create" />} />
          <Route path="events/:id/edit" element={<EventEditorPage mode="edit" />} />
          <Route path="bookings" element={<BookingsPage />} />
          <Route path="analytics" element={<Suspense fallback={<RowsSkeleton rows={3} />}><AnalyticsPage /></Suspense>} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
