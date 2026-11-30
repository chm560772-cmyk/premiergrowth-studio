import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { generateTotpCode, safeEqual } from "@/lib/security";

/**
 * ONE-TIME TOTP SETUP HELPER (LOCAL DEV ONLY)
 * Disabled in production to prevent any TOTP secret exposure.
 */
export async function GET(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production." }, { status: 404 });
  }

  const setupToken = process.env.ADMIN_SETUP_TOKEN;
  if (!setupToken) {
    return NextResponse.json({ error: "Setup not enabled." }, { status: 404 });
  }

  const url = new URL(request.url);
  const provided = url.searchParams.get("token") || "";
  if (!provided || !safeEqual(provided, setupToken)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const secret = process.env.ADMIN_TOTP_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "ADMIN_TOTP_SECRET not set." }, { status: 500 });
  }

  const email = process.env.ADMIN_OWNER_EMAIL || "";
  const currentCode = generateTotpCode(secret, 0);
  const issuer = "Premier Growth Studio";
  const otpauthUri = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(email)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;

  const qrDataUrl = await QRCode.toDataURL(otpauthUri, { width: 280, margin: 2 });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Owner 2FA QR Setup — Premier Growth Studio</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #09090b; color: #f4f4f5; font-family: system-ui, -apple-system, sans-serif; padding: 24px; }
    .card { max-width: 420px; width: 100%; background: #18181b; border: 1px solid #27272a; border-radius: 16px; padding: 28px; text-align: center; box-shadow: 0 20px 50px rgba(0,0,0,0.5); }
    h1 { font-size: 20px; margin: 0 0 8px; }
    p { font-size: 14px; color: #a1a1aa; margin: 0 0 20px; line-height: 1.5; }
    .qr-wrap { background: #fff; padding: 12px; border-radius: 12px; display: inline-block; margin-bottom: 20px; }
    .qr-wrap img { display: block; width: 240px; height: 240px; }
    .box { background: #09090b; border: 1px solid #27272a; border-radius: 10px; padding: 12px; margin-bottom: 12px; text-align: left; font-size: 13px; }
    .label { color: #71717a; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 4px; }
    code { color: #34d399; font-family: ui-monospace, monospace; font-size: 14px; word-break: break-all; }
    .warn { color: #fbbf24; font-size: 12px; margin-top: 16px; line-height: 1.4; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Owner 2FA Setup</h1>
    <p>Google Authenticator ya Authy app khol kar yeh QR code scan karein.</p>
    <div class="qr-wrap">
      <img src="${qrDataUrl}" alt="TOTP QR Code" />
    </div>
    <div class="box">
      <div class="label">Account Email</div>
      <code>${email}</code>
    </div>
    <div class="box">
      <div class="label">Manual Secret Key</div>
      <code>${secret}</code>
    </div>
    <div class="box">
      <div class="label">Current Verification Code</div>
      <code>${currentCode}</code>
    </div>
    <div class="warn">Scan karne ke baad <code>ADMIN_SETUP_TOKEN</code> ko <code>.env</code> se remove kar dein, phir <code>/ticketsareeb</code> par login karein.</div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
