import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  ADMIN_COOKIE_NAME,
  checkRateLimit,
  generateRandomToken,
  getAdminSessionExpiry,
  getClientIp,
  hashToken,
  logSecurityEvent,
  requireAdmin,
  setSecureCookie,
  verifySameOrigin,
  verifyTotpCode,
} from "@/lib/security";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`admin_2fa:${ip}`, 6, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: `Too many 2FA attempts. Wait ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const pendingSession = await requireAdmin(request, { allowPending2FA: true });
  if (!pendingSession) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const code = String(body?.code || "").trim();

    if (!verifyTotpCode(code)) {
      await logSecurityEvent({
        actorType: "admin",
        actorId: "owner",
        event: "ADMIN_2FA_FAILED",
        detail: "Invalid TOTP 2FA code submitted",
        request,
      });
      return NextResponse.json({ ok: false, error: "Invalid 2FA code." }, { status: 401 });
    }

    // Rotate session token after successful 2FA authentication
    const rotatedRawToken = generateRandomToken(32);
    const rotatedHash = hashToken(rotatedRawToken);

    await db.adminSession.update({
      where: { id: pendingSession.id },
      data: {
        tokenHash: rotatedHash,
        twoFactorVerified: true,
        lastActivityAt: new Date(),
        expiresAt: getAdminSessionExpiry(),
      },
    });

    await logSecurityEvent({
      actorType: "admin",
      actorId: "owner",
      event: "ADMIN_LOGIN_SUCCESS",
      detail: "Owner authenticated with password + 2FA and session rotated",
      request,
    });

    const response = NextResponse.json({ ok: true });
    setSecureCookie(response, ADMIN_COOKIE_NAME, rotatedRawToken, 4 * 60 * 60);
    return response;
  } catch (err) {
    console.error("[admin/2fa] error:", err);
    return NextResponse.json({ ok: false, error: "Verification error." }, { status: 500 });
  }
}
