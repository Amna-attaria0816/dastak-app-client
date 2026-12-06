import { Routes, Route, Navigate } from "react-router-dom";
import { useLanguage } from "./context/LanguageContext.jsx";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PublicOnlyRoute from "./components/PublicOnlyRoute.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Notifications from "./pages/Notifications.jsx";
import NotFound from "./pages/NotFound.jsx";
import BookService from "./pages/BookService.jsx";
import MyBookings from "./pages/MyBookings.jsx";
import BookingDetail from "./pages/BookingDetail.jsx";
import WalletPage from "./pages/WalletPage.jsx";
import ProviderApply from "./pages/ProviderApply.jsx";
import ProviderJobs from "./pages/ProviderJobs.jsx";
import AdminOverview from "./pages/admin/AdminOverview.jsx";
import AdminApplications from "./pages/admin/AdminApplications.jsx";
import AdminBookings from "./pages/admin/AdminBookings.jsx";
import AdminUsers from "./pages/admin/AdminUsers.jsx";
import AdminTransactions from "./pages/admin/AdminTransactions.jsx";

const only = (role, element) => <ProtectedRoute roles={[role]}>{element}</ProtectedRoute>;

function TaglineBanner() {
  const { lang } = useLanguage();
  const isUr = lang === "ur";

  return (
    <div className="mx-auto mt-4 mb-2 max-w-6xl px-4 sm:px-6">
      <div className="card flex flex-col items-center justify-between gap-2 border-brand-200/70 bg-white/80 px-5 py-3.5 text-center sm:flex-row sm:text-start">
        <div className="flex flex-col items-center sm:items-start">
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-700">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
            {isUr ? "دستک ایٹیلیئر" : "Dastak Atelier"}
          </span>
          <p className="font-display mt-1 text-xl font-semibold italic text-ink sm:text-2xl">
            {isUr
              ? "”ہر دستک پر بھروسہ، ہر خدمت میں وقار۔“"
              : "“Har dastak par bharosa, har khidmat mein waqar.”"}
          </p>
        </div>

        <div className="hidden h-8 w-px bg-gradient-to-b from-transparent via-gold-400/70 to-transparent sm:block" />

        <p className="text-xs font-medium tracking-wide text-ink-soft">
          {isUr
            ? "آپ کی دہلیز تک بااعتماد اور باوقار خدمات"
            : "Quietly dependable doorstep care"}
        </p>
      </div>
    </div>
  );
}

// The route table of the whole app. Role-specific pages are wrapped in ProtectedRoute with
// a role list (a UX guard only: the server checks the role again on every API call).
export default function App() {
  return (
    <div className="min-h-screen">
      <TaglineBanner />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
        <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />

        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/bookings/:id" element={<BookingDetail />} />

          {/* Customer */}
          <Route path="/book" element={only("Customer", <BookService />)} />
          <Route path="/bookings" element={only("Customer", <MyBookings />)} />
          <Route path="/wallet" element={only("Customer", <WalletPage />)} />

          {/* Provider */}
          <Route path="/provider/apply" element={only("Provider", <ProviderApply />)} />
          <Route path="/provider/jobs" element={only("Provider", <ProviderJobs />)} />

          {/* Admin */}
          <Route path="/admin" element={only("Admin", <AdminOverview />)} />
          <Route path="/admin/applications" element={only("Admin", <AdminApplications />)} />
          <Route path="/admin/bookings" element={only("Admin", <AdminBookings />)} />
          <Route path="/admin/users" element={only("Admin", <AdminUsers />)} />
          <Route path="/admin/transactions" element={only("Admin", <AdminTransactions />)} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}