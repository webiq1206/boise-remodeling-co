import { ESTIMATOR_BRAND as brand } from "../../lib/p5/brand";
import { contactActions, mobileMailStyles } from "../../lib/p5/mailDesign";
import { BRAND_CHARCOAL } from "@/lib/p5/brand";
import { SITE_CONFIG } from "@/shared/siteConfig";

/**
 * Dark-brand email tokens - the site's actual palette (app/globals.css). Every
 * outbound email renders on the charcoal ground with bone text and the sage
 * accent so it matches boiseremodeling.co. Key names are semantic
 * (bg/surface/text/...) so both the shared CSS here and the inline styles in
 * emailNotifications.ts pull the same colors.
 *
 * The brand kit collapses to a single sage (#9AA098). Bone text on #383837
 * clears AA. Sage #9AA098 on that ground is 4.39:1, so muted text uses a
 * lighter step of the same hue that clears 4.5:1.
 */
export const EMAIL_BRAND = {
  bg: BRAND_CHARCOAL,    // page background (charcoal)
  surface: BRAND_CHARCOAL, // content card
  raised: BRAND_CHARCOAL, // highlighted boxes, footer, badges
  hairline: "#39403D",   // borders + dividers
  text: "#F7F5F3",       // primary text (bone)
  textMuted: "#9FA49D",  // secondary text, sage lifted for 4.5:1 on #383837
  accent: "#9AA098",     // approved sage accent for decorative rules and ticks
} as const;

export const SITE_BASE_URL = SITE_CONFIG.siteUrl;

export function escapeHtml(text: string | number | null | undefined): string {
  if (text === null || text === undefined) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function htmlToPlainText(html: string): string {
  return html
    // Non-message elements must lose their contents before generic tag removal.
    // Keep the original HTML intact for clients that render the branded version.
    .replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/li>/gi, "\n")
    // Keep table rows readable in the plain-text fallback: separate cells with
    // a space and end each row with a newline before tags are stripped.
    .replace(/<\/td>/gi, " ")
    .replace(/<\/tr>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * The real brand mark for the dark email header: the reverse (light) wordmark.
 * Served as PNG because many email clients (Gmail, Outlook) do not render SVG.
 * Uses an absolute URL so it loads from any inbox.
 */
export function buildLogoImage(width = 210): string {
  return `
    <img src="${SITE_BASE_URL}/brand/png/wordmark/dark/boise-remodeling-co-wordmark-bone-accent-1200w.png"
      alt="${escapeHtml(SITE_CONFIG.name)}" width="${width}"
      style="display:block;margin:0 auto;width:${width}px;max-width:72%;height:auto;border:0;outline:none;text-decoration:none;" />
  `;
}

/** Bone text wordmark for the footer (always renders, even if images are off). */
export function buildTextLogo(): string {
  return `
    <div style="margin-bottom:16px;">
      <div style="font-family:'Fraunces',Georgia,'Times New Roman',serif;font-size:20px;font-weight:400;color:${EMAIL_BRAND.text};line-height:1.2;">
        Boise Remodeling <span style="color:${EMAIL_BRAND.text};font-style:italic;">Co.</span>
      </div>
      <div style="font-family:Arial,Helvetica,sans-serif;font-size:9px;letter-spacing:0.18em;text-transform:uppercase;color:${EMAIL_BRAND.textMuted};margin-top:6px;">
        Design &amp; Build
      </div>
    </div>
  `;
}

/** The lead's details live above the message. Company contact links stay in the footer. */
export function leadActions(contact: Parameters<typeof contactActions>[0], replySubject = "") {
  const links = contactActions(contact, replySubject);
  return links ? `<div style="padding:1px 12px;background:#fbfaf6;border-top:4px solid ${brand.accent};margin:0 0 22px">${links}</div>` : "";
}

export const emailStyles = `
  ${mobileMailStyles}
  body {
    margin: 0;
    padding: 0;
    font-family: Arial, Helvetica, 'Segoe UI', sans-serif;
    background-color: ${EMAIL_BRAND.bg};
    color: ${EMAIL_BRAND.text};
    line-height: 1.6;
  }
  .email-wrapper {
    max-width: 600px;
    margin: 0 auto;
    background-color: ${EMAIL_BRAND.surface};
  }
  .header {
    background-color: ${EMAIL_BRAND.bg};
    padding: 36px 30px 28px;
    text-align: center;
    border-bottom: 1px solid ${EMAIL_BRAND.hairline};
  }
  .header h1 {
    margin: 20px 0 0 0;
    font-family: 'Fraunces', Georgia, serif;
    font-size: 26px;
    font-weight: 400;
    letter-spacing: -0.01em;
    color: ${EMAIL_BRAND.text};
  }
  .header p {
    margin: 8px 0 0 0;
    font-size: 14px;
    color: ${EMAIL_BRAND.textMuted};
  }
  .content {
    padding: 36px 30px;
    background-color: ${EMAIL_BRAND.surface};
    color: ${EMAIL_BRAND.text};
  }
  .content p { color: ${EMAIL_BRAND.text}; }
  .content a { color: ${EMAIL_BRAND.text}; }
  .greeting {
    font-size: 18px;
    color: ${EMAIL_BRAND.text};
    margin: 0 0 20px 0;
  }
  .section { margin: 28px 0; }
  .section-title {
    font-size: 13px;
    font-weight: 400;
    color: ${EMAIL_BRAND.textMuted};
    margin: 0 0 14px 0;
    text-transform: uppercase;
    letter-spacing: 0.12em;
  }
  .info-table {
    width: 100%;
    border-collapse: collapse;
    margin: 15px 0;
  }
  .info-table td {
    padding: 12px 0;
    border-bottom: 1px solid ${EMAIL_BRAND.hairline};
  }
  .info-table .label {
    color: ${EMAIL_BRAND.textMuted};
    width: 40%;
  }
  .info-table .value {
    color: ${EMAIL_BRAND.text};
  }
  .highlight-box {
    background: ${EMAIL_BRAND.raised};
    border-left: 3px solid ${EMAIL_BRAND.accent};
    padding: 20px;
    margin: 24px 0;
    border-radius: 4px;
  }
  .highlight-box p { margin: 0; color: ${EMAIL_BRAND.text}; }
  .warning-box {
    background: #2a2a1c;
    border-left: 3px solid #c9a227;
    padding: 20px;
    margin: 24px 0;
    border-radius: 4px;
  }
  .warning-box p { margin: 0; color: #e8dca6; }
  .cta-button {
    display: inline-block;
    background: ${EMAIL_BRAND.text};
    color: ${EMAIL_BRAND.bg} !important;
    padding: 14px 32px;
    text-decoration: none;
    border-radius: 6px;
    font-weight: 400;
    letter-spacing: 0.04em;
    margin: 20px 0;
    text-align: center;
  }
  .footer {
    background-color: ${EMAIL_BRAND.bg};
    padding: 30px;
    text-align: center;
    border-top: 1px solid ${EMAIL_BRAND.hairline};
  }
  .footer-contact {
    font-size: 13px;
    color: ${EMAIL_BRAND.textMuted};
    margin: 5px 0;
  }
  .footer-contact a {
    color: ${EMAIL_BRAND.text};
    text-decoration: none;
  }
  .divider {
    height: 1px;
    background-color: ${EMAIL_BRAND.hairline};
    margin: 24px 0;
  }
  .badge {
    display: inline-block;
    background-color: ${EMAIL_BRAND.raised};
    color: ${EMAIL_BRAND.text};
    padding: 6px 12px;
    border-radius: 4px;
    font-size: 13px;
    margin: 5px 0;
  }
  .email-wrapper { width:100%; max-width:600px; border-top:5px solid ${brand.accent}; }
  .header { border-bottom:1px solid #696966!important; }
  .header h1 { font:normal 28px/1.22 Georgia,serif!important; }
  .header p { font-size:16px!important; color:#e7e4dd!important; }
  .content, .info-table { font:16px/1.55 Arial,Helvetica,sans-serif; overflow-wrap:anywhere; }
  .info-table td { border-color:#696966; vertical-align:top; }
  .cta-button { box-sizing:border-box; min-height:46px; line-height:1.4; max-width:100%; }
  .footer { border-top:1px solid #696966!important; }
  .footer-contact a { display:inline-block; line-height:24px; padding:9px 0; }
  @media only screen and (max-width:600px) {
    .header, .content, .footer { padding:22px 16px!important; }
    .header h1 { font-size:25px!important; }
    .content p, .content td { font-size:15px!important; }
    .info-table .label { width:34%; padding-right:8px; }
    .highlight-box { padding:14px; }
    .cta-button { display:block!important; padding:14px 10px!important; }
    .footer-contact { margin:0!important; font-size:14px!important; }
    .footer-contact a { padding:10px 0; }
  }
`;

export function buildEmailFooter(): string {
  return `
    <div class="footer" style="background-color:${EMAIL_BRAND.bg};padding:30px;text-align:center;border-top:1px solid ${EMAIL_BRAND.hairline};">
      ${buildTextLogo()}
      <p class="footer-contact" style="font-size:13px;color:${EMAIL_BRAND.textMuted};margin:5px 0;">${escapeHtml(`${SITE_CONFIG.address.cityState} · ${SITE_CONFIG.address.serviceArea}`)}</p>
      <p class="footer-contact" style="font-size:13px;color:${EMAIL_BRAND.textMuted};margin:5px 0;">Phone: <a href="${SITE_CONFIG.phoneHref}" style="color:${EMAIL_BRAND.text};text-decoration:none;">${escapeHtml(SITE_CONFIG.phone)}</a></p>
      <p class="footer-contact" style="font-size:13px;color:${EMAIL_BRAND.textMuted};margin:5px 0;">Text: <a href="${SITE_CONFIG.phoneSmsHref}" style="color:${EMAIL_BRAND.text};text-decoration:none;">${escapeHtml(SITE_CONFIG.phone)}</a></p>
      <p class="footer-contact" style="font-size:13px;color:${EMAIL_BRAND.textMuted};margin:5px 0;">Email: <a href="mailto:${escapeHtml(SITE_CONFIG.email)}" style="color:${EMAIL_BRAND.text};text-decoration:none;">${escapeHtml(SITE_CONFIG.email)}</a></p>
      <p class="footer-contact" style="font-size:13px;color:${EMAIL_BRAND.textMuted};margin:5px 0;">Web: <a href="${SITE_BASE_URL}" style="color:${EMAIL_BRAND.text};text-decoration:none;">${escapeHtml(SITE_BASE_URL.replace(/^https?:\/\//, ""))}</a></p>
    </div>
  `;
}

export function wrapEmailHtml(options: {
  title: string;
  subtitle?: string;
  content: string;
  contact?: Parameters<typeof leadActions>[0];
  replySubject?: string;
}): string {
  const { title, subtitle, content } = options;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <style>${emailStyles}</style>
</head>
<body style="margin:0;padding:0;background-color:${EMAIL_BRAND.bg};color:${EMAIL_BRAND.text};">
  <div class="email-wrapper" style="max-width:600px;margin:0 auto;border-top:5px solid ${brand.accent};background-color:${EMAIL_BRAND.surface};">
    <div class="header" style="background-color:${EMAIL_BRAND.bg};padding:36px 30px 28px;text-align:center;border-bottom:1px solid ${EMAIL_BRAND.hairline};">
      ${buildLogoImage()}
      <h1 style="margin:20px 0 0 0;font-family:'Fraunces',Georgia,serif;font-size:26px;font-weight:400;color:${EMAIL_BRAND.text};">${escapeHtml(title)}</h1>
      ${subtitle ? `<p style="margin:8px 0 0 0;font-size:14px;color:${EMAIL_BRAND.textMuted};">${escapeHtml(subtitle)}</p>` : ""}
    </div>
    <div class="content" style="padding:26px 30px;background-color:${EMAIL_BRAND.surface};color:${EMAIL_BRAND.text};">
      ${options.contact ? leadActions(options.contact, options.replySubject) : ""}
      ${content}
    </div>
    ${buildEmailFooter()}
  </div>
</body>
</html>`;
}

/** Canonical address for all outbound mail and internal notifications */
export const PLATFORM_EMAIL = SITE_CONFIG.email;

export async function getAdminRecipientEmails(
  _fallbackEmail?: string
): Promise<string[]> {
  return [PLATFORM_EMAIL];
}

export function formatFromAddress(_fromEmail?: string): string {
  return `${SITE_CONFIG.name} <${PLATFORM_EMAIL}>`;
}

export function getReplyToAddress(): string {
  return PLATFORM_EMAIL;
}
