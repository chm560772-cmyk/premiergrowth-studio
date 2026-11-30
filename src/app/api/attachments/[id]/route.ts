import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { logSecurityEvent, requireAdmin, requireClient } from "@/lib/security";
import { readPrivateAttachment, verifySignedAttachmentUrl } from "@/lib/storage";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const url = new URL(request.url);
    const exp = url.searchParams.get("exp");
    const sig = url.searchParams.get("sig");

    const admin = await requireAdmin(request);
    const clientAuth = admin ? null : await requireClient(request);

    if (!admin && !clientAuth) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    const attachment = await db.ticketAttachment.findUnique({
      where: { id },
      include: { ticket: { select: { clientId: true } } },
    });

    if (!attachment) {
      return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
    }

    // Strict ownership verification: attachment.clientId AND parent ticket.clientId
    if (!admin) {
      const ownsAttachment =
        attachment.clientId === clientAuth!.client.id &&
        attachment.ticket.clientId === clientAuth!.client.id;

      if (!ownsAttachment) {
        await logSecurityEvent({
          actorType: "client",
          actorId: clientAuth!.client.id,
          event: "IDOR_ATTACHMENT_BLOCKED",
          detail: `Client ${clientAuth!.client.username} attempted to download attachment ${id}`,
          request,
        });
        return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
      }

      if (!verifySignedAttachmentUrl(attachment.id, attachment.clientId, exp, sig)) {
        return NextResponse.json({ ok: false, error: "Signed URL expired or invalid." }, { status: 403 });
      }
    }

    const safeFilename = attachment.originalName.replace(/["\r\n\\]/g, "_");
    const buffer = await readPrivateAttachment(attachment.storageName);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": attachment.mimeType,
        "Content-Disposition": `attachment; filename="${safeFilename}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    console.error("[attachments/GET] error:", err);
    return NextResponse.json({ ok: false, error: "File unavailable" }, { status: 404 });
  }
}
