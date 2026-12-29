"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Baby,
  Briefcase,
  ChevronRight,
  Headphones,
  Home,
  LayoutGrid,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import { CategoryName } from "@/types/store";
import { CATEGORY_LIST } from "@/lib/categories";

interface CategorySideDockProps {
  selectedCategory: "All" | CategoryName;
  categoryCounts: Record<string, number>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectCategory: (cat: "All" | CategoryName) => void;
}

const CAT_ICON: Record<
  "All" | CategoryName,
  React.ComponentType<{ className?: string }>
> = {
  All: LayoutGrid,
  "Home & Kitchen": Home,
  "Beauty & Care": Sparkles,
  Electronics: Headphones,
  "Baby & Kids": Baby,
  "Tools & Auto": Wrench,
  "Travel & More": Briefcase,
};

const CAT_ACCENT: Record<"All" | CategoryName, string> = {
  All: "text-[#0f172a] bg-slate-100 dark:bg-slate-800 dark:text-white",
  "Home & Kitchen":
    "text-amber-700 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-300",
  "Beauty & Care":
    "text-rose-600 bg-rose-50 dark:bg-rose-950/50 dark:text-rose-300",
  Electronics:
    "text-teal-700 bg-teal-50 dark:bg-teal-950/50 dark:text-teal-300",
  "Baby & Kids":
    "text-sky-700 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-300",
  "Tools & Auto":
    "text-orange-700 bg-orange-50 dark:bg-orange-950/50 dark:text-orange-300",
  "Travel & More":
    "text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-300",
};

export function CategorySideDock({
  selectedCategory,
  categoryCounts,
  mobileOpen,
  onCloseMobile,
  onSelectCategory,
}: CategorySideDockProps) {
  const items: ("All" | CategoryName)[] = ["All", ...CATEGORY_LIST];

  return (
    <>
      {/* Desktop Floating Expandable Side Category Dock */}
      <motion.aside
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        aria-label="Quick categories"
        className="hidden xl:flex fixed left-3 top-1/2 -translate-y-1/2 z-30 group/dock flex-col gap-1 p-1.5 rounded-2xl bg-white/92 dark:bg-[#131c31]/92 backdrop-blur-lg border border-slate-200/90 dark:border-slate-700/80 shadow-[0_16px_40px_-14px_rgba(15,23,42,0.18)] w-[52px] hover:w-[228px] transition-[width] duration-300 ease-out overflow-hidden"
      >
        {items.map((cat, idx) => {
          const Icon = CAT_ICON[cat];
          const active = selectedCategory === cat;
          const label = cat === "All" ? "All Products" : cat;

          return (
            <motion.button
              key={cat}
              type="button"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.08 + idx * 0.04, duration: 0.25 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onSelectCategory(cat)}
              title={label}
              className={`relative flex items-center gap-2.5 w-full p-1 rounded-xl transition-colors text-left ${
                active
                  ? "text-white"
                  : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="sideDockActiveBg"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-[#0f172a] dark:bg-[#0d9488]"
                />
              )}

              <span
                className={`relative z-10 w-8 h-8 rounded-lg shrink-0 grid place-items-center transition-colors ${
                  active ? "bg-white/15 text-white" : CAT_ACCENT[cat]
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>

              <span className="relative z-10 flex-1 min-w-0 flex items-center justify-between pr-1.5 opacity-0 group-hover/dock:opacity-100 transition-opacity duration-200 whitespace-nowrap">
                <span className="text-xs font-bold truncate">{label}</span>
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ml-2 ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {categoryCounts[cat] || 0}
                </span>
              </span>
            </motion.button>
          );
        })}
      </motion.aside>

      {/* Mobile / Tablet Slide-In Side Category Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 xl:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 32 }}
              aria-label="Categories menu"
              className="fixed left-0 top-0 bottom-0 z-10 w-[82vw] max-w-[300px] bg-white dark:bg-[#131c31] border-r border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col"
            >
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-display text-lg font-extrabold text-slate-900 dark:text-white inline-flex items-center">
                    Livi<span className="text-[#0d9488]">nova</span>
                    <span className="ml-0.5 w-1.5 h-1.5 rounded-full bg-[#e11d48]" />
                  </span>
                  <p className="text-[11px] text-slate-500">
                    Browse by category
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close categories"
                  className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 grid place-items-center text-slate-600 dark:text-slate-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                {items.map((cat, idx) => {
                  const Icon = CAT_ICON[cat];
                  const active = selectedCategory === cat;
                  const label = cat === "All" ? "All Products" : cat;

                  return (
                    <motion.button
                      key={cat}
                      type="button"
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 + idx * 0.035 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        onSelectCategory(cat);
                        onCloseMobile();
                      }}
                      className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border transition-colors ${
                        active
                          ? "bg-[#0f172a] border-[#0f172a] dark:bg-[#0d9488] dark:border-[#0d9488] text-white"
                          : "bg-slate-50/70 dark:bg-slate-900/50 border-slate-200/70 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-[#0d9488]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-9 h-9 rounded-lg shrink-0 grid place-items-center ${
                            active ? "bg-white/15 text-white" : CAT_ACCENT[cat]
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="text-left min-w-0">
                          <p className="text-sm font-bold truncate">{label}</p>
                          <p
                            className={`text-[11px] ${
                              active ? "text-slate-200" : "text-slate-500"
                            }`}
                          >
                            {categoryCounts[cat] || 0} items
                          </p>
                        </div>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 ${
                          active ? "text-white" : "text-slate-400"
                        }`}
                      />
                    </motion.button>
                  );
                })}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
