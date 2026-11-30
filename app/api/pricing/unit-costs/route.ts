import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Retired. The local estimators are unused. It served unit cost overrides to this site's own estimate engine in the browser.
 */
const gone = () =>
  NextResponse.json(
    { message: "This calculator has moved to the instant estimate." },
    { status: 410, headers: { "cache-control": "no-store" } },
  );

export { gone as GET, gone as POST, gone as PUT, gone as PATCH, gone as DELETE };
