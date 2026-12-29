import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const ext = (file.name.split(".").pop() || "jpg")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    const fileName = `prod-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}.${ext}`;

    // 1. Try Supabase Storage first when configured
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error: uploadErr } = await sb.storage
        .from("product-images")
        .upload(fileName, buffer, {
          contentType: file.type || "image/jpeg",
          upsert: true,
        });

      if (!uploadErr) {
        const { data: pub } = sb.storage
          .from("product-images")
          .getPublicUrl(fileName);
        return NextResponse.json({ url: pub.publicUrl, storage: "supabase" });
      }
    }

    // 2. Local filesystem upload (public/uploads)
    try {
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      fs.mkdirSync(uploadDir, { recursive: true });
      fs.writeFileSync(path.join(uploadDir, fileName), buffer);
      return NextResponse.json({
        url: `/uploads/${fileName}`,
        storage: "local",
      });
    } catch {
      // 3. Fallback data URI if disk is read-only and Supabase isn't configured yet
      const base64 = buffer.toString("base64");
      const mime = file.type || "image/jpeg";
      return NextResponse.json({
        url: `data:${mime};base64,${base64}`,
        storage: "inline",
      });
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}
