import { NextResponse } from "next/server";

/**
 * Legacy server-side pricing for the removed quote wizard. Retired; since
 * 29 November 2026 nothing on this site prices from its own engines.
 */
export async function POST() {
  return NextResponse.json(
    { message: "This calculator has moved to the instant estimate." },
    { status: 410 },
  );
}
