// Setup script: creates two test clients + sessions directly in DB
// Run with: bun run scratch/setup-test-clients.ts
import { db } from "../src/lib/db";
import crypto from "crypto";

function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

async function main() {
  const ts = Date.now();
  const emailA = `sta_${ts}@sectest.dev`;
  const emailB = `stb_${ts}@sectest.dev`;

  // Create Client A
  const clientA = await db.client.create({
    data: {
      email: emailA,
      username: `testclient_a_${ts}`,
      name: "SecTestA",
    },
  });

  // Create Client B
  const clientB = await db.client.create({
    data: {
      email: emailB,
      username: `testclient_b_${ts}`,
      name: "SecTestB",
    },
  });

  // Create Ticket A
  const ticketA = await db.ticket.create({
    data: {
      ticketId: `PG-TA${String(ts).slice(-4)}`,
      clientId: clientA.id,
      service: "Web Development",
      status: "open",
      messages: {
        create: [{ sender: "client", body: "Test message from Client A" }],
      },
    },
  });

  // Create Ticket B
  const ticketB = await db.ticket.create({
    data: {
      ticketId: `PG-TB${String(ts).slice(-4)}`,
      clientId: clientB.id,
      service: "Web Development",
      status: "open",
      messages: {
        create: [{ sender: "client", body: "Test message from Client B - PRIVATE" }],
      },
    },
  });

  // Create Session A
  const tokenA = crypto.randomBytes(32).toString("hex");
  await db.clientSession.create({
    data: {
      clientId: clientA.id,
      tokenHash: hashToken(tokenA),
      ip: "127.0.0.1",
      userAgent: "SecurityTest/1.0",
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  // Create Session B
  const tokenB = crypto.randomBytes(32).toString("hex");
  await db.clientSession.create({
    data: {
      clientId: clientB.id,
      tokenHash: hashToken(tokenB),
      ip: "127.0.0.1",
      userAgent: "SecurityTest/1.0",
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  // Output test config
  const config = {
    emailA, emailB,
    ticketA: ticketA.ticketId,
    ticketB: ticketB.ticketId,
    cookieA: tokenA,
    cookieB: tokenB,
    clientAId: clientA.id,
    clientBId: clientB.id,
  };
  console.log(JSON.stringify(config));
}

main().catch(console.error).finally(() => db.$disconnect());
