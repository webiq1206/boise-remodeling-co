import { ESTIMATOR_BRAND } from "../../lib/p5/brand.ts";

type Lead = {
  name: string; phone?: string | null; email?: string | null; address?: string | null;
  city?: string; state?: string; zip?: string; form: string; project: string;
  message: string; facebookId?: string; requestId?: string;
};

// Requests outside the standard quote flow use the same central intake, never the
// sales marketplace. The server's fixed brand and form prevent browser overrides.
export async function logProject(input: Lead, send: typeof fetch = fetch) {
  const externalId = input.facebookId || (input.requestId ? ESTIMATOR_BRAND.id + ":" + input.requestId : undefined);
  const body = {
    brand: ESTIMATOR_BRAND.name, name: input.name, email: input.email || undefined,
    phone: input.phone || undefined, address: input.address || undefined, city: input.city,
    state: input.state, zip: input.zip, projectType: input.project, form: input.form,
    summary: input.message.slice(0, 4000), source: input.facebookId ? "Facebook Lead Ad" : "Organic Website",
    sourceDetail: ESTIMATOR_BRAND.domain + " " + input.form,
    externalLeadId: externalId, external_id: externalId, team_alert: "confirm",
  };
  try {
    const response = await send("https://p5homeco.com/api/leads/intake", {
      method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" },
      redirect: "error", signal: AbortSignal.timeout(30000), body: JSON.stringify(body),
    });
    const reply = await response.json() as Record<string, unknown>;
    if (response.ok && reply.ok === true && (reply.accepted === true || reply.duplicate === true)) {
      return { saved: true, duplicate: reply.duplicate === true, notified: reply.alert === "sent" };
    }
  } catch {
    // Retain the local submission and fall through to the existing team alert.
  }
  console.error("[p5-intake] No receipt for", input.form);
  return { saved: false, duplicate: false, notified: false };
}

export function teamRecipients(emails: string[], receipt: Awaited<ReturnType<typeof logProject>>) {
  if (!receipt.notified && !receipt.duplicate) return emails;
  return emails.filter(address => !/(?:^|<)hello@(?:p5homeco\.com|boise(?:construction|remodeling|handyman|cabinet|adu)\.co)>?$/i.test(address.trim()));
}
