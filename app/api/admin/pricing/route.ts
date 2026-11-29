import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Retired on 29 November 2026 (owner: "Absolutely nothing can use the old
 * original estimators"). It read and saved unit cost overrides for this site's own estimate engine.
 */
const gone = () =>
  NextResponse.json(
    { message: "This calculator has moved to the instant estimate. Rates are published at p5homeco.com/admin/pricing." },
    { status: 410, headers: { "cache-control": "no-store" } },
  );

export { gone as GET, gone as POST, gone as PUT, gone as PATCH, gone as DELETE };
