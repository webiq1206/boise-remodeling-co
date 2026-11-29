"use client";

import { PortalShell } from "@/components/portal/PortalShell";

/**
 * Retired on 29 November 2026 (owner: "Absolutely nothing can use the old
 * original estimators"). This page priced a takeoff from this site's own rate book. Scopes and plans are now read and priced in the P5 Scopes tool, from the one published cost book.
 */
export default function RetiredPage() {
  return (
    <PortalShell variant="admin" title="Takeoff bidding">
      <div className="max-w-xl space-y-3">
        <h1 className="text-xl">Takeoff bidding has moved</h1>
        <p className="text-sm text-muted-foreground">Scopes and plan sets are read, matched to the cost book and priced in P5 Scopes. This site no longer prices a takeoff or keeps a rate book of its own.</p>
        <a
          className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm"
          href="https://p5homeco.com/scopes"
          target="_blank"
          rel="noreferrer"
        >
          Open P5 Scopes
        </a>
      </div>
    </PortalShell>
  );
}
