import { NextRequest } from "next/server";

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "livinova2026";
}

export function verifyAdminRequest(req: NextRequest): boolean {
  const expected = getAdminPassword();
  const headerPass = req.headers.get("x-admin-password");
  if (headerPass && headerPass === expected) {
    return true;
  }
  const cookiePass = req.cookies.get("lv_admin_token")?.value;
  if (cookiePass && cookiePass === expected) {
    return true;
  }
  return false;
}
