import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Retired. The local estimators are unused. It read and saved unit cost overrides for this site's own estimate engine.
 */
const gone = () =>
  NextResponse.json(
    { message: "This calculator has moved to the instant estimate. Rates are published at p5homeco.com/admin/pricing." },
    { status: 410, headers: { "cache-control": "no-store" } },
  );

export { gone as GET, gone as POST, gone as PUT, gone as PATCH, gone as DELETE };
