"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Plus, Truck } from "lucide-react";
import { CategoryName, Product } from "@/types/store";
import { formatLKR } from "@/lib/categories";
import { ProductVisual } from "@/components/ProductVisual";

interface HeroSectionProps {
  topPicks: Product[];
  totalCount: number;
  onExplore: () => void;
  onSelectCategory: (cat: CategoryName) => void;
  onUnder1000: () => void;
  onQuickSearchTerm: (term: string) => void;
  onAddToCart: (product: Product, el?: HTMLElement | null) => void;
  onQuickView: (product: Product) => void;
}

const MOOD_TABS: {
  id: string;
  label: string;
  category: CategoryName;
  headline: string;
  accentWord: string;
  subtitle: string;
  bannerImg: string;
  glowClass: string;
  preferredKeywords: string[];
}[] = [
  {
    id: "tech",
    label: "Tech",
    category: "Electronics",
    headline: "Clean audio &",
    accentWord: "daily gear.",
    subtitle:
      "Wireless earbuds, smart watches, rechargeable desk lamps, and fast cables checked before packing.",
    bannerImg: "/images/cat-electronics.jpg",
    glowClass: "from-indigo-200/60 via-cyan-100/40 to-transparent",
    preferredKeywords: ["earbud", "watch", "speaker", "lamp", "fan"],
  },
  {
    id: "home",
    label: "Home",
    category: "Home & Kitchen",
    headline: "Smart finds for",
    accentWord: "every room.",
    subtitle:
      "Space-saving organizers, quick kitchen choppers, and tidy daily helpers delivered to your door in Sri Lanka.",
    bannerImg:
      "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=85",
    glowClass: "from-amber-200/55 via-rose-100/40 to-transparent",
    preferredKeywords: ["chopper", "tumbler", "bottle", "organizer", "mug"],
  },
  {
    id: "beauty",
    label: "Care",
    category: "Beauty & Care",
    headline: "Simple routines,",
    accentWord: "better mornings.",
    subtitle:
      "Cordless trimmers, hair dryers, facial rollers, and travel brush kits at honest rupee prices.",
    bannerImg:
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=85",
    glowClass: "from-rose-200/60 via-pink-100/40 to-transparent",
    preferredKeywords: ["brush", "roller", "dryer", "trimmer", "mirror"],
  },
  {
    id: "kids",
    label: "Kids",
    category: "Baby & Kids",
    headline: "Thoughtful gifts",
    accentWord: "for little ones.",
    subtitle:
      "LCD writing tablets, lunch bags, adorable lamps, and playful everyday essentials.",
    bannerImg:
      "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1200&q=85",
    glowClass: "from-sky-200/60 via-amber-100/40 to-transparent",
    preferredKeywords: ["umbrella", "tablet", "lunch", "watch", "toy"],
  },
];

export function HeroSection({
  topPicks,
  totalCount,
  onExplore,
  onSelectCategory,
  onUnder1000,
  onAddToCart,
  onQuickView,
}: HeroSectionProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % MOOD_TABS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const tab = MOOD_TABS[activeIdx];

  // Prioritize attractive hero-worthy items instead of mundane consumables
  const tabProducts = useMemo(() => {
    const inCat = topPicks.filter((p) => p.category === tab.category);
    const pool = inCat.length >= 2 ? inCat : topPicks;

    const preferred = pool.filter((p) =>
      tab.preferredKeywords.some((kw) => p.name.toLowerCase().includes(kw))
    );
    const fallback = pool.filter(
      (p) =>
        !preferred.includes(p) &&
        !p.name.toLowerCase().includes("tape") &&
        !p.name.toLowerCase().includes("powder")
    );
    return [...preferred, ...fallback, ...topPicks].slice(0, 2);
  }, [topPicks, tab.category, tab.preferredKeywords]);

  function handleQuickAdd(e: React.MouseEvent, product: Product) {
    e.stopPropagation();
    onAddToCart(product, e.currentTarget as HTMLElement);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 900);
  }

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative bg-white dark:bg-[#0b1120] border-b border-slate-200/80 dark:border-slate-800 overflow-hidden"
    >
      {/* Dynamic softly shifting ambient wash matching active category */}
      <div
        className={`pointer-events-none absolute -top-28 right-0 w-[520px] h-[520px] rounded-full bg-gradient-to-bl ${tab.glowClass} blur-3xl transition-all duration-700`}
      />
      <div className="pointer-events-none absolute bottom-0 left-0 w-[320px] h-[240px] rounded-full bg-teal-50/70 dark:bg-teal-950/20 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 md:pt-10 md:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Creative Copy & Animated Mood Switcher */}
          <div className="lg:col-span-6 space-y-5">
            {/* Sliding Mood Tabs */}
            <div className="inline-flex items-center p-1 rounded-full bg-slate-100 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700">
              {MOOD_TABS.map((m, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`relative px-3.5 py-1.5 text-xs font-bold rounded-full transition-colors ${
                      active
                        ? "text-white"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="heroMoodPill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-[#0f172a] dark:bg-[#0d9488]"
                      />
                    )}
                    <span className="relative z-10">{m.label}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={tab.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="space-y-4"
              >
                <h1 className="font-display text-4xl sm:text-5xl xl:text-[3.5rem] font-extrabold tracking-tight leading-[1.05] text-slate-900 dark:text-white">
                  {tab.headline}{" "}
                  <span className="text-[#e11d48] dark:text-rose-400">
                    {tab.accentWord}
                  </span>
                </h1>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-lg leading-relaxed">
                  {tab.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <motion.button
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => onSelectCategory(tab.category)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0f172a] hover:bg-[#e11d48] dark:bg-[#0d9488] dark:hover:bg-teal-600 text-white font-bold px-6 py-3 text-sm shadow-md transition-colors"
                  >
                    <span>Explore {tab.category}</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>

                  <motion.button
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={onUnder1000}
                    className="inline-flex items-center rounded-full border border-slate-300 dark:border-slate-700 hover:border-[#0d9488] bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-semibold px-5 py-3 text-sm transition-colors"
                  >
                    Under Rs. 1,000
                  </motion.button>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Clean inline trust strip */}
            <div className="pt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                <Truck className="w-4 h-4 text-[#0d9488]" />
                Islandwide 1–4 days
              </span>
              <button
                type="button"
                onClick={onExplore}
                className="font-medium hover:text-[#e11d48] underline underline-offset-4 transition-colors"
              >
                Browse all {totalCount} items
              </button>
              <span>Cash on Delivery</span>
            </div>
          </div>

          {/* Right Creative Layered Showcase (Rich Studio Photo + Floating Live Cards) */}
          <div className="lg:col-span-6 relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={tab.id + "-stage"}
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: -8 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="relative"
              >
                {/* Clean Framed Photography with smooth Ken Burns zoom */}
                <div
                  onClick={() => onSelectCategory(tab.category)}
                  className="relative aspect-[4/3] sm:aspect-[16/11] rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-700 shadow-[0_26px_55px_-18px_rgba(15,23,42,0.24)] cursor-pointer group"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    key={tab.bannerImg}
                    src={tab.bannerImg}
                    alt={tab.category}
                    className="w-full h-full object-cover animate-ken-burns group-hover:scale-105 transition-transform duration-700"
                  />
                </div>

                {/* Floating Real Product Cards */}
                <div className="grid grid-cols-2 gap-3 mt-3 sm:mt-0 sm:absolute sm:-bottom-7 sm:left-5 sm:right-5">
                  {tabProducts.map((prod, idx) => (
                    <motion.div
                      key={prod.id}
                      initial={{ opacity: 0, y: 20, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        delay: 0.12 + idx * 0.09,
                        type: "spring",
                        stiffness: 260,
                        damping: 22,
                      }}
                      whileHover={{ y: -5, scale: 1.02 }}
                      onClick={() => onQuickView(prod)}
                      className={`flex items-center gap-2.5 rounded-2xl bg-white/95 dark:bg-[#131c31]/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-700 p-2.5 shadow-[0_16px_34px_-10px_rgba(15,23,42,0.2)] cursor-pointer ${
                        idx === 0
                          ? "animate-float-gentle"
                          : "animate-float-gentle-alt"
                      }`}
                    >
                      <ProductVisual
                        product={prod}
                        size="sm"
                        showBadges={false}
                        className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-xl"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] sm:text-xs font-bold text-slate-900 dark:text-white truncate">
                          {prod.name}
                        </p>
                        <p className="text-xs font-extrabold text-[#e11d48] dark:text-rose-400">
                          {formatLKR(prod.price)}
                        </p>
                      </div>
                      <motion.button
                        whileTap={{ scale: 0.85 }}
                        type="button"
                        onClick={(e) => handleQuickAdd(e, prod)}
                        aria-label={`Add ${prod.name}`}
                        className={`shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full grid place-items-center transition-colors shadow-sm ${
                          addedId === prod.id
                            ? "bg-[#0d9488] text-white"
                            : "bg-slate-100 hover:bg-[#0f172a] hover:text-white dark:bg-slate-800 dark:hover:bg-[#0d9488] text-slate-800 dark:text-slate-200"
                        }`}
                      >
                        {addedId === prod.id ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Plus className="w-3.5 h-3.5" />
                        )}
                      </motion.button>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
            <div className="hidden sm:block h-7" />
          </div>
        </div>
      </div>
    </section>
  );
}
