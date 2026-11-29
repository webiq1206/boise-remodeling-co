import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Retired on 29 November 2026 (owner: "Absolutely nothing can use the old
 * original estimators"). It served unit cost overrides to this site's own estimate engine in the browser.
 */
const gone = () =>
  NextResponse.json(
    { message: "This calculator has moved to the instant estimate." },
    { status: 410, headers: { "cache-control": "no-store" } },
  );

export { gone as GET, gone as POST, gone as PUT, gone as PATCH, gone as DELETE };
