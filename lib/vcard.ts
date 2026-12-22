import { BUSINESS_INFO } from "@/lib/seo";
import { MAILING_LINE, SITE_CONFIG } from "@/shared/siteConfig";

/** Escape special characters per vCard 3.0 (RFC 2426). */
function escapeVCard(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

function formatTelE164(tel: string): string {
  const digits = tel.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return tel;
}

const textEncoder = new TextEncoder();

function octetLength(value: string): number {
  return textEncoder.encode(value).length;
}

/**
 * Fold one logical line so every physical line is at most 75 octets.
 * A continuation begins with a single space, and a multibyte character stays
 * intact. CRLF separates the physical lines.
 */
function foldLine(line: string, max = 75): string {
  if (octetLength(line) <= max) return line;
  const parts: string[] = [];
  let remaining = line;
  let budget = max;
  while (octetLength(remaining) > budget) {
    let take = 0;
    let used = 0;
    for (const char of remaining) {
      const size = octetLength(char);
      if (used + size > budget) break;
      used += size;
      take += char.length;
    }
    if (take === 0) break;
    parts.push(remaining.slice(0, take));
    remaining = remaining.slice(take);
    budget = max - 1;
  }
  if (remaining) parts.push(remaining);
  return parts.map((part, index) => (index === 0 ? part : ` ${part}`)).join("\r\n");
}

/** Build a vCard 3.0 payload from canonical site config (single source of truth). */
export function buildBusinessVCard(): string {
  const tel = formatTelE164(SITE_CONFIG.phoneTel);
  const hoursSummary = Object.entries(BUSINESS_INFO.hours)
    .map(([day, hours]) => `${day[0].toUpperCase()}${day.slice(1)} ${hours}`)
    .join("; ");

  const socialLines = BUSINESS_INFO.sameAs
    .filter((url) => /facebook|instagram/i.test(url))
    .map((url) => foldLine(`URL;TYPE=${/instagram/i.test(url) ? "instagram" : "facebook"}:${escapeVCard(url)}`));

  const note = [
    ...(MAILING_LINE ? ["Mailing only. Address correspondence to P5 Home Co"] : []),
    "Treasure Valley design-build remodeling.",
    SITE_CONFIG.address.serviceArea,
    `Hours: ${hoursSummary}`,
  ].join("\n");

  const locality = [
    "",
    "",
    escapeVCard(MAILING_LINE),
    escapeVCard(SITE_CONFIG.address.city),
    escapeVCard(SITE_CONFIG.address.state),
    escapeVCard(SITE_CONFIG.address.postalCode),
    "USA",
  ].join(";");

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    foldLine("N:Perkins;Nick;;;"),
    foldLine("FN:Nick Perkins"),
    foldLine(`ORG:${escapeVCard(SITE_CONFIG.name)}`),
    foldLine(`TEL;TYPE=WORK,VOICE:${tel}`),
    foldLine(`EMAIL;TYPE=WORK:${escapeVCard(SITE_CONFIG.email)}`),
    foldLine(`ADR;TYPE=WORK${MAILING_LINE ? ",POSTAL" : ""}:${locality}`),
    foldLine(`URL:${escapeVCard(SITE_CONFIG.siteUrl)}`),
    foldLine(`NOTE:${escapeVCard(note)}`),
    ...socialLines,
    "END:VCARD",
  ];

  return `${lines.join("\r\n")}\r\n`;
}

export const BUSINESS_VCARD_PATH = "/contact.vcf";
export const BUSINESS_VCARD_FILENAME = "Boise-Remodeling-Co.vcf";
