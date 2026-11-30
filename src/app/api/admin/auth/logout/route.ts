import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  ADMIN_COOKIE_NAME,
  clearSecureCookie,
  logSecurityEvent,
  requireAdmin,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const session = await requireAdmin(request, { allowPending2FA: true });
  if (session) {
    await db.adminSession.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });
    await logSecurityEvent({
      actorType: "admin",
      actorId: "owner",
      event: "ADMIN_LOGOUT",
      detail: "Owner logged out and session revoked",
      request,
    });
  }

  const response = NextResponse.json({ ok: true });
  clearSecureCookie(response, ADMIN_COOKIE_NAME);
  return response;
}
