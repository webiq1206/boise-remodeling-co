import {
  escapeHtml,
  wrapEmailHtml,
  EMAIL_BRAND,
} from "@/server/services/emailLayout";
import { ESTIMATOR_BRAND } from "@/lib/p5/brand";
import { scheduleBlockHtml, type ScheduleIntent } from "@/lib/p5/scheduleEmail";
import { SITE_CONFIG, textReplyLineHtml } from "@/shared/siteConfig";
import { classifyTouch, type MarketingAttribution } from "@/lib/p5/marketingAttribution";
import { TEAM_NOTE_MAX_LENGTH } from "@/server/services/p5IntakeBridge";

/**
 * The request emails and the team notes for a consultation request.
 *
 * Owner, 29 November 2026: "Absolutely nothing can use the old original
 * estimators." These emails used to carry a planning range this site's own
 * engine computed, its selections, its trade split and its internal cost and
 * margin. None of that is built here any more: a request carries who asked,
 * what they wrote and the county record. Prices come only from the instant
 * estimator on p5homeco.com and the shared document estimator (lib/p5).
 */

/** The lead's submitted contact details + note. */
export interface LeadContact {
  name: string;
  phone: string;
  email: string;
  address: string;
  zip?: string;
  projectType: string;
  budget?: string;
  message?: string;
}

/** Optional county property enrichment shown to the internal team only. */
export interface PropertyEnrichment {
  county?: "ada" | "canyon";
  parcelId?: string;
  lotSizeSqFt?: number;
  lotSizeAcres?: number;
  zoning?: string;
  zoningCategory?: string;
  subdivision?: string;
  ownerName?: string;
  ownerOccupied?: boolean;
  assessedValue?: number;
  permittingAuthority?: string;
  jurisdiction?: string;
}

/**
 * Lead dashboard the internal team works out of. Overridable per environment so
 * a staging deploy does not point staff at production leads.
 *
 * This links to the dashboard root rather than a specific lead: the inserts in
 * the lead routes do not capture the generated row id, and the dashboard's URL
 * shape for an individual lead is not known here, so a deep link would be a
 * guess that could land on a 404. Swap in a per-lead URL once both are settled.
 */
export const LEADS_DASHBOARD_URL =
  process.env.NEXT_PUBLIC_LEADS_DASHBOARD_URL ?? "https://leads.boiseremodeling.co";

export function formatUsd(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

/** Only quotes/backslashes/newlines break a Reply-To header; strip them. */
export function formatLeadReplyTo(name: string, email: string): string {
  const clean = name.replace(/[\r\n"\\]/g, "").trim();
  return clean ? `"${clean}" <${email}>` : email;
}

function firstNameOf(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

function telHrefOf(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

const CELL = `padding:11px 0;border-bottom:1px solid ${EMAIL_BRAND.hairline};`;
const LABEL_CELL = `${CELL}color:${EMAIL_BRAND.textMuted};width:46%;`;
const VALUE_CELL = `${CELL}color:${EMAIL_BRAND.text};`;
const SECTION_TITLE = `font-size:13px;font-weight:400;color:${EMAIL_BRAND.textMuted};margin:0 0 12px;text-transform:uppercase;letter-spacing:0.12em;`;

function buildPropertyBlock(profile: PropertyEnrichment | null | undefined): string {
  if (!profile) return "";
  const rows = buildPropertyRows(profile);
  if (rows.length === 0) return "";
  return `<div style="background:${EMAIL_BRAND.raised};border-radius:4px;padding:18px;margin:24px 0;">
      <p style="margin:0 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:0.12em;color:${EMAIL_BRAND.textMuted};">County parcel record</p>
      ${rows
        .map(
          ([label, value]) =>
            `<p style="margin:4px 0;color:${EMAIL_BRAND.text};">${escapeHtml(label)}: ${escapeHtml(value)}</p>`
        )
        .join("\n      ")}
    </div>`;
}

/**
 * Shared by the HTML email and the CRM note so the team reads the same figures
 * in both places. Every row here is published by the county. Home square
 * footage, bed and bath counts, and year built are absent on purpose: the
 * parcel layers do not carry them, and inventing them once put a city-average
 * guess in front of the sales team labelled as a record.
 */
export function buildPropertyRows(
  profile: PropertyEnrichment
): Array<[string, string]> {
  const rows: Array<[string, string]> = [];
  const usd = (value: number) => `$${Math.round(value).toLocaleString("en-US")}`;

  if (profile.parcelId) rows.push(["Parcel", profile.parcelId]);
  if (profile.zoning) {
    rows.push([
      "Zoning",
      profile.zoningCategory ? `${profile.zoning} (${profile.zoningCategory})` : profile.zoning,
    ]);
  }

  if (profile.lotSizeAcres) {
    const acres = profile.lotSizeAcres.toFixed(2);
    rows.push([
      "Lot",
      profile.lotSizeSqFt
        ? `${acres} acres (${profile.lotSizeSqFt.toLocaleString("en-US")} sq ft)`
        : `${acres} acres`,
    ]);
  } else if (profile.lotSizeSqFt) {
    rows.push(["Lot", `${profile.lotSizeSqFt.toLocaleString("en-US")} sq ft`]);
  }

  if (profile.assessedValue) rows.push(["Assessed value", usd(profile.assessedValue)]);
  if (profile.ownerName) rows.push(["Owner of record", profile.ownerName]);
  if (profile.ownerOccupied !== undefined) {
    rows.push([
      "Occupancy",
      profile.ownerOccupied
        ? "Owner occupied (homeowner's exemption on file)"
        : "No homeowner's exemption, likely a rental or second home",
    ]);
  }
  if (profile.subdivision) rows.push(["Subdivision", profile.subdivision]);
  if (profile.permittingAuthority) rows.push(["Permits", profile.permittingAuthority]);

  return rows;
}

/**
 * Internal-team email: full contact details, the lead's note, property enrichment, and one-click reply/call
 * affordances. The send layer sets Reply-To to the lead (see formatLeadReplyTo).
 */
export function buildAdminEmailHtml(
  lead: LeadContact,
  profile?: PropertyEnrichment | null,
): string {
  const firstName = firstNameOf(lead.name);
  const telHref = telHrefOf(lead.phone);
  const projectLabel = lead.projectType;
  const mailtoSubject = encodeURIComponent(`Re: your ${projectLabel} project | Boise Remodeling Co`);

  return wrapEmailHtml({
    title: "New Consultation Request",
    subtitle: lead.name,
    content: `
      <p style="margin:0 0 20px;font-size:15px;color:${EMAIL_BRAND.text};line-height:1.6;">
        New lead from the website. Everything you need to follow up is below, no CRM login required.
      </p>

      <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 26px;">
        <tr>
          ${lead.email ? `<td style="padding-right:10px;">
            <a href="mailto:${escapeHtml(lead.email)}?subject=${mailtoSubject}" style="display:inline-block;background:${EMAIL_BRAND.text};color:${EMAIL_BRAND.bg};padding:12px 24px;text-decoration:none;border-radius:6px;font-size:14px;">Reply to ${escapeHtml(firstName)}</a>
          </td>` : ""}
          <td>
            <a href="${escapeHtml(telHref)}" style="display:inline-block;background:transparent;color:${EMAIL_BRAND.text};border:1px solid ${EMAIL_BRAND.accent};padding:11px 24px;text-decoration:none;border-radius:6px;font-size:14px;">Call ${escapeHtml(lead.phone)}</a>
          </td>
        </tr>
        <tr>
          <td colspan="2" style="padding-top:10px;">
            <a href="${escapeHtml(LEADS_DASHBOARD_URL)}" style="display:inline-block;background:transparent;color:${EMAIL_BRAND.textMuted};border:1px solid ${EMAIL_BRAND.hairline};padding:11px 24px;text-decoration:none;border-radius:6px;font-size:14px;">View in lead dashboard</a>
          </td>
        </tr>
      </table>

      <div style="margin:0 0 8px;">
        <p style="${SECTION_TITLE}">Lead contact</p>
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="${LABEL_CELL}">Name</td><td style="${VALUE_CELL}">${escapeHtml(lead.name)}</td></tr>
          <tr><td style="${LABEL_CELL}">Phone</td><td style="${CELL}"><a href="${escapeHtml(telHref)}" style="color:${EMAIL_BRAND.text};text-decoration:none;">${escapeHtml(lead.phone)}</a></td></tr>
          <tr><td style="${LABEL_CELL}">Email</td>${lead.email ? `<td style="${CELL}"><a href="mailto:${escapeHtml(lead.email)}" style="color:${EMAIL_BRAND.text};text-decoration:none;">${escapeHtml(lead.email)}</a></td>` : `<td style="${VALUE_CELL}">Not given</td>`}</tr>
          <tr><td style="${LABEL_CELL}">Address</td><td style="${VALUE_CELL}">${lead.address ? `${escapeHtml(lead.address)}${lead.zip ? ` ${escapeHtml(lead.zip)}` : ""}` : "Not provided"}</td></tr>
          <tr><td style="${LABEL_CELL}">Project</td><td style="${VALUE_CELL}">${escapeHtml(projectLabel)}</td></tr>
          ${lead.budget ? `<tr><td style="${LABEL_CELL}">Desired budget</td><td style="${VALUE_CELL};font-weight:600;">${escapeHtml(lead.budget)}</td></tr>` : ""}
        </table>
      </div>

      ${buildPropertyBlock(profile)}

      <div style="background:${EMAIL_BRAND.raised};border-left:3px solid ${EMAIL_BRAND.accent};padding:20px;margin:24px 0;border-radius:4px;">
        <p style="margin:0 0 8px;font-weight:400;color:${EMAIL_BRAND.text};">Notes from the lead</p>
        <p style="margin:0;color:${EMAIL_BRAND.text};line-height:1.6;white-space:pre-wrap;">${escapeHtml(lead.message || "(none provided)")}</p>
      </div>

      <p style="font-size:12px;color:${EMAIL_BRAND.textMuted};margin-top:16px;">Reply to this email to respond directly to ${escapeHtml(firstName)}. Submitted via ${escapeHtml(SITE_CONFIG.siteUrl)}.</p>
    `,
  });
}

/**
 * What this site's team email carries that the p5 intake body does not, as plain
 * `Label: value` lines for the bridge's team_notes (owner, 17 November 2026: one
 * team email per request, and it is the p5 one). p5 prints these in its team
 * email under "From the website".
 *
 * The lead dashboard link, this site's request id, the county record and the
 * marketing source. Never a price: this site computes none (29 November 2026).
 * Never repeats what the bridge already sends (name, phone, email, address,
 * project type, message, timing, files).
 */
export function buildConsultationTeamNotes(input: {
  profile?: PropertyEnrichment | null;
  attribution?: MarketingAttribution | null;
  /** This site's id for the stored request (the consultation_requests row). */
  requestId?: string | null;
}): string[] {
  const lines: string[] = [`Lead dashboard: ${LEADS_DASHBOARD_URL}`];
  const requestId = input.requestId?.trim();
  if (requestId) lines.push(`Website request id: ${requestId}`);

  if (input.profile) {
    const rows = buildPropertyRows(input.profile);
    lines.push(
      ...packTeamNotes(
        "County record",
        rows.filter(([label]) => label !== "Permits").map(([label, value]) => `${label}: ${value}`),
      ),
    );
    for (const [label, value] of rows) if (label === "Permits") lines.push(`Permits: ${value}`);
  }

  // Marketing observations the p5 body does not carry (it sends a fixed source).
  if (input.attribution) {
    const touch = input.attribution.latest;
    const seen = classifyTouch(touch);
    const bits = [`${seen.channel}, ${seen.source}`];
    if (touch.utm_campaign) bits.push(`campaign ${touch.utm_campaign}`);
    if (touch.utm_term) bits.push(`term ${touch.utm_term}`);
    if (touch.gclid || touch.gbraid || touch.wbraid) bits.push("Google Ads click ID on file");
    lines.push(`Marketing source: ${bits.join("; ")}`);
    lines.push(`Landing page: ${input.attribution.first.landingPage}`);
  }
  return lines;
}

/** `Label: a; b; c`, as many to a line as the p5 line limit allows. */
function packTeamNotes(label: string, items: string[]): string[] {
  const lines: string[] = [];
  let current = "";
  for (const item of items) {
    const next = current ? `${current}; ${item}` : `${label}: ${item}`;
    if (current && next.length > TEAM_NOTE_MAX_LENGTH) {
      lines.push(current);
      current = `${label}: ${item}`;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/** Lead-facing email: a warm acknowledgement of the request, with the scheduling block. */
export function buildCustomerEmailHtml(
  lead: LeadContact,
  /** A callback is a 15 minute phone consult. Everything else is a home walkthrough. */
  intent: ScheduleIntent = "walkthrough",
): string {
  const firstName = lead.name.trim().split(/\s+/)[0] || "there";
  const schedule = scheduleBlockHtml({
    kind: "request",
    intent,
    accent: ESTIMATOR_BRAND.accent,
    panel: true,
  });
  const contact = `<p style="color:${EMAIL_BRAND.text};line-height:1.6;">If you have questions, just reply to this email or call <a href="${SITE_CONFIG.phoneHref}" style="color:${EMAIL_BRAND.text};">${escapeHtml(SITE_CONFIG.phone)}</a>.</p>`;
  const signoff = `<p style="margin-top:24px;color:${EMAIL_BRAND.text};">The Boise Remodeling Co team</p>`;
  return wrapEmailHtml({
    title: "We have your request",
    content: `
      <p class="greeting" style="font-size:18px;color:${EMAIL_BRAND.text};margin:0 0 20px;">Hi ${escapeHtml(firstName)},</p>
      <p style="color:${EMAIL_BRAND.text};line-height:1.6;">Thanks for reaching out to Boise Remodeling Co. We have your request, and someone from the team will follow up shortly.</p>
      ${schedule}
      ${contact}
      ${textReplyLineHtml()}
      ${signoff}
    `,
  });
}

export function buildAdminSubject(lead: LeadContact): string {
  return `New consultation request: ${lead.name}`;
}

export function buildCustomerSubject(lead: LeadContact): string {
  return `We have your request, ${lead.name.trim().split(/\s+/)[0] || "there"}`;
}
