import { NextResponse } from "next/server";

/**
 * This endpoint has been removed.
 * The old device-lock / email-verify system has been replaced by the
 * secure OTP-based ClientSession system in /api/client/auth/*.
 * Any request here is rejected with 410 Gone.
 */
export async function POST() {
  return NextResponse.json(
    { ok: false, error: "This endpoint no longer exists." },
    { status: 410 }
  );
}
