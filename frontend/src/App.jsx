import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import TrackOrderPage from "./pages/TrackOrderPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";

function CustomerLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-kejora-bg text-kejora-ink-dark">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-[#e5ded7] bg-white">
        <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8c807c]">
          <div className="flex items-center gap-2.5">
            <span className="font-kejora-script text-xl text-[#3d3533]">
              Kejoraflowersgr
            </span>
            <span>• Since 2016 — Singaraja, Kabupaten Buleleng, Bali</span>
          </div>
          <div>Instagram: @kejoraflowersgr</div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rute Khusus Pelanggan */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/lacak" element={<TrackOrderPage />} />
        </Route>

        {/* Rute Khusus Admin (Terpisah & Tidak Muncul di Menu Pelanggan) */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
      </Routes>
    </BrowserRouter>
  );
}