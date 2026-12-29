"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Plus, Search, X } from "lucide-react";
import { Product } from "@/types/store";
import { formatLKR } from "@/lib/categories";
import { ProductVisual } from "@/components/ProductVisual";

interface CommandSearchModalProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, el?: HTMLElement | null) => void;
  onApplySearchToGrid: (query: string) => void;
}

const POPULAR_TERMS = [
  "Earbud",
  "Smart Watch",
  "Storage Box",
  "Trimmer",
  "Desk Lamp",
  "Speaker",
  "Chopper",
];

export function CommandSearchModal({
  isOpen,
  products,
  onClose,
  onSelectProduct,
  onAddToCart,
  onApplySearchToGrid,
}: CommandSearchModalProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
      setActiveIndex(0);
    } else {
      setQuery("");
    }
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return products.filter((p) => p.featured).slice(0, 8);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [products, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (!isOpen) return;
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => Math.min(results.length - 1, prev + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === "Enter" && results[activeIndex]) {
        e.preventDefault();
        onSelectProduct(results[activeIndex]);
        onClose();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, results, activeIndex, onSelectProduct, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-14 sm:pt-20 px-3 sm:px-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45"
          />

          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-modal="true"
            aria-label="Search products"
            className="relative z-10 w-full max-w-2xl rounded-xl bg-white dark:bg-[#141414] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-200 dark:border-zinc-800">
              <Search className="w-4 h-4 text-zinc-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products or item code (e.g. P01652)..."
                className="flex-1 bg-transparent text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 py-2 bg-[#f7f7f7] dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <span className="text-[11px] text-zinc-500 shrink-0 mr-1">
                Common:
              </span>
              {POPULAR_TERMS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="shrink-0 rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-700 dark:text-zinc-200 hover:border-zinc-900"
                >
                  {term}
                </button>
              ))}
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2 space-y-0.5">
              {query && results.length > 0 && (
                <div className="px-2 py-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      onApplySearchToGrid(query);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-900 dark:text-zinc-100 underline underline-offset-2"
                  >
                    Filter catalogue by &ldquo;{query}&rdquo;{" "}
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}

              {results.length === 0 ? (
                <div className="py-10 text-center text-sm text-zinc-500">
                  No products found for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                results.map((prod, idx) => (
                  <div
                    key={prod.id}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      onSelectProduct(prod);
                      onClose();
                    }}
                    className={`flex items-center gap-3 rounded-lg p-2 cursor-pointer transition-colors ${
                      idx === activeIndex
                        ? "bg-zinc-100 dark:bg-zinc-800/80"
                        : "hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
                    }`}
                  >
                    <ProductVisual
                      product={prod}
                      size="sm"
                      showBadges={false}
                      className="w-11 h-11 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-zinc-900 dark:text-white truncate">
                        {prod.name}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {prod.category} &middot; {prod.code}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                      {formatLKR(prod.price)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToCart(prod, e.currentTarget);
                      }}
                      aria-label={`Add ${prod.name}`}
                      className="w-7 h-7 rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-900 hover:border-zinc-900 hover:text-white grid place-items-center transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
