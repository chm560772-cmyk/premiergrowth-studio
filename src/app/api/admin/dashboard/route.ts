import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/security";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const [clients, tickets, auditLogs, adminSessions, clientSessions] = await Promise.all([
    db.client.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        company: true,
        suspended: true,
        createdAt: true,
        _count: { select: { tickets: true } },
      },
    }),
    db.ticket.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        client: { select: { id: true, name: true, email: true, username: true, suspended: true } },
        messages: { orderBy: { createdAt: "asc" }, select: { id: true, sender: true, body: true, createdAt: true } },
        attachments: { select: { id: true, originalName: true, mimeType: true, sizeBytes: true, createdAt: true } },
      },
    }),
    db.securityAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    db.adminSession.findMany({
      where: { revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { lastActivityAt: "desc" },
      select: { id: true, ip: true, userAgent: true, twoFactorVerified: true, lastActivityAt: true, createdAt: true },
    }),
    db.clientSession.findMany({
      where: { revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { lastActivityAt: "desc" },
      select: {
        id: true,
        ip: true,
        userAgent: true,
        lastActivityAt: true,
        client: { select: { id: true, username: true, email: true } },
      },
    }),
  ]);

  return NextResponse.json({
    ok: true,
    clients,
    tickets,
    auditLogs,
    sessions: { adminSessions, clientSessions },
  });
}
