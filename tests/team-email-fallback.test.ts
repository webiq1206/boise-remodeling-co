import test from "node:test";
import assert from "node:assert/strict";

/**
 * One team email per request (owner, 17 November 2026). The p5 "New lead" email is the team
 * email; this site's own is the fallback, sent to the shared family inbox only when p5 did not
 * confirm that its email went. A lead must never end with zero team emails.
 *
 * These drive the real bridge (with a fake fetch) into the real fallback (with a fake mail
 * transport). The route-level proof, through the real POST handlers, is in
 * scripts/verify-estimate-routes.ts.
 */

import {
  TEAM_NOTES_MAX_LINES,
  TEAM_NOTE_BLOCKED,
  TEAM_NOTE_MAX_LENGTH,
  buildP5IntakeBody,
  cleanTeamNotes,
  forwardConsultationToP5Intake,
} from "../server/services/p5IntakeBridge.ts";
import * as bridgeModule from "../server/services/p5IntakeBridge.ts";
import * as emailModule from "../server/services/consultationEmail.ts";
import {
  SHARED_FAMILY_INBOX_DOMAINS,
  isSharedFamilyInbox,
  sendSiteTeamEmail,
  siteTeamEmailRecipients,
} from "../server/services/teamEmailFallback.ts";
import { buildAdminEmailHtml, buildAdminSubject, buildConsultationTeamNotes, buildCustomerEmailHtml, buildCustomerSubject } from "../server/services/consultationEmail.ts";
import { readFileSync } from "node:fs";

const SHARED = "hello@boiseremodeling.co";
const OWNER = "owner@example.com";
const input = { name: "Ada Example", phone: "2085550100", projectType: "kitchen" };

/** A fake mail transport that records who the site's team email went to. */
function transport(options: { failFor?: string; throwFor?: string } = {}) {
  const sent: string[] = [];
  let opened = 0;
  return {
    sent,
    opened: () => opened,
    open: async () => {
      opened += 1;
      return async (to: string) => {
        if (to === options.throwFor) throw new Error("provider did not accept the message");
        if (to === options.failFor) return { error: { message: "rejected" } };
        sent.push(to);
        return { data: { id: "email-1" }, error: null };
      };
    },
  };
}

const answers = (text: string, status = 200) => async () => new Response(text, { status });

test("the shared family inbox is hello@ at any family domain, in any letter case", () => {
  assert.deepEqual([...SHARED_FAMILY_INBOX_DOMAINS].sort(), [
    "boiseadu.co",
    "boisecabinet.co",
    "boiseconstruction.co",
    "boisehandyman.co",
    "boiseremodeling.co",
    "p5homeco.com",
  ]);
  for (const domain of SHARED_FAMILY_INBOX_DOMAINS) {
    assert.equal(isSharedFamilyInbox(`hello@${domain}`), true, domain);
    assert.equal(isSharedFamilyInbox(`  HELLO@${domain.toUpperCase()} `), true, domain);
    assert.equal(isSharedFamilyInbox(`Boise Remodeling Co <Hello@${domain}>`), true, domain);
  }
  // Anything else is another recipient, and another recipient is always emailed.
  for (const other of [
    "owner@example.com",
    "nick@boiseremodeling.co",
    "hello@example.com",
    "hello@mail.boiseremodeling.co",
    "hello@boiseremodeling.com",
    "hello+leads@boiseremodeling.co",
    "sayhello@boiseremodeling.co",
    "hello@boiseremodeling.co.evil.example",
    "hello",
    "@boiseremodeling.co",
    "",
    null,
    undefined,
  ]) {
    assert.equal(isSharedFamilyInbox(other), false, String(other));
  }
});

test("only a confirmed p5 email takes the shared inbox off the list", () => {
  const recipients = [SHARED, OWNER, "Hello@P5HomeCo.com"];
  assert.deepEqual(siteTeamEmailRecipients(recipients, "sent"), [OWNER]);
  for (const alert of ["failed", "none", "unknown"] as const) {
    assert.deepEqual(siteTeamEmailRecipients(recipients, alert), recipients, alert);
  }
  assert.deepEqual(siteTeamEmailRecipients([SHARED], "sent"), []);
});

test("p5 confirmed its email: the shared inbox is skipped, another admin recipient is still emailed", async () => {
  const mail = transport();
  const outcome = await sendSiteTeamEmail({
    bridge: forwardConsultationToP5Intake(input, answers('{"ok":true,"accepted":true,"alert":"sent"}', 201)),
    recipients: async () => [SHARED, OWNER],
    open: mail.open,
    label: "test",
  });
  assert.deepEqual(mail.sent, [OWNER]);
  assert.deepEqual(outcome, { status: "sent", alert: "sent", sentTo: [OWNER] });

  // The shared inbox alone (this site's list today): nothing is sent, and no transport is opened.
  const alone = transport();
  const skipped = await sendSiteTeamEmail({
    bridge: forwardConsultationToP5Intake(input, answers('{"alert":"sent"}')),
    recipients: async () => [SHARED],
    open: alone.open,
    label: "test",
  });
  assert.deepEqual(alone.sent, []);
  assert.equal(alone.opened(), 0);
  assert.deepEqual(skipped, { status: "skipped", alert: "sent", sentTo: [] });
});

test("anything short of a confirmation sends the site's team email to everyone", async () => {
  const hangsUntilAborted = (_url: string, init: RequestInit) =>
    new Promise<Response>((_resolve, reject) => {
      const open = setTimeout(() => reject(new Error("the bridge never aborted")), 4_000);
      init.signal?.addEventListener("abort", () => {
        clearTimeout(open);
        reject(init.signal?.reason ?? new Error("aborted"));
      });
    });
  const cases: Array<{ name: string; bridge: () => PromiseLike<{ forwarded: boolean; alert: string }> | null; alert: string }> = [
    { name: "p5 says its email failed", bridge: () => forwardConsultationToP5Intake(input, answers('{"ok":true,"alert":"failed"}')), alert: "failed" },
    { name: "p5 sent no email for this post", bridge: () => forwardConsultationToP5Intake(input, answers('{"ok":true,"alert":"none"}')), alert: "none" },
    { name: "an older p5 with no alert field", bridge: () => forwardConsultationToP5Intake(input, answers('{"ok":true,"accepted":true}')), alert: "unknown" },
    { name: "an alert value outside the contract", bridge: () => forwardConsultationToP5Intake(input, answers('{"alert":"queued"}')), alert: "unknown" },
    { name: "an HTTP error", bridge: () => forwardConsultationToP5Intake(input, answers('{"alert":"sent"}', 503)), alert: "unknown" },
    { name: "a thrown fetch", bridge: () => forwardConsultationToP5Intake(input, async () => { throw new Error("network down"); }), alert: "unknown" },
    { name: "a timeout", bridge: () => forwardConsultationToP5Intake(input, hangsUntilAborted, 25), alert: "unknown" },
    { name: "a bridge promise that rejects", bridge: () => Promise.reject(new Error("bridge threw")), alert: "unknown" },
    { name: "a bridge that was never called", bridge: () => null, alert: "unknown" },
    { name: "a bridge result with no alert", bridge: () => Promise.resolve({ forwarded: true } as never), alert: "unknown" },
  ];
  for (const scenario of cases) {
    const mail = transport();
    const outcome = await sendSiteTeamEmail({
      bridge: scenario.bridge() as never,
      recipients: async () => [SHARED, OWNER],
      open: mail.open,
      label: "test",
    });
    assert.deepEqual(mail.sent, [SHARED, OWNER], scenario.name);
    assert.deepEqual(outcome, { status: "sent", alert: scenario.alert, sentTo: [SHARED, OWNER] }, scenario.name);
  }
});

test("the team email waits for the bridge, and never throws when the mail transport fails", async () => {
  // Nothing is sent until p5 has answered.
  let release: (response: Response) => void = () => {};
  const pending = new Promise<Response>((resolve) => {
    release = resolve;
  });
  const mail = transport();
  const running = sendSiteTeamEmail({
    bridge: forwardConsultationToP5Intake(input, () => pending),
    recipients: async () => [SHARED],
    open: mail.open,
    label: "test",
  });
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.deepEqual(mail.sent, [], "undecided while p5 has not answered");
  assert.equal(mail.opened(), 0);
  release(new Response('{"alert":"failed"}', { status: 200 }));
  assert.deepEqual((await running).sentTo, [SHARED]);

  // One recipient failing does not stop the next, and the outcome says failed.
  const partial = transport({ failFor: SHARED });
  const failed = await sendSiteTeamEmail({ bridge: null, recipients: async () => [SHARED, OWNER], open: partial.open, label: "test" });
  assert.deepEqual(partial.sent, [OWNER]);
  assert.equal(failed.status, "failed");
  assert.deepEqual(failed.sentTo, [OWNER]);
  assert.match(String(failed.error), /rejected/);

  const throwing = transport({ throwFor: SHARED });
  const thrown = await sendSiteTeamEmail({ bridge: null, recipients: async () => [SHARED, OWNER], open: throwing.open, label: "test" });
  assert.deepEqual(throwing.sent, [OWNER]);
  assert.equal(thrown.status, "failed");

  // No transport at all, or no recipient list: reported as failed, so the delivery retry picks it up.
  const noTransport = await sendSiteTeamEmail({
    bridge: null,
    recipients: async () => [SHARED],
    open: async () => { throw new Error("Email delivery is not configured"); },
    label: "test",
  });
  assert.deepEqual(noTransport, { status: "failed", alert: "unknown", sentTo: [], error: "Email delivery is not configured" });
  const noList = await sendSiteTeamEmail({
    bridge: null,
    recipients: async () => { throw new Error("recipients unavailable"); },
    open: transport().open,
    label: "test",
  });
  assert.equal(noList.status, "failed");
});

const PROJECTS = ["kitchen", "bathroom", "whole-home", "addition", "adu", "basement"] as const;
const FINISHES = ["refresh", "mid-range", "high-end", "luxury"] as const;

/**
 * Owner, 29 November 2026: "Absolutely nothing can use the old original estimators."
 * A request used to carry a planning range from this site's own engine: in team_notes (the
 * range, the selections and the price of each trade), in team_internal_notes (cost and margin),
 * as `estimate` (which p5 booked into QuickBooks) and as an "Internal breakdown" in this site's
 * team email. None of it is built any more, and the bridge cannot send it.
 */
const PROFILE = {
  county: "ada" as const,
  parcelId: "R1234567890",
  zoning: "R-1C",
  lotSizeSqFt: 8712,
  lotSizeAcres: 0.2,
  permittingAuthority: "City of Boise",
};
const LEAD = { name: "Ada Example", phone: "2085550100", email: "ada@example.com", address: "100 Main St", projectType: "kitchen", message: "New cabinets and counters." };

test("team notes carry the dashboard link, the request id, the county record and the source, and no price", () => {
  const notes = buildConsultationTeamNotes({
    profile: PROFILE,
    requestId: "req-123",
    attribution: {
      first: { landingPage: "/kitchen-remodeling", referrer: "" },
      latest: { landingPage: "/kitchen-remodeling", referrer: "", utm_source: "google", utm_medium: "cpc", utm_campaign: "kitchens" },
    } as never,
  });
  assert.equal(notes[0], "Lead dashboard: https://p5homeco.com/admin/lead-manager");
  assert.ok(notes.includes("Website request id: req-123"));
  assert.ok(notes.some((line) => line.startsWith("County record: ") && line.includes("Parcel: R1234567890")));
  assert.ok(notes.includes("Permits: City of Boise"));
  assert.ok(notes.some((line) => line.startsWith("Marketing source: ")));
  assert.ok(notes.includes("Landing page: /kitchen-remodeling"));
  for (const line of notes) {
    assert.match(line, /^[^:]+: \S/, `not a Label: value line: ${line}`);
    assert.ok(line.length <= TEAM_NOTE_MAX_LENGTH);
    assert.equal(TEAM_NOTE_BLOCKED.test(line), false, `names an internal figure: ${line}`);
    assert.doesNotMatch(line, /planning range|price by trade|selections|pricing alerts|their budget/i);
  }
  assert.ok(notes.length <= TEAM_NOTES_MAX_LINES);
  assert.deepEqual(cleanTeamNotes(notes), notes, "nothing is cut or withheld by the bridge");
  assert.deepEqual(buildConsultationTeamNotes({}), ["Lead dashboard: https://p5homeco.com/admin/lead-manager"]);
});

test("the bridge is the wall behind the builder: a line that names a cost or margin never leaves the site", () => {
  const leaked = [
    "Internal cost: $13,577 (direct $12,343, contingency $1,234)",
    "Gross profit: $5,819",
    "Margin: 30%",
    "Markup: 42.9%",
    "Mark-up: 42.9%",
    "Contingency: $1,234",
    "Overhead: $900",
    "Trade, CABINETRY: our cost $5,649, customer $8,877",
    "Needs review: GROSS MARGIN trimmed to stay within the market ceiling",
    "Pricing alerts: below-margin-floor",
  ];
  assert.deepEqual(cleanTeamNotes(leaked), []);
  const kept = ["Lead dashboard: https://p5homeco.com/admin/lead-manager", "Planning range shown to the visitor: $48,000 to $62,000", "Price by trade, CABINETRY: $8,877 (16 LF)", "Pricing alerts: 2"];
  assert.deepEqual(cleanTeamNotes([leaked[0], kept[0], leaked[1], kept[1], kept[2], leaked[8], kept[3]]), kept);
  const body = buildP5IntakeBody({ name: "Ada Example", phone: "2085550100", teamNotes: [...leaked, kept[0]] });
  assert.deepEqual(body.team_notes, [kept[0]]);
  assert.equal(JSON.stringify(body).toLowerCase().includes("margin"), false);
  assert.equal(buildP5IntakeBody({ name: "Ada Example", phone: "2085550100", teamNotes: leaked }).team_notes, undefined, "nothing left: the field is left off");
});


test("the builders that carried a planning range are gone, and the notes builder takes none", () => {
  for (const name of ["buildConsultationP5Estimate", "buildConsultationTeamInternalNotes", "buildEstimateSectionsHtml", "buildSelectionRows"]) {
    assert.equal(name in emailModule, false, `${name} must not exist`);
  }
  for (const name of ["cleanP5Estimate", "cleanTeamInternalNotes", "P5_ESTIMATE_MAX_LINES", "TEAM_INTERNAL_NOTES_MAX_LINES"]) {
    assert.equal(name in bridgeModule, false, `${name} must not exist`);
  }
  // Handed a range anyway (an old caller, a mistake): the notes say nothing about it.
  const notes = buildConsultationTeamNotes({ estimate: { priceLow: 48000, priceHigh: 62000 }, pricingAlerts: ["below-margin-floor"] } as never);
  assert.deepEqual(notes, ["Lead dashboard: https://p5homeco.com/admin/lead-manager"]);
});

test("the bridge cannot send estimate or team_internal_notes, whatever it is handed", () => {
  const body = buildP5IntakeBody({
    name: "Ada Example",
    phone: "2085550100",
    teamNotes: ["Lead dashboard: https://p5homeco.com/admin/lead-manager"],
    teamInternalNotes: ["Direct cost: $12,343", "Margin: 30%"],
    estimate: { kind: "planning-range", low: 48000, high: 62000, verified: true, lines: [{ title: "Cabinetry", amount: 8877 }] },
  } as never);
  assert.equal("estimate" in body, false);
  assert.equal("team_internal_notes" in body, false);
  assert.equal(body.team_alert, "confirm");
  assert.deepEqual(body.team_notes, ["Lead dashboard: https://p5homeco.com/admin/lead-manager"]);
  assert.doesNotMatch(JSON.stringify(body), /48000|62000|12,343|8877|planning-range/);
});

test("this site's own emails carry no range, no selections and no internal breakdown", () => {
  const admin = buildAdminEmailHtml(LEAD, PROFILE);
  const customer = buildCustomerEmailHtml(LEAD);
  for (const html of [admin, customer]) {
    assert.doesNotMatch(html, /planning range|internal breakdown|our cost|gross profit|gross margin|markup|what this range covers|your selections/i);
  }
  assert.match(admin, /Ada Example/);
  assert.match(admin, /New cabinets and counters\./);
  assert.match(admin, /County parcel record/);
  assert.equal(/\$\d/.test(customer), false, "the customer's acknowledgement names no dollar figure");
  assert.equal(buildAdminSubject(LEAD), "New consultation request: Ada Example");
  assert.equal(buildCustomerSubject(LEAD), "We have your request, Ada");
  assert.match(customer, /We have your request/);
});

test("the routes hand the builders no planning range", () => {
  const route = readFileSync(new URL("../app/api/consultation/route.ts", import.meta.url), "utf8");
  assert.doesNotMatch(route, /shared\/estimateEngine|shared\/costs|verifyEstimate|buildConsultationP5Estimate|teamInternalNotes|readUnitCostOverrides/);
  assert.match(route, /buildConsultationTeamNotes\(\{\s*profile: crmProfile,\s*attribution,\s*requestId: acceptance\.rowId,\s*\}\)/);
  const details = readFileSync(new URL("../server/services/requestDetailsDelivery.ts", import.meta.url), "utf8");
  assert.doesNotMatch(details, /teamInternalNotes|planning|priceLow|priceHigh/);
});
