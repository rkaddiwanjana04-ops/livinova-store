import React from "react";
import { getAllProducts, getStoreSettings } from "@/lib/db";
import { isStorefrontVisible } from "@/lib/categories";
import { StorefrontClient } from "@/components/StorefrontClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [allProducts, settings] = await Promise.all([
    getAllProducts(),
    getStoreSettings(),
  ]);

  const products = allProducts.filter(isStorefrontVisible);

  return (
    <StorefrontClient
      initialProducts={products}
      initialSettings={settings}
    />
  );
}
