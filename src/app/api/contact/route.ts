import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { sendWhatsAppToOwner } from "@/lib/whatsapp-server";
import {
  checkRateLimit,
  CLIENT_COOKIE_NAME,
  generateRandomToken,
  getClientIp,
  getClientSessionExpiry,
  getUserAgent,
  hashToken,
  isValidEmail,
  logSecurityEvent,
  sanitizeText,
  setSecureCookie,
  verifySameOrigin,
} from "@/lib/security";

function generateTicketId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `PG-${num}`;
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    const ip = getClientIp(request);
    const ipLimit = checkRateLimit(`contact_ip:${ip}`, 5, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Too many tickets created. Please wait ${ipLimit.retryAfterSec}s before trying again.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();

    // Honeypot anti-bot field
    if (body?.website_hp && String(body.website_hp).trim().length > 0) {
      await logSecurityEvent({
        actorType: "anonymous",
        event: "HONEYPOT_TRIGGERED",
        detail: "Bot filled hidden honeypot field on contact form",
        request,
      });
      return NextResponse.json({ ok: false, error: "Request rejected" }, { status: 400 });
    }

    const name = sanitizeText(String(body?.name || ""), 100);
    const company = body?.company ? sanitizeText(String(body.company), 100) : null;
    const email = sanitizeText(String(body?.email || ""), 150).toLowerCase();
    const service = sanitizeText(String(body?.service || "Web Development"), 80);
    const message = sanitizeText(String(body?.message || ""), 2000);

    if (!name || name.length < 2 || !email || !isValidEmail(email) || !message || message.length < 5) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid name, email, and project message (min 5 chars)." },
        { status: 400 }
      );
    }

    // Find or create Client identity cleanly (never trust clientId or role from browser)
    let client = await db.client.findUnique({ where: { email } });
    if (client && client.suspended) {
      await logSecurityEvent({
        actorType: "client",
        actorId: client.id,
        event: "SUSPENDED_CLIENT_BLOCKED",
        detail: `Suspended client ${client.username} attempted to create ticket`,
        request,
      });
      return NextResponse.json(
        { ok: false, error: "Unable to process request." },
        { status: 403 }
      );
    }

    let isNewClient = false;
    if (!client) {
      isNewClient = true;
      const baseUser = email.split("@")[0].replace(/[^a-z0-9_.-]/gi, "").toLowerCase().slice(0, 20) || "client";
      const suffix = crypto.randomBytes(2).toString("hex");
      client = await db.client.create({
        data: {
          email,
          username: `${baseUser}_${suffix}`,
          name,
          company,
        },
      });
    }

    // DB-level email rate limit
    const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);
    const recentCount = await db.ticket.count({
      where: {
        clientId: client.id,
        createdAt: { gte: fifteenMinsAgo },
      },
    });
    if (recentCount >= 3) {
      return NextResponse.json(
        {
          ok: false,
          error: "Ticket limit reached for this email. Please use your existing ticket chat or try again in 15 minutes.",
        },
        { status: 429 }
      );
    }

    let ticketId = generateTicketId();
    const existing = await db.ticket.findUnique({ where: { ticketId } });
    if (existing) {
      ticketId = `PG-${Math.floor(10000 + Math.random() * 89999)}`;
    }

    const rawSessionToken = isNewClient ? generateRandomToken(32) : null;

    const ticket = await db.$transaction(async (tx) => {
      const created = await tx.ticket.create({
        data: {
          ticketId,
          clientId: client.id,
          service,
          status: "open",
          messages: {
            create: [
              {
                sender: "client",
                body: message,
              },
              {
                sender: "system",
                body: isNewClient
                  ? `Ticket #${ticketId} created! Save your login details to reopen this chat anytime — Email: ${client.email} | Username: ${client.username}`
                  : `Ticket #${ticketId} created! Verify via OTP under "Reopen Ticket" to access this chat.`,
              },
            ],
          },
        },
      });

      if (rawSessionToken) {
        await tx.clientSession.create({
          data: {
            clientId: client.id,
            tokenHash: hashToken(rawSessionToken),
            ip,
            userAgent: getUserAgent(request),
            expiresAt: getClientSessionExpiry(),
          },
        });
      }

      return created;
    });

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://premiergrowth.studio";
    const waText = [
      `🎫 *NEW TICKET: #${ticket.ticketId}*`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `👤 *Client:* ${client.name} (@${client.username})`,
      client.company ? `🏢 *Company:* ${client.company}` : null,
      `📧 *Email:* ${client.email}`,
      `🛠 *Service:* ${ticket.service}`,
      `📝 *Message:*`,
      message,
      `━━━━━━━━━━━━━━━━━━━━`,
      `💬 *Reply directly to this WhatsApp message* to answer the client.`,
      `🔗 ${siteUrl}/ticket/${ticket.ticketId}`,
    ]
      .filter(Boolean)
      .join("\n");

    const waMessageId = await sendWhatsAppToOwner(waText, {
      event: "ticket_created",
      ticketId: ticket.ticketId,
      clientId: client.id,
      service: ticket.service,
    });

    if (waMessageId) {
      await db.ticket.update({
        where: { id: ticket.id },
        data: { waMessageId },
      });
    }

    await logSecurityEvent({
      actorType: "client",
      actorId: client.id,
      event: "TICKET_CREATED",
      detail: `Ticket ${ticket.ticketId} created for client ${client.username}`,
      request,
    });

    const response = NextResponse.json({
      ok: true,
      ticketId: ticket.ticketId,
      ...(isNewClient
        ? {
            username: client.username,
            email: client.email,
            ticketUrl: `/ticket/${ticket.ticketId}`,
          }
        : {
            requiresOtp: true,
            message: "Ticket created! Because this email already exists, verify via OTP under Reopen Ticket to open your chat.",
          }),
      createdAt: ticket.createdAt,
    });

    if (rawSessionToken) {
      setSecureCookie(response, CLIENT_COOKIE_NAME, rawSessionToken, 24 * 60 * 60);
    }
    return response;
  } catch (err) {
    console.error("[contact] error:", err);
    return NextResponse.json(
      { ok: false, error: "Server error" },
      { status: 500 }
    );
  }
}
