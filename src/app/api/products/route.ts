import { NextRequest, NextResponse } from "next/server";
import { createOrUpdateProduct, getAllProducts } from "@/lib/db";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { isStorefrontVisible } from "@/lib/categories";
import { Product } from "@/types/store";

export async function GET(req: NextRequest) {
  try {
    const includeHidden =
      req.nextUrl.searchParams.get("includeHidden") === "true" &&
      verifyAdminRequest(req);
    const allProducts = await getAllProducts();
    const products = includeHidden
      ? allProducts
      : allProducts.filter(isStorefrontVisible);
    return NextResponse.json({ products });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load products" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Product;
    if (!body.name || body.price === undefined) {
      return NextResponse.json(
        { error: "Product name and price are required" },
        { status: 400 }
      );
    }
    const saved = await createOrUpdateProduct(body);
    return NextResponse.json({ product: saved });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save product" },
      { status: 500 }
    );
  }
}
