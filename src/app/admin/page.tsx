"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  Lock,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  CategoryName,
  Order,
  OrderStatus,
  Product,
  StoreSettings,
} from "@/types/store";
import {
  buildWhatsAppUrl,
  CATEGORY_LIST,
  formatLKR,
  hasCustomProductPhoto,
  isStorefrontVisible,
} from "@/lib/categories";
import { ARTWORK_KEYS, getArtworkDataUri } from "@/lib/artwork";
import { ProductVisual } from "@/components/ProductVisual";
import { compressImageToWebP, formatBytes } from "@/lib/image-compress";

const EMPTY_PRODUCT: Product = {
  id: "",
  code: "",
  name: "",
  price: 850,
  originalPrice: null,
  category: "Home & Kitchen",
  featured: false,
  iconKey: "sparkles",
  imageUrl: "",
  inStock: true,
  badge: "",
  description: "",
};

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  pending:
    "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  confirmed:
    "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300",
  dispatched:
    "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300",
  delivered:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  cancelled:
    "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
};

export default function AdminDashboardPage() {
  const [adminPass, setAdminPass] = useState("");
  const [loginInput, setLoginInput] = useState("");
  const [isAuthed, setIsAuthed] = useState(false);
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState<
    "products" | "orders" | "settings"
  >("products");

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettings] = useState<
    StoreSettings & { storageMode?: "supabase" | "local" }
  >({
    whatsappNumber: "",
    announcementText: "",
    deliveryNotice: "",
    freeDeliveryThreshold: 5000,
    storageMode: "local",
  });

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Product Filters
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState<"All" | CategoryName>("All");
  const [visFilter, setVisFilter] = useState<"all" | "visible" | "hidden">(
    "all"
  );
  const [pageLimit, setPageLimit] = useState(30);

  // Add/Edit Product Modal
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [optimizeState, setOptimizeState] = useState<{
    running: boolean;
    done: number;
    total: number;
    savedBytes: number;
    currentName: string;
  }>({
    running: false,
    done: 0,
    total: 0,
    savedBytes: 0,
    currentName: "",
  });

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  const fetchAllAdminData = useCallback(async (password: string) => {
    setLoading(true);
    try {
      const headers = { "x-admin-password": password };
      const [prodRes, ordRes, setRes] = await Promise.all([
        fetch("/api/products?includeHidden=true", { headers }),
        fetch("/api/orders", { headers }),
        fetch("/api/settings"),
      ]);

      if (ordRes.status === 401) {
        setIsAuthed(false);
        return;
      }

      if (prodRes.ok) {
        const d = await prodRes.json();
        setProducts(d.products || []);
      }
      if (ordRes.ok) {
        const d = await ordRes.json();
        setOrders(d.orders || []);
      }
      if (setRes.ok) {
        const d = await setRes.json();
        if (d.settings) setSettings(d.settings);
      }
      setIsAuthed(true);
    } catch {
      showToast("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("lv-admin-pass");
      if (saved) {
        setAdminPass(saved);
        fetchAllAdminData(saved);
      }
    } catch {
      // ignore
    }
  }, [fetchAllAdminData]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: loginInput }),
    });
    if (res.ok) {
      setAdminPass(loginInput);
      try {
        sessionStorage.setItem("lv-admin-pass", loginInput);
      } catch {
        // ignore
      }
      await fetchAllAdminData(loginInput);
    } else {
      const data = await res.json().catch(() => null);
      setAuthError(data?.error || "Incorrect password. Please try again.");
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" }).catch(() => {});
    setIsAuthed(false);
    setAdminPass("");
    try {
      sessionStorage.removeItem("lv-admin-pass");
    } catch {
      // ignore
    }
  }

  async function handlePhotoUpload(file: File) {
    if (!editingProduct) return;
    setUploadingPhoto(true);
    try {
      let fileToUpload = file;
      let savingsLabel = "";
      try {
        const compressed = await compressImageToWebP(
          file,
          editingProduct.code || file.name,
          1080,
          0.82
        );
        if (compressed.compressedBytes < file.size) {
          fileToUpload = compressed.file;
          savingsLabel = ` (${formatBytes(file.size)} → ${formatBytes(compressed.compressedBytes)})`;
        }
      } catch {
        // Fallback to original file if browser cannot decode/compress it
      }

      const formData = new FormData();
      formData.append("file", fileToUpload);

      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "x-admin-password": adminPass },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      setEditingProduct({
        ...editingProduct,
        imageUrl: data.url,
        hidden: editingProduct.hidden === true ? true : false,
      });
      showToast(`Photo uploaded${savingsLabel}!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleOptimizeExistingImages() {
    const targets = products.filter((p) => {
      const url = (p.imageUrl || "").toLowerCase();
      return (
        url.includes("supabase.co/storage") &&
        !url.endsWith(".webp")
      );
    });

    if (targets.length === 0) {
      showToast("All Supabase images are already optimized as WebP!");
      return;
    }

    if (
      !window.confirm(
        `Compress ${targets.length} large product images into crisp WebP (~100–150 KB each)? Your posters stay sharp and load much faster.`
      )
    ) {
      return;
    }

    setOptimizeState({
      running: true,
      done: 0,
      total: targets.length,
      savedBytes: 0,
      currentName: "",
    });

    let done = 0;
    let savedBytes = 0;
    let failed = 0;

    for (const product of targets) {
      setOptimizeState({
        running: true,
        done,
        total: targets.length,
        savedBytes,
        currentName: product.name,
      });

      try {
        const imgRes = await fetch(product.imageUrl || "", {
          mode: "cors",
          cache: "no-store",
        });
        if (!imgRes.ok) throw new Error("Fetch failed");
        const origBlob = await imgRes.blob();

        const compressed = await compressImageToWebP(
          origBlob,
          product.code,
          1080,
          0.82
        );

        // Only replace if meaningfully smaller
        if (compressed.compressedBytes < origBlob.size * 0.85) {
          const formData = new FormData();
          formData.append("file", compressed.file);

          const upRes = await fetch("/api/upload", {
            method: "POST",
            headers: { "x-admin-password": adminPass },
            body: formData,
          });
          const upData = await upRes.json();
          if (!upRes.ok || !upData.url) throw new Error("Upload failed");

          const patchRes = await fetch(
            `/api/products/${encodeURIComponent(product.id)}`,
            {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
                "x-admin-password": adminPass,
              },
              body: JSON.stringify({ imageUrl: upData.url }),
            }
          );
          if (!patchRes.ok) throw new Error("DB update failed");

          savedBytes += origBlob.size - compressed.compressedBytes;
          setProducts((prev) =>
            prev.map((p) =>
              p.id === product.id ? { ...p, imageUrl: upData.url } : p
            )
          );
        }
      } catch {
        failed += 1;
      }

      done += 1;
      setOptimizeState({
        running: true,
        done,
        total: targets.length,
        savedBytes,
        currentName: product.name,
      });
    }

    setOptimizeState({
      running: false,
      done,
      total: targets.length,
      savedBytes,
      currentName: "",
    });

    showToast(
      `Optimized ${done - failed}/${targets.length} images • Saved ${formatBytes(savedBytes)}!`
    );
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingProduct(true);

    try {
      const code =
        editingProduct.code.trim() ||
        `P${Math.floor(10000 + Math.random() * 89999)}`;
      const payload: Product = {
        ...editingProduct,
        id: editingProduct.id || code,
        code,
      };

      const res = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPass,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      setProducts((prev) => {
        const idx = prev.findIndex((p) => p.id === data.product.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = data.product;
          return next;
        }
        return [data.product, ...prev];
      });

      setEditingProduct(null);
      showToast(isNewProduct ? "Product added!" : "Product updated!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Error saving product");
    } finally {
      setSavingProduct(false);
    }
  }

  async function handleQuickToggle(
    product: Product,
    field: "featured" | "inStock"
  ) {
    const updatedVal = !product[field];
    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id ? { ...p, [field]: updatedVal } : p
      )
    );

    const res = await fetch(`/api/products/${encodeURIComponent(product.id)}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": adminPass,
      },
      body: JSON.stringify({ [field]: updatedVal }),
    });

    if (!res.ok) {
      showToast("Could not update product");
      fetchAllAdminData(adminPass);
    }
  }

  async function handleDeleteProduct(product: Product) {
    if (!window.confirm(`Delete "${product.name}" (${product.code})?`)) return;

    const res = await fetch(`/api/products/${encodeURIComponent(product.id)}`, {
      method: "DELETE",
      headers: { "x-admin-password": adminPass },
    });

    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      showToast("Product deleted");
    } else {
      showToast("Failed to delete product");
    }
  }

  async function handleUpdateOrderStatus(orderId: string, status: OrderStatus) {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": adminPass,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(`Order marked as ${status}`);
    }
  }

  async function handleDeleteOrder(orderId: string) {
    if (!window.confirm("Delete this order record?")) return;
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
      method: "DELETE",
      headers: { "x-admin-password": adminPass },
    });
    if (res.ok) {
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      showToast("Order deleted");
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": adminPass,
      },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      showToast("Store settings saved!");
    } else {
      showToast("Failed to save settings");
    }
  }

  async function handleSeedDatabase() {
    if (
      !window.confirm(
        "Sync/Seed all 378 default Livinova products into the active database?"
      )
    )
      return;

    setLoading(true);
    try {
      const res = await fetch("/api/admin/seed", {
        method: "POST",
        headers: { "x-admin-password": adminPass },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Seed failed");
      showToast(`Synced ${data.count} products (${data.mode} mode)!`);
      await fetchAllAdminData(adminPass);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Seed failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleVisibility(product: Product) {
    const currentlyVisible = isStorefrontVisible(product);
    const nextHidden = currentlyVisible; // if visible -> hide, if hidden -> show

    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id ? { ...p, hidden: nextHidden } : p
      )
    );

    const res = await fetch(`/api/products/${encodeURIComponent(product.id)}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": adminPass,
      },
      body: JSON.stringify({ hidden: nextHidden }),
    });

    if (res.ok) {
      showToast(
        nextHidden
          ? `"${product.name}" hidden from website`
          : `"${product.name}" is now visible on website`
      );
    } else {
      showToast("Could not update visibility");
      fetchAllAdminData(adminPass);
    }
  }

  const filteredProducts = useMemo(() => {
    const q = query.toLowerCase().trim();
    return products.filter((p) => {
      if (catFilter !== "All" && p.category !== catFilter) return false;
      const visible = isStorefrontVisible(p);
      if (visFilter === "visible" && !visible) return false;
      if (visFilter === "hidden" && visible) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.code.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [products, query, catFilter, visFilter]);

  const visibleCount = useMemo(
    () => products.filter(isStorefrontVisible).length,
    [products]
  );
  const hiddenCount = products.length - visibleCount;

  const totalOrderRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== "cancelled")
        .reduce((acc, o) => acc + o.totalAmount, 0),
    [orders]
  );

  // Login Screen
  if (!isAuthed) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#121211] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1B1A18] border border-stone-200 dark:border-stone-800 p-7 sm:p-8 shadow-xl space-y-6"
        >
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-indigo-600"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Store</span>
            </Link>
            <span className="font-display text-lg font-extrabold">
              Livi<span className="text-indigo-600">nova</span>
            </span>
          </div>

          <div className="space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-orange-600 dark:text-amber-300 grid place-items-center">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
              Store Admin Portal
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Sign in to add or edit products, upload photos, manage orders, and
              configure WhatsApp checkout.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Admin Password
              </label>
              <input
                type="password"
                required
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
                placeholder="Enter admin password..."
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {authError && (
              <p className="text-xs font-semibold text-rose-500">{authError}</p>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-3.5 text-sm shadow-lg shadow-indigo-600/25 transition-colors"
            >
              Unlock Admin Dashboard
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#121211]">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2.5 text-xs font-bold shadow-xl"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-white/95 dark:bg-[#1B1A18]/95 border-b border-stone-200 dark:border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
              Livi<span className="text-orange-600 dark:text-amber-400">nova</span>{" "}
              <span className="text-xs font-bold rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-2.5 py-0.5 ml-1">
                Admin
              </span>
            </span>

            <span
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                settings.storageMode === "supabase"
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                  : "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
              }`}
            >
              <Database className="w-3 h-3" />
              {settings.storageMode === "supabase"
                ? "Supabase Cloud DB"
                : "Local Storage Mode"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchAllAdminData(adminPass)}
              title="Refresh data"
              className="p-2 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-1.5 text-xs font-bold hover:border-indigo-500 transition-colors"
            >
              <span>View Storefront</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="p-2 rounded-full text-slate-500 hover:text-rose-500"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
        {/* KPI Overview Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-3xl bg-white dark:bg-[#131735] border border-slate-200/80 dark:border-slate-800 p-5">
            <p className="text-xs font-bold text-slate-400 uppercase">
              Total Products
            </p>
            <p className="font-display text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              {products.length}
            </p>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#131735] border border-slate-200/80 dark:border-slate-800 p-5">
            <p className="text-xs font-bold text-slate-400 uppercase">
              Featured Top Picks
            </p>
            <p className="font-display text-3xl font-extrabold text-amber-500 mt-1">
              {products.filter((p) => p.featured).length}
            </p>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#131735] border border-slate-200/80 dark:border-slate-800 p-5">
            <p className="text-xs font-bold text-slate-400 uppercase">
              Custom Photos
            </p>
            <p className="font-display text-3xl font-extrabold text-orange-600 dark:text-amber-400 mt-1">
              {products.filter((p) => Boolean(p.imageUrl)).length}
            </p>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#131735] border border-slate-200/80 dark:border-slate-800 p-5">
            <p className="text-xs font-bold text-slate-400 uppercase">
              Orders ({orders.length})
            </p>
            <p className="font-display text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">
              {formatLKR(totalOrderRevenue)}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full bg-white dark:bg-[#131735] border border-slate-200 dark:border-slate-800 p-1">
            {[
              { id: "products", label: "Products", icon: Package },
              {
                id: "orders",
                label: `Orders (${orders.length})`,
                icon: ShoppingBag,
              },
              { id: "settings", label: "Settings & DB", icon: Settings },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() =>
                    setActiveTab(
                      tab.id as "products" | "orders" | "settings"
                    )
                  }
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-colors ${
                    active
                      ? "bg-orange-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-indigo-600"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === "products" && (
            <button
              type="button"
              onClick={() => {
                setIsNewProduct(true);
                setEditingProduct({
                  ...EMPTY_PRODUCT,
                  code: `P${Math.floor(10000 + Math.random() * 89999)}`,
                });
              }}
              className="inline-flex items-center gap-2 rounded-full bg-orange-600 hover:bg-orange-500 text-white font-bold px-5 py-2.5 text-sm shadow-lg shadow-indigo-600/25 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Product</span>
            </button>
          )}
        </div>

        {/* TAB 1: PRODUCTS MANAGER */}
        {activeTab === "products" && (
          <div className="rounded-3xl bg-white dark:bg-[#131735] border border-slate-200 dark:border-slate-800 p-5 space-y-5 shadow-sm">
            {/* Search & Category Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPageLimit(30);
                  }}
                  placeholder="Search by product name or SKU code (e.g. P01652)..."
                  className="w-full rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <select
                value={catFilter}
                onChange={(e) => {
                  setCatFilter(e.target.value as "All" | CategoryName);
                  setPageLimit(30);
                }}
                className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold"
              >
                <option value="All">All Categories ({products.length})</option>
                {CATEGORY_LIST.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={visFilter}
                onChange={(e) => {
                  setVisFilter(e.target.value as "all" | "visible" | "hidden");
                  setPageLimit(30);
                }}
                className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold"
              >
                <option value="all">All Status ({products.length})</option>
                <option value="visible">Visible ({visibleCount})</option>
                <option value="hidden">Hidden ({hiddenCount})</option>
              </select>
            </div>

            {/* Product Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                    <th className="py-3 px-2">Product</th>
                    <th className="py-3 px-2">Category</th>
                    <th className="py-3 px-2">Price</th>
                    <th className="py-3 px-2 text-center">Top Pick</th>
                    <th className="py-3 px-2 text-center">Stock</th>
                    <th className="py-3 px-2 text-center">Visibility</th>
                    <th className="py-3 px-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-sm">
                  {filteredProducts.slice(0, pageLimit).map((prod) => {
                    const isVisible = isStorefrontVisible(prod);
                    const hasCustom = hasCustomProductPhoto(prod);
                    return (
                    <tr
                      key={prod.id}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors ${
                        !isVisible ? "opacity-65" : ""
                      }`}
                    >
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-3">
                          <ProductVisual
                            product={prod}
                            size="sm"
                            showBadges={false}
                            className="w-12 h-12 rounded-xl shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white truncate max-w-xs">
                              {prod.name}
                            </p>
                            <p className="text-xs font-mono text-slate-400">
                              {prod.code}
                              {hasCustom ? " • Custom Photo" : " • Default"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {prod.category}
                      </td>
                      <td className="py-3 px-2 font-display font-extrabold text-slate-900 dark:text-white">
                        {formatLKR(prod.price)}
                      </td>
                      <td className="py-3 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleQuickToggle(prod, "featured")}
                          title="Toggle Top Pick"
                          className={`p-1.5 rounded-full transition-colors ${
                            prod.featured
                              ? "bg-amber-100 text-amber-500 dark:bg-amber-950/80"
                              : "text-slate-300 hover:text-amber-400"
                          }`}
                        >
                          <Star
                            className={`w-4 h-4 ${
                              prod.featured ? "fill-current" : ""
                            }`}
                          />
                        </button>
                      </td>
                      <td className="py-3 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleQuickToggle(prod, "inStock")}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            prod.inStock
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                              : "bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300"
                          }`}
                        >
                          {prod.inStock ? "In Stock" : "Sold Out"}
                        </button>
                      </td>
                      <td className="py-3 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleVisibility(prod)}
                          title={
                            isVisible
                              ? "Click to hide from website"
                              : "Click to show on website"
                          }
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                            isVisible
                              ? "bg-teal-100 text-teal-800 hover:bg-teal-200 dark:bg-teal-950/70 dark:text-teal-300"
                              : "bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {isVisible ? (
                            <>
                              <Eye className="w-3 h-3" />
                              <span>Visible</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3 h-3" />
                              <span>Hidden</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="py-3 px-2 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setIsNewProduct(false);
                              setEditingProduct({ ...prod });
                            }}
                            className="p-2 rounded-full hover:bg-indigo-50 dark:hover:bg-indigo-950 text-orange-600 dark:text-amber-300"
                            title="Edit product & photo"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(prod)}
                            className="p-2 rounded-full hover:bg-rose-50 dark:hover:bg-rose-950 text-rose-500"
                            title="Delete product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredProducts.length > pageLimit && (
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setPageLimit((l) => l + 40)}
                  className="rounded-full border border-slate-300 dark:border-slate-700 px-5 py-2 text-xs font-bold hover:border-indigo-500"
                >
                  Load More ({filteredProducts.length - pageLimit} more)
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ORDERS MANAGER */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-3xl bg-white dark:bg-[#131735] border border-slate-200 dark:border-slate-800 py-16 px-6 text-center space-y-2">
                <ShoppingBag className="w-10 h-10 mx-auto text-slate-400" />
                <h3 className="font-display text-lg font-bold">
                  No orders recorded yet
                </h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Whenever a customer places a WhatsApp order from the cart
                  drawer, it will automatically appear here for tracking!
                </p>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-3xl bg-white dark:bg-[#131735] border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                          {order.orderNumber}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                            ORDER_STATUS_STYLES[order.status]
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleUpdateOrderStatus(
                            order.id,
                            e.target.value as OrderStatus
                          )
                        }
                        className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-bold"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="dispatched">Dispatched</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>

                      <a
                        href={buildWhatsAppUrl(
                          order.customerPhone,
                          `Hi ${order.customerName}! Regarding your Livinova order ${order.orderNumber} (${formatLKR(
                            order.totalAmount
                          )}):`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-3.5 py-1.5 text-xs font-bold"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(order.id)}
                        className="p-1.5 rounded-full text-slate-400 hover:text-rose-500"
                        title="Delete order"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                      <p className="font-bold text-slate-800 dark:text-slate-100">
                        {order.customerName} • {order.customerPhone}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {order.customerAddress}
                      </p>
                      {order.customerNotes && (
                        <p className="text-xs italic text-orange-600 dark:text-amber-300">
                          Note: {order.customerNotes}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1 bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-3">
                      {order.items.map((item, i) => (
                        <div
                          key={i}
                          className="flex justify-between text-xs font-medium"
                        >
                          <span>
                            {item.quantity} × {item.name} ({item.code})
                          </span>
                          <span className="font-bold">
                            {formatLKR(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                      <div className="border-t border-slate-200 dark:border-slate-800 pt-1.5 mt-1.5 flex justify-between font-display font-extrabold text-sm">
                        <span>Total</span>
                        <span className="text-orange-600 dark:text-amber-300">
                          {formatLKR(order.totalAmount)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: SETTINGS & DATABASE */}
        {activeTab === "settings" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleSaveSettings}
              className="lg:col-span-2 rounded-3xl bg-white dark:bg-[#131735] border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm"
            >
              <h2 className="font-display text-xl font-extrabold">
                Storefront &amp; WhatsApp Settings
              </h2>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  WhatsApp Order Number (International format, no +)
                </label>
                <input
                  type="text"
                  value={settings.whatsappNumber}
                  onChange={(e) =>
                    setSettings({ ...settings, whatsappNumber: e.target.value })
                  }
                  placeholder="e.g. 94771234567"
                  className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Customer WhatsApp orders will open a chat directly to this
                  number.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Top Announcement Banner Text
                </label>
                <input
                  type="text"
                  value={settings.announcementText}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      announcementText: e.target.value,
                    })
                  }
                  className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Cart Delivery Notice
                </label>
                <input
                  type="text"
                  value={settings.deliveryNotice}
                  onChange={(e) =>
                    setSettings({ ...settings, deliveryNotice: e.target.value })
                  }
                  className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Cart Progress Milestone (Rs.)
                </label>
                <input
                  type="number"
                  value={settings.freeDeliveryThreshold}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      freeDeliveryThreshold: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-orange-600 hover:bg-orange-500 text-white font-bold px-6 py-3 text-sm shadow-lg shadow-indigo-600/25"
              >
                <Save className="w-4 h-4" />
                <span>Save Store Settings</span>
              </button>
            </form>

            {/* Database Sync & Image Optimizer Cards */}
            <div className="space-y-6">
              <div className="rounded-3xl bg-white dark:bg-[#131735] border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
                <div className="w-11 h-11 rounded-2xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-300 grid place-items-center">
                  <ImagePlus className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-extrabold">
                  Image Size Optimizer
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Compresses large uploaded product photos (2+ MB JPEGs) into
                  sharp WebP (~100–150 KB each) right in your browser so mobile
                  shoppers load the store much faster.
                  <br />
                  <strong className="text-slate-900 dark:text-white">
                    {
                      products.filter((p) => {
                        const u = (p.imageUrl || "").toLowerCase();
                        return (
                          u.includes("supabase.co/storage") &&
                          !u.endsWith(".webp")
                        );
                      }).length
                    }{" "}
                    non-WebP image(s)
                  </strong>{" "}
                  ready to compress.
                </p>

                {optimizeState.running && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      <span>
                        {optimizeState.done}/{optimizeState.total} done
                      </span>
                      <span className="text-teal-600">
                        Saved {formatBytes(optimizeState.savedBytes)}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-teal-600 transition-all duration-300"
                        style={{
                          width: `${
                            optimizeState.total > 0
                              ? Math.round(
                                  (optimizeState.done / optimizeState.total) *
                                    100
                                )
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 truncate">
                      Compressing: {optimizeState.currentName}
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  disabled={optimizeState.running}
                  onClick={handleOptimizeExistingImages}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 hover:bg-teal-500 disabled:opacity-60 text-white font-extrabold px-5 py-3 text-xs shadow"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {optimizeState.running
                      ? "Optimizing..."
                      : "Compress All Uploaded Images"}
                  </span>
                </button>
              </div>

              <div className="rounded-3xl bg-white dark:bg-[#131735] border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-orange-600 dark:text-amber-300 grid place-items-center">
                  <Database className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-extrabold">
                  Database Connection
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Current Mode:{" "}
                  <strong className="text-slate-900 dark:text-white uppercase">
                    {settings.storageMode || "local"}
                  </strong>
                  . Only use the button below on a brand-new empty database —
                  running it again will overwrite your custom product edits.
                </p>

                <button
                  type="button"
                  onClick={handleSeedDatabase}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-amber-400 hover:bg-amber-300 text-stone-950 font-extrabold px-5 py-3 text-xs shadow"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Sync / Seed 378 Products</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ADD / EDIT PRODUCT MODAL */}
      <AnimatePresence>
        {editingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingProduct(null)}
              className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm"
            />

            <motion.form
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              onSubmit={handleSaveProduct}
              className="relative z-10 w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#131735] border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-extrabold">
                  {isNewProduct ? "Add New Product" : "Edit Product"}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 grid place-items-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Photo Preview + Upload */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 p-4">
                <ProductVisual
                  product={editingProduct}
                  size="md"
                  className="aspect-[4/3] w-full"
                />

                <div className="sm:col-span-2 space-y-2.5">
                  <label className="inline-flex items-center gap-2 cursor-pointer rounded-full bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold px-4 py-2.5 shadow-sm transition-colors">
                    {uploadingPhoto ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <span>
                      {uploadingPhoto ? "Uploading..." : "Upload Product Photo"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handlePhotoUpload(f);
                      }}
                    />
                  </label>

                  <div className="flex items-center gap-2">
                    <ImagePlus className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={editingProduct.imageUrl || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          imageUrl: e.target.value,
                        })
                      }
                      placeholder="Or paste image URL (leave empty for vector icon)"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs"
                    />
                  </div>

                  {editingProduct.imageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct({ ...editingProduct, imageUrl: "" })
                      }
                      className="text-[11px] font-bold text-rose-500 hover:underline"
                    >
                      Remove custom photo &amp; use vector artwork
                    </button>
                  )}
                </div>
              </div>

              {/* Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        name: e.target.value,
                      })
                    }
                    placeholder="e.g. Portable Wireless Blender"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    SKU Code
                  </label>
                  <input
                    type="text"
                    value={editingProduct.code}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        code: e.target.value,
                      })
                    }
                    placeholder="P09901"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Price (Rs.) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Compare Price (Rs.)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.originalPrice || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        originalPrice: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                    placeholder="Optional"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Category
                  </label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value as CategoryName,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm font-semibold"
                  >
                    {CATEGORY_LIST.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Fallback Icon Picker & Custom Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Fallback 3D Vector Icon
                  </label>
                  <div className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getArtworkDataUri(editingProduct.iconKey)}
                      alt=""
                      className="w-8 h-8 shrink-0"
                    />
                    <select
                      value={editingProduct.iconKey}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          iconKey: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-semibold"
                    >
                      {ARTWORK_KEYS.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Custom Badge Label
                  </label>
                  <input
                    type="text"
                    value={editingProduct.badge || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        badge: e.target.value,
                      })
                    }
                    placeholder="e.g. New Arrival, Hot Deal"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editingProduct.description || ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: e.target.value,
                    })
                  }
                  placeholder="Highlight key benefits, dimensions, or usage..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2 text-sm"
                />
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-bold">
                  <input
                    type="checkbox"
                    checked={editingProduct.featured}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        featured: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-brand-600 rounded"
                  />
                  <span>Featured Top Pick (Shows in Hero &amp; Top Picks)</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-bold">
                  <input
                    type="checkbox"
                    checked={editingProduct.inStock}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        inStock: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-mint rounded"
                  />
                  <span>In Stock</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-bold">
                  <input
                    type="checkbox"
                    checked={isStorefrontVisible(editingProduct)}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        hidden: !e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-teal-600 rounded"
                  />
                  <span>Visible on Website</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="rounded-full px-5 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="inline-flex items-center gap-2 rounded-full bg-orange-600 hover:bg-orange-500 text-white font-bold px-6 py-2.5 text-sm shadow-lg shadow-indigo-600/25"
                >
                  <Save className="w-4 h-4" />
                  <span>
                    {savingProduct ? "Saving..." : "Save Product"}
                  </span>
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
