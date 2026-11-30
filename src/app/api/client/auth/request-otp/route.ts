import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import {
  checkRateLimit,
  getClientIp,
  hashToken,
  isValidEmail,
  isValidUsername,
  logSecurityEvent,
  sanitizeText,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`otp_req:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: `Too many code requests. Please wait ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const email = sanitizeText(String(body?.email || ""), 150).toLowerCase();
    const username = sanitizeText(String(body?.username || ""), 32).toLowerCase();

    if (!isValidEmail(email) || !isValidUsername(username)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email and username." },
        { status: 400 }
      );
    }

    // Generic response regardless of whether account exists (prevents user enumeration)
    const genericResponse = NextResponse.json({
      ok: true,
      message: "If a matching client profile exists, a 6-digit one-time code has been sent to your registered email.",
    });

    const client = await db.client.findUnique({ where: { email } });
    if (!client || client.username.toLowerCase() !== username || client.suspended) {
      await logSecurityEvent({
        actorType: "anonymous",
        event: "CLIENT_OTP_IGNORED",
        detail: `OTP request did not match active client profile`,
        request,
      });
      return genericResponse;
    }

    // Invalidate previous unused OTPs for this client
    await db.clientOtp.updateMany({
      where: { clientId: client.id, usedAt: null },
      data: { usedAt: new Date() },
    });

    const code = String(crypto.randomInt(100000, 999999));
    const codeHash = hashToken(`${client.id}:${code}`);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    await db.clientOtp.create({
      data: {
        clientId: client.id,
        codeHash,
        expiresAt,
      },
    });

    // Server-side delivery: Resend API (free tier), custom webhook, or dev console fallback
    if (process.env.RESEND_API_KEY) {
      const fromEmail = process.env.RESEND_FROM_EMAIL || "Premier Growth Studio <onboarding@resend.dev>";
      try {
        const resendRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [client.email],
            subject: `✦ Your Verification Code: ${code} — Premier Growth Studio`,
            html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <style>
    @keyframes pgPulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(0.92); }
    }
    @keyframes pgSlideUp {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes pgGlow {
      0%, 100% { box-shadow: 0 8px 24px rgba(17,17,16,0.12); }
      50% { box-shadow: 0 12px 32px rgba(17,17,16,0.22); }
    }
    .pg-card { animation: pgSlideUp 0.55s ease-out both; }
    .pg-dot { display: inline-block; width: 7px; height: 7px; border-radius: 999px; background: #16a34a; margin-right: 6px; animation: pgPulse 2s ease-in-out infinite; }
    .pg-otp-box { animation: pgGlow 3s ease-in-out infinite; }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#EBE9E5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111110;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#EBE9E5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="pg-card" style="max-width:580px;background-color:#F7F5F2;border:1px solid #D5D0C8;border-radius:16px;overflow:hidden;">
          
          <!-- Top Editorial Header -->
          <tr>
            <td style="padding:26px 32px 20px;border-bottom:1px solid #E2DDD5;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="left" style="vertical-align:middle;">
                    <span style="font-family:Georgia,'Times New Roman',serif;font-size:21px;font-weight:700;color:#111110;letter-spacing:-0.02em;">Premier Growth Studio</span>
                    <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:#6B665E;margin-top:4px;">premiergrowth.studio · Digital Craft &amp; Engineering</div>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;background:#EAE6DF;border:1px solid #D5D0C8;border-radius:999px;padding:5px 11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:#111110;">
                      <span class="pg-dot"></span>LIVE PORTAL
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Greeting & Website Overview -->
          <tr>
            <td style="padding:28px 32px 10px;">
              <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#6B665E;margin-bottom:10px;">// CLIENT WORKSPACE VERIFICATION</div>
              <h1 style="margin:0 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:700;color:#111110;line-height:1.25;">Hello ${client.name},</h1>
              <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#3F3C37;">
                You requested secure access to your private client ticket portal on <strong style="color:#111110;">premiergrowth.studio</strong> for account <strong style="color:#111110;">@${client.username}</strong>.
              </p>
              <p style="margin:0 0 22px;font-size:14px;line-height:1.65;color:#524E48;">
                <strong>Premier Growth Studio</strong> is your dedicated full-stack engineering &amp; automation partner — we design and build high-performance Next.js websites, custom web apps, Python automation pipelines, and scalable APIs. Through your private ticket portal, you can chat directly with your developer in real time, share project files securely, and track every milestone with a 24h response SLA.
              </p>
            </td>
          </tr>

          <!-- Prominent OTP Box -->
          <tr>
            <td style="padding:0 32px 24px;">
              <div class="pg-otp-box" style="background-color:#111110;border-radius:14px;padding:24px 20px;text-align:center;">
                <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#A8A29E;margin-bottom:10px;">Your 6-Digit One-Time Code</div>
                <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:36px;font-weight:700;letter-spacing:12px;color:#EBE9E5;padding-left:12px;">${code}</div>
                <div style="margin-top:16px;">
                  <a href="https://premiergrowth.studio/#contact" target="_blank" style="display:inline-block;background-color:#EBE9E5;color:#111110;text-decoration:none;font-size:13px;font-weight:600;padding:10px 22px;border-radius:8px;">Open Ticket Portal &rarr;</a>
                </div>
              </div>
            </td>
          </tr>

          <!-- Full OTP Details & Security Explanation -->
          <tr>
            <td style="padding:0 32px 24px;">
              <div style="background-color:#EFECE6;border:1px solid #DDD8CE;border-radius:12px;padding:18px 20px;">
                <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#111110;margin-bottom:10px;">How This Verification Code Works</div>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;line-height:1.6;color:#524E48;">
                  <tr>
                    <td style="padding:3px 0;"><strong style="color:#111110;">• 5-Minute Expiry:</strong> This code automatically expires in 5 minutes and any older unused codes are invalidated immediately.</td>
                  </tr>
                  <tr>
                    <td style="padding:3px 0;"><strong style="color:#111110;">• Single-Use Only:</strong> Once you enter this code to unlock your ticket history, it is permanently consumed and cannot be reused.</td>
                  </tr>
                  <tr>
                    <td style="padding:3px 0;"><strong style="color:#111110;">• Strict Privacy:</strong> Your session is encrypted and isolated to <strong>${client.email}</strong> (@${client.username}) — no one else can view your messages or attachments.</td>
                  </tr>
                  <tr>
                    <td style="padding:3px 0;"><strong style="color:#111110;">• Security Notice:</strong> Never share this OTP with anyone. Premier Growth Studio will never ask for your code over phone or social media. If you didn't request this login, you can safely ignore this email.</td>
                  </tr>
                </table>
              </div>
            </td>
          </tr>

          <!-- Editorial Footer -->
          <tr>
            <td style="padding:18px 32px 24px;border-top:1px solid #E2DDD5;background-color:#F2EFEA;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="left" style="font-size:12px;color:#6B665E;">
                    <strong style="color:#111110;">Premier Growth Studio</strong><br />
                    Full-Stack Web · AI &amp; Python Automation · Custom Software
                  </td>
                  <td align="right" style="font-size:12px;">
                    <a href="https://premiergrowth.studio" style="color:#111110;text-decoration:none;font-weight:600;">Website</a> &nbsp;·&nbsp;
                    <a href="https://www.upwork.com/freelancers/premiergrowth" style="color:#6B665E;text-decoration:none;">Upwork</a> &nbsp;·&nbsp;
                    <a href="https://www.instagram.com/premiergrowth.co/" style="color:#6B665E;text-decoration:none;">Instagram</a> &nbsp;·&nbsp;
                    <a href="https://github.com/premiergrowth" style="color:#6B665E;text-decoration:none;">GitHub</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
          }),
        });
        if (!resendRes.ok) {
          console.warn("[client-otp] Resend failed:", resendRes.status, await resendRes.text());
        }
      } catch (err) {
        console.warn("[client-otp] Resend error:", err);
      }
    } else if (process.env.OTP_EMAIL_WEBHOOK_URL) {
      try {
        await fetch(process.env.OTP_EMAIL_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ to: client.email, username: client.username, code, expiresInMinutes: 5 }),
        });
      } catch (err) {
        console.warn("[client-otp] Webhook error:", err);
      }
    } else if (process.env.NODE_ENV !== "production") {
      console.info(`[client-otp] Dev OTP for ${client.username} (${client.email}): ${code}`);
    }

    await logSecurityEvent({
      actorType: "client",
      actorId: client.id,
      event: "CLIENT_OTP_ISSUED",
      detail: `One-time code issued for client ${client.username} (5m TTL)`,
      request,
    });

    return genericResponse;
  } catch (err) {
    console.error("[client/request-otp] error:", err);
    return NextResponse.json({ ok: false, error: "Request failed." }, { status: 500 });
  }
}
