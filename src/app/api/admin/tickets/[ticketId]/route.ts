import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { logSecurityEvent, requireAdmin, sanitizeText, verifySameOrigin } from "@/lib/security";

export async function POST(
  request: Request,
  context: { params: Promise<{ ticketId: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { ticketId: rawId } = await context.params;
    const ticketId = rawId.toUpperCase();
    const body = await request.json();

    const ticket = await db.ticket.findUnique({ where: { ticketId } });
    if (!ticket) {
      return NextResponse.json({ ok: false, error: "Ticket not found" }, { status: 404 });
    }

    const messageText = body?.message ? sanitizeText(String(body.message), 2000) : "";
    const status = body?.status ? String(body.status) : "";

    if (messageText) {
      await db.$transaction([
        db.ticketMessage.create({
          data: {
            ticketRef: ticket.id,
            sender: "agent",
            body: messageText,
          },
        }),
        db.ticket.update({
          where: { id: ticket.id },
          data: {
            updatedAt: new Date(),
            ...(status && ["open", "in-progress", "resolved"].includes(status) ? { status } : {}),
          },
        }),
      ]);
    } else if (status && ["open", "in-progress", "resolved"].includes(status)) {
      await db.ticket.update({
        where: { id: ticket.id },
        data: { status },
      });
    }

    await logSecurityEvent({
      actorType: "admin",
      actorId: "owner",
      event: "ADMIN_TICKET_ACTION",
      detail: `Owner updated ticket ${ticketId}${status ? ` status=${status}` : ""}${messageText ? " (replied)" : ""}`,
      request,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ ticketId: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { ticketId: rawId } = await context.params;
    const ticketId = rawId.toUpperCase();
    const ticket = await db.ticket.findUnique({ where: { ticketId } });
    if (!ticket) {
      return NextResponse.json({ ok: false, error: "Ticket not found" }, { status: 404 });
    }

    await db.ticket.delete({ where: { id: ticket.id } });

    await logSecurityEvent({
      actorType: "admin",
      actorId: "owner",
      event: "ADMIN_TICKET_DELETED",
      detail: `Owner deleted ticket ${ticketId}`,
      request,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 });
  }
}
