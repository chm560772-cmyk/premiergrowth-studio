import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendWhatsAppToOwner } from "@/lib/whatsapp-server";
import {
  checkRateLimit,
  getClientIp,
  logSecurityEvent,
  requireAdmin,
  requireClient,
  sanitizeText,
  verifySameOrigin,
} from "@/lib/security";
import { createSignedAttachmentUrl } from "@/lib/storage";

export async function GET(
  request: Request,
  context: { params: Promise<{ ticketId: string }> }
) {
  try {
    const { ticketId: rawId } = await context.params;
    const ticketId = rawId.toUpperCase();

    const admin = await requireAdmin(request);
    const clientAuth = admin ? null : await requireClient(request);

    if (!admin && !clientAuth) {
      return NextResponse.json(
        { ok: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    const ticket = await db.ticket.findUnique({
      where: { ticketId },
      include: {
        client: { select: { id: true, name: true, company: true, username: true } },
        messages: {
          orderBy: { createdAt: "asc" },
          select: { id: true, sender: true, body: true, createdAt: true },
        },
        attachments: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            clientId: true,
            originalName: true,
            mimeType: true,
            sizeBytes: true,
            createdAt: true,
          },
        },
      },
    });

    // Strict IDOR protection: verify ticket exists AND belongs to the authenticated client (unless owner admin)
    if (!ticket || (!admin && ticket.clientId !== clientAuth!.client.id)) {
      if (clientAuth && ticket) {
        await logSecurityEvent({
          actorType: "client",
          actorId: clientAuth.client.id,
          event: "IDOR_TICKET_READ_BLOCKED",
          detail: `Client ${clientAuth.client.username} attempted to access ticket ${ticketId} owned by another client`,
          request,
        });
      }
      return NextResponse.json({ ok: false, error: "Ticket not found." }, { status: 404 });
    }

    const signedAttachments = ticket.attachments.map((att) => ({
      id: att.id,
      originalName: att.originalName,
      mimeType: att.mimeType,
      sizeBytes: att.sizeBytes,
      createdAt: att.createdAt,
      downloadUrl: createSignedAttachmentUrl(att.id, att.clientId, 60),
    }));

    return NextResponse.json({
      ok: true,
      ticket: {
        ticketId: ticket.ticketId,
        name: ticket.client.name,
        company: ticket.client.company,
        username: ticket.client.username,
        service: ticket.service,
        status: ticket.status,
        createdAt: ticket.createdAt,
        messages: ticket.messages,
        attachments: signedAttachments,
      },
    });
  } catch (err) {
    console.error("[tickets/GET] error:", err);
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ ticketId: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    const { ticketId: rawId } = await context.params;
    const ticketId = rawId.toUpperCase();
    const ip = getClientIp(request);

    const chatLimit = checkRateLimit(`chat:${ticketId}:${ip}`, 10, 60 * 1000);
    if (!chatLimit.allowed) {
      return NextResponse.json(
        { ok: false, error: `Rate limit exceeded. Wait ${chatLimit.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const clientAuth = await requireClient(request);
    if (!clientAuth) {
      return NextResponse.json(
        { ok: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    const ticket = await db.ticket.findUnique({
      where: { ticketId },
    });

    // Strict ownership check: NEVER allow Client A to post into Client B's ticket
    if (!ticket || ticket.clientId !== clientAuth.client.id) {
      if (ticket) {
        await logSecurityEvent({
          actorType: "client",
          actorId: clientAuth.client.id,
          event: "IDOR_TICKET_WRITE_BLOCKED",
          detail: `Client ${clientAuth.client.username} attempted to send message into ticket ${ticketId}`,
          request,
        });
      }
      return NextResponse.json({ ok: false, error: "Ticket not found." }, { status: 404 });
    }

    const body = await request.json();
    const text = sanitizeText(String(body?.message || ""), 1500);
    if (!text) {
      return NextResponse.json({ ok: false, error: "Message is required." }, { status: 400 });
    }

    const [saved] = await db.$transaction([
      db.ticketMessage.create({
        data: {
          ticketRef: ticket.id,
          sender: "client",
          body: text,
        },
        select: {
          id: true,
          sender: true,
          body: true,
          createdAt: true,
        },
      }),
      db.ticket.update({
        where: { id: ticket.id },
        data: { updatedAt: new Date() },
      }),
    ]);

    const waText = [
      `💬 *REPLY ON #${ticket.ticketId}* (@${clientAuth.client.username})`,
      text,
      `—`,
      `Reply to this message on WhatsApp to respond to the client.`,
    ].join("\n");

    const waMsgId = await sendWhatsAppToOwner(waText, {
      event: "client_message",
      ticketId: ticket.ticketId,
      clientId: clientAuth.client.id,
      message: text,
    });

    if (waMsgId) {
      await db.$transaction([
        db.ticket.update({ where: { id: ticket.id }, data: { waMessageId: waMsgId } }),
        db.ticketMessage.update({ where: { id: saved.id }, data: { waMsgId } }),
      ]);
    }

    return NextResponse.json({ ok: true, message: saved });
  } catch (err) {
    console.error("[tickets/POST] error:", err);
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 });
  }
}
