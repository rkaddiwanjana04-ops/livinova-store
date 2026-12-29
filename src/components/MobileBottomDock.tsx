"use client";

import React from "react";
import { Heart, Home, Search, ShoppingBag } from "lucide-react";

interface MobileBottomDockProps {
  cartCount: number;
  wishlistCount: number;
  onlyWishlist: boolean;
  onHome: () => void;
  onSearch: () => void;
  onDeals: () => void;
  onToggleWishlistView: () => void;
  onOpenCart: () => void;
}

export function MobileBottomDock({
  cartCount,
  wishlistCount,
  onlyWishlist,
  onHome,
  onSearch,
  onToggleWishlistView,
  onOpenCart,
}: MobileBottomDockProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      style={{
        paddingBottom: "calc(0.375rem + env(safe-area-inset-bottom, 0px))",
      }}
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0f0f0f]/95 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 px-2 pt-1.5"
    >
      <div className="grid grid-cols-4 items-center text-[10px] font-medium text-zinc-600 dark:text-zinc-400">
        <button
          type="button"
          onClick={onHome}
          className="flex flex-col items-center gap-0.5 py-1 hover:text-zinc-900 dark:hover:text-white"
        >
          <Home className="w-4 h-4" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={onSearch}
          className="flex flex-col items-center gap-0.5 py-1 hover:text-zinc-900 dark:hover:text-white"
        >
          <Search className="w-4 h-4" />
          <span>Search</span>
        </button>

        <button
          type="button"
          onClick={onToggleWishlistView}
          className={`relative flex flex-col items-center gap-0.5 py-1 ${
            onlyWishlist ? "text-zinc-950 dark:text-white font-semibold" : ""
          }`}
        >
          <div className="relative">
            <Heart
              className={`w-4 h-4 ${onlyWishlist ? "fill-red-500 text-red-500" : ""}`}
            />
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[14px] h-[14px] rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-[9px] font-bold grid place-items-center px-0.5">
                {wishlistCount}
              </span>
            )}
          </div>
          <span>Saved</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className="flex flex-col items-center gap-0.5 py-1 text-zinc-900 dark:text-white font-semibold"
        >
          <div className="relative">
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[14px] h-[14px] rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-[9px] font-bold grid place-items-center px-0.5">
                {cartCount}
              </span>
            )}
          </div>
          <span>Cart</span>
        </button>
      </div>
    </nav>
  );
}
