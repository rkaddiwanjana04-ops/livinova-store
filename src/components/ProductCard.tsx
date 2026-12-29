"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check, Heart, Minus, Plus } from "lucide-react";
import { Product } from "@/types/store";
import { formatLKR } from "@/lib/categories";
import { ProductVisual } from "@/components/ProductVisual";

interface ProductCardProps {
  product: Product;
  index?: number;
  inCartQty: number;
  isWishlisted: boolean;
  onAddToCart: (product: Product, buttonEl?: HTMLElement | null) => void;
  onDecrementCart?: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: Product) => void;
}

export function ProductCard({
  product,
  index = 0,
  inCartQty,
  isWishlisted,
  onAddToCart,
  onDecrementCart,
  onToggleWishlist,
  onQuickView,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const hasDiscount =
    Boolean(product.originalPrice) &&
    Number(product.originalPrice) > product.price;
  const discountPct = hasDiscount
    ? Math.round(
        ((Number(product.originalPrice) - product.price) /
          Number(product.originalPrice)) *
          100
      )
    : 0;

  function handleAddClick(e: React.MouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    if (!product.inStock) return;
    onAddToCart(product, e.currentTarget);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 750);
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay: Math.min((index % 10) * 0.02, 0.16),
        ease: "easeOut",
      }}
      whileHover={{ y: -4 }}
      onClick={() => onQuickView(product)}
      className={`group flex flex-col rounded-2xl bg-white dark:bg-[#131c31] border p-2.5 transition-shadow duration-250 cursor-pointer ${
        inCartQty > 0
          ? "border-[#0d9488] ring-1 ring-[#0d9488]/25 shadow-sm"
          : "border-slate-200/80 dark:border-slate-800 hover:shadow-[0_14px_28px_-14px_rgba(15,23,42,0.16)]"
      }`}
    >
      {/* Clean Photo Frame */}
      <div className="relative">
        <ProductVisual product={product} className="aspect-square rounded-xl" />

        <motion.button
          whileTap={{ scale: 0.8 }}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? "Remove from saved" : "Save item"}
          className={`absolute top-2 right-2 z-20 w-7 h-7 rounded-full grid place-items-center bg-white/95 dark:bg-slate-900/90 shadow-sm transition-opacity ${
            isWishlisted
              ? "opacity-100 text-[#e11d48]"
              : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-slate-500 hover:text-[#e11d48]"
          }`}
        >
          <Heart
            className={`w-3.5 h-3.5 ${isWishlisted ? "fill-[#e11d48]" : ""}`}
          />
        </motion.button>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col pt-2.5 px-0.5">
        <p className="text-[11px] font-medium text-slate-400 truncate">
          {product.category}
        </p>

        <h3 className="mt-0.5 text-[13px] sm:text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 flex-1 group-hover:text-[#0d9488] dark:group-hover:text-teal-400 transition-colors">
          {product.name}
        </h3>

        <div className="mt-2.5 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-display text-[15px] sm:text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
                {formatLKR(product.price)}
              </span>
              {discountPct > 0 && (
                <span className="text-[10px] font-bold text-[#e11d48] dark:text-rose-400">
                  -{discountPct}%
                </span>
              )}
            </div>
            {hasDiscount && (
              <span className="block text-[11px] text-slate-400 line-through leading-none mt-0.5">
                {formatLKR(Number(product.originalPrice))}
              </span>
            )}
          </div>

          {inCartQty > 0 && onDecrementCart ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="shrink-0 inline-flex items-center gap-0.5 rounded-full bg-[#0d9488] text-white p-0.5 shadow-sm"
            >
              <button
                type="button"
                onClick={() => onDecrementCart(product.id)}
                aria-label="Decrease quantity"
                className="w-6 h-6 rounded-full grid place-items-center hover:bg-black/15 active:scale-90"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="min-w-[16px] text-center text-[11px] font-bold">
                {inCartQty}
              </span>
              <button
                type="button"
                onClick={handleAddClick}
                aria-label="Increase quantity"
                className="w-6 h-6 rounded-full grid place-items-center hover:bg-black/15 active:scale-90"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <motion.button
              whileTap={{ scale: 0.9 }}
              type="button"
              disabled={!product.inStock}
              onClick={handleAddClick}
              className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                !product.inStock
                  ? "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
                  : justAdded
                  ? "bg-[#0d9488] text-white"
                  : "bg-[#0f172a] hover:bg-[#e11d48] dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-[#0d9488] dark:hover:text-white text-white"
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3 h-3" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="w-3 h-3" />
                  <span>Add</span>
                </>
              )}
            </motion.button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
