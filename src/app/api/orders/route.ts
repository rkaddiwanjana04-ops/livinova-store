import { NextRequest, NextResponse } from "next/server";
import { createOrder, getAllOrders } from "@/lib/db";
import { verifyAdminRequest } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const orders = await getAllOrders();
    return NextResponse.json({ orders });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load orders" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (
      !body.customerName ||
      !body.customerPhone ||
      !body.customerAddress ||
      !Array.isArray(body.items) ||
      body.items.length === 0
    ) {
      return NextResponse.json(
        { error: "Missing customer details or cart items" },
        { status: 400 }
      );
    }

    const order = await createOrder({
      customerName: String(body.customerName).trim(),
      customerPhone: String(body.customerPhone).trim(),
      customerAddress: String(body.customerAddress).trim(),
      customerNotes: body.customerNotes ? String(body.customerNotes).trim() : "",
      items: body.items,
      totalAmount: Number(body.totalAmount) || 0,
    });

    return NextResponse.json({ order });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create order" },
      { status: 500 }
    );
  }
}
