import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  ADMIN_COOKIE_NAME,
  checkRateLimit,
  generateRandomToken,
  getAdminSessionExpiry,
  getClientIp,
  getUserAgent,
  hashToken,
  logSecurityEvent,
  safeEqual,
  setSecureCookie,
  verifyAdminPassword,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`admin_login:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    await logSecurityEvent({
      actorType: "anonymous",
      event: "ADMIN_LOGIN_RATE_LIMITED",
      detail: `Rate limit hit from IP ${ip}`,
      request,
    });
    return NextResponse.json(
      { ok: false, error: `Too many login attempts. Try again in ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    const ownerEmail = (process.env.ADMIN_OWNER_EMAIL || "").trim().toLowerCase();
    const validEmail = ownerEmail.length > 0 && safeEqual(email, ownerEmail);
    const validPass = verifyAdminPassword(password);

    if (!validEmail || !validPass) {
      await logSecurityEvent({
        actorType: "anonymous",
        event: "ADMIN_LOGIN_FAILED",
        detail: `Failed admin login attempt for ${email || "empty"}`,
        request,
      });
      return NextResponse.json(
        { ok: false, error: "Invalid credentials." },
        { status: 401 }
      );
    }

    // Create short-lived pre-2FA session (cannot access dashboard until TOTP passes)
    const rawToken = generateRandomToken(32);
    const tokenHash = hashToken(rawToken);

    await db.adminSession.create({
      data: {
        tokenHash,
        ip,
        userAgent: getUserAgent(request),
        twoFactorVerified: false,
        expiresAt: getAdminSessionExpiry(),
      },
    });

    await logSecurityEvent({
      actorType: "admin",
      actorId: "owner",
      event: "ADMIN_PASSWORD_VERIFIED",
      detail: "Password verified; awaiting mandatory 2FA TOTP",
      request,
    });

    const response = NextResponse.json({ ok: true, requiresTwoFactor: true });
    setSecureCookie(response, ADMIN_COOKIE_NAME, rawToken, 60 * 10); // 10 min to complete 2FA
    return response;
  } catch (err) {
    console.error("[admin/login] error:", err);
    return NextResponse.json({ ok: false, error: "Authentication error." }, { status: 500 });
  }
}
