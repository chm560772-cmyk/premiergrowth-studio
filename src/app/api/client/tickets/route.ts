import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireClient } from "@/lib/security";

export async function GET(request: Request) {
  const auth = await requireClient(request);
  if (!auth) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  // Strict server-side isolation: ONLY tickets owned by auth.client.id
  const tickets = await db.ticket.findMany({
    where: { clientId: auth.client.id },
    orderBy: { updatedAt: "desc" },
    select: {
      ticketId: true,
      service: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { messages: true, attachments: true } },
    },
  });

  return NextResponse.json({
    ok: true,
    client: {
      name: auth.client.name,
      username: auth.client.username,
      company: auth.client.company,
    },
    tickets,
  });
}
