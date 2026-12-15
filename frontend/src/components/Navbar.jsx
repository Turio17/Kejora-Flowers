import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Search, Flower2 } from "lucide-react";

export default function Navbar() {
  const { pathname } = useLocation();
  const [logoSrc, setLogoSrc] = useState("/logo-kejora.jpeg");
  const [logoFailed, setLogoFailed] = useState(false);

  const handleImageError = () => {
    if (logoSrc === "/logo-kejora.jpeg") {
      setLogoSrc("/logo-kejora.png");
    } else {
      setLogoFailed(true);
    }
  };

  const navClass = (path) =>
    `flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition duration-200 ${
      pathname === path
        ? "bg-kejora-ink text-white shadow-xs"
        : "text-[#574d4b] hover:bg-[#f2ede7] hover:text-[#3d3533]"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#faf8f6]/90 backdrop-blur-md border-b border-[#e5ded7]">
      <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3.5 group">
          <div className="w-12 h-12 rounded-full bg-white border border-[#e5ded7] shadow-xs overflow-hidden flex items-center justify-center shrink-0">
            {!logoFailed ? (
              <img
                src={logoSrc}
                alt="Logo Kejoraflowersgr"
                onError={handleImageError}
                className="w-full h-full object-cover scale-[1.38] group-hover:scale-[1.44] transition duration-300"
              />
            ) : (
              <Flower2 className="w-6 h-6 text-[#574d4b]" />
            )}
          </div>

          <div className="leading-none">
            <span className="font-kejora-script text-2xl sm:text-[26px] text-[#3d3533] block">
              Kejoraflowersgr
            </span>
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#8c807c] mt-1 block">
              Since 2016 • Singaraja, Bali
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          <Link to="/" className={navClass("/")}>
            Koleksi
          </Link>
          <Link to="/lacak" className={navClass("/lacak")}>
            <Search className="w-4 h-4" />
            <span>Lacak Pesanan</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}