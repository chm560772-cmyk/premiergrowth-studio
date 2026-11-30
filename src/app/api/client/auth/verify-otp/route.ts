import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  checkRateLimit,
  CLIENT_COOKIE_NAME,
  generateRandomToken,
  getClientIp,
  getClientSessionExpiry,
  getUserAgent,
  hashToken,
  isValidEmail,
  isValidUsername,
  logSecurityEvent,
  safeEqual,
  sanitizeText,
  setSecureCookie,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`otp_verify:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: `Too many verification attempts. Wait ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const email = sanitizeText(String(body?.email || ""), 150).toLowerCase();
    const username = sanitizeText(String(body?.username || ""), 32).toLowerCase();
    const code = String(body?.code || "").trim();

    if (!isValidEmail(email) || !isValidUsername(username) || !/^\d{6}$/.test(code)) {
      return NextResponse.json({ ok: false, error: "Invalid verification details." }, { status: 401 });
    }

    const client = await db.client.findUnique({ where: { email } });
    if (!client || client.username.toLowerCase() !== username || client.suspended) {
      await logSecurityEvent({
        actorType: "anonymous",
        event: "CLIENT_OTP_VERIFY_FAILED",
        detail: `Failed OTP verification (unknown or suspended profile)`,
        request,
      });
      return NextResponse.json({ ok: false, error: "Invalid or expired code." }, { status: 401 });
    }

    const otp = await db.clientOtp.findFirst({
      where: {
        clientId: client.id,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!otp || otp.attempts >= 5) {
      await logSecurityEvent({
        actorType: "client",
        actorId: client.id,
        event: "CLIENT_OTP_EXPIRED_OR_LOCKED",
        detail: `OTP missing, expired, or max attempts exceeded for ${client.username}`,
        request,
      });
      return NextResponse.json({ ok: false, error: "Invalid or expired code." }, { status: 401 });
    }

    const candidateHash = hashToken(`${client.id}:${code}`);
    if (!safeEqual(candidateHash, otp.codeHash)) {
      await db.clientOtp.update({
        where: { id: otp.id },
        data: { attempts: { increment: 1 } },
      });
      await logSecurityEvent({
        actorType: "client",
        actorId: client.id,
        event: "CLIENT_OTP_WRONG_CODE",
        detail: `Incorrect OTP attempt for ${client.username}`,
        request,
      });
      return NextResponse.json({ ok: false, error: "Invalid or expired code." }, { status: 401 });
    }

    // Single-use: mark OTP as used immediately inside transaction
    const rawSessionToken = generateRandomToken(32);
    const tokenHash = hashToken(rawSessionToken);

    await db.$transaction([
      db.clientOtp.update({
        where: { id: otp.id },
        data: { usedAt: new Date() },
      }),
      db.clientSession.create({
        data: {
          clientId: client.id,
          tokenHash,
          ip,
          userAgent: getUserAgent(request),
          expiresAt: getClientSessionExpiry(),
        },
      }),
    ]);

    await logSecurityEvent({
      actorType: "client",
      actorId: client.id,
      event: "CLIENT_LOGIN_SUCCESS",
      detail: `Client ${client.username} authenticated via OTP`,
      request,
    });

    const response = NextResponse.json({
      ok: true,
      client: {
        username: client.username,
        name: client.name,
      },
    });
    setSecureCookie(response, CLIENT_COOKIE_NAME, rawSessionToken, 24 * 60 * 60);
    return response;
  } catch (err) {
    console.error("[client/verify-otp] error:", err);
    return NextResponse.json({ ok: false, error: "Verification failed." }, { status: 500 });
  }
}
