import crypto from "crypto";
import type { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const ADMIN_COOKIE_NAME = "pg_admin_session";
export const CLIENT_COOKIE_NAME = "pg_client_session";

const ADMIN_IDLE_MS = 30 * 60 * 1000; // 30 minutes inactivity timeout
const ADMIN_MAX_MS = 4 * 60 * 60 * 1000; // 4 hours max lifetime
const CLIENT_IDLE_MS = 2 * 60 * 60 * 1000; // 2 hours inactivity timeout
const CLIENT_MAX_MS = 24 * 60 * 60 * 1000; // 24 hours max lifetime

const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (rateBuckets.get(key) || []).filter((t) => t > cutoff);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateBuckets.set(key, timestamps);
    return { allowed: false, retryAfterSec };
  }

  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return { allowed: true, retryAfterSec: 0 };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

export function getUserAgent(request: Request): string {
  return (request.headers.get("user-agent") || "unknown").slice(0, 200);
}

export function sanitizeText(input: string, maxLen = 2000): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/<[^>]*>/g, "")
    .trim()
    .slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function isValidUsername(username: string): boolean {
  return /^[a-zA-Z0-9_.-]{3,32}$/.test(username);
}

export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

export function generateRandomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function parseCookie(request: Request, name: string): string | undefined {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return undefined;
}

export function setSecureCookie(
  res: NextResponse,
  name: string,
  value: string,
  maxAgeSec: number
): void {
  res.cookies.set({
    name,
    value,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSec,
  });
}

export function clearSecureCookie(res: NextResponse, name: string): void {
  res.cookies.set({
    name,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

/**
 * CSRF defense: verify Origin or Referer matches Host for browser mutations.
 */
export function verifySameOrigin(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return true;

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0].trim();
  const hostHeader = request.headers.get("host");
  const allowedHosts = new Set<string>();
  if (forwardedHost) allowedHosts.add(forwardedHost.toLowerCase());
  if (hostHeader) allowedHosts.add(hostHeader.toLowerCase());

  if (process.env.NEXT_PUBLIC_SITE_URL) {
    try {
      allowedHosts.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).host.toLowerCase());
    } catch {
      // ignore invalid URL
    }
  }

  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");

  // Allow non-browser API clients without Origin/Referer
  if (!origin && !referer) return true;

  if (origin && allowedHosts.size > 0) {
    try {
      return allowedHosts.has(new URL(origin).host.toLowerCase());
    } catch {
      return false;
    }
  }
  if (referer && allowedHosts.size > 0) {
    try {
      return allowedHosts.has(new URL(referer).host.toLowerCase());
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Verify Owner Admin Password using scrypt + timingSafeEqual.
 */
export function verifyAdminPassword(password: string): boolean {
  const stored = process.env.ADMIN_PASSWORD_HASH;
  if (!stored || !stored.includes(":")) return false;
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return safeEqual(derived, expectedHex);
}

/**
 * RFC 6238 TOTP (6-digit, 30s period, HMAC-SHA1) for mandatory Admin 2FA.
 */
function base32ToBuffer(base32: string): Buffer {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const cleaned = base32.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of cleaned) {
    const idx = alphabet.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export function generateTotpCode(secretBase32: string, stepOffset = 0): string {
  const key = base32ToBuffer(secretBase32);
  const counter = Math.floor(Date.now() / 1000 / 30) + stepOffset;
  const buf = Buffer.alloc(8);
  buf.writeUInt32BE(Math.floor(counter / 0x100000000), 0);
  buf.writeUInt32BE(counter >>> 0, 4);
  const hmac = crypto.createHmac("sha1", key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const bin =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(bin % 1_000_000).padStart(6, "0");
}

export function verifyTotpCode(code: string): boolean {
  const secret = process.env.ADMIN_TOTP_SECRET;
  if (!secret || !/^\d{6}$/.test(code)) return false;
  for (const offset of [-1, 0, 1]) {
    if (safeEqual(code, generateTotpCode(secret, offset))) return true;
  }
  return false;
}

/**
 * Security Audit Logger — never logs passwords, OTPs, or session tokens.
 */
export async function logSecurityEvent(params: {
  actorType: "admin" | "client" | "anonymous" | "system";
  actorId?: string | null;
  event: string;
  detail: string;
  request?: Request;
}): Promise<void> {
  try {
    await db.securityAuditLog.create({
      data: {
        actorType: params.actorType,
        actorId: params.actorId || null,
        event: params.event,
        detail: params.detail.slice(0, 500),
        ip: params.request ? getClientIp(params.request) : null,
        userAgent: params.request ? getUserAgent(params.request) : null,
      },
    });
  } catch (err) {
    console.warn("[audit-log] error:", err);
  }
}

/**
 * Strictly validates an authenticated, 2FA-verified Owner Admin session.
 */
export async function requireAdmin(
  request: Request,
  options?: { allowPending2FA?: boolean }
) {
  const rawToken = parseCookie(request, ADMIN_COOKIE_NAME);
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const session = await db.adminSession.findUnique({ where: { tokenHash } });
  if (!session) return null;

  const now = new Date();
  if (session.revokedAt || session.expiresAt <= now) return null;
  if (now.getTime() - session.lastActivityAt.getTime() > ADMIN_IDLE_MS) {
    await db.adminSession.update({
      where: { id: session.id },
      data: { revokedAt: now },
    });
    return null;
  }

  if (!options?.allowPending2FA && !session.twoFactorVerified) {
    return null;
  }

  await db.adminSession.update({
    where: { id: session.id },
    data: { lastActivityAt: now },
  });

  return session;
}

/**
 * Strictly validates an authenticated, non-suspended Client session.
 */
export async function requireClient(request: Request) {
  const rawToken = parseCookie(request, CLIENT_COOKIE_NAME);
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const session = await db.clientSession.findUnique({
    where: { tokenHash },
    include: { client: true },
  });
  if (!session || !session.client) return null;

  const now = new Date();
  if (session.revokedAt || session.expiresAt <= now || session.client.suspended) {
    return null;
  }

  if (now.getTime() - session.lastActivityAt.getTime() > CLIENT_IDLE_MS) {
    await db.clientSession.update({
      where: { id: session.id },
      data: { revokedAt: now },
    });
    return null;
  }

  await db.clientSession.update({
    where: { id: session.id },
    data: { lastActivityAt: now },
  });

  return { client: session.client, session };
}

export function getAdminSessionExpiry(): Date {
  return new Date(Date.now() + ADMIN_MAX_MS);
}

export function getClientSessionExpiry(): Date {
  return new Date(Date.now() + CLIENT_MAX_MS);
}
