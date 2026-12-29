"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
  Truck,
  X,
} from "lucide-react";
import { Product } from "@/types/store";
import { buildWhatsAppUrl, formatLKR } from "@/lib/categories";
import { ProductVisual } from "@/components/ProductVisual";

interface ProductModalProps {
  product: Product | null;
  relatedProducts: Product[];
  whatsappNumber: string;
  isWishlisted: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, qty: number) => void;
  onToggleWishlist: (productId: string) => void;
  onSelectRelated: (product: Product) => void;
}

export function ProductModal({
  product,
  relatedProducts,
  whatsappNumber,
  isWishlisted,
  onClose,
  onAddToCart,
  onToggleWishlist,
  onSelectRelated,
}: ProductModalProps) {
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
  }, [product?.id]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (product) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, onClose]);

  function handleInstantWhatsApp() {
    if (!product) return;
    const text = `Hi Livinova,\nI would like to order:\n- ${qty} x ${
      product.name
    } (${product.code}) - ${formatLKR(
      product.price * qty
    )}\n\nPlease confirm availability and delivery fee.`;
    window.open(buildWhatsAppUrl(whatsappNumber, text), "_blank");
  }

  const bundleItem = relatedProducts.find((r) => r.inStock) || null;

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55"
          />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-white dark:bg-[#131c31] border border-slate-200 dark:border-slate-800 shadow-2xl p-4 sm:p-7"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute top-3.5 right-3.5 z-20 p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <div className="space-y-3">
                <ProductVisual
                  product={product}
                  size="lg"
                  className="aspect-square"
                />

                {bundleItem && product.inStock && (
                  <div className="rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200/80 dark:border-slate-800 p-3 space-y-2">
                    <p className="text-[11px] font-bold text-[#0f1f3d] dark:text-orange-300">
                      Frequently bought together (1 delivery fee)
                    </p>
                    <div className="flex items-center gap-2.5">
                      <ProductVisual
                        product={bundleItem}
                        size="sm"
                        showBadges={false}
                        className="w-11 h-11 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          + {bundleItem.name}
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400">
                          Both:{" "}
                          <strong className="text-[#ea580c]">
                            {formatLKR(product.price + bundleItem.price)}
                          </strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onAddToCart(product, 1);
                          onAddToCart(bundleItem, 1);
                          onClose();
                        }}
                        className="shrink-0 rounded-md bg-[#0f1f3d] hover:bg-slate-800 text-white text-[11px] font-bold px-3 py-1.5"
                      >
                        Add Both
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col space-y-4">
                <div className="text-xs font-medium text-slate-500">
                  {product.category} &middot; SKU {product.code}
                </div>

                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0f1f3d] dark:text-white leading-snug pr-6">
                  {product.name}
                </h2>

                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#ea580c] dark:text-orange-400">
                    {formatLKR(product.price)}
                  </span>
                  {product.originalPrice &&
                    product.originalPrice > product.price && (
                      <span className="text-sm text-slate-400 line-through">
                        {formatLKR(product.originalPrice)}
                      </span>
                    )}
                </div>

                <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#16a34a] shrink-0" />
                    <span>
                      {product.inStock
                        ? "In stock & checked before dispatch"
                        : "Currently out of stock"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#0f1f3d] dark:text-orange-400 shrink-0" />
                    <span>
                      Colombo 1–2 working days &middot; Outstation 2–4 days
                    </span>
                  </div>
                </div>

                <div className="pt-1 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="w-9 h-10 grid place-items-center hover:bg-slate-100 dark:hover:bg-slate-800"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center font-bold text-sm">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty((q) => q + 1)}
                        className="w-9 h-10 grid place-items-center hover:bg-slate-100 dark:hover:bg-slate-800"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={!product.inStock}
                      onClick={() => {
                        onAddToCart(product, qty);
                        onClose();
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#f97316] hover:bg-[#ea580c] disabled:opacity-50 text-white font-bold py-2.5 px-4 text-sm shadow transition-colors"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>Add &middot; {formatLKR(product.price * qty)}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      aria-label="Save item"
                      className="w-10 h-10 rounded-lg border border-slate-300 dark:border-slate-700 grid place-items-center text-slate-600 dark:text-slate-300"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isWishlisted ? "fill-[#dc2626] text-[#dc2626]" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleInstantWhatsApp}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white font-bold py-2.5 px-4 text-sm shadow transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Order Now on WhatsApp</span>
                  </button>
                </div>
              </div>
            </div>

            {relatedProducts.length > 0 && (
              <div className="mt-7 pt-5 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  More in {product.category}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {relatedProducts.slice(0, 4).map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onSelectRelated(rel)}
                      className="text-left group"
                    >
                      <ProductVisual
                        product={rel}
                        size="sm"
                        showBadges={false}
                        className="aspect-square mb-1.5"
                      />
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                        {rel.name}
                      </p>
                      <p className="text-xs font-extrabold text-[#ea580c]">
                        {formatLKR(rel.price)}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
