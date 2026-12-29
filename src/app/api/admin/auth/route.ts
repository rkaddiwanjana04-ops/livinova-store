import { NextRequest, NextResponse } from "next/server";
import { getAdminPassword } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json();
    if (password === getAdminPassword()) {
      const res = NextResponse.json({ ok: true });
      res.cookies.set("lv_admin_token", password, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return res;
    }
    return NextResponse.json({ error: "Invalid admin password" }, { status: 401 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
