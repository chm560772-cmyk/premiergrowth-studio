import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  checkRateLimit,
  getClientIp,
  logSecurityEvent,
  requireClient,
  verifySameOrigin,
} from "@/lib/security";
import {
  createSignedAttachmentUrl,
  savePrivateAttachment,
  validateAttachmentBuffer,
} from "@/lib/storage";

export async function POST(
  request: Request,
  context: { params: Promise<{ ticketId: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`upload:${ip}`, 5, 5 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: `Upload limit exceeded. Wait ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const clientAuth = await requireClient(request);
  if (!clientAuth) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { ticketId: rawId } = await context.params;
    const ticketId = rawId.toUpperCase();

    const ticket = await db.ticket.findUnique({ where: { ticketId } });
    if (!ticket || ticket.clientId !== clientAuth.client.id) {
      if (ticket) {
        await logSecurityEvent({
          actorType: "client",
          actorId: clientAuth.client.id,
          event: "IDOR_UPLOAD_BLOCKED",
          detail: `Client ${clientAuth.client.username} attempted upload to ticket ${ticketId}`,
          request,
        });
      }
      return NextResponse.json({ ok: false, error: "Ticket not found." }, { status: 404 });
    }

    const form = await request.formData();
    const file = form.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ ok: false, error: "File is required." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const check = validateAttachmentBuffer(buffer, file.type, file.name);
    if (!check.ok) {
      await logSecurityEvent({
        actorType: "client",
        actorId: clientAuth.client.id,
        event: "DANGEROUS_UPLOAD_BLOCKED",
        detail: `Blocked upload (${file.type}) on ${ticketId}: ${check.error}`,
        request,
      });
      return NextResponse.json({ ok: false, error: check.error }, { status: 400 });
    }

    const storageName = await savePrivateAttachment(buffer, check.ext);
    const safeOriginalName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);

    const attachment = await db.ticketAttachment.create({
      data: {
        ticketRef: ticket.id,
        clientId: clientAuth.client.id,
        originalName: safeOriginalName,
        storageName,
        mimeType: file.type,
        sizeBytes: buffer.length,
        sha256: check.sha256,
      },
    });

    await logSecurityEvent({
      actorType: "client",
      actorId: clientAuth.client.id,
      event: "ATTACHMENT_UPLOADED",
      detail: `Uploaded ${attachment.id} (${buffer.length} bytes) to ${ticketId}`,
      request,
    });

    return NextResponse.json({
      ok: true,
      attachment: {
        id: attachment.id,
        originalName: attachment.originalName,
        mimeType: attachment.mimeType,
        sizeBytes: attachment.sizeBytes,
        createdAt: attachment.createdAt,
        downloadUrl: createSignedAttachmentUrl(attachment.id, clientAuth.client.id, 60),
      },
    });
  } catch (err) {
    console.error("[attachments/POST] error:", err);
    return NextResponse.json({ ok: false, error: "Upload failed." }, { status: 500 });
  }
}
