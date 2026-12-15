import { useState } from "react";
import { Search, PackageCheck, Clock, MapPin } from "lucide-react";
import api from "../services/api";

export default function TrackOrderPage() {
  const [orderCode, setOrderCode] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!orderCode.trim()) return;
    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const res = await api.get(`/orders/track/${orderCode.trim()}`);
      setOrder(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Kode pesanan tidak ditemukan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Lacak Status Pesanan</h1>
        <p className="text-sm text-gray-600">
          Masukkan kode nota pesanan Anda (contoh: <span className="font-mono font-semibold">BKT-20261118-GF0B</span>)
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-8">
        <input
          type="text"
          placeholder="Masukkan kode nota..."
          value={orderCode}
          onChange={(e) => setOrderCode(e.target.value)}
          className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-sm uppercase focus:outline-none focus:border-rose-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-rose-600 hover:bg-rose-700 text-white px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
        >
          <Search className="w-4 h-4" />
          <span>{loading ? "Mencari..." : "Lacak"}</span>
        </button>
      </form>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-4 rounded-xl text-center">
          {error}
        </div>
      )}

      {order && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b">
            <div>
              <span className="text-xs text-gray-400 block">Kode Pesanan</span>
              <span className="font-mono font-bold text-lg text-rose-600">{order.order_code}</span>
            </div>
            <div className="flex gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {order.payment_status}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 inline-flex items-center gap-1">
                <PackageCheck className="w-3.5 h-3.5" /> {order.order_status}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-400 block text-xs">Pemesan / Penerima</span>
              <p className="font-medium text-gray-800">{order.customer_name} → {order.recipient_name}</p>
            </div>
            <div>
              <span className="text-gray-400 block text-xs">Jadwal Pengiriman</span>
              <p className="font-medium text-gray-800">{order.delivery_date} ({order.delivery_time})</p>
            </div>
            <div className="sm:col-span-2">
              <span className="text-gray-400 block text-xs">Alamat Pengiriman</span>
              <p className="font-medium text-gray-800 flex items-start gap-1 mt-0.5">
                <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span>{order.delivery_address}</span>
              </p>
            </div>
          </div>

          <div className="pt-4 border-t space-y-3">
            <h3 className="text-xs font-semibold uppercase text-gray-400">Rincian Buket</h3>
            {order.items.map((item) => (
              <div key={item.id} className="bg-rose-50/60 p-3.5 rounded-xl text-sm space-y-1">
                <div className="flex justify-between font-semibold text-gray-800">
                  <span>Produk #{item.product_id} (x{item.quantity})</span>
                  <span>Rp {item.subtotal.toLocaleString("id-ID")}</span>
                </div>
                <p className="text-gray-600 text-xs">Wrapping: <strong>{item.wrapping_color}</strong></p>
                {item.greeting_card_text && (
                  <p className="text-gray-600 text-xs italic">"{item.greeting_card_text}"</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}