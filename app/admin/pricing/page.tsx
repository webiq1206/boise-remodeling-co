"use client";

import { PortalShell } from "@/components/portal/PortalShell";

/**
 * Retired on 29 November 2026 (owner: "Absolutely nothing can use the old
 * original estimators"). This page edited the unit costs behind this site's own estimate engine. That engine prices nothing any more; every rate comes from the published P5 cost book.
 */
export default function RetiredPage() {
  return (
    <PortalShell variant="admin" title="Unit costs">
      <div className="max-w-xl space-y-3">
        <h1 className="text-xl">Unit costs have moved</h1>
        <p className="text-sm text-muted-foreground">Every price now comes from the one published P5 cost book. This site's own unit costs are no longer read by anything, so they are no longer edited here.</p>
        <a
          className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm"
          href="https://p5homeco.com/admin/pricing"
          target="_blank"
          rel="noreferrer"
        >
          Open P5 pricing
        </a>
      </div>
    </PortalShell>
  );
}
