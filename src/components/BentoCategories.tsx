"use client";

import React from "react";
import { motion } from "framer-motion";
import { CategoryName } from "@/types/store";
import { CATEGORIES, CATEGORY_LIST } from "@/lib/categories";

interface BentoCategoriesProps {
  selectedCategory: "All" | CategoryName;
  categoryCounts: Record<string, number>;
  onSelectCategory: (cat: "All" | CategoryName) => void;
}

export function BentoCategories({
  selectedCategory,
  categoryCounts,
  onSelectCategory,
}: BentoCategoriesProps) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
          Browse Categories
        </h2>

        {selectedCategory !== "All" && (
          <button
            type="button"
            onClick={() => onSelectCategory("All")}
            className="text-xs font-bold text-[#0d9488] hover:underline"
          >
            Show all
          </button>
        )}
      </div>

      <div className="flex lg:grid lg:grid-cols-6 gap-3.5 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORY_LIST.map((cat, idx) => {
          const meta = CATEGORIES[cat];
          const isSelected = selectedCategory === cat;
          const count = categoryCounts[cat] || 0;

          return (
            <motion.button
              key={cat}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelectCategory(isSelected ? "All" : cat)}
              className="group shrink-0 w-[128px] sm:w-[144px] lg:w-auto text-left"
            >
              <div
                className={`relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border-2 transition-colors ${
                  isSelected
                    ? "border-[#0d9488] shadow-md"
                    : "border-transparent group-hover:border-slate-300 dark:group-hover:border-slate-700"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={meta.bannerImage}
                  alt={cat}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                />
              </div>

              <div className="mt-2 px-0.5 flex items-baseline justify-between gap-1.5">
                <h3
                  className={`text-xs sm:text-[13px] font-bold truncate ${
                    isSelected
                      ? "text-[#0d9488]"
                      : "text-slate-900 dark:text-slate-100"
                  }`}
                >
                  {cat}
                </h3>
                <span className="text-[11px] text-slate-400 shrink-0">
                  {count}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
