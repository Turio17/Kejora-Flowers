import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  X,
  Upload,
  CheckCircle2,
  MapPin,
  Search,
  Palette,
  PenTool,
  Truck,
  ArrowDownRight,
  Flower2,
  Clock,
  Sparkles,
  Check,
} from "lucide-react";
import api from "../services/api";

const DEFAULT_REQUEST_OPTIONS = {
  flowers: [
    { name: "Mawar Merah", extra: 0 },
    { name: "Mawar Pink Pastel", extra: 0 },
    { name: "Mawar Putih", extra: 0 },
    { name: "Bunga Matahari", extra: 10000 },
    { name: "Lily Putih / Pink", extra: 25000 },
    { name: "Tulip", extra: 25000 },
    { name: "Krisan / Gompie", extra: 0 },
    { name: "Baby Breath", extra: 0 },
    { name: "Pikok / Aster", extra: 0 },
    { name: "Daun Eucalyptus", extra: 0 },
    { name: "Bunga Artificial Premium", extra: 0 },
    { name: "Buket Uang / Snack", extra: 15000 },
  ],
  sizes: [
    { id: "mini", label: "Mini (1–3 Tangkai)", price: 55000 },
    { id: "small", label: "Small (5–7 Tangkai)", price: 110000 },
    { id: "medium", label: "Medium (10–12 Tangkai)", price: 175000 },
    { id: "large", label: "Large (15–20 Tangkai)", price: 265000 },
    { id: "grand", label: "Grand (25+ Tangkai)", price: 380000 },
  ],
  paper_types: [
    "Cellophane Korean (Matte)",
    "Cellophane Gold List (Bingkai Emas)",
    "Tissue Paper (Kertas Tisu Lembut)",
    "Kraft Paper (Rustic Cokelat)",
    "Spunbond Premium",
    "Jaring / Mesh Snow Dot",
  ],
  paper_colors: [
    { name: "Dusty Pink", hex: "#dcb4b8" },
    { name: "Warm Cream Ivory", hex: "#f5efe6" },
    { name: "Botanical Sage", hex: "#b7c4b1" },
    { name: "Charcoal Matte Black", hex: "#383635" },
    { name: "Soft Lilac Pastel", hex: "#cfc3df" },
    { name: "Champagne Beige", hex: "#e2d2be" },
    { name: "Pure White", hex: "#ffffff" },
    { name: "Maroon Wine", hex: "#7a2e3a" },
    { name: "Sky Baby Blue", hex: "#bfd7ea" },
    { name: "Terracotta Peach", hex: "#dfb09a" },
  ],
  addons: [
    { name: "Pita Satin Premium", price: 0 },
    { name: "Kartu Ucapan Cetak", price: 0 },
    { name: "Boneka Wisuda Mini", price: 25000 },
    { name: "Topper Akrilik Ucapan", price: 15000 },
    { name: "Lampu LED Mini", price: 15000 },
    { name: "Mahkota / Kupu-Kupu 3D", price: 15000 },
  ],
};

// Daftar slot jam pengiriman otomatis (08:00 - 21:00 WITA, interval 30 menit)
const DELIVERY_TIME_SLOTS = Array.from({ length: 27 }, (_, idx) => {
  const totalMinutes = 8 * 60 + idx * 30;
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const minutes = String(totalMinutes % 60).padStart(2, "0");
  return {
    value: `${hours}:${minutes} WITA`,
    minutes: totalMinutes,
  };
});

const getWitaNow = () => {
  const now = new Date();
  const witaString = now.toLocaleString("en-US", { timeZone: "Asia/Makassar" });
  return new Date(witaString);
};

const formatDateInput = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [requestOptions, setRequestOptions] = useState(DEFAULT_REQUEST_OPTIONS);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const [logoSrc, setLogoSrc] = useState("/logo-kejora.jpeg");
  const [logoFailed, setLogoFailed] = useState(false);

  // State Modal Kustomisasi Produk Katalog
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [wrappingColor, setWrappingColor] = useState(
    DEFAULT_REQUEST_OPTIONS.paper_colors[0].name
  );
  const [greetingCard, setGreetingCard] = useState("");
  const [referenceFile, setReferenceFile] = useState(null);

  const [customerName, setCustomerName] = useState("");
  const [customerWhatsapp, setCustomerWhatsapp] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("10:00 WITA");
  const [isCustomTime, setIsCustomTime] = useState(false);
  const [customTimeRaw, setCustomTimeRaw] = useState("10:00");
  const [paymentMethod, setPaymentMethod] = useState("Transfer BCA");

  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);

  // State Modal Request Buket Custom (Pilih Bunga, Kertas, Warna, dll)
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [reqFlowers, setReqFlowers] = useState([]);
  const [reqCustomFlower, setReqCustomFlower] = useState("");
  const [reqSizeId, setReqSizeId] = useState("medium");
  const [reqPaperType, setReqPaperType] = useState("");
  const [reqPaperColor, setReqPaperColor] = useState("");
  const [reqCustomColor, setReqCustomColor] = useState("");
  const [reqAddons, setReqAddons] = useState([]);
  const [reqNotes, setReqNotes] = useState("");
  const [reqGreetingCard, setReqGreetingCard] = useState("");
  const [reqQuantity, setReqQuantity] = useState(1);
  const [reqReferenceFile, setReqReferenceFile] = useState(null);

  const [reqCustomerName, setReqCustomerName] = useState("");
  const [reqCustomerWhatsapp, setReqCustomerWhatsapp] = useState("");
  const [reqRecipientName, setReqRecipientName] = useState("");
  const [reqDeliveryAddress, setReqDeliveryAddress] = useState("");
  const [reqDeliveryDate, setReqDeliveryDate] = useState("");
  const [reqDeliveryTime, setReqDeliveryTime] = useState("10:00 WITA");
  const [reqIsCustomTime, setReqIsCustomTime] = useState(false);
  const [reqCustomTimeRaw, setReqCustomTimeRaw] = useState("10:00");
  const [reqPaymentMethod, setReqPaymentMethod] = useState("Transfer BCA");
  const [reqSubmitting, setReqSubmitting] = useState(false);
  const [reqOrderSuccess, setReqOrderSuccess] = useState(null);

  const flowerOptions = requestOptions.flowers || DEFAULT_REQUEST_OPTIONS.flowers;
  const bouquetSizes = requestOptions.sizes || DEFAULT_REQUEST_OPTIONS.sizes;
  const paperTypes =
    requestOptions.paper_types || DEFAULT_REQUEST_OPTIONS.paper_types;
  const paperColorOptions =
    requestOptions.paper_colors || DEFAULT_REQUEST_OPTIONS.paper_colors;
  const addonOptions = requestOptions.addons || DEFAULT_REQUEST_OPTIONS.addons;

  const fetchInitialData = async (catId = null) => {
    try {
      const prodUrl = catId ? `/products?category_id=${catId}` : "/products";
      const [catRes, prodRes, reqOptRes] = await Promise.all([
        api.get("/categories"),
        api.get(prodUrl),
        api.get("/request-options"),
      ]);
      setCategories(catRes.data);
      setProducts(prodRes.data);
      if (reqOptRes?.data) {
        setRequestOptions(reqOptRes.data);
      }
    } catch (err) {
      console.error("Gagal memuat katalog:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData(null);
  }, []);

  // Otomatis sinkronisasi label status, produk & opsi custom saat berpindah dari tab Admin
  useEffect(() => {
    const handleFocus = () => fetchInitialData(selectedCategory);
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [selectedCategory]);

  const handleLogoError = () => {
    if (logoSrc === "/logo-kejora.jpeg") {
      setLogoSrc("/logo-kejora.png");
    } else {
      setLogoFailed(true);
    }
  };

  const handleFilterCategory = async (categoryId) => {
    setSelectedCategory(categoryId);
    setLoading(true);
    try {
      const url = categoryId ? `/products?category_id=${categoryId}` : "/products";
      const res = await api.get(url);
      setProducts(res.data);
    } catch (err) {
      console.error("Gagal memfilter produk:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Otomatis menentukan tanggal & jam pengiriman terdekat berdasarkan waktu WITA
  const getInitialSchedule = () => {
    const witaNow = getWitaNow();
    const todayStr = formatDateInput(witaNow);
    const currentMinutes = witaNow.getHours() * 60 + witaNow.getMinutes();

    const nextSlotToday = DELIVERY_TIME_SLOTS.find(
      (slot) => slot.minutes >= currentMinutes + 60
    );

    if (nextSlotToday) {
      return { date: todayStr, time: nextSlotToday.value };
    }

    const tomorrow = new Date(witaNow);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return { date: formatDateInput(tomorrow), time: "10:00 WITA" };
  };

  const openOrderModal = (product) => {
    const initialSchedule = getInitialSchedule();
    setSelectedProduct(product);
    setQuantity(1);
    setWrappingColor(paperColorOptions[0]?.name || "Dusty Pink");
    setGreetingCard("");
    setReferenceFile(null);
    setDeliveryDate(initialSchedule.date);
    setDeliveryTime(initialSchedule.time);
    setIsCustomTime(false);
    setCustomTimeRaw(initialSchedule.time.replace(" WITA", ""));
    setOrderSuccess(null);
  };

  const openRequestModal = () => {
    const initialSchedule = getInitialSchedule();
    const defaultFlowers = flowerOptions.slice(0, 2).map((f) => f.name);
    const defaultSize =
      bouquetSizes.find((s) => s.id === "medium") ||
      bouquetSizes[Math.min(2, bouquetSizes.length - 1)] ||
      bouquetSizes[0];
    const freeAddons = addonOptions
      .filter((a) => Number(a.price) === 0)
      .slice(0, 2)
      .map((a) => a.name);

    setIsRequestOpen(true);
    setReqFlowers(defaultFlowers);
    setReqCustomFlower("");
    setReqSizeId(defaultSize?.id || "");
    setReqPaperType(paperTypes[0] || "");
    setReqPaperColor(paperColorOptions[0]?.name || "");
    setReqCustomColor("");
    setReqAddons(freeAddons);
    setReqNotes("");
    setReqGreetingCard("");
    setReqQuantity(1);
    setReqReferenceFile(null);
    setReqDeliveryDate(initialSchedule.date);
    setReqDeliveryTime(initialSchedule.time);
    setReqIsCustomTime(false);
    setReqCustomTimeRaw(initialSchedule.time.replace(" WITA", ""));
    setReqOrderSuccess(null);
  };

  const toggleReqFlower = (flowerName) => {
    setReqFlowers((prev) =>
      prev.includes(flowerName)
        ? prev.filter((item) => item !== flowerName)
        : [...prev, flowerName]
    );
  };

  const toggleReqAddon = (addonName) => {
    setReqAddons((prev) =>
      prev.includes(addonName)
        ? prev.filter((item) => item !== addonName)
        : [...prev, addonName]
    );
  };

  const handleDateChange = (newDate) => {
    setDeliveryDate(newDate);
    const witaNow = getWitaNow();
    const todayStr = formatDateInput(witaNow);

    if (newDate === todayStr && !isCustomTime) {
      const currentMinutes = witaNow.getHours() * 60 + witaNow.getMinutes();
      const selectedSlot = DELIVERY_TIME_SLOTS.find((s) => s.value === deliveryTime);
      if (!selectedSlot || selectedSlot.minutes < currentMinutes + 30) {
        const nextValidSlot = DELIVERY_TIME_SLOTS.find(
          (s) => s.minutes >= currentMinutes + 60
        );
        if (nextValidSlot) {
          setDeliveryTime(nextValidSlot.value);
        }
      }
    }
  };

  const handleReqDateChange = (newDate) => {
    setReqDeliveryDate(newDate);
    const witaNow = getWitaNow();
    const todayStr = formatDateInput(witaNow);

    if (newDate === todayStr && !reqIsCustomTime) {
      const currentMinutes = witaNow.getHours() * 60 + witaNow.getMinutes();
      const selectedSlot = DELIVERY_TIME_SLOTS.find((s) => s.value === reqDeliveryTime);
      if (!selectedSlot || selectedSlot.minutes < currentMinutes + 30) {
        const nextValidSlot = DELIVERY_TIME_SLOTS.find(
          (s) => s.minutes >= currentMinutes + 60
        );
        if (nextValidSlot) {
          setReqDeliveryTime(nextValidSlot.value);
        }
      }
    }
  };

  const handleTimeSelectChange = (val) => {
    if (val === "CUSTOM") {
      setIsCustomTime(true);
      const raw = deliveryTime.replace(" WITA", "");
      setCustomTimeRaw(raw);
      setDeliveryTime(`${raw} WITA`);
    } else {
      setIsCustomTime(false);
      setDeliveryTime(val);
    }
  };

  const handleCustomTimeChange = (rawTime) => {
    setCustomTimeRaw(rawTime);
    setDeliveryTime(rawTime ? `${rawTime} WITA` : "10:00 WITA");
  };

  const handleReqTimeSelectChange = (val) => {
    if (val === "CUSTOM") {
      setReqIsCustomTime(true);
      const raw = reqDeliveryTime.replace(" WITA", "");
      setReqCustomTimeRaw(raw);
      setReqDeliveryTime(`${raw} WITA`);
    } else {
      setReqIsCustomTime(false);
      setReqDeliveryTime(val);
    }
  };

  const handleReqCustomTimeChange = (rawTime) => {
    setReqCustomTimeRaw(rawTime);
    setReqDeliveryTime(rawTime ? `${rawTime} WITA` : "10:00 WITA");
  };

  // Hitung estimasi harga Request Buket Custom dari opsi dinamis
  const calculateRequestEstimate = () => {
    const selectedSize =
      bouquetSizes.find((s) => s.id === reqSizeId) || bouquetSizes[0];
    const basePrice = selectedSize ? Number(selectedSize.price) : 0;

    const flowerExtra = reqFlowers.reduce((maxExtra, fname) => {
      const found = flowerOptions.find((f) => f.name === fname);
      return found && Number(found.extra) > maxExtra ? Number(found.extra) : maxExtra;
    }, 0);

    const addonsTotal = reqAddons.reduce((sum, aname) => {
      const found = addonOptions.find((a) => a.name === aname);
      return sum + (found ? Number(found.price) : 0);
    }, 0);

    return (basePrice + flowerExtra + addonsTotal) * reqQuantity;
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setSubmitting(true);

    try {
      let referenceImageUrl = null;
      if (referenceFile) {
        const formData = new FormData();
        formData.append("file", referenceFile);
        const uploadRes = await api.post("/orders/upload-reference", formData);
        referenceImageUrl = uploadRes.data.reference_image_url;
      }

      const subtotal = selectedProduct.base_price * quantity;
      const payload = {
        customer_name: customerName,
        customer_whatsapp: customerWhatsapp,
        recipient_name: recipientName,
        delivery_address: deliveryAddress,
        delivery_date: deliveryDate,
        delivery_time: deliveryTime,
        total_amount: subtotal,
        payment_method: paymentMethod,
        items: [
          {
            product_id: selectedProduct.id,
            quantity,
            wrapping_color: wrappingColor,
            greeting_card_text: greetingCard || null,
            reference_image_url: referenceImageUrl,
            subtotal,
          },
        ],
      };

      const res = await api.post("/orders", payload);
      setOrderSuccess(res.data);
    } catch (err) {
      alert(err.response?.data?.detail || "Terjadi kesalahan saat membuat pesanan.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitRequestOrder = async (e) => {
    e.preventDefault();
    const allFlowers = [
      ...reqFlowers,
      ...(reqCustomFlower.trim() ? [reqCustomFlower.trim()] : []),
    ];

    if (allFlowers.length === 0) {
      alert("Silakan pilih minimal satu jenis bunga terlebih dahulu.");
      return;
    }

    if (products.length === 0) {
      alert("Katalog belum memiliki produk dasar. Hubungi admin terlebih dahulu.");
      return;
    }

    setReqSubmitting(true);
    try {
      let referenceImageUrl = null;
      if (reqReferenceFile) {
        const formData = new FormData();
        formData.append("file", reqReferenceFile);
        const uploadRes = await api.post("/orders/upload-reference", formData);
        referenceImageUrl = uploadRes.data.reference_image_url;
      }

      const selectedSize =
        bouquetSizes.find((s) => s.id === reqSizeId) || bouquetSizes[0];
      const finalColor = reqCustomColor.trim()
        ? `${reqPaperColor} + ${reqCustomColor.trim()}`
        : reqPaperColor;
      const subtotal = calculateRequestEstimate();

      const summaryParts = [
        `[REQUEST CUSTOM] Ukuran: ${selectedSize?.label || "-"}`,
        `Bunga: ${allFlowers.join(", ")}`,
        reqAddons.length > 0 ? `Tambahan: ${reqAddons.join(", ")}` : null,
        reqNotes.trim() ? `Catatan: ${reqNotes.trim()}` : null,
        reqGreetingCard.trim() ? `Kartu Ucapan: "${reqGreetingCard.trim()}"` : null,
      ].filter(Boolean);

      const payload = {
        customer_name: reqCustomerName,
        customer_whatsapp: reqCustomerWhatsapp,
        recipient_name: reqRecipientName,
        delivery_address: reqDeliveryAddress,
        delivery_date: reqDeliveryDate,
        delivery_time: reqDeliveryTime,
        total_amount: subtotal,
        payment_method: reqPaymentMethod,
        items: [
          {
            product_id: products[0].id,
            quantity: reqQuantity,
            wrapping_color: `${reqPaperType} (${finalColor})`,
            greeting_card_text: summaryParts.join(" | "),
            reference_image_url: referenceImageUrl,
            subtotal,
          },
        ],
      };

      const res = await api.post("/orders", payload);
      setReqOrderSuccess(res.data);
    } catch (err) {
      alert(err.response?.data?.detail || "Terjadi kesalahan saat mengirim request buket.");
    } finally {
      setReqSubmitting(false);
    }
  };

  const formatRupiah = (angka) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(angka);

  const witaNow = getWitaNow();
  const minDateWita = formatDateInput(witaNow);
  const isTodaySelected = deliveryDate === minDateWita;
  const isReqTodaySelected = reqDeliveryDate === minDateWita;
  const currentWitaMinutes = witaNow.getHours() * 60 + witaNow.getMinutes();

  return (
    <div className="pb-16">
      {/* 1. HERO SECTION EDITORIAL BOTANICAL */}
      <section className="relative overflow-hidden border-b border-[#e5ded7] bg-gradient-to-b from-[#f5f0ea] via-[#faf8f6] to-[#faf8f6]">
        <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full border border-[#e5ded7]/80" />
        <div className="pointer-events-none absolute -top-12 -right-12 w-72 h-72 rounded-full border border-[#e5ded7]/60" />

        <div className="max-w-6xl mx-auto px-4 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#e5ded7] text-xs font-medium text-[#574d4b] shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#574d4b]" />
              <span>Est. 2016 • Florist Pilihan di Singaraja, Buleleng</span>
            </div>

            <h1 className="font-kejora-serif text-4xl sm:text-5xl lg:text-[56px] font-semibold text-[#3d3533] leading-[1.12]">
              Merangkai Ketulusan di Setiap{" "}
              <span className="italic font-normal text-[#574d4b]">Kelopak Bunga</span>
            </h1>

            <p className="text-[#6e6360] text-sm sm:text-base leading-relaxed max-w-xl">
              Sejak 2016, <strong className="font-semibold text-[#3d3533]">Kejoraflowersgr</strong> menghadirkan rangkaian buket custom untuk wisuda, ulang tahun, perayaan spesial, hingga ungkapan kasih—dirangkai penuh ketelitian di Singaraja, Bali.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#katalog-buket"
                className="inline-flex items-center gap-2 bg-[#574d4b] hover:bg-[#3d3533] text-white text-sm font-medium px-6 py-3.5 rounded-full transition shadow-sm"
              >
                <span>Pilih & Custom Buket</span>
                <ArrowDownRight className="w-4 h-4" />
              </a>
              <Link
                to="/lacak"
                className="inline-flex items-center gap-2 bg-white hover:bg-[#f2ede7] text-[#3d3533] border border-[#e5ded7] text-sm font-medium px-6 py-3.5 rounded-full transition"
              >
                <Search className="w-4 h-4 text-[#574d4b]" />
                <span>Lacak Kode Nota</span>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#e5ded7] max-w-lg">
              <div>
                <span className="font-kejora-serif text-2xl font-bold text-[#3d3533] block">
                  Since 2016
                </span>
                <span className="text-xs text-[#8c807c]">Berpengalaman</span>
              </div>
              <div>
                <span className="font-kejora-serif text-2xl font-bold text-[#3d3533] block">
                  100% Custom
                </span>
                <span className="text-xs text-[#8c807c]">Wrapping & Kartu</span>
              </div>
              <div>
                <span className="font-kejora-serif text-2xl font-bold text-[#3d3533] block">
                  Singaraja
                </span>
                <span className="text-xs text-[#8c807c]">Buleleng, Bali</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-sm">
              <div className="bg-white rounded-t-full rounded-b-[32px] p-6 pt-10 border border-[#e5ded7] shadow-sm text-center relative">
                <div className="w-52 h-52 sm:w-60 sm:h-60 mx-auto rounded-full bg-white border border-[#e5ded7] shadow-md overflow-hidden flex items-center justify-center">
                  {!logoFailed ? (
                    <img
                      src={logoSrc}
                      alt="Kejoraflowersgr Since 2016"
                      onError={handleLogoError}
                      className="w-full h-full object-cover scale-[1.38]"
                    />
                  ) : (
                    <div className="p-6 text-center">
                      <Flower2 className="w-10 h-10 text-[#574d4b] mx-auto mb-2" />
                      <span className="font-kejora-script text-3xl text-[#574d4b] block">
                        Kejoraflowersgr
                      </span>
                      <span className="font-kejora-serif text-xs tracking-widest text-[#8c807c]">
                        Since 2016
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-6 space-y-1.5">
                  <p className="font-kejora-serif italic text-lg text-[#574d4b]">
                    “Handcrafted with love in every petal”
                  </p>
                  <div className="inline-flex items-center gap-1.5 text-xs text-[#8c807c]">
                    <MapPin className="w-3.5 h-3.5 text-[#574d4b]" />
                    <span>Singaraja • Kabupaten Buleleng</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. KEUNGGULAN LAYANAN CUSTOM */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl p-6 border border-[#e5ded7] flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-[#f2ede7] flex items-center justify-center shrink-0 text-[#574d4b]">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-kejora-serif font-bold text-xl text-[#3d3533]">
                Bebas Pilih Warna Wrapping
              </h3>
              <p className="text-xs text-[#8c807c] leading-relaxed mt-1">
                Sesuaikan nuansa kertas pembungkus buket dengan tema acara wisuda, lamaran, atau warna favorit penerima.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#e5ded7] flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-[#f2ede7] flex items-center justify-center shrink-0 text-[#574d4b]">
              <PenTool className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-kejora-serif font-bold text-xl text-[#3d3533]">
                Kartu Ucapan Personal
              </h3>
              <p className="text-xs text-[#8c807c] leading-relaxed mt-1">
                Sertakan pesan hangat atau unggah foto referensi desain buket yang Anda inginkan langsung saat memesan.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#e5ded7] flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-[#f2ede7] flex items-center justify-center shrink-0 text-[#574d4b]">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-kejora-serif font-bold text-xl text-[#3d3533]">
                Jadwal Kirim Terpantau
              </h3>
              <p className="text-xs text-[#8c807c] leading-relaxed mt-1">
                Setiap pesanan mendapat kode nota unik untuk memantau proses perangkaian hingga pengiriman di area Singaraja.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. KATALOG KOLEKSI BUKET */}
      <section id="katalog-buket" className="max-w-6xl mx-auto px-4 pt-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-[#8c807c] block mb-1">
              Katalog Kejoraflowersgr
            </span>
            <h2 className="font-kejora-serif text-3xl sm:text-4xl font-bold text-[#3d3533]">
              Koleksi Buket Pilihan
            </h2>
          </div>

          {/* Pencarian + Tombol Request Buket Custom di sebelahnya */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
            <div className="relative w-full sm:w-64 md:w-72">
              <Search className="w-4 h-4 text-[#8c807c] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari nama buket..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-[#e5ded7] rounded-full pl-10 pr-4 py-2 text-sm text-[#3d3533] placeholder:text-[#8c807c] focus:outline-none focus:border-[#574d4b]"
              />
            </div>

            <button
              type="button"
              onClick={openRequestModal}
              className="inline-flex items-center justify-center gap-2 bg-[#574d4b] hover:bg-[#3d3533] text-white text-sm font-medium px-5 py-2 rounded-full transition shadow-2xs shrink-0 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Request Buket</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-8">
          <button
            onClick={() => handleFilterCategory(null)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition ${
              selectedCategory === null
                ? "bg-[#574d4b] text-white shadow-xs"
                : "bg-white text-[#574d4b] border border-[#e5ded7] hover:border-[#574d4b]"
            }`}
          >
            Semua Koleksi
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleFilterCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition ${
                selectedCategory === cat.id
                  ? "bg-[#574d4b] text-white shadow-xs"
                  : "bg-white text-[#574d4b] border border-[#e5ded7] hover:border-[#574d4b]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-20 text-[#8c807c] text-sm">
            Memuat koleksi buket Kejoraflowersgr...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-[#e5ded7] text-[#8c807c] text-sm space-y-3">
            <p>Belum ada koleksi buket yang sesuai pencarian Anda.</p>
            <button
              type="button"
              onClick={openRequestModal}
              className="inline-flex items-center gap-1.5 bg-[#574d4b] hover:bg-[#3d3533] text-white text-xs font-medium px-4 py-2 rounded-full transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Buat Request Buket Custom Sekarang</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product) => {
              const badgeLabel = product.badge_text || "Custom Ready";
              const isUnavailable = /tidak ready|habis|sold out/i.test(badgeLabel);

              return (
                <article
                  key={product.id}
                  className="bg-white rounded-3xl overflow-hidden border border-[#e5ded7] shadow-2xs hover:shadow-md transition duration-300 flex flex-col group"
                >
                  <div className="relative overflow-hidden bg-[#f2ede7] aspect-[4/4]">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className={`w-full h-full object-cover transition duration-500 ${
                        isUnavailable ? "opacity-75 grayscale-[25%]" : "group-hover:scale-105"
                      }`}
                    />
                    <span
                      className={`absolute top-3.5 left-3.5 backdrop-blur-xs text-[11px] font-medium px-3 py-1 rounded-full border ${
                        isUnavailable
                          ? "bg-red-50/95 text-red-700 border-red-200"
                          : "bg-white/90 text-[#574d4b] border-[#e5ded7]"
                      }`}
                    >
                      {badgeLabel}
                    </span>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-kejora-serif font-bold text-2xl text-[#3d3533] capitalize mb-1.5">
                        {product.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#8c807c] line-clamp-2 leading-relaxed mb-5">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-[#f2ede7]">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest text-[#8c807c] block">
                          Mulai dari
                        </span>
                        <span className="font-bold text-[#3d3533] text-lg">
                          {formatRupiah(product.base_price)}
                        </span>
                      </div>
                      <button
                        onClick={() => openOrderModal(product)}
                        disabled={isUnavailable}
                        className={`inline-flex items-center gap-2 text-xs sm:text-sm font-medium px-4 py-2.5 rounded-full transition ${
                          isUnavailable
                            ? "bg-[#f2ede7] text-[#8c807c] cursor-not-allowed"
                            : "bg-[#574d4b] hover:bg-[#3d3533] text-white"
                        }`}
                      >
                        <ShoppingBag className="w-4 h-4" />
                        <span>{isUnavailable ? "Tidak Ready" : "Pesan & Custom"}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. MODAL KUSTOMISASI PRODUK KATALOG */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-[#3d3533]/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 relative shadow-2xl border border-[#e5ded7]">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-5 right-5 text-[#8c807c] hover:text-[#3d3533]"
            >
              <X className="w-6 h-6" />
            </button>

            {orderSuccess ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-16 h-16 text-[#574d4b] mx-auto" />
                <h2 className="font-kejora-serif text-3xl font-bold text-[#3d3533]">
                  Pesanan Berhasil Dicatat
                </h2>
                <p className="text-sm text-[#6e6360]">
                  Terima kasih telah mempercayakan momen spesial Anda kepada{" "}
                  <strong className="text-[#3d3533]">Kejoraflowersgr</strong>. Simpan kode nota di bawah ini untuk memantau status buket Anda:
                </p>
                <div className="bg-[#faf8f6] border border-[#e5ded7] rounded-2xl p-4">
                  <span className="text-[11px] text-[#8c807c] uppercase tracking-widest font-semibold">
                    Kode Nota Pesanan
                  </span>
                  <div className="text-2xl font-mono font-bold text-[#3d3533] mt-1">
                    {orderSuccess.order_code}
                  </div>
                </div>
                <p className="text-sm text-[#6e6360]">
                  Total Pembayaran: <strong>{formatRupiah(orderSuccess.total_amount)}</strong> ({orderSuccess.payment_method})
                </p>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="w-full bg-[#574d4b] hover:bg-[#3d3533] text-white font-medium py-3 rounded-full"
                >
                  Selesai
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitOrder} className="space-y-4">
                <div className="flex items-center gap-4 pb-4 border-b border-[#f2ede7]">
                  <img
                    src={selectedProduct.image_url}
                    alt={selectedProduct.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-[#e5ded7]"
                  />
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-[#8c807c]">
                      Kustomisasi Buket
                    </span>
                    <h2 className="font-kejora-serif font-bold text-2xl text-[#3d3533] capitalize">
                      {selectedProduct.name}
                    </h2>
                    <p className="text-[#574d4b] font-semibold text-sm">
                      {formatRupiah(selectedProduct.base_price)} / buket
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                      Warna Kertas Wrapping
                    </label>
                    <select
                      value={wrappingColor}
                      onChange={(e) => setWrappingColor(e.target.value)}
                      className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm bg-white"
                    >
                      {paperColorOptions.map((color) => (
                        <option key={color.name} value={color.name}>
                          {color.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                      Jumlah Buket
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                    Isi Kartu Ucapan (Opsional)
                  </label>
                  <textarea
                    rows="2"
                    placeholder="Contoh: Happy Graduation! Semoga sukses selalu..."
                    value={greetingCard}
                    onChange={(e) => setGreetingCard(e.target.value)}
                    className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                    Foto Referensi Tambahan (Opsional)
                  </label>
                  <label className="flex items-center gap-2 border border-dashed border-[#d6cdc4] rounded-xl px-3 py-2.5 text-sm text-[#6e6360] cursor-pointer hover:bg-[#faf8f6]">
                    <Upload className="w-4 h-4 text-[#574d4b]" />
                    <span>{referenceFile ? referenceFile.name : "Unggah contoh referensi buket..."}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => setReferenceFile(e.target.files[0] || null)}
                    />
                  </label>
                </div>

                <div className="pt-3 border-t border-[#f2ede7] grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">Nama Pemesan</label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">No. WhatsApp</label>
                    <input
                      type="text"
                      required
                      placeholder="0812..."
                      value={customerWhatsapp}
                      onChange={(e) => setCustomerWhatsapp(e.target.value)}
                      className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">Nama Penerima</label>
                    <input
                      type="text"
                      required
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">Metode Pembayaran</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm bg-white"
                    >
                      <option value="Transfer BCA">Transfer BCA</option>
                      <option value="QRIS">QRIS</option>
                      <option value="Ambil di Toko / COD Singaraja">Ambil di Toko / COD Singaraja</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">Tanggal Pengiriman</label>
                    <input
                      type="date"
                      required
                      min={minDateWita}
                      value={deliveryDate}
                      onChange={(e) => handleDateChange(e.target.value)}
                      className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                      Jam Pengiriman (WITA)
                    </label>
                    {!isCustomTime ? (
                      <div className="relative">
                        <Clock className="w-4 h-4 text-[#8c807c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <select
                          value={deliveryTime}
                          onChange={(e) => handleTimeSelectChange(e.target.value)}
                          className="w-full border border-[#e5ded7] rounded-xl pl-9 pr-3 py-2 text-sm bg-white text-[#3d3533] focus:outline-none focus:border-[#574d4b]"
                        >
                          {DELIVERY_TIME_SLOTS.map((slot) => {
                            const isPastToday =
                              isTodaySelected && slot.minutes < currentWitaMinutes + 30;
                            return (
                              <option
                                key={slot.value}
                                value={slot.value}
                                disabled={isPastToday}
                              >
                                {slot.value} {isPastToday ? "(Terlewat)" : ""}
                              </option>
                            );
                          })}
                          <option value="CUSTOM">Pilih jam spesifik lainnya...</option>
                        </select>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="time"
                            required
                            value={customTimeRaw}
                            onChange={(e) => handleCustomTimeChange(e.target.value)}
                            className="flex-1 border border-[#574d4b] rounded-xl px-3 py-1.5 text-sm bg-white"
                          />
                          <span className="text-xs font-semibold text-[#574d4b] bg-[#f2ede7] px-2.5 py-2 rounded-xl">
                            WITA
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setIsCustomTime(false);
                            setDeliveryTime("10:00 WITA");
                          }}
                          className="text-[11px] text-[#574d4b] underline hover:text-[#3d3533]"
                        >
                          Kembali ke daftar pilihan jam
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                    Alamat Pengiriman (Area Singaraja / Buleleng)
                  </label>
                  <textarea
                    rows="2"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm"
                  />
                </div>

                <div className="bg-[#faf8f6] border border-[#e5ded7] p-3.5 rounded-2xl flex items-center justify-between">
                  <span className="text-sm text-[#6e6360]">Total Pembayaran</span>
                  <span className="text-lg font-bold text-[#3d3533]">
                    {formatRupiah(selectedProduct.base_price * quantity)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#574d4b] hover:bg-[#3d3533] disabled:opacity-50 text-white font-semibold py-3 rounded-full transition shadow-sm"
                >
                  {submitting ? "Memproses Pesanan..." : "Konfirmasi Pesanan"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 5. MODAL REQUEST BUKET CUSTOM (DINAMIS DARI ADMIN) */}
      {isRequestOpen && (
        <div className="fixed inset-0 z-50 bg-[#3d3533]/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 md:p-8 relative shadow-2xl border border-[#e5ded7]">
            <button
              onClick={() => setIsRequestOpen(false)}
              className="absolute top-5 right-5 text-[#8c807c] hover:text-[#3d3533]"
            >
              <X className="w-6 h-6" />
            </button>

            {reqOrderSuccess ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-16 h-16 text-[#574d4b] mx-auto" />
                <h2 className="font-kejora-serif text-3xl font-bold text-[#3d3533]">
                  Request Buket Berhasil Dikirim
                </h2>
                <p className="text-sm text-[#6e6360]">
                  Permintaan rangkaian buket custom Anda telah masuk ke tim florist{" "}
                  <strong className="text-[#3d3533]">Kejoraflowersgr</strong>. Simpan kode nota berikut untuk memantau prosesnya:
                </p>
                <div className="bg-[#faf8f6] border border-[#e5ded7] rounded-2xl p-4">
                  <span className="text-[11px] text-[#8c807c] uppercase tracking-widest font-semibold">
                    Kode Nota Request Custom
                  </span>
                  <div className="text-2xl font-mono font-bold text-[#3d3533] mt-1">
                    {reqOrderSuccess.order_code}
                  </div>
                </div>
                <p className="text-sm text-[#6e6360]">
                  Estimasi Total: <strong>{formatRupiah(reqOrderSuccess.total_amount)}</strong> ({reqOrderSuccess.payment_method})
                </p>
                <button
                  onClick={() => setIsRequestOpen(false)}
                  className="w-full bg-[#574d4b] hover:bg-[#3d3533] text-white font-medium py-3 rounded-full"
                >
                  Selesai
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitRequestOrder} className="space-y-5">
                <div className="flex items-center gap-3.5 pb-4 border-b border-[#f2ede7]">
                  <div className="w-12 h-12 rounded-2xl bg-[#f2ede7] flex items-center justify-center text-[#574d4b] shrink-0">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-[#8c807c]">
                      Rangkai Sesuai Keinginan Anda
                    </span>
                    <h2 className="font-kejora-serif font-bold text-2xl sm:text-3xl text-[#3d3533]">
                      Request Buket Custom
                    </h2>
                  </div>
                </div>

                {/* A. Pilih Jenis Bunga */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#3d3533]">
                      1. Pilih Jenis Bunga (Bisa pilih lebih dari satu)
                    </label>
                    <span className="text-[11px] text-[#8c807c]">
                      {reqFlowers.length} dipilih
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {flowerOptions.map((flower) => {
                      const active = reqFlowers.includes(flower.name);
                      return (
                        <button
                          key={flower.name}
                          type="button"
                          onClick={() => toggleReqFlower(flower.name)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                            active
                              ? "bg-[#574d4b] text-white border-[#574d4b] shadow-2xs"
                              : "bg-[#faf8f6] text-[#3d3533] border-[#e5ded7] hover:border-[#574d4b]"
                          }`}
                        >
                          {active && <Check className="w-3 h-3" />}
                          <span>{flower.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <input
                    type="text"
                    placeholder="Atau tulis jenis bunga / isian spesifik lainnya (opsional)..."
                    value={reqCustomFlower}
                    onChange={(e) => setReqCustomFlower(e.target.value)}
                    className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#574d4b]"
                  />
                </div>

                {/* B. Ukuran Buket & Jumlah */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                      2. Ukuran / Jumlah Tangkai Buket
                    </label>
                    <select
                      value={reqSizeId}
                      onChange={(e) => setReqSizeId(e.target.value)}
                      className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#574d4b]"
                    >
                      {bouquetSizes.map((size) => (
                        <option key={size.id} value={size.id}>
                          {size.label} — {formatRupiah(size.price)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                      Jumlah Buket
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={reqQuantity}
                      onChange={(e) => setReqQuantity(Number(e.target.value))}
                      className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {/* C. Pilih Jenis Kertas Wrapping */}
                <div>
                  <label className="block text-xs font-semibold text-[#3d3533] mb-1.5">
                    3. Pilih Jenis Kertas Wrapping
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {paperTypes.map((paper) => {
                      const active = reqPaperType === paper;
                      return (
                        <button
                          key={paper}
                          type="button"
                          onClick={() => setReqPaperType(paper)}
                          className={`text-left px-3.5 py-2 rounded-xl text-xs font-medium border transition flex items-center justify-between cursor-pointer ${
                            active
                              ? "bg-[#f2ede7] text-[#3d3533] border-[#574d4b] font-semibold"
                              : "bg-white text-[#6e6360] border-[#e5ded7] hover:border-[#574d4b]"
                          }`}
                        >
                          <span>{paper}</span>
                          {active && <Check className="w-3.5 h-3.5 text-[#574d4b] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* D. Pilih Warna Kertas Wrapping */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#3d3533]">
                    4. Pilih Warna Kertas Wrapping
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {paperColorOptions.map((color) => {
                      const active = reqPaperColor === color.name;
                      return (
                        <button
                          key={color.name}
                          type="button"
                          onClick={() => setReqPaperColor(color.name)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs border transition cursor-pointer ${
                            active
                              ? "bg-[#574d4b] text-white border-[#574d4b] font-medium"
                              : "bg-white text-[#3d3533] border-[#e5ded7] hover:border-[#574d4b]"
                          }`}
                        >
                          <span
                            className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: color.hex }}
                          />
                          <span className="truncate">{color.name}</span>
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    placeholder="Kombinasi warna tambahan (opsional, misal: Two-Tone Putih)..."
                    value={reqCustomColor}
                    onChange={(e) => setReqCustomColor(e.target.value)}
                    className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#574d4b]"
                  />
                </div>

                {/* E. Aksesoris & Kelengkapan Tambahan */}
                <div>
                  <label className="block text-xs font-semibold text-[#3d3533] mb-1.5">
                    5. Aksesoris & Kelengkapan Tambahan
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {addonOptions.map((addon) => {
                      const active = reqAddons.includes(addon.name);
                      return (
                        <button
                          key={addon.name}
                          type="button"
                          onClick={() => toggleReqAddon(addon.name)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition cursor-pointer ${
                            active
                              ? "bg-[#f2ede7] text-[#3d3533] border-[#574d4b] font-semibold"
                              : "bg-white text-[#6e6360] border-[#e5ded7] hover:border-[#574d4b]"
                          }`}
                        >
                          {active && <Check className="w-3 h-3 text-[#574d4b]" />}
                          <span>
                            {addon.name}{" "}
                            {Number(addon.price) > 0
                              ? `(+${formatRupiah(addon.price)})`
                              : "(Gratis)"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* F. Catatan Khusus, Kartu Ucapan & Foto Referensi */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                      Catatan Desain / Susunan (Opsional)
                    </label>
                    <textarea
                      rows="2"
                      placeholder="Contoh: Dominan mawar pink di tengah, gaya Korean round..."
                      value={reqNotes}
                      onChange={(e) => setReqNotes(e.target.value)}
                      className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#574d4b]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                      Isi Kartu Ucapan (Opsional)
                    </label>
                    <textarea
                      rows="2"
                      placeholder="Contoh: Happy Graduation! Semoga sukses selalu..."
                      value={reqGreetingCard}
                      onChange={(e) => setReqGreetingCard(e.target.value)}
                      className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#574d4b]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                    Foto Referensi Inspirasi Buket (Opsional)
                  </label>
                  <label className="flex items-center gap-2 border border-dashed border-[#d6cdc4] rounded-xl px-3 py-2.5 text-xs text-[#6e6360] cursor-pointer hover:bg-[#faf8f6]">
                    <Upload className="w-4 h-4 text-[#574d4b]" />
                    <span>
                      {reqReferenceFile
                        ? reqReferenceFile.name
                        : "Unggah foto contoh model buket yang diinginkan..."}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => setReqReferenceFile(e.target.files[0] || null)}
                    />
                  </label>
                </div>

                {/* G. Data Pemesan & Pengiriman */}
                <div className="pt-3 border-t border-[#f2ede7] grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                      Nama Pemesan
                    </label>
                    <input
                      type="text"
                      required
                      value={reqCustomerName}
                      onChange={(e) => setReqCustomerName(e.target.value)}
                      className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                      No. WhatsApp
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="0812..."
                      value={reqCustomerWhatsapp}
                      onChange={(e) => setReqCustomerWhatsapp(e.target.value)}
                      className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                      Nama Penerima
                    </label>
                    <input
                      type="text"
                      required
                      value={reqRecipientName}
                      onChange={(e) => setReqRecipientName(e.target.value)}
                      className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                      Metode Pembayaran
                    </label>
                    <select
                      value={reqPaymentMethod}
                      onChange={(e) => setReqPaymentMethod(e.target.value)}
                      className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm bg-white"
                    >
                      <option value="Transfer BCA">Transfer BCA</option>
                      <option value="QRIS">QRIS</option>
                      <option value="Ambil di Toko / COD Singaraja">
                        Ambil di Toko / COD Singaraja
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                      Tanggal Pengiriman
                    </label>
                    <input
                      type="date"
                      required
                      min={minDateWita}
                      value={reqDeliveryDate}
                      onChange={(e) => handleReqDateChange(e.target.value)}
                      className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                      Jam Pengiriman (WITA)
                    </label>
                    {!reqIsCustomTime ? (
                      <div className="relative">
                        <Clock className="w-4 h-4 text-[#8c807c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <select
                          value={reqDeliveryTime}
                          onChange={(e) => handleReqTimeSelectChange(e.target.value)}
                          className="w-full border border-[#e5ded7] rounded-xl pl-9 pr-3 py-2 text-sm bg-white text-[#3d3533] focus:outline-none focus:border-[#574d4b]"
                        >
                          {DELIVERY_TIME_SLOTS.map((slot) => {
                            const isPastToday =
                              isReqTodaySelected &&
                              slot.minutes < currentWitaMinutes + 30;
                            return (
                              <option
                                key={slot.value}
                                value={slot.value}
                                disabled={isPastToday}
                              >
                                {slot.value} {isPastToday ? "(Terlewat)" : ""}
                              </option>
                            );
                          })}
                          <option value="CUSTOM">Pilih jam spesifik lainnya...</option>
                        </select>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="time"
                            required
                            value={reqCustomTimeRaw}
                            onChange={(e) => handleReqCustomTimeChange(e.target.value)}
                            className="flex-1 border border-[#574d4b] rounded-xl px-3 py-1.5 text-sm bg-white"
                          />
                          <span className="text-xs font-semibold text-[#574d4b] bg-[#f2ede7] px-2.5 py-2 rounded-xl">
                            WITA
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setReqIsCustomTime(false);
                            setReqDeliveryTime("10:00 WITA");
                          }}
                          className="text-[11px] text-[#574d4b] underline hover:text-[#3d3533]"
                        >
                          Kembali ke daftar pilihan jam
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3d3533] mb-1">
                    Alamat Pengiriman (Area Singaraja / Buleleng)
                  </label>
                  <textarea
                    rows="2"
                    required
                    value={reqDeliveryAddress}
                    onChange={(e) => setReqDeliveryAddress(e.target.value)}
                    className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm"
                  />
                </div>

                {/* Ringkasan & Estimasi Harga Request */}
                <div className="bg-[#faf8f6] border border-[#e5ded7] p-4 rounded-2xl space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[#6e6360]">
                      Estimasi Total Pembayaran
                    </span>
                    <span className="text-lg font-bold text-[#3d3533]">
                      {formatRupiah(calculateRequestEstimate())}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#8c807c]">
                    Kertas: <strong>{reqPaperType}</strong> ({reqPaperColor}) •{" "}
                    {reqFlowers.length + (reqCustomFlower.trim() ? 1 : 0)} jenis bunga
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={reqSubmitting}
                  className="w-full bg-[#574d4b] hover:bg-[#3d3533] disabled:opacity-50 text-white font-semibold py-3 rounded-full transition shadow-sm"
                >
                  {reqSubmitting
                    ? "Mengirim Request Buket..."
                    : "Kirim Request & Konfirmasi Pesanan"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}