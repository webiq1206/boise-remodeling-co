import { after, NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { consultationRequests } from "@/shared/schema";
import { getUncachableEmailClient } from "@/server/services/emailTransport";
import { SITE_CONFIG } from "@/shared/siteConfig";
import {
  htmlToPlainText,
  getAdminRecipientEmails,
  formatFromAddress,
  getReplyToAddress,
} from "@/server/services/emailLayout";
import {
  buildAdminEmailHtml,
  buildCustomerEmailHtml,
  buildAdminSubject,
  buildCustomerSubject,
  buildConsultationTeamNotes,
  formatLeadReplyTo,
  type PropertyEnrichment,
} from "@/server/services/consultationEmail";
import type { PropertyProfile } from "@/shared/propertyProfile";
import { HOUSE_NUMBER_REGEX, extractZip } from "@/shared/addressValidation";
import { dashboardEmail, forwardToLeadDashboardAsync } from "@/server/services/leadDashboardForward";
import { forwardConsultationToP5Intake, type P5BridgeResult } from "@/server/services/p5IntakeBridge";
import { sendSiteTeamEmail } from "@/server/services/teamEmailFallback";
import { issueRequestDetailsToken } from "@/server/services/requestDetailsToken";
import { absoluteStoredUrl } from "@/server/services/requestFiles";
import { MAX_REQUEST_FILES, checkRequestFile, safeRequestFileName } from "@/shared/requestFiles";
import { SHORT_REQUEST_PROJECT_TYPE, UNSPECIFIED_PROJECT_TYPE } from "@/shared/requestDetails";
import {
  acceptInquiry,
  InquiryRejectedError,
  recordDeliveryStatus,
} from "@/server/services/inquiryAcceptance";
import {attributionSchema,submissionAttribution,attributionCrmMetadata} from '@/lib/p5/marketingAttribution';
import {
  buildLeadPropertyRecord,
  buildLeadNotes,
} from "@/server/services/leadRecord";

const propertyProfileSchema = z
  .object({
    formattedAddress: z.string(),
    city: z.string(),
    state: z.string(),
    zip: z.string(),
  })
  .passthrough()
  .optional()
  .nullable();

const bodySchema = z.object({
  attribution: attributionSchema.optional(),
  inquiryId: z.string().uuid(),
  formStartedAt: z.number().int().positive(),
  website: z.string().max(200).optional(),
  name: z.string().trim().min(2).max(100),
  phone: z.string().refine((value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 15;
  }, "Invalid phone"),
  /* Optional on the short request (and so on a callback request), required on the full
     consultation form below. The lead dashboard needs one, so a lead without it is forwarded
     with dashboardEmail()'s no-email placeholder, as chat leads always have been. */
  email: z.string().email().or(z.literal("")).optional(),
  address: z.string().trim().max(300).optional(),
  zip: z.string().optional(),
  projectType: z.string().min(1),
  message: z.string().max(8000).optional(),
  /* The short request (homepage #request-form and the contact page). Address stays required on
     the full consultation form. */
  requestKind: z.literal("short").optional(),
  /* Short request: how the visitor wants us to reach them. */
  contactPreference: z.enum(["call", "text", "email"]).optional(),
  /* Short request, "Have us call you": name and phone only, filed as a callback request. */
  callback: z.boolean().optional(),
  bestTime: z.string().trim().max(40).optional(),
  /* Short request: names of the files the browser uploads right after this lead is saved. */
  pendingFiles: z.array(z.string().max(120)).max(MAX_REQUEST_FILES).optional(),
  propertyProfile: propertyProfileSchema,
  /* A page loaded before the local estimators were retired may still post a planning range from
     this site's old engine. It is accepted so that request is not refused, and never read. */
  estimate: z.unknown().optional(),
  /* Set by the client when the visitor already submitted the estimate gate,
     which already sent admin + customer emails via /api/estimate-lead.
     Prevents duplicate email sends when the same person submits both forms. */
  skipEmail: z.boolean().optional(),
}).superRefine((data, ctx) => {
  if (data.requestKind === "short") {
    if (!data.callback && (data.message?.trim().length ?? 0) < 8) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["message"],
        message: "Tell us what we should look at.",
      });
    }
    if (data.contactPreference === "email" && !data.email) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["email"],
        message: "Add your email so we can email you back.",
      });
    }
    return;
  }
  if (data.callback) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["callback"],
      message: "Callback requests use the short request.",
    });
  }
  if (!data.email) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["email"],
      message: "Please enter a valid email",
    });
  }
  const address = data.address?.trim() ?? "";
  if (address.length < 5 || !HOUSE_NUMBER_REGEX.test(address)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["address"],
      message: "Please enter your property address",
    });
  }
});

const CONTACT_PREFERENCE_LABELS: Record<string, string> = {
  call: "Call me",
  text: "Text me",
  email: "Email me",
};

/**
 * The short request (homepage #request-form, contact page). Same lead record as /api/consultation
 * JSON. Photos and plans are optional and are not accepted on the long consultation form.
 *
 * Quote form v2: files no longer ride this request. The lead is saved first and answered with a
 * request id and a short-lived token; the browser then uploads each file to
 * /api/consultation/files and attaches them through /api/consultation/details, so a slow or
 * failed upload can never cost the lead. This request carries only the file NAMES
 * (pendingFiles), so the team can see what is on its way. A "files" part sent by a page loaded
 * before v2 is still stored here, and one that cannot be stored is named in the notes instead of
 * failing the request.
 *
 * "Have us call you" posts here too, as callback=1 with name, phone and an optional best time and
 * no description. Its notes open with a CALLBACK REQUEST line, so the team sees it in the
 * database row, the lead dashboard, the internal email and p5 intake alike.
 */
async function readShortMultipart(
  request: NextRequest,
): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; response: NextResponse }> {
  const form = await request.formData();
  const note = String(form.get("message") ?? "").trim();
  const callback = String(form.get("callback") ?? "") === "1";
  const name = String(form.get("name") ?? "");
  const phone = String(form.get("phone") ?? "");
  const preference = String(form.get("contactPreference") ?? "").trim();
  const bestTime = String(form.get("bestTime") ?? "").trim().slice(0, 40);
  // Optional project address (step 1, owner 11 November 2026): plain text, never required. It
  // rides the same address field the full form and step 2 use; a callback carries none.
  const address = callback ? "" : String(form.get("address") ?? "").trim().slice(0, 300);
  if (!callback && note.length < 8) {
    return {
      ok: false,
      response: NextResponse.json({ message: "Tell us what we should look at." }, { status: 400 }),
    };
  }
  const files = form
    .getAll("files")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0)
    .slice(0, MAX_REQUEST_FILES);
  const links: string[] = [];
  const notStored: string[] = [];
  const batch = crypto.randomUUID();
  for (let index = 0; index < files.length; index += 1) {
    const file = files[index];
    const check = checkRequestFile({ name: file.name, type: file.type, size: file.size });
    if (!check.ok) {
      notStored.push(file.name.slice(0, 120));
      continue;
    }
    const key = `requests/${batch}/${index}-${safeRequestFileName(file.name, check.ext)}`;
    try {
      const { uploadFile } = await import("@/lib/storage/blob");
      const stored = await uploadFile(key, Buffer.from(await file.arrayBuffer()), check.contentType);
      links.push(absoluteStoredUrl(stored));
    } catch (error) {
      console.error("[consultation] short-request upload failed", error instanceof Error ? error.message : error);
      notStored.push(file.name.slice(0, 120));
    }
  }
  let pendingFiles: string[] = [];
  try {
    const parsed = JSON.parse(String(form.get("pendingFiles") ?? "[]"));
    if (Array.isArray(parsed)) {
      pendingFiles = parsed
        .filter((name): name is string => typeof name === "string" && name.trim().length > 0)
        .map((name) => name.trim().slice(0, 120))
        .slice(0, MAX_REQUEST_FILES);
    }
  } catch {
    pendingFiles = [];
  }
  let attribution: unknown;
  const rawAttribution = String(form.get("attribution") ?? "").trim();
  if (rawAttribution) {
    try {
      attribution = JSON.parse(rawAttribution);
    } catch {
      attribution = undefined;
    }
  }
  const parts: string[] = [];
  if (callback) {
    parts.push(`CALLBACK REQUEST: call ${name.trim()} at ${phone.trim()}. Best time: ${bestTime || "Any time"}.`);
  }
  if (note) parts.push(note);
  if (!callback && CONTACT_PREFERENCE_LABELS[preference]) {
    parts.push(`Preferred contact: ${CONTACT_PREFERENCE_LABELS[preference]}`);
  }
  if (links.length > 0) parts.push(`Photos and plans:\n${links.join("\n")}`);
  if (notStored.length > 0) parts.push(`Files that did not upload: ${notStored.join(", ")}`);
  if (pendingFiles.length > 0) {
    parts.push(
      `Photos and files on the way (${pendingFiles.length}): ${pendingFiles.join(", ")}. Links follow in a separate "Details added" update.`,
    );
  }
  const message = parts.join("\n\n");
  return {
    ok: true,
    body: {
      requestKind: "short",
      inquiryId: String(form.get("inquiryId") ?? ""),
      formStartedAt: Number(form.get("formStartedAt")),
      website: String(form.get("website") ?? ""),
      name,
      phone,
      email: String(form.get("email") ?? "").trim(),
      ...(address ? { address, zip: extractZip(address) } : {}),
      projectType: SHORT_REQUEST_PROJECT_TYPE,
      message,
      ...(pendingFiles.length ? { pendingFiles } : {}),
      ...(callback ? { callback: true, contactPreference: "call", ...(bestTime ? { bestTime } : {}) } : {}),
      ...(!callback && preference ? { contactPreference: preference } : {}),
      ...(String(form.get("skipEmail") ?? "") === "1" ? { skipEmail: true } : {}),
      ...(attribution ? { attribution } : {}),
    },
  };
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let raw: unknown;
    if (contentType.includes("multipart/form-data")) {
      const read = await readShortMultipart(request);
      if (!read.ok) return read.response;
      raw = read.body;
    } else {
      raw = await request.json();
    }
    const parsed = bodySchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid request", errors: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    let attribution;try{attribution=submissionAttribution(data.attribution,request.headers);}catch{return NextResponse.json({message:'Invalid attribution metadata. Reload the page and retry.'},{status:400});}

    let acceptance;
    try {
      const profile = data.propertyProfile as Record<string, unknown> | null | undefined;
      acceptance = await acceptInquiry(
        request,
        {
          inquiryId: data.inquiryId,
          stage: "consultation",
          name: data.name,
          email: data.email ?? "",
          phone: data.phone,
          address: data.address || "",
          // Duplicate key only: a callback and a written request from the same phone in the
          // same week are two requests, not one.
          projectType: data.callback ? "Callback request" : data.projectType,
          website: data.website,
          formStartedAt: data.formStartedAt,
        },
        {
          name: data.name,
          phone: data.phone,
          email: data.email ?? "",
          zip: data.zip || "",
          address: data.address || "",
          city: (profile?.city as string) || null,
          propertyProfile: (data.propertyProfile as PropertyProfile | null) ?? null,
          ...(attribution?{attribution}:{}),
          projectType: data.projectType,
          message: data.message || null,
        },
      );
    } catch (err) {
      if (err instanceof InquiryRejectedError) {
        return NextResponse.json(
          { accepted: false, message: err.publicMessage },
          { status: err.status },
        );
      }
      console.error("[consultation] Persistence failed:", err);
      return NextResponse.json(
        {
          accepted: false,
          message: "We could not safely save your request. Please try again in a moment.",
        },
        { status: 503 },
      );
    }

    // Short request: the id and short-lived token that let this browser upload its files and
    // add step 2 details to this same lead (/api/consultation/files, /api/consultation/details).
    const followUp =
      data.requestKind === "short"
        ? (() => {
            const detailsToken = issueRequestDetailsToken(acceptance.rowId);
            return detailsToken ? { requestId: acceptance.rowId, detailsToken } : {};
          })()
        : {};

    if (acceptance.duplicate) {
      return NextResponse.json({
        accepted: true,
        inquiryId: acceptance.inquiryId,
        duplicate: true,
        conversionEligible: acceptance.conversionEligible,
        delivery: acceptance.needsDeliveryRetry ? "pending_retry" : "sent",
        ...followUp,
      });
    }

    // HubSpot contact, mapped deal, and the team's "New lead" email live on p5 intake.
    // Started as soon as the lead is durable so it overlaps the dashboard forward and
    // the customer's email, and kept alive with after() so the visitor response does
    // not wait on it. Failures stay inside the bridge and cannot change this status.
    // Duplicate replays returned above, and InquiryRejectedError / 503 paths
    // never reach here. The short multipart form uses this same accept path.
    //
    // One team email per request (owner, 17 November 2026): the bridge asks p5 to
    // confirm its team email and carries, as team notes, what this site's own team
    // email has that the p5 body does not: team notes (never a cost or margin, a
    // "New lead" email is copied into HubSpot) and, for a planning range, internal
    // pricing notes (p5 then sends "Lead and pricing", which is not copied). Its
    // result decides this site's team email further down, inside after(). Nothing
    // on the visitor's path awaits it.
    const location = (data.propertyProfile as { city?: string; zip?: string } | null) ?? null;
    const crmProfile = (data.propertyProfile as PropertyEnrichment | null) ?? null;
    let bridge: Promise<P5BridgeResult> | null = null;
    try {
      let teamNotes: string[] = [];
      try {
        teamNotes = buildConsultationTeamNotes({
          profile: crmProfile,
          attribution,
          requestId: acceptance.rowId,
        });
      } catch (notesErr) {
        console.error("[p5-intake] Team notes could not be built:", notesErr);
      }
      bridge = forwardConsultationToP5Intake({
        name: data.name,
        email: data.email || null,
        phone: data.phone,
        address: data.address,
        city: location?.city,
        zip: data.zip || location?.zip,
        // A short request does not ask the project type: p5 files it as "Not sure" so step 2,
        // or the team, can set it (p5 fills a "Not sure" project type from a details post).
        projectType: data.requestKind === "short" ? UNSPECIFIED_PROJECT_TYPE : data.projectType,
        message: data.message,
        inquiryId: data.inquiryId,
        requestKind: data.callback ? "callback" : "quote",
        contactPreference: data.contactPreference ?? null,
        bestTime: data.callback ? data.bestTime || "Any time" : null,
        submissionKind: "initial",
        teamNotes,
      });
      after(() => bridge);
    } catch (bridgeErr) {
      console.error("[p5-intake] Could not schedule HubSpot bridge:", bridgeErr);
    }

    // Same complete record as the estimate-gate path, so a lead looks identical
    // in the CRM regardless of which form produced it. The address was being
    // dropped here even though this form requires it.
    const crmLead = {
      name: data.name,
      phone: data.phone,
      email: data.email ?? "",
      address: data.address || "",
      zip: data.zip || "",
      projectType: data.projectType,
      message: data.message,
    };
    const crmResult = await forwardToLeadDashboardAsync({
      fullName: data.name,
      email: dashboardEmail(data.email, data.phone, data.name),
      phone: data.phone,
      // Field names must match the dashboard's externalLeadSchema exactly; it
      // strips anything it does not recognise rather than erroring.
      propertyAddress: data.address || undefined,
      city: (data.propertyProfile as { city?: string; state?: string; zip?: string } | null)?.city || undefined,
      state: (data.propertyProfile as { city?: string; state?: string; zip?: string } | null)?.state || undefined,
      zip: data.zip || (data.propertyProfile as { city?: string; state?: string; zip?: string } | null)?.zip || undefined,
      projectTypes: data.projectType ? [data.projectType] : [],
      ...(data.contactPreference ? { preferredContactMethod: data.contactPreference } : {}),
      // The homeowner's own words stay in finalNotes; the estimate record goes
      // to estimateSummary, which the dashboard sizes for it (20k vs 2k).
      finalNotes: data.message || undefined,
      estimate: attribution
        ? { marketingAttribution: attributionCrmMetadata(attribution, 'Boise Remodeling Co') }
        : undefined,
      // Zoning, lot size, assessed value, owner and occupancy as structured
      // fields, alongside the same rows the admin email renders.
      property: buildLeadPropertyRecord(crmProfile),
      estimateSummary: buildLeadNotes(crmLead, crmProfile),
      source: "boiseremodeling.co",
    });

    const shouldSendEmail = !data.skipEmail;
    // No email given (optional on the short request): nothing to send the visitor a copy at.
    let customerEmailStatus: "sent" | "failed" | "skipped" = shouldSendEmail && data.email ? "sent" : "skipped";
    let deliveryError = crmResult.error;
    const lead = {
      name: data.name,
      phone: data.phone,
      email: data.email ?? "",
      address: data.address || "",
      zip: data.zip || "",
      projectType: data.projectType,
      message: data.message,
    };

    // ---- Customer / lead email ----------------------------------------------
    // Sent on the visitor's path, and never gated on the p5 bridge or on the team
    // email.
    if (shouldSendEmail && data.email) {
      try {
        const { client, fromEmail } = await getUncachableEmailClient();
        const customerHtml = buildCustomerEmailHtml(lead, data.callback ? "consult" : "walkthrough");
        const customerResult = await client.emails.send({
          from: formatFromAddress(fromEmail),
          replyTo: getReplyToAddress(),
          to: data.email,
          subject: buildCustomerSubject(lead),
          html: customerHtml,
          text: htmlToPlainText(customerHtml),
        });
        if (customerResult?.error) {
          customerEmailStatus = "failed";
          deliveryError = deliveryError || JSON.stringify(customerResult.error);
          console.error(
            `[consultation] Customer email to ${data.email} failed:`,
            JSON.stringify(customerResult.error)
          );
        }
      } catch (emailErr) {
        customerEmailStatus = "failed";
        deliveryError = deliveryError || (emailErr instanceof Error ? emailErr.message : String(emailErr));
        console.error("[consultation] Customer email send failed:", emailErr);
      }
    }

    // What the visitor's path knows. The team email is still undecided, so it is
    // recorded as pending and the delivery lock is kept: if the after() work below
    // never finishes, /api/internal/retry-lead-deliveries sends the team email once
    // the lock lapses, and not before.
    const crmStatus = crmResult.sent ? "sent" : "failed";
    await recordDeliveryStatus(
      acceptance.rowId,
      {
        crm: crmStatus,
        adminEmail: shouldSendEmail ? "pending" : "skipped",
        customerEmail: customerEmailStatus,
        ...(deliveryError ? { lastError: deliveryError.slice(0, 1000) } : {}),
      },
      { keepLock: shouldSendEmail },
    ).catch((err) => console.error("[consultation] Delivery status update failed:", err));

    // ---- Admin / internal-team email ----------------------------------------
    // The fallback to p5's own team email, decided once the bridge has answered
    // (see teamEmailFallback.ts). It waits for p5, so it runs inside after() and
    // the visitor's response never does. Reply-To is the LEAD, so hitting Reply
    // in any mail client goes straight to the customer.
    if (shouldSendEmail) {
      const teamEmail = sendSiteTeamEmail({
        bridge,
        label: "consultation",
        recipients: () => getAdminRecipientEmails(SITE_CONFIG.email),
        open: async () => {
          const { client, fromEmail } = await getUncachableEmailClient();
          const from = formatFromAddress(fromEmail);
          const adminHtml = buildAdminEmailHtml(lead, crmProfile);
          const adminText = htmlToPlainText(adminHtml);
          const subject = data.callback
            ? `Callback request: ${data.name} · ${data.phone}`
            : buildAdminSubject(lead);
          return (to) =>
            client.emails.send({
              from,
              ...(data.email ? { replyTo: formatLeadReplyTo(data.name, data.email) } : {}),
              to,
              subject,
              html: adminHtml,
              text: adminText,
            });
        },
      })
        .then((outcome) => {
          const lastError = deliveryError || outcome.error;
          return recordDeliveryStatus(acceptance.rowId, {
            crm: crmStatus,
            adminEmail: outcome.status,
            customerEmail: customerEmailStatus,
            ...(lastError ? { lastError: lastError.slice(0, 1000) } : {}),
          });
        })
        .catch((err) => console.error("[consultation] Team email follow-up failed:", err));
      try {
        after(() => teamEmail);
      } catch {
        /* outside a request scope (route verifier): the promise is already running */
      }
    }

    // The visitor is told about their own delivery: the lead dashboard forward and
    // their confirmation email. The team email is decided after this response.
    const allDelivered = crmResult.sent && customerEmailStatus !== "failed";

    return NextResponse.json({
      accepted: true,
      inquiryId: acceptance.inquiryId,
      duplicate: acceptance.duplicate,
      conversionEligible: acceptance.conversionEligible,
      delivery: allDelivered ? "sent" : "pending_retry",
      ...followUp,
    });
  } catch (err) {
    console.error("[consultation] Error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
