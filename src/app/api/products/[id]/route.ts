import { NextRequest, NextResponse } from "next/server";
import {
  createOrUpdateProduct,
  deleteProductById,
  getAllProducts,
} from "@/lib/db";
import { verifyAdminRequest } from "@/lib/admin-auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const updates = await req.json();
    const existingList = await getAllProducts();
    const existing = existingList.find((p) => p.id === id || p.code === id);

    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const merged = { ...existing, ...updates, id: existing.id };
    const saved = await createOrUpdateProduct(merged);
    return NextResponse.json({ product: saved });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to update product",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    await deleteProductById(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to delete product",
      },
      { status: 500 }
    );
  }
}
