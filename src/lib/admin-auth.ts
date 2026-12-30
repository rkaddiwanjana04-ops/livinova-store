import crypto from "crypto";
import { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "lv_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

/**
 * Returns the configured admin password.
 * Fails closed in production if ADMIN_PASSWORD is not explicitly set.
 */
export function getAdminPassword(): string | null {
  const configured = process.env.ADMIN_PASSWORD;
  if (configured && configured.length > 0) {
    return configured;
  }
  if (process.env.NODE_ENV !== "production") {
    return "livinova2026";
  }
  return null;
}

function getSigningSecret(): string | null {
  const explicit = process.env.ADMIN_SESSION_SECRET;
  if (explicit && explicit.length >= 16) {
    return explicit;
  }
  const pass = getAdminPassword();
  if (!pass) return null;
  return crypto.createHash("sha256").update(`lv-session:${pass}`).digest("hex");
}

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies a plain-text password against the configured admin password using constant-time comparison.
 */
export function verifyAdminPassword(candidate: string): boolean {
  const expected = getAdminPassword();
  if (!expected || !candidate) return false;
  return timingSafeMatch(candidate, expected);
}

/**
 * Creates a stateless HMAC-SHA256 signed session token containing an expiry timestamp.
 * The raw admin password is never stored in the cookie.
 */
export function createSessionToken(): string | null {
  const secret = getSigningSecret();
  if (!secret) return null;

  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      exp: Date.now() + SESSION_TTL_MS,
    })
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): boolean {
  const secret = getSigningSecret();
  if (!secret || !token || !token.includes(".")) return false;

  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  if (!timingSafeMatch(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { role?: string; exp?: number };
    return (
      parsed.role === "admin" &&
      typeof parsed.exp === "number" &&
      parsed.exp > Date.now()
    );
  } catch {
    return false;
  }
}

export function verifyAdminRequest(req: NextRequest): boolean {
  const cookieToken = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (cookieToken && verifySessionToken(cookieToken)) {
    return true;
  }

  const headerPass = req.headers.get("x-admin-password");
  if (headerPass && verifyAdminPassword(headerPass)) {
    return true;
  }

  return false;
}
