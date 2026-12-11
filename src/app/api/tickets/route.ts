import crypto from "crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  checkRateLimit,
  getClientIp,
  isValidEmail,
  logSecurityEvent,
  safeEqual,
} from "@/lib/security";

const MAX_BODY_BYTES = 1024 * 1024; // 1 MB
const RATE_LIMIT_MAX = 60;
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute

const ALLOWED_CATEGORIES = [
  "sales_inquiry",
  "support_request",
  "invoice_billing",
  "partnership",
  "feedback",
  "other",
] as const;

const ALLOWED_PRIORITIES = ["high", "normal", "low"] as const;

function cleanInput(value: string, maxLen: number): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

async function generateZeroPaddedTicketId(): Promise<string> {
  const baseCount = await db.ticket.count();
  for (let offset = 1; offset <= 25; offset++) {
    const candidate = `PG-${String(baseCount + offset).padStart(6, "0")}`;
    const exists = await db.ticket.findUnique({
      where: { ticketId: candidate },
      select: { id: true },
    });
    if (!exists) return candidate;
  }
  const fallbackNum = crypto.randomInt(100000, 999999);
  return `PG-${fallbackNum}`;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);

  // 1. Rate limiting: 60 requests per minute per IP
  const limit = checkRateLimit(`tickets_api_ip:${ip}`, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: `Rate limit exceeded. Retry after ${limit.retryAfterSec}s.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  // 2. Bearer token authentication
  const expectedSecret = process.env.TICKET_API_SECRET?.trim();
  const authHeader = request.headers.get("authorization") || "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const providedToken = match ? match[1].trim() : "";

  if (!expectedSecret || !providedToken || !safeEqual(providedToken, expectedSecret)) {
    await logSecurityEvent({
      actorType: "anonymous",
      event: "TICKET_API_UNAUTHORIZED",
      detail: "Missing or invalid Bearer token on POST /api/tickets",
      request,
    });
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  // 3. Request size limit (1 MB)
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > MAX_BODY_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Payload too large. Maximum request size is 1 MB." },
        { status: 413 }
      );
    }
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json({ ok: false, error: "Unable to read request body" }, { status: 400 });
  }

  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Payload too large. Maximum request size is 1 MB." },
      { status: 413 }
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ ok: false, error: "Request body must be a JSON object" }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  // 4. Field validation
  if (body.name !== undefined && typeof body.name !== "string") {
    return NextResponse.json({ ok: false, error: "Field 'name' must be a string" }, { status: 400 });
  }
  if (typeof body.email !== "string" || !body.email.trim()) {
    return NextResponse.json({ ok: false, error: "Field 'email' is required" }, { status: 400 });
  }
  const email = cleanInput(body.email, 150).toLowerCase();
  if (!isValidEmail(email)) {
    return NextResponse.json({ ok: false, error: "Field 'email' must be a valid email address" }, { status: 400 });
  }

  if (typeof body.subject !== "string" || !body.subject.trim()) {
    return NextResponse.json({ ok: false, error: "Field 'subject' is required" }, { status: 400 });
  }
  const subject = cleanInput(body.subject, 300);

  if (
    typeof body.category !== "string" ||
    !ALLOWED_CATEGORIES.includes(body.category as (typeof ALLOWED_CATEGORIES)[number])
  ) {
    return NextResponse.json(
      {
        ok: false,
        error: `Field 'category' must be one of: ${ALLOWED_CATEGORIES.join(", ")}`,
      },
      { status: 400 }
    );
  }
  const category = body.category;

  const rawPriority = body.priority === undefined ? "normal" : body.priority;
  if (
    typeof rawPriority !== "string" ||
    !ALLOWED_PRIORITIES.includes(rawPriority as (typeof ALLOWED_PRIORITIES)[number])
  ) {
    return NextResponse.json(
      {
        ok: false,
        error: `Field 'priority' must be one of: ${ALLOWED_PRIORITIES.join(", ")}`,
      },
      { status: 400 }
    );
  }
  const priority = rawPriority;

  if (body.summary !== undefined && typeof body.summary !== "string") {
    return NextResponse.json({ ok: false, error: "Field 'summary' must be a string" }, { status: 400 });
  }
  const summary = typeof body.summary === "string" ? cleanInput(body.summary, 2000) : "";

  if (typeof body.message !== "string" || !body.message.trim()) {
    return NextResponse.json({ ok: false, error: "Field 'message' is required" }, { status: 400 });
  }
  const message = cleanInput(body.message, 50000);

  if (body.source !== undefined && typeof body.source !== "string") {
    return NextResponse.json({ ok: false, error: "Field 'source' must be a string" }, { status: 400 });
  }
  const source =
    typeof body.source === "string" && body.source.trim()
      ? cleanInput(body.source, 60)
      : "email-ai";

  const rawName = typeof body.name === "string" ? cleanInput(body.name, 100) : "";
  const clientName = rawName || email.split("@")[0] || "Client";

  try {
    // 5. Find or create client record
    let client = await db.client.findUnique({ where: { email } });
    if (!client) {
      const baseUser =
        email
          .split("@")[0]
          .replace(/[^a-z0-9_.-]/gi, "")
          .toLowerCase()
          .slice(0, 20) || "client";
      const suffix = crypto.randomBytes(2).toString("hex");
      client = await db.client.create({
        data: {
          email,
          username: `${baseUser}_${suffix}`,
          name: clientName,
        },
      });
    }

    const ticketId = await generateZeroPaddedTicketId();

    const created = await db.ticket.create({
      data: {
        ticketId,
        clientId: client.id,
        service: category,
        subject,
        category,
        priority,
        summary: summary || null,
        source,
        status: "open",
        messages: {
          create: [
            {
              sender: "client",
              body: message,
            },
          ],
        },
      },
      select: {
        ticketId: true,
        status: true,
      },
    });

    await logSecurityEvent({
      actorType: "system",
      actorId: client.id,
      event: "TICKET_API_CREATED",
      detail: `Ticket ${created.ticketId} created via API (source=${source}, category=${category}, priority=${priority})`,
      request,
    });

    return NextResponse.json(
      {
        ticket_id: created.ticketId,
        status: created.status,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/tickets error:", err);
    return NextResponse.json({ ok: false, error: "Internal server error" }, { status: 500 });
  }
}
