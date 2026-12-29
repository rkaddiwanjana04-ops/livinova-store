"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { Product } from "@/types/store";
import { ProductCard } from "@/components/ProductCard";

interface FlashDealsSectionProps {
  deals: Product[];
  cartMap: Record<string, number>;
  wishlist: string[];
  onAddToCart: (product: Product, el?: HTMLElement | null) => void;
  onDecrementCart: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: Product) => void;
  onMoreProducts: () => void;
}

export function FlashDealsSection({
  deals,
  cartMap,
  wishlist,
  onAddToCart,
  onDecrementCart,
  onToggleWishlist,
  onQuickView,
  onMoreProducts,
}: FlashDealsSectionProps) {
  if (deals.length === 0) return null;

  return (
    <motion.section
      id="bestsellers"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 scroll-mt-20"
    >
      <div className="flex items-end justify-between gap-3 mb-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#e11d48]">
            Most Popular
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            Featured Picks
          </h2>
        </div>

        <button
          type="button"
          onClick={onMoreProducts}
          className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#0f172a] px-3.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors"
        >
          <span>View all</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
        {deals.slice(0, 5).map((product, idx) => (
          <ProductCard
            key={product.id}
            product={product}
            index={idx}
            inCartQty={cartMap[product.id] || 0}
            isWishlisted={wishlist.includes(product.id)}
            onAddToCart={onAddToCart}
            onDecrementCart={onDecrementCart}
            onToggleWishlist={onToggleWishlist}
            onQuickView={onQuickView}
          />
        ))}
      </div>
    </motion.section>
  );
}
