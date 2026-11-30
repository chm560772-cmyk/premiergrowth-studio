import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  clearSecureCookie,
  CLIENT_COOKIE_NAME,
  logSecurityEvent,
  requireClient,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const auth = await requireClient(request);
  if (auth) {
    await db.clientSession.update({
      where: { id: auth.session.id },
      data: { revokedAt: new Date() },
    });
    await logSecurityEvent({
      actorType: "client",
      actorId: auth.client.id,
      event: "CLIENT_LOGOUT",
      detail: `Client ${auth.client.username} logged out`,
      request,
    });
  }

  const response = NextResponse.json({ ok: true });
  clearSecureCookie(response, CLIENT_COOKIE_NAME);
  return response;
}
