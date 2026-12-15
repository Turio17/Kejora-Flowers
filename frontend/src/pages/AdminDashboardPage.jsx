import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  Package,
  PlusCircle,
  Trash2,
  ClipboardList,
  ExternalLink,
  ImagePlus,
  UploadCloud,
  X,
  Plus,
  Pencil,
  Check,
  ChevronDown,
  Sparkles,
  Flower2,
  Layers,
  Palette,
  Ruler,
  Gift,
  RotateCcw,
} from "lucide-react";
import api from "../services/api";

const STATUS_PRESETS = ["Custom Ready", "Tidak Ready", "Pre-Order", "Best Seller"];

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

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const categoryDropdownRef = useRef(null);

  const [activeTab, setActiveTab] = useState("catalog");
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // State Custom Dropdown CRUD Kategori
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [editingCatId, setEditingCatId] = useState(null);
  const [editingCatName, setEditingCatName] = useState("");
  const [processingCategory, setProcessingCategory] = useState(false);

  // State Form Tambah Produk
  const [prodCategoryId, setProdCategoryId] = useState("");
  const [prodName, setProdName] = useState("");
  const [prodBadge, setProdBadge] = useState("Custom Ready");
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodImage, setProdImage] = useState(null);
  const [prodImagePreview, setProdImagePreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // State Quick Status Popover langsung pada baris "Produk Aktif di Katalog"
  const [badgeMenuProductId, setBadgeMenuProductId] = useState(null);
  const [customQuickBadge, setCustomQuickBadge] = useState("");
  const [savingBadgeId, setSavingBadgeId] = useState(null);

  // State CRUD Edit Lengkap Produk di "Produk Aktif di Katalog"
  const [editingProductId, setEditingProductId] = useState(null);
  const [editCategoryId, setEditCategoryId] = useState("");
  const [editName, setEditName] = useState("");
  const [editBadge, setEditBadge] = useState("Custom Ready");
  const [editPrice, setEditPrice] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editImage, setEditImage] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState(null);
  const [updatingProduct, setUpdatingProduct] = useState(false);

  // State Pengelolaan Opsi Request Buket Custom
  const [requestOptions, setRequestOptions] = useState(DEFAULT_REQUEST_OPTIONS);
  const [savingOptions, setSavingOptions] = useState(false);
  const [optionsSavedBanner, setOptionsSavedBanner] = useState(false);

  // Input Tambah & Edit Jenis Bunga
  const [newFlowerName, setNewFlowerName] = useState("");
  const [newFlowerExtra, setNewFlowerExtra] = useState("");
  const [editFlowerIdx, setEditFlowerIdx] = useState(null);
  const [editFlowerName, setEditFlowerName] = useState("");
  const [editFlowerExtra, setEditFlowerExtra] = useState("");

  // Input Tambah & Edit Jenis Kertas
  const [newPaperType, setNewPaperType] = useState("");
  const [editPaperIdx, setEditPaperIdx] = useState(null);
  const [editPaperName, setEditPaperName] = useState("");

  // Input Tambah & Edit Warna Kertas
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#dcb4b8");
  const [editColorIdx, setEditColorIdx] = useState(null);
  const [editColorName, setEditColorName] = useState("");
  const [editColorHex, setEditColorHex] = useState("#dcb4b8");

  // Input Tambah & Edit Ukuran Buket
  const [newSizeLabel, setNewSizeLabel] = useState("");
  const [newSizePrice, setNewSizePrice] = useState("");
  const [editSizeIdx, setEditSizeIdx] = useState(null);
  const [editSizeLabel, setEditSizeLabel] = useState("");
  const [editSizePrice, setEditSizePrice] = useState("");

  // Input Tambah & Edit Aksesoris Tambahan
  const [newAddonName, setNewAddonName] = useState("");
  const [newAddonPrice, setNewAddonPrice] = useState("");
  const [editAddonIdx, setEditAddonIdx] = useState(null);
  const [editAddonName, setEditAddonName] = useState("");
  const [editAddonPrice, setEditAddonPrice] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    fetchDashboardData();
  }, [navigate]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
        setEditingCatId(null);
      }
      if (!event.target.closest("[data-badge-menu]")) {
        setBadgeMenuProductId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    return () => {
      if (prodImagePreview) {
        URL.revokeObjectURL(prodImagePreview);
      }
    };
  }, [prodImagePreview]);

  useEffect(() => {
    return () => {
      if (editImagePreview && editImagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(editImagePreview);
      }
    };
  }, [editImagePreview]);

  const fetchDashboardData = async () => {
    try {
      const [ordersRes, catRes, prodRes, reqOptRes] = await Promise.all([
        api.get("/orders"),
        api.get("/categories"),
        api.get("/products"),
        api.get("/request-options"),
      ]);
      setOrders(ordersRes.data);
      setCategories(catRes.data);
      setProducts(prodRes.data);
      if (reqOptRes?.data) {
        setRequestOptions(reqOptRes.data);
      }
      if (catRes.data.length > 0 && !prodCategoryId) {
        setProdCategoryId(String(catRes.data[0].id));
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("admin_token");
        navigate("/admin/login");
      }
    } finally {
      setLoading(false);
    }
  };

  // Simpan perubahan Opsi Request Custom langsung ke database
  const persistRequestOptions = async (updatedOptions) => {
    setSavingOptions(true);
    setOptionsSavedBanner(false);
    try {
      const res = await api.put("/request-options", updatedOptions);
      setRequestOptions(res.data);
      setOptionsSavedBanner(true);
      setTimeout(() => setOptionsSavedBanner(false), 2500);
    } catch (err) {
      alert(err.response?.data?.detail || "Gagal menyimpan perubahan opsi custom.");
    } finally {
      setSavingOptions(false);
    }
  };

  // --- CRUD JENIS BUNGA ---
  const handleAddFlower = async () => {
    const clean = newFlowerName.trim();
    if (!clean) return;
    const extraNum = Math.max(0, Number(newFlowerExtra) || 0);
    const updated = {
      ...requestOptions,
      flowers: [...requestOptions.flowers, { name: clean, extra: extraNum }],
    };
    setNewFlowerName("");
    setNewFlowerExtra("");
    await persistRequestOptions(updated);
  };

  const handleSaveEditFlower = async (idx) => {
    const clean = editFlowerName.trim();
    if (!clean) return;
    const extraNum = Math.max(0, Number(editFlowerExtra) || 0);
    const updatedFlowers = requestOptions.flowers.map((item, i) =>
      i === idx ? { name: clean, extra: extraNum } : item
    );
    setEditFlowerIdx(null);
    await persistRequestOptions({ ...requestOptions, flowers: updatedFlowers });
  };

  const handleDeleteFlower = async (idx) => {
    const updatedFlowers = requestOptions.flowers.filter((_, i) => i !== idx);
    if (editFlowerIdx === idx) setEditFlowerIdx(null);
    await persistRequestOptions({ ...requestOptions, flowers: updatedFlowers });
  };

  // --- CRUD JENIS KERTAS ---
  const handleAddPaperType = async () => {
    const clean = newPaperType.trim();
    if (!clean) return;
    const updated = {
      ...requestOptions,
      paper_types: [...requestOptions.paper_types, clean],
    };
    setNewPaperType("");
    await persistRequestOptions(updated);
  };

  const handleSaveEditPaper = async (idx) => {
    const clean = editPaperName.trim();
    if (!clean) return;
    const updatedPapers = requestOptions.paper_types.map((item, i) =>
      i === idx ? clean : item
    );
    setEditPaperIdx(null);
    await persistRequestOptions({ ...requestOptions, paper_types: updatedPapers });
  };

  const handleDeletePaper = async (idx) => {
    const updatedPapers = requestOptions.paper_types.filter((_, i) => i !== idx);
    if (editPaperIdx === idx) setEditPaperIdx(null);
    await persistRequestOptions({ ...requestOptions, paper_types: updatedPapers });
  };

  // --- CRUD WARNA KERTAS ---
  const handleAddColor = async () => {
    const clean = newColorName.trim();
    if (!clean) return;
    const updated = {
      ...requestOptions,
      paper_colors: [
        ...requestOptions.paper_colors,
        { name: clean, hex: newColorHex || "#dcb4b8" },
      ],
    };
    setNewColorName("");
    await persistRequestOptions(updated);
  };

  const handleSaveEditColor = async (idx) => {
    const clean = editColorName.trim();
    if (!clean) return;
    const updatedColors = requestOptions.paper_colors.map((item, i) =>
      i === idx ? { name: clean, hex: editColorHex || "#dcb4b8" } : item
    );
    setEditColorIdx(null);
    await persistRequestOptions({ ...requestOptions, paper_colors: updatedColors });
  };

  const handleDeleteColor = async (idx) => {
    const updatedColors = requestOptions.paper_colors.filter((_, i) => i !== idx);
    if (editColorIdx === idx) setEditColorIdx(null);
    await persistRequestOptions({ ...requestOptions, paper_colors: updatedColors });
  };

  // --- CRUD UKURAN BUKET ---
  const handleAddSize = async () => {
    const clean = newSizeLabel.trim();
    const priceNum = Math.max(0, Number(newSizePrice) || 0);
    if (!clean || priceNum <= 0) return;
    const updated = {
      ...requestOptions,
      sizes: [
        ...requestOptions.sizes,
        { id: `size-${Date.now()}`, label: clean, price: priceNum },
      ],
    };
    setNewSizeLabel("");
    setNewSizePrice("");
    await persistRequestOptions(updated);
  };

  const handleSaveEditSize = async (idx) => {
    const clean = editSizeLabel.trim();
    const priceNum = Math.max(0, Number(editSizePrice) || 0);
    if (!clean || priceNum <= 0) return;
    const updatedSizes = requestOptions.sizes.map((item, i) =>
      i === idx ? { ...item, label: clean, price: priceNum } : item
    );
    setEditSizeIdx(null);
    await persistRequestOptions({ ...requestOptions, sizes: updatedSizes });
  };

  const handleDeleteSize = async (idx) => {
    if (requestOptions.sizes.length <= 1) {
      alert("Minimal harus tersedia satu pilihan ukuran buket.");
      return;
    }
    const updatedSizes = requestOptions.sizes.filter((_, i) => i !== idx);
    if (editSizeIdx === idx) setEditSizeIdx(null);
    await persistRequestOptions({ ...requestOptions, sizes: updatedSizes });
  };

  // --- CRUD AKSESORIS TAMBAHAN ---
  const handleAddAddon = async () => {
    const clean = newAddonName.trim();
    if (!clean) return;
    const priceNum = Math.max(0, Number(newAddonPrice) || 0);
    const updated = {
      ...requestOptions,
      addons: [...requestOptions.addons, { name: clean, price: priceNum }],
    };
    setNewAddonName("");
    setNewAddonPrice("");
    await persistRequestOptions(updated);
  };

  const handleSaveEditAddon = async (idx) => {
    const clean = editAddonName.trim();
    if (!clean) return;
    const priceNum = Math.max(0, Number(editAddonPrice) || 0);
    const updatedAddons = requestOptions.addons.map((item, i) =>
      i === idx ? { name: clean, price: priceNum } : item
    );
    setEditAddonIdx(null);
    await persistRequestOptions({ ...requestOptions, addons: updatedAddons });
  };

  const handleDeleteAddon = async (idx) => {
    const updatedAddons = requestOptions.addons.filter((_, i) => i !== idx);
    if (editAddonIdx === idx) setEditAddonIdx(null);
    await persistRequestOptions({ ...requestOptions, addons: updatedAddons });
  };

  const handleResetDefaultOptions = async () => {
    if (
      !confirm(
        "Kembalikan seluruh pilihan bunga, kertas, warna, ukuran, dan aksesoris ke pengaturan bawaan awal?"
      )
    ) {
      return;
    }
    await persistRequestOptions(DEFAULT_REQUEST_OPTIONS);
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    navigate("/admin/login");
  };

  const handleStatusChange = async (orderId, field, value) => {
    try {
      const res = await api.patch(`/orders/${orderId}/status`, { [field]: value });
      setOrders((prev) =>
        prev.map((item) => (item.id === orderId ? res.data : item))
      );
    } catch (err) {
      alert("Gagal memperbarui status pesanan.");
    }
  };

  const makeSlug = (text) =>
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  // CREATE Kategori di dalam dropdown
  const handleAddCategory = async () => {
    const cleanName = newCatName.trim();
    if (!cleanName) return;

    const existing = categories.find(
      (c) => c.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (existing) {
      setProdCategoryId(String(existing.id));
      setNewCatName("");
      setDropdownOpen(false);
      return;
    }

    setProcessingCategory(true);
    try {
      const res = await api.post("/categories", {
        name: cleanName,
        slug: makeSlug(cleanName),
      });
      setCategories((prev) => [...prev, res.data]);
      setProdCategoryId(String(res.data.id));
      setNewCatName("");
      setDropdownOpen(false);
    } catch (err) {
      alert(err.response?.data?.detail || "Gagal menambah kategori.");
    } finally {
      setProcessingCategory(false);
    }
  };

  // UPDATE Kategori langsung pada baris dropdown
  const handleUpdateCategory = async (catId) => {
    const cleanName = editingCatName.trim();
    if (!cleanName) return;

    setProcessingCategory(true);
    try {
      const res = await api.put(`/categories/${catId}`, {
        name: cleanName,
        slug: makeSlug(cleanName),
      });
      setCategories((prev) =>
        prev.map((c) => (c.id === catId ? res.data : c))
      );
      setEditingCatId(null);
      setEditingCatName("");
    } catch (err) {
      alert(err.response?.data?.detail || "Gagal mengubah kategori.");
    } finally {
      setProcessingCategory(false);
    }
  };

  // DELETE Kategori langsung pada baris dropdown
  const handleDeleteCategory = async (cat) => {
    if (!confirm(`Hapus kategori "${cat.name}"?`)) return;

    setProcessingCategory(true);
    try {
      await api.delete(`/categories/${cat.id}`);
      const remaining = categories.filter((c) => c.id !== cat.id);
      setCategories(remaining);
      if (String(prodCategoryId) === String(cat.id)) {
        setProdCategoryId(remaining.length > 0 ? String(remaining[0].id) : "");
      }
      if (editingCatId === cat.id) {
        setEditingCatId(null);
      }
    } catch (err) {
      alert(err.response?.data?.detail || "Gagal menghapus kategori.");
    } finally {
      setProcessingCategory(false);
    }
  };

  const handleSelectImage = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Harap pilih file gambar (JPG, PNG, atau WEBP).");
      return;
    }
    if (prodImagePreview) {
      URL.revokeObjectURL(prodImagePreview);
    }
    setProdImage(file);
    setProdImagePreview(URL.createObjectURL(file));
  };

  const handleClearImage = () => {
    if (prodImagePreview) {
      URL.revokeObjectURL(prodImagePreview);
    }
    setProdImage(null);
    setProdImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      handleSelectImage(droppedFile);
    }
  };

  // CREATE Produk Baru
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!prodCategoryId) {
      alert("Pilih atau tambahkan kategori produk terlebih dahulu.");
      return;
    }
    if (!prodImage) {
      alert("Silakan pilih atau seret foto produk terlebih dahulu.");
      return;
    }
    setSavingProduct(true);

    try {
      const formData = new FormData();
      formData.append("category_id", prodCategoryId);
      formData.append("name", prodName);
      formData.append("description", prodDesc);
      formData.append("base_price", prodPrice);
      formData.append("badge_text", prodBadge.trim() || "Custom Ready");
      formData.append("image", prodImage);

      const res = await api.post("/products", formData);
      setProducts((prev) => [res.data, ...prev]);
      setProdName("");
      setProdBadge("Custom Ready");
      setProdDesc("");
      setProdPrice("");
      handleClearImage();
      alert("Produk dan foto berhasil ditambahkan ke katalog!");
    } catch (err) {
      alert(err.response?.data?.detail || "Gagal menyimpan produk.");
    } finally {
      setSavingProduct(false);
    }
  };

  // QUICK UPDATE Status Label langsung di daftar "Produk Aktif di Katalog"
  const handleQuickBadgeUpdate = async (productId, newBadgeText) => {
    const cleanText = newBadgeText.trim();
    if (!cleanText) return;

    setSavingBadgeId(productId);
    try {
      const res = await api.patch(`/products/${productId}/badge`, {
        badge_text: cleanText,
      });
      setProducts((prev) =>
        prev.map((item) => (item.id === productId ? res.data : item))
      );
      setBadgeMenuProductId(null);
      setCustomQuickBadge("");
    } catch (err) {
      alert(err.response?.data?.detail || "Gagal mengubah status produk.");
    } finally {
      setSavingBadgeId(null);
    }
  };

  // Mulai Mode Edit Lengkap Produk di Daftar Katalog
  const startEditProduct = (prod) => {
    setBadgeMenuProductId(null);
    setEditingProductId(prod.id);
    setEditCategoryId(String(prod.category_id));
    setEditName(prod.name);
    setEditBadge(prod.badge_text || "Custom Ready");
    setEditPrice(String(prod.base_price));
    setEditDesc(prod.description);
    setEditImage(null);
    setEditImagePreview(prod.image_url);
  };

  const cancelEditProduct = () => {
    if (editImagePreview && editImagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(editImagePreview);
    }
    setEditingProductId(null);
    setEditImage(null);
    setEditImagePreview(null);
  };

  const handleSelectEditImage = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Harap pilih file gambar (JPG, PNG, atau WEBP).");
      return;
    }
    if (editImagePreview && editImagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(editImagePreview);
    }
    setEditImage(file);
    setEditImagePreview(URL.createObjectURL(file));
  };

  // UPDATE Produk di Daftar Katalog
  const handleUpdateProduct = async (e, productId) => {
    e.preventDefault();
    setUpdatingProduct(true);

    try {
      const formData = new FormData();
      formData.append("category_id", editCategoryId);
      formData.append("name", editName);
      formData.append("description", editDesc);
      formData.append("base_price", editPrice);
      formData.append("badge_text", editBadge.trim() || "Custom Ready");
      if (editImage) {
        formData.append("image", editImage);
      }

      const res = await api.put(`/products/${productId}`, formData);
      setProducts((prev) =>
        prev.map((item) => (item.id === productId ? res.data : item))
      );
      cancelEditProduct();
    } catch (err) {
      alert(err.response?.data?.detail || "Gagal memperbarui produk.");
    } finally {
      setUpdatingProduct(false);
    }
  };

  // DELETE Produk di Daftar Katalog
  const handleDeleteProduct = async (productId) => {
    if (!confirm("Hapus produk ini dari katalog pelanggan?")) return;
    try {
      await api.delete(`/products/${productId}`);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      if (editingProductId === productId) {
        cancelEditProduct();
      }
    } catch (err) {
      alert("Gagal menghapus produk.");
    }
  };

  const formatRupiah = (angka) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(angka);

  const selectedCategoryObj = categories.find(
    (c) => String(c.id) === String(prodCategoryId)
  );

  const getCategoryName = (catId) =>
    categories.find((c) => Number(c.id) === Number(catId))?.name || "Koleksi";

  const isUnavailableBadge = (text) =>
    /tidak ready|habis|sold out/i.test(text || "");

  return (
    <div className="min-h-screen bg-[#faf8f6] text-[#3d3533]">
      {/* Header Khusus Admin */}
      <header className="bg-white border-b border-[#e5ded7] sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-kejora-script text-2xl text-[#3d3533]">
              Kejoraflowersgr
            </span>
            <span className="text-[11px] uppercase tracking-widest bg-[#f2ede7] text-[#574d4b] px-2.5 py-1 rounded-full font-semibold">
              Admin Workspace
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 px-3.5 py-2 rounded-full transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Navigasi Tab Admin */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setActiveTab("orders")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition ${
              activeTab === "orders"
                ? "bg-[#574d4b] text-white"
                : "bg-white text-[#574d4b] border border-[#e5ded7]"
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>Pesanan Masuk ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("catalog")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition ${
              activeTab === "catalog"
                ? "bg-[#574d4b] text-white"
                : "bg-white text-[#574d4b] border border-[#e5ded7]"
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Kelola Katalog ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("request_options")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition ${
              activeTab === "request_options"
                ? "bg-[#574d4b] text-white"
                : "bg-white text-[#574d4b] border border-[#e5ded7]"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Opsi Request Custom</span>
          </button>
        </div>

        {loading ? (
          <div className="text-center py-16 text-sm text-[#8c807c]">
            Memuat data workspace admin...
          </div>
        ) : activeTab === "orders" ? (
          /* TAB 1: DAFTAR PESANAN MASUK */
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#e5ded7] text-sm text-[#8c807c]">
                Belum ada pesanan yang masuk.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl p-6 border border-[#e5ded7] shadow-2xs space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#f2ede7]">
                    <div>
                      <span className="font-mono font-bold text-base text-[#3d3533]">
                        {order.order_code}
                      </span>
                      <p className="text-xs text-[#8c807c] mt-0.5">
                        Pemesan: <strong>{order.customer_name}</strong> ({order.customer_whatsapp}) → Penerima:{" "}
                        <strong>{order.recipient_name}</strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={order.payment_status}
                        onChange={(e) =>
                          handleStatusChange(order.id, "payment_status", e.target.value)
                        }
                        className="text-xs font-semibold border border-[#e5ded7] rounded-full px-3 py-1.5 bg-[#faf8f6]"
                      >
                        <option value="Belum Bayar">Belum Bayar</option>
                        <option value="Lunas">Lunas</option>
                      </select>

                      <select
                        value={order.order_status}
                        onChange={(e) =>
                          handleStatusChange(order.id, "order_status", e.target.value)
                        }
                        className="text-xs font-semibold border border-[#e5ded7] rounded-full px-3 py-1.5 bg-[#faf8f6]"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Dirangkai">Dirangkai</option>
                        <option value="Dikirim">Dikirim</option>
                        <option value="Selesai">Selesai</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1 text-[#6e6360]">
                      <p>
                        <strong>Jadwal Kirim:</strong> {order.delivery_date} ({order.delivery_time})
                      </p>
                      <p>
                        <strong>Alamat:</strong> {order.delivery_address}
                      </p>
                      <p>
                        <strong>Total & Metode:</strong> {formatRupiah(order.total_amount)} ({order.payment_method})
                      </p>
                    </div>

                    <div className="space-y-2">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="bg-[#faf8f6] p-3 rounded-xl border border-[#e5ded7] space-y-1"
                        >
                          <div className="font-semibold text-[#3d3533]">
                            Produk #{item.product_id} (x{item.quantity}) — Wrapping: {item.wrapping_color}
                          </div>
                          {item.greeting_card_text && (
                            <p className="italic text-[#6e6360]">
                              Detail / Ucapan: "{item.greeting_card_text}"
                            </p>
                          )}
                          {item.reference_image_url && (
                            <a
                              href={item.reference_image_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[#574d4b] underline font-medium"
                            >
                              Lihat Foto Referensi <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : activeTab === "catalog" ? (
          /* TAB 2: KELOLA KATALOG (CREATE, READ, UPDATE, DELETE) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              {/* Form Tambah Produk Baru */}
              <form
                onSubmit={handleCreateProduct}
                className="bg-white rounded-2xl p-6 border border-[#e5ded7] space-y-4"
              >
                <h2 className="font-kejora-serif text-2xl font-bold flex items-center gap-2">
                  <PlusCircle className="w-5 h-5 text-[#574d4b]" />
                  <span>Tambah Produk Baru</span>
                </h2>

                {/* CUSTOM DROPDOWN CRUD KATEGORI */}
                <div ref={categoryDropdownRef} className="relative">
                  <label className="block text-xs font-semibold mb-1.5">
                    Kategori
                  </label>

                  <button
                    type="button"
                    onClick={() => setDropdownOpen((prev) => !prev)}
                    className={`w-full flex items-center justify-between border rounded-xl px-3.5 py-2.5 text-sm bg-white transition ${
                      dropdownOpen
                        ? "border-[#574d4b] ring-2 ring-[#574d4b]/10"
                        : "border-[#e5ded7] hover:border-[#574d4b]"
                    }`}
                  >
                    <span
                      className={
                        selectedCategoryObj
                          ? "text-[#3d3533] font-medium"
                          : "text-[#8c807c]"
                      }
                    >
                      {selectedCategoryObj
                        ? selectedCategoryObj.name
                        : "Pilih atau tambah kategori..."}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#574d4b] transition-transform duration-200 ${
                        dropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute left-0 right-0 mt-1.5 bg-white border border-[#e5ded7] rounded-2xl shadow-xl z-20 overflow-hidden">
                      <div className="max-h-56 overflow-y-auto divide-y divide-[#f2ede7]">
                        {categories.length === 0 ? (
                          <div className="px-4 py-3 text-xs text-[#8c807c] text-center">
                            Belum ada kategori. Tambahkan di bawah.
                          </div>
                        ) : (
                          categories.map((cat) => {
                            const isSelected =
                              String(cat.id) === String(prodCategoryId);
                            const isEditing = editingCatId === cat.id;

                            return (
                              <div
                                key={cat.id}
                                onClick={() => {
                                  if (!isEditing) {
                                    setProdCategoryId(String(cat.id));
                                    setDropdownOpen(false);
                                  }
                                }}
                                className={`px-3.5 py-2.5 flex items-center justify-between gap-2 text-sm transition ${
                                  isEditing
                                    ? "bg-[#faf8f6]"
                                    : isSelected
                                    ? "bg-[#f2ede7] font-semibold text-[#3d3533] cursor-pointer"
                                    : "hover:bg-[#faf8f6] text-[#3d3533] cursor-pointer"
                                }`}
                              >
                                {isEditing ? (
                                  <div
                                    onClick={(e) => e.stopPropagation()}
                                    className="flex-1 flex items-center gap-1.5"
                                  >
                                    <input
                                      type="text"
                                      value={editingCatName}
                                      onChange={(e) =>
                                        setEditingCatName(e.target.value)
                                      }
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                          e.preventDefault();
                                          handleUpdateCategory(cat.id);
                                        } else if (e.key === "Escape") {
                                          setEditingCatId(null);
                                        }
                                      }}
                                      autoFocus
                                      className="flex-1 border border-[#574d4b] rounded-lg px-2.5 py-1 text-xs bg-white focus:outline-none"
                                    />
                                    <button
                                      type="button"
                                      disabled={processingCategory}
                                      onClick={() => handleUpdateCategory(cat.id)}
                                      title="Simpan perubahan"
                                      className="p-1.5 rounded-lg bg-[#574d4b] text-white hover:bg-[#3d3533]"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingCatId(null)}
                                      title="Batal"
                                      className="p-1.5 rounded-lg text-[#8c807c] hover:bg-stone-200/70"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <>
                                    <span className="truncate flex-1">
                                      {cat.name}
                                    </span>
                                    <div
                                      onClick={(e) => e.stopPropagation()}
                                      className="flex items-center gap-1 shrink-0"
                                    >
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingCatId(cat.id);
                                          setEditingCatName(cat.name);
                                        }}
                                        title="Ubah nama kategori"
                                        className="p-1.5 rounded-lg text-[#574d4b] hover:bg-white transition"
                                      >
                                        <Pencil className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteCategory(cat)}
                                        title="Hapus kategori"
                                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>

                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="p-2.5 bg-[#faf8f6] border-t border-[#e5ded7] flex items-center gap-1.5"
                      >
                        <input
                          type="text"
                          placeholder="Tambah kategori baru..."
                          value={newCatName}
                          onChange={(e) => setNewCatName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddCategory();
                            }
                          }}
                          className="flex-1 bg-white border border-[#e5ded7] rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#574d4b]"
                        />
                        <button
                          type="button"
                          disabled={processingCategory || !newCatName.trim()}
                          onClick={handleAddCategory}
                          className="inline-flex items-center gap-1 bg-[#574d4b] hover:bg-[#3d3533] disabled:opacity-40 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Tambah</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Nama Produk</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Bouquet Marien Bag"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#574d4b]"
                  />
                </div>

                {/* Label Status Ketersediaan (Custom Ready / Tidak Ready / Lainnya) */}
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Label Status Kartu (Katalog Pelanggan)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Custom Ready / Tidak Ready / Pre-Order..."
                    value={prodBadge}
                    onChange={(e) => setProdBadge(e.target.value)}
                    className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#574d4b]"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {STATUS_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setProdBadge(preset)}
                        className={`text-[11px] px-2.5 py-1 rounded-full border transition ${
                          prodBadge === preset
                            ? "bg-[#574d4b] text-white border-[#574d4b]"
                            : "bg-[#faf8f6] text-[#574d4b] border-[#e5ded7] hover:bg-[#f2ede7]"
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Harga Dasar (Rp)</label>
                  <input
                    type="number"
                    required
                    placeholder="150000"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#574d4b]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Deskripsi</label>
                  <textarea
                    rows="2"
                    required
                    placeholder="Tuliskan detail ukuran, jenis bunga, atau kelengkapan..."
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    className="w-full border border-[#e5ded7] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#574d4b]"
                  />
                </div>

                {/* Area Upload Foto dengan Dropzone & Preview */}
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Foto Produk</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleSelectImage(e.target.files?.[0])}
                    className="hidden"
                  />

                  {prodImagePreview ? (
                    <div className="relative rounded-2xl overflow-hidden border border-[#e5ded7] bg-[#faf8f6]">
                      <img
                        src={prodImagePreview}
                        alt="Pratinjau produk"
                        className="w-full h-48 object-cover"
                      />
                      <div className="p-3 bg-white border-t border-[#e5ded7] flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#3d3533] truncate">
                            {prodImage?.name}
                          </p>
                          <p className="text-[11px] text-[#8c807c]">
                            {prodImage ? `${(prodImage.size / 1024).toFixed(0)} KB` : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-[#f2ede7] text-[#3d3533] hover:bg-[#e5ded7] transition"
                          >
                            <ImagePlus className="w-3.5 h-3.5" />
                            <span>Ganti</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleClearImage}
                            title="Hapus foto"
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition ${
                        isDragging
                          ? "border-[#574d4b] bg-[#f2ede7]"
                          : "border-[#d6cdc4] bg-[#faf8f6] hover:bg-[#f2ede7]/60 hover:border-[#574d4b]"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-white border border-[#e5ded7] flex items-center justify-center mx-auto mb-2.5 text-[#574d4b]">
                        <UploadCloud className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-semibold text-[#3d3533]">
                        Klik untuk pilih foto atau seret gambar ke sini
                      </p>
                      <p className="text-[11px] text-[#8c807c] mt-1">
                        Format JPG, PNG, atau WEBP
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={savingProduct}
                  className="w-full bg-[#574d4b] hover:bg-[#3d3533] disabled:opacity-50 text-white font-semibold py-2.5 rounded-full text-sm transition"
                >
                  {savingProduct ? "Mengunggah ke Cloudinary..." : "Tambahkan ke Katalog"}
                </button>
              </form>
            </div>

            {/* DAFTAR PRODUK AKTIF DI KATALOG (CRUD + UBAH STATUS LANGSUNG) */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h2 className="font-kejora-serif text-2xl font-bold">
                  Produk Aktif di Katalog
                </h2>
                <span className="text-xs text-[#8c807c]">
                  Klik label status untuk ubah cepat • Klik Edit untuk detail
                </span>
              </div>

              {products.length === 0 ? (
                <div className="bg-white rounded-2xl p-10 text-center border border-[#e5ded7] text-sm text-[#8c807c]">
                  Belum ada produk di katalog. Tambahkan produk pertama di formulir sebelah kiri.
                </div>
              ) : (
                products.map((prod) => {
                  const isEditingThis = editingProductId === prod.id;
                  const currentBadge = prod.badge_text || "Custom Ready";
                  const unavailable = isUnavailableBadge(currentBadge);
                  const isBadgeMenuOpen = badgeMenuProductId === prod.id;

                  return (
                    <div
                      key={prod.id}
                      className="bg-white rounded-2xl p-4 border border-[#e5ded7] transition"
                    >
                      {isEditingThis ? (
                        /* MODE EDIT PRODUK (UPDATE) */
                        <form
                          onSubmit={(e) => handleUpdateProduct(e, prod.id)}
                          className="space-y-3.5"
                        >
                          <div className="flex items-center justify-between pb-2 border-b border-[#f2ede7]">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#574d4b]">
                              Edit Produk Katalog
                            </span>
                            <button
                              type="button"
                              onClick={cancelEditProduct}
                              className="text-xs text-[#8c807c] hover:text-[#3d3533] inline-flex items-center gap-1"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Batal</span>
                            </button>
                          </div>

                          <div className="flex flex-col sm:flex-row gap-4">
                            <div className="shrink-0">
                              <img
                                src={editImagePreview || prod.image_url}
                                alt={editName}
                                className="w-24 h-24 rounded-xl object-cover bg-[#f2ede7] border border-[#e5ded7]"
                              />
                              <label className="mt-1.5 inline-flex items-center justify-center gap-1 w-24 text-[11px] font-medium py-1 rounded-lg bg-[#f2ede7] hover:bg-[#e5ded7] text-[#3d3533] cursor-pointer transition">
                                <ImagePlus className="w-3 h-3" />
                                <span>Ganti Foto</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) =>
                                    handleSelectEditImage(e.target.files?.[0])
                                  }
                                />
                              </label>
                            </div>

                            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[11px] font-semibold mb-1">
                                  Nama Produk
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={editName}
                                  onChange={(e) => setEditName(e.target.value)}
                                  className="w-full border border-[#e5ded7] rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-[#574d4b]"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold mb-1">
                                  Kategori
                                </label>
                                <select
                                  value={editCategoryId}
                                  onChange={(e) => setEditCategoryId(e.target.value)}
                                  className="w-full border border-[#e5ded7] rounded-xl px-3 py-1.5 text-xs bg-white focus:outline-none focus:border-[#574d4b]"
                                >
                                  {categories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                      {c.name}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold mb-1">
                                  Harga Dasar (Rp)
                                </label>
                                <input
                                  type="number"
                                  required
                                  value={editPrice}
                                  onChange={(e) => setEditPrice(e.target.value)}
                                  className="w-full border border-[#e5ded7] rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-[#574d4b]"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold mb-1">
                                  Status Kartu (Custom Ready / Tidak Ready / dll)
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={editBadge}
                                  onChange={(e) => setEditBadge(e.target.value)}
                                  placeholder="Custom Ready / Tidak Ready..."
                                  className="w-full border border-[#574d4b] rounded-xl px-3 py-1.5 text-xs focus:outline-none"
                                />
                              </div>

                              <div className="sm:col-span-2 flex flex-wrap gap-1.5">
                                {STATUS_PRESETS.map((preset) => (
                                  <button
                                    key={preset}
                                    type="button"
                                    onClick={() => setEditBadge(preset)}
                                    className={`text-[11px] px-2.5 py-0.5 rounded-full border transition ${
                                      editBadge === preset
                                        ? "bg-[#574d4b] text-white border-[#574d4b]"
                                        : "bg-[#faf8f6] text-[#574d4b] border-[#e5ded7] hover:bg-[#f2ede7]"
                                    }`}
                                  >
                                    {preset}
                                  </button>
                                ))}
                              </div>

                              <div className="sm:col-span-2">
                                <label className="block text-[11px] font-semibold mb-1">
                                  Deskripsi
                                </label>
                                <textarea
                                  rows="2"
                                  required
                                  value={editDesc}
                                  onChange={(e) => setEditDesc(e.target.value)}
                                  className="w-full border border-[#e5ded7] rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-[#574d4b]"
                                />
                              </div>
                            </div>
                          </div>

                          <div className="flex justify-end gap-2 pt-2 border-t border-[#f2ede7]">
                            <button
                              type="button"
                              onClick={cancelEditProduct}
                              className="px-4 py-1.5 rounded-full text-xs font-medium border border-[#e5ded7] text-[#6e6360] hover:bg-[#faf8f6]"
                            >
                              Batal
                            </button>
                            <button
                              type="submit"
                              disabled={updatingProduct}
                              className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#574d4b] hover:bg-[#3d3533] disabled:opacity-50 text-white transition"
                            >
                              {updatingProduct ? "Menyimpan..." : "Simpan Perubahan"}
                            </button>
                          </div>
                        </form>
                      ) : (
                        /* MODE TAMPIL PRODUK (READ + QUICK STATUS DROPDOWN + EDIT & DELETE) */
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <img
                              src={prod.image_url}
                              alt={prod.name}
                              className="w-16 h-16 rounded-xl object-cover bg-[#f2ede7] shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                                <h3 className="font-semibold text-sm text-[#3d3533] capitalize truncate">
                                  {prod.name}
                                </h3>

                                {/* TOMBOL PILL STATUS INTERAKTIF (UBAH LANGSUNG DI SINI) */}
                                <div data-badge-menu className="relative inline-block">
                                  <button
                                    type="button"
                                    disabled={savingBadgeId === prod.id}
                                    onClick={() => {
                                      if (isBadgeMenuOpen) {
                                        setBadgeMenuProductId(null);
                                      } else {
                                        setBadgeMenuProductId(prod.id);
                                        setCustomQuickBadge(currentBadge);
                                      }
                                    }}
                                    title="Klik untuk mengubah status ketersediaan bunga"
                                    className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border transition cursor-pointer ${
                                      unavailable
                                        ? "bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
                                        : "bg-[#f2ede7] text-[#574d4b] border-[#e5ded7] hover:border-[#574d4b]"
                                    }`}
                                  >
                                    <span>
                                      {savingBadgeId === prod.id
                                        ? "Menyimpan..."
                                        : currentBadge}
                                    </span>
                                    <ChevronDown className="w-3 h-3" />
                                  </button>

                                  {isBadgeMenuOpen && (
                                    <div className="absolute left-0 mt-1.5 w-52 bg-white border border-[#e5ded7] rounded-2xl shadow-xl z-20 p-2 space-y-1">
                                      <span className="block px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#8c807c] font-semibold">
                                        Ubah Status Bunga
                                      </span>
                                      {STATUS_PRESETS.map((preset) => {
                                        const isCurrent = currentBadge === preset;
                                        const presetUnavailable =
                                          isUnavailableBadge(preset);
                                        return (
                                          <button
                                            key={preset}
                                            type="button"
                                            onClick={() =>
                                              handleQuickBadgeUpdate(prod.id, preset)
                                            }
                                            className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition ${
                                              isCurrent
                                                ? "bg-[#f2ede7] font-semibold text-[#3d3533]"
                                                : presetUnavailable
                                                ? "text-red-700 hover:bg-red-50"
                                                : "text-[#3d3533] hover:bg-[#faf8f6]"
                                            }`}
                                          >
                                            <span>{preset}</span>
                                            {isCurrent && (
                                              <Check className="w-3.5 h-3.5 text-[#574d4b]" />
                                            )}
                                          </button>
                                        );
                                      })}

                                      <div className="pt-1.5 mt-1 border-t border-[#f2ede7] flex items-center gap-1">
                                        <input
                                          type="text"
                                          placeholder="Status lain..."
                                          value={customQuickBadge}
                                          onChange={(e) =>
                                            setCustomQuickBadge(e.target.value)
                                          }
                                          onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                              e.preventDefault();
                                              handleQuickBadgeUpdate(
                                                prod.id,
                                                customQuickBadge
                                              );
                                            }
                                          }}
                                          className="flex-1 min-w-0 bg-[#faf8f6] border border-[#e5ded7] rounded-lg px-2 py-1 text-[11px] focus:outline-none focus:border-[#574d4b]"
                                        />
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleQuickBadgeUpdate(
                                              prod.id,
                                              customQuickBadge
                                            )
                                          }
                                          className="bg-[#574d4b] hover:bg-[#3d3533] text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg transition shrink-0"
                                        >
                                          OK
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>

                                <span className="text-[10px] text-[#8c807c] bg-[#faf8f6] px-2 py-0.5 rounded-full border border-[#e5ded7]">
                                  {getCategoryName(prod.category_id)}
                                </span>
                              </div>
                              <p className="text-xs text-[#8c807c] line-clamp-1">
                                {prod.description}
                              </p>
                              <span className="text-xs font-bold text-[#574d4b] mt-1 block">
                                {formatRupiah(prod.base_price)}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditProduct(prod)}
                              title="Edit Produk & Status"
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#574d4b] hover:bg-[#f2ede7] px-2.5 py-2 rounded-xl transition"
                            >
                              <Pencil className="w-4 h-4" />
                              <span className="hidden sm:inline">Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(prod.id)}
                              title="Hapus Produk"
                              className="text-red-500 hover:bg-red-50 p-2 rounded-xl transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          /* TAB 3: KELOLA OPSI REQUEST BUKET CUSTOM */
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#e5ded7]">
              <div>
                <h2 className="font-kejora-serif text-2xl font-bold text-[#3d3533]">
                  Kelola Opsi Request Buket Custom
                </h2>
                <p className="text-xs text-[#8c807c] mt-0.5">
                  Setiap penambahan, perubahan, atau penghapusan langsung tersimpan dan tampil pada pop-up Request Buket pelanggan.
                </p>
              </div>

              <div className="flex items-center gap-3">
                {savingOptions && (
                  <span className="text-xs text-[#8c807c]">Menyimpan...</span>
                )}
                {optionsSavedBanner && !savingOptions && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
                    <Check className="w-3.5 h-3.5" />
                    <span>Tersimpan</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleResetDefaultOptions}
                  disabled={savingOptions}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#574d4b] hover:bg-[#f2ede7] border border-[#e5ded7] px-3.5 py-2 rounded-full transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Default</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* KARTU 1: JENIS BUNGA */}
              <div className="bg-white rounded-2xl p-6 border border-[#e5ded7] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-kejora-serif text-xl font-bold flex items-center gap-2">
                    <Flower2 className="w-5 h-5 text-[#574d4b]" />
                    <span>1. Jenis Bunga ({requestOptions.flowers.length})</span>
                  </h3>
                </div>

                {/* Form Tambah Bunga */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Nama bunga baru (misal: Anggrek)..."
                    value={newFlowerName}
                    onChange={(e) => setNewFlowerName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddFlower();
                      }
                    }}
                    className="flex-1 border border-[#e5ded7] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#574d4b]"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="+Biaya Rp (0)"
                    value={newFlowerExtra}
                    onChange={(e) => setNewFlowerExtra(e.target.value)}
                    className="w-full sm:w-32 border border-[#e5ded7] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#574d4b]"
                  />
                  <button
                    type="button"
                    disabled={savingOptions || !newFlowerName.trim()}
                    onClick={handleAddFlower}
                    className="inline-flex items-center justify-center gap-1 bg-[#574d4b] hover:bg-[#3d3533] disabled:opacity-40 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah</span>
                  </button>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-[#f2ede7] border border-[#f2ede7] rounded-xl">
                  {requestOptions.flowers.map((flower, idx) => (
                    <div
                      key={idx}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-[#faf8f6]"
                    >
                      {editFlowerIdx === idx ? (
                        <div className="flex-1 flex flex-wrap items-center gap-1.5">
                          <input
                            type="text"
                            value={editFlowerName}
                            onChange={(e) => setEditFlowerName(e.target.value)}
                            className="flex-1 min-w-[120px] border border-[#574d4b] rounded-lg px-2.5 py-1 text-xs bg-white"
                          />
                          <input
                            type="number"
                            min="0"
                            value={editFlowerExtra}
                            onChange={(e) => setEditFlowerExtra(e.target.value)}
                            className="w-24 border border-[#574d4b] rounded-lg px-2 py-1 text-xs bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveEditFlower(idx)}
                            className="p-1.5 rounded-lg bg-[#574d4b] text-white"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditFlowerIdx(null)}
                            className="p-1.5 rounded-lg text-[#8c807c] hover:bg-stone-200/60"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="min-w-0">
                            <span className="font-medium text-[#3d3533]">
                              {flower.name}
                            </span>
                            {flower.extra > 0 && (
                              <span className="ml-2 text-[10px] bg-[#f2ede7] text-[#574d4b] px-2 py-0.5 rounded-full">
                                +{formatRupiah(flower.extra)}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditFlowerIdx(idx);
                                setEditFlowerName(flower.name);
                                setEditFlowerExtra(String(flower.extra || 0));
                              }}
                              className="p-1.5 rounded-lg text-[#574d4b] hover:bg-[#f2ede7]"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteFlower(idx)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* KARTU 2: JENIS KERTAS WRAPPING */}
              <div className="bg-white rounded-2xl p-6 border border-[#e5ded7] space-y-4">
                <h3 className="font-kejora-serif text-xl font-bold flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#574d4b]" />
                  <span>
                    2. Jenis Kertas Wrapping ({requestOptions.paper_types.length})
                  </span>
                </h3>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Nama jenis kertas baru..."
                    value={newPaperType}
                    onChange={(e) => setNewPaperType(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddPaperType();
                      }
                    }}
                    className="flex-1 border border-[#e5ded7] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#574d4b]"
                  />
                  <button
                    type="button"
                    disabled={savingOptions || !newPaperType.trim()}
                    onClick={handleAddPaperType}
                    className="inline-flex items-center gap-1 bg-[#574d4b] hover:bg-[#3d3533] disabled:opacity-40 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah</span>
                  </button>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-[#f2ede7] border border-[#f2ede7] rounded-xl">
                  {requestOptions.paper_types.map((paper, idx) => (
                    <div
                      key={idx}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-[#faf8f6]"
                    >
                      {editPaperIdx === idx ? (
                        <div className="flex-1 flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editPaperName}
                            onChange={(e) => setEditPaperName(e.target.value)}
                            className="flex-1 border border-[#574d4b] rounded-lg px-2.5 py-1 text-xs bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveEditPaper(idx)}
                            className="p-1.5 rounded-lg bg-[#574d4b] text-white"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditPaperIdx(null)}
                            className="p-1.5 rounded-lg text-[#8c807c] hover:bg-stone-200/60"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="font-medium text-[#3d3533] truncate">
                            {paper}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditPaperIdx(idx);
                                setEditPaperName(paper);
                              }}
                              className="p-1.5 rounded-lg text-[#574d4b] hover:bg-[#f2ede7]"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePaper(idx)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* KARTU 3: WARNA KERTAS WRAPPING */}
              <div className="bg-white rounded-2xl p-6 border border-[#e5ded7] space-y-4">
                <h3 className="font-kejora-serif text-xl font-bold flex items-center gap-2">
                  <Palette className="w-5 h-5 text-[#574d4b]" />
                  <span>
                    3. Warna Kertas Wrapping ({requestOptions.paper_colors.length})
                  </span>
                </h3>

                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    title="Pilih sampel warna"
                    className="w-10 h-9 rounded-xl border border-[#e5ded7] cursor-pointer bg-white p-0.5 shrink-0"
                  />
                  <input
                    type="text"
                    placeholder="Nama warna baru (misal: Rose Gold)..."
                    value={newColorName}
                    onChange={(e) => setNewColorName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddColor();
                      }
                    }}
                    className="flex-1 border border-[#e5ded7] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#574d4b]"
                  />
                  <button
                    type="button"
                    disabled={savingOptions || !newColorName.trim()}
                    onClick={handleAddColor}
                    className="inline-flex items-center gap-1 bg-[#574d4b] hover:bg-[#3d3533] disabled:opacity-40 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah</span>
                  </button>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-[#f2ede7] border border-[#f2ede7] rounded-xl">
                  {requestOptions.paper_colors.map((color, idx) => (
                    <div
                      key={idx}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-[#faf8f6]"
                    >
                      {editColorIdx === idx ? (
                        <div className="flex-1 flex items-center gap-1.5">
                          <input
                            type="color"
                            value={editColorHex}
                            onChange={(e) => setEditColorHex(e.target.value)}
                            className="w-8 h-7 rounded-lg border border-[#574d4b] cursor-pointer p-0.5 shrink-0"
                          />
                          <input
                            type="text"
                            value={editColorName}
                            onChange={(e) => setEditColorName(e.target.value)}
                            className="flex-1 border border-[#574d4b] rounded-lg px-2.5 py-1 text-xs bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveEditColor(idx)}
                            className="p-1.5 rounded-lg bg-[#574d4b] text-white"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditColorIdx(null)}
                            className="p-1.5 rounded-lg text-[#8c807c] hover:bg-stone-200/60"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: color.hex }}
                            />
                            <span className="font-medium text-[#3d3533] truncate">
                              {color.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditColorIdx(idx);
                                setEditColorName(color.name);
                                setEditColorHex(color.hex);
                              }}
                              className="p-1.5 rounded-lg text-[#574d4b] hover:bg-[#f2ede7]"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteColor(idx)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* KARTU 4: UKURAN BUKET & AKSESORIS */}
              <div className="space-y-6">
                {/* Ukuran Buket */}
                <div className="bg-white rounded-2xl p-6 border border-[#e5ded7] space-y-4">
                  <h3 className="font-kejora-serif text-xl font-bold flex items-center gap-2">
                    <Ruler className="w-5 h-5 text-[#574d4b]" />
                    <span>4. Paket Ukuran Buket ({requestOptions.sizes.length})</span>
                  </h3>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="Label (misal: Jumbo 30 Tangkai)..."
                      value={newSizeLabel}
                      onChange={(e) => setNewSizeLabel(e.target.value)}
                      className="flex-1 border border-[#e5ded7] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#574d4b]"
                    />
                    <input
                      type="number"
                      min="0"
                      placeholder="Harga Rp"
                      value={newSizePrice}
                      onChange={(e) => setNewSizePrice(e.target.value)}
                      className="w-full sm:w-32 border border-[#e5ded7] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#574d4b]"
                    />
                    <button
                      type="button"
                      disabled={
                        savingOptions ||
                        !newSizeLabel.trim() ||
                        Number(newSizePrice) <= 0
                      }
                      onClick={handleAddSize}
                      className="inline-flex items-center justify-center gap-1 bg-[#574d4b] hover:bg-[#3d3533] disabled:opacity-40 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah</span>
                    </button>
                  </div>

                  <div className="divide-y divide-[#f2ede7] border border-[#f2ede7] rounded-xl">
                    {requestOptions.sizes.map((size, idx) => (
                      <div
                        key={size.id || idx}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-[#faf8f6]"
                      >
                        {editSizeIdx === idx ? (
                          <div className="flex-1 flex flex-wrap items-center gap-1.5">
                            <input
                              type="text"
                              value={editSizeLabel}
                              onChange={(e) => setEditSizeLabel(e.target.value)}
                              className="flex-1 min-w-[120px] border border-[#574d4b] rounded-lg px-2.5 py-1 text-xs bg-white"
                            />
                            <input
                              type="number"
                              min="0"
                              value={editSizePrice}
                              onChange={(e) => setEditSizePrice(e.target.value)}
                              className="w-24 border border-[#574d4b] rounded-lg px-2 py-1 text-xs bg-white"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveEditSize(idx)}
                              className="p-1.5 rounded-lg bg-[#574d4b] text-white"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditSizeIdx(null)}
                              className="p-1.5 rounded-lg text-[#8c807c] hover:bg-stone-200/60"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className="min-w-0">
                              <span className="font-medium text-[#3d3533]">
                                {size.label}
                              </span>
                              <span className="ml-2 font-bold text-[#574d4b]">
                                {formatRupiah(size.price)}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditSizeIdx(idx);
                                  setEditSizeLabel(size.label);
                                  setEditSizePrice(String(size.price));
                                }}
                                className="p-1.5 rounded-lg text-[#574d4b] hover:bg-[#f2ede7]"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSize(idx)}
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Aksesoris Tambahan */}
                <div className="bg-white rounded-2xl p-6 border border-[#e5ded7] space-y-4">
                  <h3 className="font-kejora-serif text-xl font-bold flex items-center gap-2">
                    <Gift className="w-5 h-5 text-[#574d4b]" />
                    <span>
                      5. Aksesoris Tambahan ({requestOptions.addons.length})
                    </span>
                  </h3>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="Nama aksesoris (misal: Cokelat)..."
                      value={newAddonName}
                      onChange={(e) => setNewAddonName(e.target.value)}
                      className="flex-1 border border-[#e5ded7] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#574d4b]"
                    />
                    <input
                      type="number"
                      min="0"
                      placeholder="Harga Rp (0)"
                      value={newAddonPrice}
                      onChange={(e) => setNewAddonPrice(e.target.value)}
                      className="w-full sm:w-32 border border-[#e5ded7] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#574d4b]"
                    />
                    <button
                      type="button"
                      disabled={savingOptions || !newAddonName.trim()}
                      onClick={handleAddAddon}
                      className="inline-flex items-center justify-center gap-1 bg-[#574d4b] hover:bg-[#3d3533] disabled:opacity-40 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah</span>
                    </button>
                  </div>

                  <div className="divide-y divide-[#f2ede7] border border-[#f2ede7] rounded-xl">
                    {requestOptions.addons.map((addon, idx) => (
                      <div
                        key={idx}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-[#faf8f6]"
                      >
                        {editAddonIdx === idx ? (
                          <div className="flex-1 flex flex-wrap items-center gap-1.5">
                            <input
                              type="text"
                              value={editAddonName}
                              onChange={(e) => setEditAddonName(e.target.value)}
                              className="flex-1 min-w-[120px] border border-[#574d4b] rounded-lg px-2.5 py-1 text-xs bg-white"
                            />
                            <input
                              type="number"
                              min="0"
                              value={editAddonPrice}
                              onChange={(e) => setEditAddonPrice(e.target.value)}
                              className="w-24 border border-[#574d4b] rounded-lg px-2 py-1 text-xs bg-white"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveEditAddon(idx)}
                              className="p-1.5 rounded-lg bg-[#574d4b] text-white"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditAddonIdx(null)}
                              className="p-1.5 rounded-lg text-[#8c807c] hover:bg-stone-200/60"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className="min-w-0">
                              <span className="font-medium text-[#3d3533]">
                                {addon.name}
                              </span>
                              <span className="ml-2 text-[10px] bg-[#f2ede7] text-[#574d4b] px-2 py-0.5 rounded-full">
                                {addon.price > 0
                                  ? `+${formatRupiah(addon.price)}`
                                  : "Gratis"}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditAddonIdx(idx);
                                  setEditAddonName(addon.name);
                                  setEditAddonPrice(String(addon.price || 0));
                                }}
                                className="p-1.5 rounded-lg text-[#574d4b] hover:bg-[#f2ede7]"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteAddon(idx)}
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}