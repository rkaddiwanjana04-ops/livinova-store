import React from "react";
import { getAllProducts, getStoreSettings } from "@/lib/db";
import { StorefrontClient } from "@/components/StorefrontClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, settings] = await Promise.all([
    getAllProducts(),
    getStoreSettings(),
  ]);

  return (
    <StorefrontClient
      initialProducts={products}
      initialSettings={settings}
    />
  );
}
