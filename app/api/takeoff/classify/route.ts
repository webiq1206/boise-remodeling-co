import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Retired on 29 November 2026 (owner: "Absolutely nothing can use the old
 * original estimators"). It classified a pasted takeoff and priced it from this site's own rate book.
 */
const gone = () =>
  NextResponse.json(
    { message: "This calculator has moved to P5 Scopes at p5homeco.com/scopes." },
    { status: 410, headers: { "cache-control": "no-store" } },
  );

export { gone as GET, gone as POST, gone as PUT, gone as PATCH, gone as DELETE };
