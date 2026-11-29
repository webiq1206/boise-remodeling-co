import {
  buildPropertyRows,
  type LeadContact,
  type PropertyEnrichment,
} from "@/server/services/consultationEmail";

/**
 * What a request sends to the lead dashboard: who asked, what they wrote and
 * the county record.
 *
 * Owner, 29 November 2026: nothing uses the old estimators. This file used to
 * build the record of a planning range this site's own engine computed (the
 * range, the selections, the trade allocation and its disclaimers). No request
 * carries one any more, so none is built.
 */

/**
 * The county parcel record as structured data for the CRM.
 *
 * Carries both named fields (so the dashboard can query or filter on zoning,
 * lot size and owner occupancy) and the exact label/value rows the admin email
 * renders, so the CRM and the email can never show different figures. Only
 * fields the county actually published are present: Canyon has no assessed
 * value, owner or subdivision, and zoning there covers Nampa city limits only.
 */
export interface LeadPropertyRecord {
  county?: string;
  jurisdiction?: string;
  parcelId?: string;
  zoning?: string;
  zoningCategory?: string;
  lotSizeAcres?: number;
  lotSizeSqFt?: number;
  assessedValue?: number;
  ownerName?: string;
  ownerOccupied?: boolean;
  subdivision?: string;
  permittingAuthority?: string;
  /** Ready to render, identical to the admin email's parcel block. */
  rows: { label: string; value: string }[];
}

export function buildLeadPropertyRecord(
  profile: PropertyEnrichment | null | undefined
): LeadPropertyRecord | undefined {
  if (!profile) return undefined;
  const rows = buildPropertyRows(profile).map(([label, value]) => ({ label, value }));
  if (rows.length === 0) return undefined;

  const record: LeadPropertyRecord = {
    county: profile.county === "ada" ? "Ada County" : profile.county === "canyon" ? "Canyon County" : undefined,
    jurisdiction: profile.jurisdiction,
    parcelId: profile.parcelId,
    zoning: profile.zoning,
    zoningCategory: profile.zoningCategory,
    lotSizeAcres: profile.lotSizeAcres,
    lotSizeSqFt: profile.lotSizeSqFt,
    assessedValue: profile.assessedValue,
    ownerName: profile.ownerName,
    ownerOccupied: profile.ownerOccupied,
    subdivision: profile.subdivision,
    permittingAuthority: profile.permittingAuthority,
    rows,
  };

  // Drop undefined keys so the dashboard never stores empty columns for a
  // county that simply does not publish that field.
  return Object.fromEntries(
    Object.entries(record).filter(([, value]) => value !== undefined)
  ) as LeadPropertyRecord;
}

function section(title: string, lines: string[]): string {
  if (lines.length === 0) return "";
  return `${title}\n${lines.map((l) => `  ${l}`).join("\n")}\n`;
}

/**
 * A plain-text rendering of the whole record, for the dashboard's notes field.
 * Section headings are stable and uppercase so they can be searched later.
 */
export function buildLeadNotes(lead: LeadContact, profile?: PropertyEnrichment | null): string {
  const parts: string[] = [];
  parts.push(
    section("CONTACT", [
      `Name: ${lead.name}`,
      `Phone: ${lead.phone}`,
      `Email: ${lead.email || "Not given"}`,
      `Address: ${lead.address || "Not provided"}${lead.zip ? ` ${lead.zip}` : ""}`,
      `Stated budget: ${lead.budget || "Not provided"}`,
    ]),
  );
  if (lead.message) parts.push(section("NOTES FROM THE HOMEOWNER", [lead.message]));
  if (profile) {
    const enrichment = buildPropertyRows(profile).map(([label, value]) => `${label}: ${value}`);
    if (enrichment.length > 0) parts.push(section("COUNTY PARCEL RECORD", enrichment));
  }
  return parts.filter(Boolean).join("\n").trimEnd();
}
