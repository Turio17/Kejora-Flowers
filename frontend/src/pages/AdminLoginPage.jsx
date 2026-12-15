import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Mail, Flower2, Eye, EyeOff } from "lucide-react";
import api from "../services/api";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { email, password });
      localStorage.setItem("admin_token", res.data.access_token);
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Email atau password admin salah.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f0ea] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl p-8 border border-[#e5ded7] shadow-sm">
        <div className="text-center mb-7">
          <div className="w-12 h-12 rounded-full bg-[#faf8f6] border border-[#e5ded7] flex items-center justify-center mx-auto mb-3 text-[#574d4b]">
            <Flower2 className="w-6 h-6" />
          </div>
          <span className="font-kejora-script text-3xl text-[#3d3533] block">
            Kejoraflowersgr
          </span>
          <p className="text-xs uppercase tracking-[0.2em] text-[#8c807c] mt-1">
            Portal Internal Pengelola Toko
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3.5 rounded-xl mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#3d3533] mb-1.5">
              Email Admin
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#8c807c] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="admin@kejoraflowersgr.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-[#e5ded7] rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#574d4b]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3d3533] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8c807c] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-[#e5ded7] rounded-xl pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:border-[#574d4b]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                className="text-[#8c807c] hover:text-[#3d3533] absolute right-3.5 top-1/2 -translate-y-1/2 transition"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#574d4b] hover:bg-[#3d3533] disabled:opacity-50 text-white font-semibold py-3 rounded-full text-sm transition mt-2"
          >
            {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}