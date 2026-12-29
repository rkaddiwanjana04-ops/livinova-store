"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import {
  ArrowUp,
  Check,
  Heart,
  Menu,
  MessageCircle,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  User,
  X,
} from "lucide-react";
import { CategoryName, Product, StoreSettings } from "@/types/store";
import {
  buildWhatsAppUrl,
  CATEGORY_LIST,
  formatLKR,
} from "@/lib/categories";
import { HeroSection } from "@/components/HeroSection";
import { FlashDealsSection } from "@/components/FlashDealsSection";
import { PocketFindsSection } from "@/components/PocketFindsSection";
import { BentoCategories } from "@/components/BentoCategories";
import { CategorySideDock } from "@/components/CategorySideDock";
import { ProductCard } from "@/components/ProductCard";
import { ProductModal } from "@/components/ProductModal";
import { CartDrawer } from "@/components/CartDrawer";
import { CommandSearchModal } from "@/components/CommandSearchModal";
import { SocialProofSection } from "@/components/SocialProofSection";
import { MobileBottomDock } from "@/components/MobileBottomDock";

interface StorefrontClientProps {
  initialProducts: Product[];
  initialSettings: StoreSettings;
}

const PRICE_FILTERS = [
  { label: "All", max: 999999 },
  { label: "Under Rs. 750", max: 750 },
  { label: "Under Rs. 1,000", max: 1000 },
  { label: "Under Rs. 2,000", max: 2000 },
];

export function StorefrontClient({
  initialProducts,
  initialSettings,
}: StorefrontClientProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [settings, setSettings] = useState<StoreSettings>(initialSettings);

  const { scrollYProgress } = useScroll();
  const scrollScaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const [selectedCategory, setSelectedCategory] = useState<
    "All" | CategoryName
  >("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"top" | "low" | "high" | "az">("top");
  const [onlyTopPicks, setOnlyTopPicks] = useState(false);
  const [onlyWishlist, setOnlyWishlist] = useState(false);
  const [budgetCap, setBudgetCap] = useState<number>(999999);
  const [visibleCount, setVisibleCount] = useState(25);

  const [cartMap, setCartMap] = useState<Record<string, number>>({});
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [isCommandSearchOpen, setIsCommandSearchOpen] = useState(false);
  const [activeModalProduct, setActiveModalProduct] = useState<Product | null>(
    null
  );
  const [isDark, setIsDark] = useState(false);
  const [cartBump, setCartBump] = useState(false);
  const [addedToast, setAddedToast] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const storeSectionRef = useRef<HTMLElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const productById = useMemo(
    () => Object.fromEntries(products.map((p) => [p.id, p])),
    [products]
  );

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    try {
      const savedCart = JSON.parse(localStorage.getItem("lv-cart") || "{}");
      if (savedCart && typeof savedCart === "object") {
        const valid: Record<string, number> = {};
        for (const k of Object.keys(savedCart)) {
          if (savedCart[k] > 0) valid[k] = Number(savedCart[k]);
        }
        setCartMap(valid);
      }
      const savedWish = JSON.parse(localStorage.getItem("lv-wishlist") || "[]");
      if (Array.isArray(savedWish)) setWishlist(savedWish);
    } catch {
      // ignore
    }

    fetch("/api/products", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.products?.length) setProducts(d.products);
      })
      .catch(() => {});

    fetch("/api/settings", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) setSettings(d.settings);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("lv-cart", JSON.stringify(cartMap));
    } catch {
      // ignore
    }
  }, [cartMap]);

  useEffect(() => {
    try {
      localStorage.setItem("lv-wishlist", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") ||
        (e.key === "/" &&
          document.activeElement?.tagName !== "INPUT" &&
          document.activeElement?.tagName !== "TEXTAREA")
      ) {
        e.preventDefault();
        setIsCommandSearchOpen(true);
      }
    }
    function handleScroll() {
      setShowScrollTop(window.scrollY > 550);
    }
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  function toggleTheme() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("lv-theme", next ? "dark" : "light");
    } catch {
      // ignore
    }
  }

  function handleAddToCart(
    product: Product,
    sourceElOrQty?: HTMLElement | null | number
  ) {
    const qty = typeof sourceElOrQty === "number" ? sourceElOrQty : 1;
    setCartMap((prev) => ({
      ...prev,
      [product.id]: (prev[product.id] || 0) + qty,
    }));
    setCartBump(true);
    setTimeout(() => setCartBump(false), 320);

    setAddedToast(product.name);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setAddedToast(null), 2200);
  }

  function handleUpdateCartQty(productId: string, delta: number) {
    setCartMap((prev) => {
      const nextQty = (prev[productId] || 0) + delta;
      if (nextQty <= 0) {
        const clone = { ...prev };
        delete clone[productId];
        return clone;
      }
      return { ...prev, [productId]: nextQty };
    });
  }

  function handleToggleWishlist(productId: string) {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }

  function scrollToStore() {
    storeSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function scrollToBestsellers() {
    document
      .getElementById("bestsellers")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: products.length };
    for (const c of CATEGORY_LIST) counts[c] = 0;
    for (const p of products) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const res = products.filter((p) => {
      if (selectedCategory !== "All" && p.category !== selectedCategory)
        return false;
      if (onlyTopPicks && !p.featured) return false;
      if (onlyWishlist && !wishlist.includes(p.id)) return false;
      if (p.price > budgetCap) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.code.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return res.sort((a, b) => {
      if (sortBy === "low") return a.price - b.price;
      if (sortBy === "high") return b.price - a.price;
      if (sortBy === "az") return a.name.localeCompare(b.name);
      return Number(b.featured) - Number(a.featured);
    });
  }, [
    products,
    selectedCategory,
    onlyTopPicks,
    onlyWishlist,
    budgetCap,
    searchQuery,
    sortBy,
    wishlist,
  ]);

  const topPicks = useMemo(
    () => products.filter((p) => p.featured),
    [products]
  );

  const pocketFinds = useMemo(
    () => products.filter((p) => p.inStock && p.price <= 950),
    [products]
  );

  const cartItems = useMemo(() => {
    return Object.entries(cartMap)
      .map(([id, quantity]) => {
        const product = productById[id];
        if (!product || quantity <= 0) return null;
        return { product, quantity };
      })
      .filter(Boolean) as { product: Product; quantity: number }[];
  }, [cartMap, productById]);

  const totalCartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      ),
    [cartItems]
  );

  const relatedForModal = useMemo(() => {
    if (!activeModalProduct) return [];
    return products
      .filter(
        (p) =>
          p.category === activeModalProduct.category &&
          p.id !== activeModalProduct.id
      )
      .slice(0, 4);
  }, [activeModalProduct, products]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] dark:bg-[#0b1120] text-[#0f172a] dark:text-slate-100 pb-20 md:pb-0">
      {/* Subtle Top Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX: scrollScaleX, originX: 0 }}
        className="fixed top-0 left-0 right-0 h-[2.5px] bg-[#0d9488] z-[60] pointer-events-none"
      />

      {/* Slim Add-to-Cart Toast */}
      <AnimatePresence>
        {addedToast && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed top-[4.5rem] right-4 z-[60] flex items-center gap-2.5 rounded-full bg-[#0f172a] dark:bg-white text-white dark:text-slate-900 pl-3 pr-2 py-1.5 shadow-xl text-xs font-semibold max-w-[90vw]"
          >
            <span className="w-5 h-5 rounded-full bg-[#0d9488] text-white grid place-items-center shrink-0">
              <Check className="w-3 h-3" />
            </span>
            <span className="truncate max-w-[180px] sm:max-w-[230px]">
              {addedToast}
            </span>
            <button
              type="button"
              onClick={() => {
                setAddedToast(null);
                setIsCartOpen(true);
              }}
              className="rounded-full bg-white/15 dark:bg-slate-900/10 hover:bg-white/25 px-2.5 py-1 text-[11px] font-bold shrink-0"
            >
              View cart
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Creative Side Category Dock (Floating Expandable on Desktop + Slide Drawer on Mobile) */}
      <CategorySideDock
        selectedCategory={selectedCategory}
        categoryCounts={categoryCounts}
        mobileOpen={isCategoryMenuOpen}
        onCloseMobile={() => setIsCategoryMenuOpen(false)}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          setVisibleCount(25);
          scrollToStore();
        }}
      />

      {/* Clean Minimal Glass Header */}
      <header className="sticky top-0 z-40 bg-white/92 dark:bg-[#0b1120]/92 backdrop-blur-lg border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-2.5 sm:gap-5">
          {/* Mobile/Tablet Side Categories Drawer Trigger */}
          <button
            type="button"
            onClick={() => setIsCategoryMenuOpen(true)}
            aria-label="Open categories"
            className="xl:hidden w-9 h-9 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 grid place-items-center text-slate-800 dark:text-slate-100 shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Brand Wordmark (Unique Livinova) */}
          <a
            href="#top"
            className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white shrink-0 flex items-center"
          >
            Livi
            <span className="text-[#0d9488]">nova</span>
            <span className="ml-0.5 w-1.5 h-1.5 rounded-full bg-[#e11d48]" />
          </a>

          {/* Clean Inline Nav */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <button
              type="button"
              onClick={scrollToStore}
              className="hover:text-[#0d9488] transition-colors"
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => {
                setBudgetCap(1000);
                setSelectedCategory("All");
                scrollToStore();
              }}
              className="hover:text-[#0d9488] transition-colors"
            >
              Under Rs. 1,000
            </button>
            <button
              type="button"
              onClick={scrollToBestsellers}
              className="hover:text-[#e11d48] transition-colors"
            >
              Featured
            </button>
          </nav>

          {/* Rounded Search Pill */}
          <div className="relative flex-1 max-w-md mx-auto">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(25);
                if (e.target.value.trim()) {
                  storeSectionRef.current?.scrollIntoView({
                    behavior: "smooth",
                  });
                }
              }}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full rounded-full bg-slate-100/90 focus:bg-white dark:bg-slate-900 border border-transparent focus:border-[#0d9488] dark:border-slate-800 pl-10 pr-9 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setOnlyWishlist((w) => !w);
                setVisibleCount(25);
                scrollToStore();
              }}
              aria-label="Saved items"
              className="relative w-9 h-9 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 grid place-items-center text-slate-700 dark:text-slate-300 transition-colors"
            >
              <Heart
                className={`w-4 h-4 ${
                  onlyWishlist ? "fill-[#e11d48] text-[#e11d48]" : ""
                }`}
              />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[14px] h-[14px] rounded-full bg-[#e11d48] text-white text-[9px] font-bold grid place-items-center px-0.5">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Switch theme"
              className="w-9 h-9 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 grid place-items-center text-slate-700 dark:text-slate-300 transition-colors"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <Link
              href="/admin"
              title="Admin Panel"
              className="hidden xl:inline-flex w-9 h-9 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 items-center justify-center text-slate-600 dark:text-slate-300"
            >
              <User className="w-4 h-4" />
            </Link>

            <motion.button
              type="button"
              animate={cartBump ? { scale: [1, 1.12, 1] } : { scale: 1 }}
              transition={{ duration: 0.28 }}
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#0f172a] hover:bg-[#0d9488] dark:bg-[#0d9488] dark:hover:bg-teal-600 text-white font-bold px-3.5 sm:px-4 py-2 text-xs sm:text-sm shadow-sm transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{totalCartCount}</span>
              {cartSubtotal > 0 && (
                <span className="hidden md:inline font-medium border-l border-white/25 pl-2 ml-0.5">
                  {formatLKR(cartSubtotal)}
                </span>
              )}
            </motion.button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* 1. Creative Interactive Mood Hero */}
        <HeroSection
          topPicks={topPicks}
          totalCount={products.length}
          onExplore={scrollToStore}
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            setVisibleCount(25);
            scrollToStore();
          }}
          onUnder1000={() => {
            setBudgetCap(1000);
            setSelectedCategory("All");
            scrollToStore();
          }}
          onQuickSearchTerm={(term) => {
            setSearchQuery(term);
            setVisibleCount(25);
            scrollToStore();
          }}
          onAddToCart={(prod, el) => handleAddToCart(prod, el)}
          onQuickView={(p) => setActiveModalProduct(p)}
        />

        {/* 2. Browse Categories */}
        <BentoCategories
          selectedCategory={selectedCategory}
          categoryCounts={categoryCounts}
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            setVisibleCount(25);
            scrollToStore();
          }}
        />

        {/* 3. Featured Picks */}
        <FlashDealsSection
          deals={topPicks}
          cartMap={cartMap}
          wishlist={wishlist}
          onAddToCart={(prod, el) => handleAddToCart(prod, el)}
          onDecrementCart={(id) => handleUpdateCartQty(id, -1)}
          onToggleWishlist={handleToggleWishlist}
          onQuickView={(p) => setActiveModalProduct(p)}
          onMoreProducts={scrollToStore}
        />

        {/* 4. Under Rs. 1,000 Easy Add-Ons */}
        <PocketFindsSection
          items={pocketFinds}
          cartMap={cartMap}
          wishlist={wishlist}
          onAddToCart={(prod, el) => handleAddToCart(prod, el)}
          onDecrementCart={(id) => handleUpdateCartQty(id, -1)}
          onToggleWishlist={handleToggleWishlist}
          onQuickView={(p) => setActiveModalProduct(p)}
          onViewAllUnder1000={() => {
            setBudgetCap(1000);
            setSelectedCategory("All");
            scrollToStore();
          }}
        />

        {/* 5. Full Product Catalogue */}
        <section
          ref={storeSectionRef}
          id="store"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 scroll-mt-20"
        >
          <div className="flex flex-col gap-4 mb-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                  {selectedCategory === "All"
                    ? "All Products"
                    : selectedCategory}
                </h2>
                <p aria-live="polite" className="text-xs text-slate-500 mt-0.5">
                  {filteredProducts.length}{" "}
                  {filteredProducts.length === 1 ? "item" : "items"}
                  {budgetCap < 999999 ? ` under ${formatLKR(budgetCap)}` : ""}
                  {searchQuery ? ` matching “${searchQuery}”` : ""}
                </p>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar w-full sm:w-auto">
                {PRICE_FILTERS.map((pf) => {
                  const active = budgetCap === pf.max;
                  return (
                    <button
                      key={pf.label}
                      type="button"
                      onClick={() => {
                        setBudgetCap(pf.max);
                        setVisibleCount(25);
                      }}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                        active
                          ? "bg-[#0f172a] border-[#0f172a] text-white dark:bg-[#0d9488] dark:border-[#0d9488]"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {pf.label}
                    </button>
                  );
                })}

                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as "top" | "low" | "high" | "az")
                  }
                  aria-label="Sort items"
                  className="shrink-0 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  <option value="top">Featured</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                  <option value="az">Name: A – Z</option>
                </select>
              </div>
            </div>

            {/* Sliding Pill Category Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {(["All", ...CATEGORY_LIST] as const).map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setVisibleCount(25);
                    }}
                    className={`relative shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? "text-white"
                        : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-[#0d9488]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="storeCategoryActivePill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-[#0d9488]"
                      />
                    )}
                    <span className="relative z-10">
                      {cat === "All" ? "All Items" : cat}{" "}
                      <span
                        className={active ? "text-teal-100" : "text-slate-400"}
                      >
                        ({categoryCounts[cat] || 0})
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#131c31] border border-slate-200 dark:border-slate-800 py-14 px-6 text-center space-y-3">
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                No products match your filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                  setOnlyTopPicks(false);
                  setOnlyWishlist(false);
                  setBudgetCap(999999);
                }}
                className="inline-flex items-center rounded-full bg-[#0f172a] text-white text-xs font-bold px-5 py-2"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                {filteredProducts.slice(0, visibleCount).map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={idx}
                    inCartQty={cartMap[product.id] || 0}
                    isWishlisted={wishlist.includes(product.id)}
                    onAddToCart={(p, el) => handleAddToCart(p, el)}
                    onDecrementCart={(id) => handleUpdateCartQty(id, -1)}
                    onToggleWishlist={handleToggleWishlist}
                    onQuickView={(p) => setActiveModalProduct(p)}
                  />
                ))}
              </div>

              {filteredProducts.length > visibleCount && (
                <div className="mt-10 text-center">
                  <motion.button
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 25)}
                    className="inline-flex items-center rounded-full bg-[#0f172a] hover:bg-[#0d9488] dark:bg-white dark:text-slate-900 dark:hover:bg-[#0d9488] dark:hover:text-white text-white font-bold px-8 py-3 text-sm shadow-sm transition-colors"
                  >
                    Show more ({filteredProducts.length - visibleCount} left)
                  </motion.button>
                </div>
              )}
            </>
          )}
        </section>

        {/* Delivery & FAQ */}
        <SocialProofSection />
      </main>

      {/* Clean Minimal Footer */}
      <footer className="bg-white dark:bg-[#0b1120] border-t border-slate-200 dark:border-slate-800 pt-10 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-200 dark:border-slate-800">
            <div className="md:col-span-2 space-y-2.5">
              <span className="font-display text-2xl font-extrabold text-slate-900 dark:text-white inline-flex items-center">
                Livi<span className="text-[#0d9488]">nova</span>
                <span className="ml-0.5 w-1.5 h-1.5 rounded-full bg-[#e11d48]" />
              </span>
              <p className="text-sm text-slate-500 max-w-sm leading-relaxed">
                Everyday home, kitchen, beauty, baby, tools, and electronics in
                Sri Lanka. Order easily via WhatsApp with islandwide delivery.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Categories
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-500">
                {CATEGORY_LIST.map((cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        scrollToStore();
                      }}
                      className="hover:text-[#0d9488]"
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Store
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-500">
                <li>
                  <button
                    type="button"
                    onClick={scrollToBestsellers}
                    className="hover:text-[#0d9488]"
                  >
                    Featured Picks
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(true)}
                    className="hover:text-[#0d9488]"
                  >
                    Your Cart ({totalCartCount})
                  </button>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-[#0d9488]">
                    Admin Panel
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
            <span>&copy; 2026 Livinova Sri Lanka.</span>
            <span>All prices in LKR.</span>
          </div>
        </div>
      </footer>

      {/* Phone Sticky Cart Bar */}
      <AnimatePresence>
        {totalCartCount > 0 && !isCartOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="flex md:hidden fixed bottom-[3.9rem] left-3 right-3 z-30 items-center justify-between gap-3 rounded-2xl bg-[#0f172a] text-white px-3.5 py-2 shadow-xl"
          >
            <div className="text-xs">
              <span className="text-slate-300">
                {totalCartCount} {totalCartCount === 1 ? "item" : "items"}
              </span>
              <p className="font-extrabold text-sm text-white leading-tight">
                {formatLKR(cartSubtotal)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0d9488] text-white text-xs font-bold px-4 py-2"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Order Now</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Floating Scroll-to-Top & WhatsApp Support */}
      <div className="hidden md:flex fixed bottom-5 right-5 z-30 flex-col items-end gap-2">
        <AnimatePresence>
          {showScrollTop && (
            <motion.button
              initial={{ opacity: 0, scale: 0.75, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.75, y: 8 }}
              whileHover={{ y: -2 }}
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Back to top"
              className="w-9 h-9 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-md grid place-items-center hover:border-[#0d9488]"
            >
              <ArrowUp className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>

        <motion.a
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          href={buildWhatsAppUrl(
            settings.whatsappNumber,
            "Hi Livinova, I have a question about a product."
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          className="inline-flex items-center gap-2 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-bold px-4 py-2.5 text-xs shadow-lg transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span>WhatsApp</span>
        </motion.a>
      </div>

      {/* Mobile Bottom Nav */}
      <MobileBottomDock
        cartCount={totalCartCount}
        wishlistCount={wishlist.length}
        onlyWishlist={onlyWishlist}
        onHome={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        onSearch={() => setIsCommandSearchOpen(true)}
        onDeals={scrollToBestsellers}
        onToggleWishlistView={() => {
          setOnlyWishlist((w) => !w);
          scrollToStore();
        }}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <CommandSearchModal
        isOpen={isCommandSearchOpen}
        products={products}
        onClose={() => setIsCommandSearchOpen(false)}
        onSelectProduct={(p) => setActiveModalProduct(p)}
        onAddToCart={(prod, el) => handleAddToCart(prod, el)}
        onApplySearchToGrid={(q) => {
          setSearchQuery(q);
          setVisibleCount(25);
          scrollToStore();
        }}
      />

      <ProductModal
        product={activeModalProduct}
        relatedProducts={relatedForModal}
        whatsappNumber={settings.whatsappNumber}
        isWishlisted={
          activeModalProduct ? wishlist.includes(activeModalProduct.id) : false
        }
        onClose={() => setActiveModalProduct(null)}
        onAddToCart={(prod, qty) => handleAddToCart(prod, qty)}
        onToggleWishlist={handleToggleWishlist}
        onSelectRelated={(p) => setActiveModalProduct(p)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        settings={settings}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onClearCart={() => setCartMap({})}
      />
    </div>
  );
}
