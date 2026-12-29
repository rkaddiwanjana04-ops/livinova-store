"use client";

import React, { useEffect, useState } from "react";
import { Product } from "@/types/store";
import { getArtworkDataUri } from "@/lib/artwork";

interface ProductVisualProps {
  product: Product;
  size?: "sm" | "md" | "lg";
  showBadges?: boolean;
  showQuickViewHint?: boolean;
  className?: string;
}

export function ProductVisual({
  product,
  size = "md",
  showBadges = true,
  className = "",
}: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [product.id, product.imageUrl]);

  const artSrc = getArtworkDataUri(product.iconKey);
  const hasPhoto = Boolean(product.imageUrl && !imgFailed);

  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100
        )
      : 0;

  const iconWidthClass =
    size === "sm" ? "w-[44%]" : size === "lg" ? "w-[42%]" : "w-[46%]";

  return (
    <div
      className={`relative overflow-hidden rounded-xl select-none grid place-items-center bg-slate-100 dark:bg-slate-800/80 ${className}`}
    >
      {hasPhoto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover z-10 transition-transform duration-500 ease-out group-hover:scale-105"
        />
      ) : (
        artSrc && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={artSrc}
            alt=""
            aria-hidden="true"
            className={`relative z-10 ${iconWidthClass} aspect-square object-contain transition-transform duration-300 ease-out group-hover:scale-105`}
          />
        )
      )}

      {showBadges && discountPct > 0 && (
        <span className="absolute top-2 left-2 z-20 rounded-full bg-[#e11d48] px-2 py-0.5 text-[10px] font-bold text-white shadow-sm pointer-events-none">
          -{discountPct}%
        </span>
      )}

      {!product.inStock && (
        <div className="absolute inset-0 z-20 bg-slate-900/55 grid place-items-center">
          <span className="rounded-full bg-white text-slate-900 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide">
            Sold out
          </span>
        </div>
      )}
    </div>
  );
}
