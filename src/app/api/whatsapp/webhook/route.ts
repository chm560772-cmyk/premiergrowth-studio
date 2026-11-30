import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { safeEqual } from "@/lib/security";

/**
 * Meta WhatsApp Cloud API Webhook Verification (GET)
 */
export async function GET(request: Request) {
  const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN;
  if (!expectedToken) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token") || "";
  const challenge = url.searchParams.get("hub.challenge");

  if (mode === "subscribe" && safeEqual(token, expectedToken) && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
}

/**
 * Receives WhatsApp replies from the agency owner and routes them
 * back into the client's private ticket chat on the website.
 */
export async function POST(request: Request) {
  try {
    const payload = await request.json();

    // Case A: Direct JSON webhook — ALWAYS require configured WHATSAPP_WEBHOOK_SECRET
    if (payload?.ticketId && payload?.message) {
      const secret = process.env.WHATSAPP_WEBHOOK_SECRET;
      if (!secret || !safeEqual(String(payload.secret || ""), secret)) {
        return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
      }

      const ticket = await db.ticket.findUnique({
        where: { ticketId: String(payload.ticketId).toUpperCase().replace(/^#/, "") },
      });

      if (!ticket) {
        return NextResponse.json({ ok: false, error: "Ticket not found" }, { status: 404 });
      }

      await db.ticketMessage.create({
        data: {
          ticketRef: ticket.id,
          sender: "agent",
          body: String(payload.message).trim(),
        },
      });

      if (ticket.status === "open") {
        await db.ticket.update({
          where: { id: ticket.id },
          data: { status: "in-progress" },
        });
      }

      return NextResponse.json({ ok: true, matchedTicket: ticket.ticketId });
    }

    // Case B: Meta WhatsApp Cloud API webhook payload
    const entry = payload?.entry?.[0];
    const change = entry?.changes?.[0]?.value;
    const messages = change?.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const ownerNumber = (process.env.WHATSAPP_OWNER_NUMBER || "").replace(/[^\d]/g, "");
    if (!process.env.WHATSAPP_CLOUD_TOKEN || !ownerNumber) {
      return NextResponse.json({ ok: false, error: "Webhook not configured" }, { status: 403 });
    }

    for (const msg of messages) {
      if (msg.type !== "text" || !msg.text?.body) continue;

      const senderPhone = String(msg.from || "").replace(/[^\d]/g, "");
      if (!senderPhone || senderPhone !== ownerNumber) {
        // Ignore messages not coming from the agency owner
        continue;
      }

      let replyBody = String(msg.text.body).trim();
      const contextMsgId: string | undefined = msg.context?.id;

      let ticket: Awaited<ReturnType<typeof db.ticket.findUnique>> = null;

      // 1. Match by Swipe-to-Reply context.id
      if (contextMsgId) {
        ticket = await db.ticket.findFirst({
          where: {
            OR: [
              { waMessageId: contextMsgId },
              { messages: { some: { waMsgId: contextMsgId } } },
            ],
          },
        });
      }

      // 2. Fallback: match explicit #PG-XXXX or PG-XXXX tag in message text
      if (!ticket) {
        const match = replyBody.match(/#?(PG-\d{4,6})/i);
        if (match) {
          ticket = await db.ticket.findUnique({
            where: { ticketId: match[1].toUpperCase() },
          });
          if (ticket) {
            replyBody = replyBody.replace(match[0], "").trim();
          }
        }
      }

      if (!ticket || !replyBody) continue;

      await db.ticketMessage.create({
        data: {
          ticketRef: ticket.id,
          sender: "agent",
          body: replyBody,
          waMsgId: msg.id || null,
        },
      });

      if (ticket.status === "open") {
        await db.ticket.update({
          where: { id: ticket.id },
          data: { status: "in-progress" },
        });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[whatsapp/webhook] error:", err);
    return NextResponse.json({ ok: false, error: "Webhook error" }, { status: 500 });
  }
}
