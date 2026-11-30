import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  isValidEmail,
  isValidUsername,
  logSecurityEvent,
  requireAdmin,
  sanitizeText,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const admin = await requireAdmin(request);
  if (!admin) {
    await logSecurityEvent({
      actorType: "anonymous",
      event: "UNAUTHORIZED_ADMIN_API_ACCESS",
      detail: "Blocked unauthorized access to /api/admin/clients",
      request,
    });
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const action = String(body?.action || "create");

    if (action === "suspend" || action === "unsuspend") {
      const clientId = String(body?.clientId || "");
      if (!clientId) {
        return NextResponse.json({ ok: false, error: "clientId required" }, { status: 400 });
      }
      const suspended = action === "suspend";
      const client = await db.client.update({
        where: { id: clientId },
        data: { suspended },
      });

      if (suspended) {
        // Immediately revoke all active sessions for this suspended client
        await db.clientSession.updateMany({
          where: { clientId: client.id, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }

      await logSecurityEvent({
        actorType: "admin",
        actorId: "owner",
        event: suspended ? "CLIENT_SUSPENDED" : "CLIENT_UNSUSPENDED",
        detail: `${suspended ? "Suspended" : "Restored"} client ${client.username} (${client.id})`,
        request,
      });

      return NextResponse.json({ ok: true, client });
    }

    // Create new admin-managed client identity
    const email = sanitizeText(String(body?.email || ""), 150).toLowerCase();
    const username = sanitizeText(String(body?.username || ""), 32).toLowerCase();
    const name = sanitizeText(String(body?.name || ""), 100);
    const company = body?.company ? sanitizeText(String(body.company), 100) : null;

    if (!isValidEmail(email) || !isValidUsername(username) || name.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Valid email, username (3-32 alphanumeric), and name required." },
        { status: 400 }
      );
    }

    const client = await db.client.create({
      data: { email, username, name, company },
    });

    await logSecurityEvent({
      actorType: "admin",
      actorId: "owner",
      event: "CLIENT_CREATED",
      detail: `Created managed client ${client.username} (${client.id})`,
      request,
    });

    return NextResponse.json({ ok: true, client });
  } catch (err) {
    console.error("[admin/clients] error:", err);
    return NextResponse.json({ ok: false, error: "Could not process client request." }, { status: 400 });
  }
}
