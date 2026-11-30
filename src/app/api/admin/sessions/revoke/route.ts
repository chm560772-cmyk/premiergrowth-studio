import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { logSecurityEvent, requireAdmin, verifySameOrigin } from "@/lib/security";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const type = String(body?.type || "");
    const sessionId = String(body?.sessionId || "");

    if (!sessionId || (type !== "admin" && type !== "client")) {
      return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
    }

    if (type === "admin") {
      await db.adminSession.update({
        where: { id: sessionId },
        data: { revokedAt: new Date() },
      });
    } else {
      await db.clientSession.update({
        where: { id: sessionId },
        data: { revokedAt: new Date() },
      });
    }

    await logSecurityEvent({
      actorType: "admin",
      actorId: "owner",
      event: "SESSION_REVOKED",
      detail: `Owner revoked ${type} session ${sessionId}`,
      request,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not revoke session" }, { status: 400 });
  }
}
