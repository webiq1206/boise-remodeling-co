import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { forwardConsultationToP5Intake } from "../server/services/p5IntakeBridge";
import { ESTIMATOR_BRAND } from "../lib/p5/brand";

const site = "https://p5homeco.com";
const id = "14444444-2fbc-4f99-925b-010000000101";
const contact = {name: "Example Project", phone: "2085550179", inquiryId: id, inquiryKey: id};
const read = (path: string) => readFileSync(new URL("../" + path, import.meta.url),"utf8");

test("quote, safe retry and details share one P5 identity without legacy credentials", async () => {
  const requests: Record<string, unknown>[] = [];
  const capture = async (url: string, init: RequestInit) => {
    assert.equal(url, site+"/api/leads/intake");
    assert.equal(new Headers(init.headers).has("authorization"),false);
    requests.push(JSON.parse(String(init.body)));
    if (requests.length === 1) return new Response("unavailable",{status:503});
    return Response.json({ok:true, accepted:true, alert:"sent"});
  };
  assert.equal((await forwardConsultationToP5Intake({...contact, submissionKind:"initial"},capture)).forwarded,true);
  assert.equal((await forwardConsultationToP5Intake({...contact, submissionKind:"details",message:"Add two photos"},capture)).forwarded,true);
  assert.equal(requests.length,3);
  assert.deepEqual(requests[0],requests[1]);
  assert.equal(requests[2].submission_kind,"details");
  assert.ok(requests[0].external_id);
  assert.equal(requests[0].external_id,requests[2].external_id);
  assert.equal(requests[0].brand,ESTIMATOR_BRAND.name);
  assert.equal(requests[0].email,undefined);
  let attempts=0;
  const result=await forwardConsultationToP5Intake(contact,async()=>{attempts++;return Response.json({ok:false},{status:422});});
  assert.equal(attempts,1);
  assert.equal(result.forwarded,false);
  assert.equal((await forwardConsultationToP5Intake(contact,async()=>new Response("<html>login</html>"))).forwarded,false);
});

test("admin links and bookmarks never substitute a child record number for a P5 deal id", () => {
  for (const file of ["app/admin/leads/page.tsx","components/portal/AdminNav.tsx","server/services/emailNotifications.ts"]) {
    const source = read(file);
    assert.ok(source.includes(site+"/admin/lead-manager"),file);
    assert.doesNotMatch(source,/lead-manager[/?].*leadId|https:\/\/leads\.boise/);
  }
  const route=read("app/api/consultation/route.ts");
  assert.equal(route.match(/forwardConsultationToP5Intake\(/g)?.length,1);
  assert.doesNotMatch(route,/forwardLeadToDashboard|forwardToLeadDashboard|LEAD_DASHBOARD_KEY/);
});

import {logProject,teamRecipients} from "../server/services/p5AdditionalLead";

test("additional intake uses the correct brand, preserves a source key and respects an existing alert",async()=>{
  const input = {...contact, form:"Project inquiry", project:"Built-ins",message:"Pricing", requestId:id};
  const result = await logProject(input, async (url,opts) => {
    assert.equal(url,site+"/api/leads/intake");
    const body=JSON.parse(String(opts?.body));
    assert.equal(body.brand,ESTIMATOR_BRAND.name);
    assert.equal(body.external_id,ESTIMATOR_BRAND.id+":"+id);
    assert.equal(body.email,undefined);
    return Response.json({ok:true,accepted:true,alert:"sent"});
  });
  assert.equal(result.saved,true);
  const team = ["hello@p5homeco.com","admin@example.com"];
  assert.deepEqual(teamRecipients(team,result),["admin@example.com"]);
  const failed=await logProject(input,async()=>new Response("error",{status:503}));
  assert.equal(failed.saved,false);
  assert.deepEqual(teamRecipients(team,failed),team);
});
