# Boise Remodeling Co

Next.js 14 App Router, TypeScript, Tailwind, Drizzle/Postgres. Deployed on
Replit autoscale. Marketing site plus two pricing tools and an admin CRM.

## Local estimators retired (owner, 29 November 2026)

Owner: "Absolutely nothing can use the old original estimators." The only
prices this site can produce come from (a) the instant estimator framed at
`/instant-estimate`, priced on p5homeco.com from the published cost book, and
(b) the shared document estimator in `lib/p5` (the same released cost book).
This site's own engines are kept in the repository and nothing that runs can
reach them. Read this section before any other pricing section below: it makes
several of them history.

- **The engines, kept and unreachable:** `shared/estimateEngine.ts`,
  `shared/costCatalog.ts`, `shared/costs/*` (the remodel engine, the RE-10
  repair engine), `shared/takeoff/*` (the takeoff bid and rate book),
  `shared/estimate/*`, `shared/p5PlanningSellRates.ts`,
  `shared/plans/estimateInput.ts`, `shared/re10/extraction.ts` and
  `duplicates.ts`. Their own verify suites (`verify:estimate`,
  `verify:cost-pricing`, `verify:re10`, `verify:plans`, `verify:budget` and the
  rest) still run, so the code does not rot, but they prove nothing about what
  a customer sees.
- **The guard:** `npm run verify:local-estimators-retired`
  (`scripts/verify-local-estimators-retired.ts`, in prebuild). Two rules.
  DIRECT: no file under `app/`, `components/`, `server/`, `lib/` or `hooks/`
  imports a value from an engine module (type-only imports are erased and
  allowed). REACHABLE: starting from every file under `app/` and following
  every static and dynamic import, no engine module is ever reached. The old
  screens and delivery code that still import an engine are named in its
  `RETIRED` list (the planning range explorer, the estimate result panel and
  sticky bar, the takeoff interview, the RE-10 wizard, the RE-10 and plans lead
  and email builders and extractors, the rate book store, the scope classifier,
  `lib/unitCostOverrides.ts`): kept unmounted, and the guard fails if anything
  imports or reaches one. Never add a file to `RETIRED` to get a new caller
  past the check, and never mount one again.
- **Request forms carry no planning range.** `/api/consultation` accepts an
  `estimate` field only so a page loaded before this date is not refused; it
  never reads it. Nothing is recomputed, stored (`estimateLow` and the like
  stay null), emailed or forwarded. `HeroConversion` posts the multipart short
  request and nothing else; the consult dialog and the long consultation form
  read no stored range (the dialog only clears a leftover `brc_estimate`).
- **Emails and the lead dashboard** (`consultationEmail.ts`, `leadRecord.ts`):
  the customer email is the request acknowledgement, the team email is the
  contact, the note and the county record. No range, no selections, no trade
  split, no "Internal breakdown". The builders take no estimate argument.
- **The p5 bridge** (`p5IntakeBridge.ts`) sends `team_alert: "confirm"` and
  `team_notes` (lead dashboard link, request id, county record, marketing
  source). It has no `estimate` and no `team_internal_notes` field any more
  and cannot send either, so a request form never books a QuickBooks estimate.
  The one-team-email rule (p5's email, this site's as the fallback) is
  unchanged.
- **The assistant prices nothing.** `price_remodel_estimate` and
  `price_repair_list` are gone (definitions and code). `capture_lead` stays as
  it was: the continuation into the project estimator, no price, no lead. Its
  knowledge sheet is the instant estimator's project list with links
  (`HOME_ESTIMATOR_PROJECTS`). The chat route's grounding gate allows only a
  dollar figure the customer typed themselves; any other figure is rewritten
  once and then dropped for a fallback that points to `/instant-estimate`.
- **Admin:** `/admin/takeoff` and `/admin/pricing` are notices linking to
  P5 Scopes and P5 pricing. `/api/takeoff/classify`, `/api/takeoff/rates`,
  `/api/admin/pricing`, `/api/pricing/unit-costs` and `/api/quotes/calculate`
  answer 410 ("This calculator has moved to ..."). `/api/re10/*`,
  `/api/plans/*` and `/api/estimate-lead` were already 410.
  `/api/admin/estimate-accuracy` still reports on history (what old requests
  were told against what jobs cost) and imports no engine.
- **RE-10** stays what it already was: `/re-10-repairs-boise` is a referral to
  Boise Handyman Co with no price.
- **Suites that pin the retirement:** `verify:estimate-routes` (the real
  handlers: an old page's posted range goes nowhere, the retired routes answer
  410), `verify:estimator-e2e` (emails and lead notes carry no figure),
  `verify:assistant`, `tests/team-email-fallback.test.ts`,
  `tests/fold-conversion.test.ts`, `tests/lead-confirmation-email.test.ts`.
- **History below, no longer how the site works:** "Pricing rules, learned the
  hard way" (the rules of engines nothing runs), "RE-10 estimator - DONE,
  live", "Bidding anything", "Understanding the work", "Where the interview
  actually happens", "Estimating assistant - BUILT" (its pricing tools), and in
  "One team email per request" the bullets on team notes with a range,
  internal pricing notes and the planning range as `estimate`.
- **Not done, on purpose:** static cost copy on service pages and articles
  (`costTiers`, `planningFrom`, GBP starting prices) is written copy, not a
  computed figure, and moving it to engine-sourced ranges is the owner's open
  call (SW-2).

## How work is done here

**Verify against reality, not fixtures.** The pattern that keeps paying off:
build the API first, run REAL customer documents through it, then build the UI
on what the numbers actually justify. A synthetic RE-10 fixture passed cleanly
while two genuine documents exposed five defects, one of which broke every
submission. The same thing happened again on the first two plan sets.

**Every guard gets a verifier.** `npm run prebuild` runs them all. When a bug
is found, add the check that would have caught it - the suites exist because
each one caught something real:

| Command | Guards |
|---|---|
| `verify:estimate` | the main estimator engine, incl. takeoff-with-override reconciliation |
| `verify:cost-pricing` | the quoted-price engine: margin guards, duplicate codes, GOLDEN_QUOTED exact-dollar table |
| `verify:estimator-e2e` | page -> route -> email agreement for the guide estimator |
| `verify:estimate-routes` | executes the actual POST handlers (the only suite that does) |
| `verify:re10` | 44 repair kinds, incl. market price bands, asserted on `quotedPrice` |
| `verify:re10-delivery` | disclosure wall, funnel events, upload contract, traversal keys |
| `verify:plans` | the gates that let a plan set tighten a price |
| `verify:plans-delivery` | plans disclosure wall, funnel events, request contract |
| `verify:documents` | page pipeline: pagination, coverage, merge, dedup, conflicts, readiness |
| `verify:no-em-dash` | house style, blocks the build |
| `check:re10-extraction` | live API call, NOT in prebuild (costs money) |
| `check:large-documents` | 104-sheet set + 62-item RE-10 against the real API, NOT in prebuild |

`verify:cost-pricing` and `verify:estimator-e2e` sat orphaned for months -
passing, and run by nothing. If a suite exists, it goes in prebuild. The
GOLDEN_QUOTED table pins exact dollars at every project x finish x baseline
size because invariants cannot catch a uniform repricing; when a price is
changed ON PURPOSE, update the goldens in the same commit and say why.

`verify:estimate-routes` exists because every audited defect that reached
production lived in the route layer, where no other suite executes: zod
stripping a field, rounding after the margin guard, a traversal URL in the
document list. It imports the POST handlers and calls them with constructed
Requests, after scrubbing delivery env vars so accepted requests are pure
computation (no email, no DB row, no CRM forward) even where secrets exist.

**tsc baseline is 0 errors.** Re-measured 2026-11-08 on `1748e2b` (origin/main
at the start of release 2) with `npx tsc --noEmit -p .`: exit 0, no errors.
The "20 pre-existing errors" this note used to claim was stale. Any tsc error
is now a regression; do not compare against an older count.

History, kept as the lesson: an earlier note said 22, and 22 was wrong - measured at 23 on `1617ae7`, `c19cf34` and
`a81d540`, so the doc had been stale for a while. A stale baseline is how a
real regression hides: a genuine new error lands, the count reads "23, that is
the doc's 22 plus the one I just added", and the hunt starts in the wrong
place. It cost one round here. Re-measure before trusting the number.

Three of those 23 were one real bug, now fixed: `/resources`,
`/resources/ada-canyon-permit-flow` and `/blog/category/[hubSlug]` passed
`spacing="lg"` to `<Section>`, which accepts only `default | sm | none`.
`Section` is a plain conditional, not cva - an unmatched value matches NO
branch, so those three pages rendered with **no vertical section spacing at
all** and their last line of content sat flush against the footer. A type
error that was quietly a layout defect. Set to `spacing="default"`; the
explicit `pt-28 md:pt-32` still governs the top.

**Public claims are guarded.** `verify:public-claims` (in prebuild, with
`tests/public-claims-guard.test.ts` and `tests/warranty-page.test.ts`) fails on
"bonded", on workmanship coverage that includes subcontractors (our one-year
warranty from documented Final Completion covers our own team; subcontractors
give their own warranty and the customer gets a complete subcontractor list
with contact information at project end), on universal one contract / one
invoice promises, on calling the instant estimate a quote ("instant quote", a
quote "in minutes") or giving an estimate a specific number of minutes or
seconds, same-day financing approval, recurring billing and the old 48-hour
satisfaction window. Owner decisions, release 2, 2026-11-08. The guard used to
fail on any "instant estimate" or "estimate in minutes" wording; the owner
reversed that on 13 November 2026 for the central estimator at
`/instant-estimate`, which gives an on-screen preliminary range, so
instant-estimate wording is accurate and allowed. It must never be called a
quote or a final price. The homepage planning-range slider was retired on 21
November 2026 (see "Central instant estimator"): content links that went to
`/#planning-ranges` go to `/instant-estimate` (with `?project=` on kitchen,
bath and whole-home pages), and `/#calculator` has had no target since the
optional intake was unmounted.

**Never run `db:push` against the live database.** Add the schema, then tell
the owner to run it.

## Pricing rules, learned the hard way (the local engines; nothing runs them since 29 November 2026)

- **True gross margin**, never markup: `price = cost / (1 - margin)`. The two
  engines run DIFFERENT margin policies on purpose: RE-10 repairs floor at 50%
  (`RE10_MARGIN_FLOOR` - small jobs, real mobilization cost), the main remodel
  engine targets 30% with a 22% floor (`shared/costs/pricing.ts` - competitive
  whole-project work). Do not "unify" them.
- **Guards run on `quotedPrice`, the number the customer sees.** Rounding to a
  step is the LAST operation, so any floor or band check on `sellingPrice` is
  checking a number nobody is quoted - that exact gap once put 23% of sampled
  RE-10 lists below the margin floor. If rounding would breach the floor, round
  UP to the next step.
- **Pricing anomalies are alerted, not swallowed**: `logPricingAlert()` in
  `server/services/pricingAlerts.ts` (grep logs for `[pricing-alert]`), and the
  alert kinds ride the CRM passthrough `estimate` object so the lead itself
  says its price needed attention.
- **Firm price, not a range.** A range anchored agents on the low end while the
  high end made us look expensive - we earned the bottom and were judged on the
  top. Firm price at the same margin-correct number was +50% effective revenue
  without raising the price. The central P5 estimator framed at
  `/instant-estimate` shows a preliminary range by owner decision (13 November
  2026); it is a separate tool from this site's own engines, which this rule
  still governs.
- **Market price bands gate the build.** Being competitive is a test, not a
  preference. See `MARKET_PRICE_BAND`.
- **The disclosure wall is structural.** The customer email builder is never
  handed the internal estimate, so it cannot leak a margin. Keep it that way.
- **Nothing the customer asked for may silently vanish.** Anything not in the
  price is named and shown as excluded. This was a real bug: 7 of 20 requested
  repairs disappeared between the review screen and the quote. It recurred in
  a second form: repairs the customer toggled OFF on review vanished from the
  quote, the disclosure, both emails and the CRM. Exclusions travel too.
- **Flagged, deliberately NOT changed** (business numbers, owner's call):
  `planningFrom` and GBP starting prices drift from engine floors (GBP
  whole-home $180k sits above the engine's mid-range ceiling); the main
  estimator carries no waste factors because the back-test calibration was fit
  without them - adding waste on top would double-count it.

## RE-10 estimator - RETIRED (history; see "Local estimators retired")

`/re-10-repairs-boise`. Upload RE-10 -> Claude reads it -> customer confirms ->
firm price -> email + CRM. Verified live end to end on real documents.

Leads go to `consultationRequests` + the lead dashboard, NOT the `leads` table
(that is the Lead Marketplace, which sells leads to other contractors).

Uploads live in Postgres (`stored_files`), because the container filesystem is
ephemeral and documents were 404ing after each deploy. The RE-10 is also
attached to the internal email so a lead survives regardless.

## Plans feature - RETIRED 24 September 2026 (page now hosts the shared estimator)

Goal: upload remodel/new-build drawings, price more accurately, tighter number.

`/remodel-plans-boise`. Upload plans -> Claude reads them -> customer confirms
the measurements AND supplies the total square footage -> planning range ->
email + CRM. Same four-step shape as the RE-10 wizard, same lead destinations
(`consultationRequests` + lead dashboard, never the `leads` marketplace table).

Files: `shared/plans/{extraction,estimateInput,analyticsEvents}.ts`,
`shared/content/plansContent.ts`, `server/services/{planExtract,planEmail,planLead}.ts`,
`app/api/plans/{analyze,estimate}/route.ts`, `components/plans/PlansWizard.tsx`.

**The estimate route re-runs the gates server-side** on whatever the client
posts back, so a browser cannot talk its way past one, and there is nowhere in
the request body to put a price. The client IS allowed to send corrected rooms:
corrections are the feature, exactly as on the RE-10.

**Failing the gates is not an error.** Three of the four real sets do not clear
them. Those customers still get a range, built from the total they gave us, and
the result screen says plainly that the drawings were not used and why. Verified
against both real reads: Squier prices from drawings at $120,000 to $165,000,
Gambardella falls back and names its two blockers.

### What a plan set actually buys: a truer centre, NOT a narrower band

`planMeasurements()` returns null unless `assessPlanQuality().canTightenPrice`,
and null means the estimator runs exactly as it does with no plans. What crosses
when it does pass is floor area, ceiling height and bathroom count - all
existing `ScopeSelections` fields, so **the cost engine was not modified at
all.** Verified against the real reads: Squier plus a customer-supplied total
gives 1,714 SF over 9 rooms and prices $120,000 to $165,000.

**Do not narrow the band because a plan set arrived.** The 15% half-band comes
from five back-tested jobs at 0.96, 1.25, 1.00, 1.01 and 0.99 of the engine, and
every one of those had a KNOWN floor area. That spread is estimator variance,
not input error, so better drawings do nothing to reduce it. `verify:plans`
fails if the band moves.

### Two perimeters, because they are two different lengths

`Dimensions.perimeter` and `wallArea` are GONE. They meant whichever length the
reading rule happened to want, which was survivable only while every quantity
came from one floor-area number. Now:

| Field | Read by | Fed by plans? |
|---|---|---|
| `interiorPerimeter` / `interiorWallArea` | trim, backsplash, bathroom tile | yes, summed room by room |
| `envelopePerimeter` / `envelopeWallArea` | footings, gutters, windows, insulation | never |

On Squier those read 490 ft and 169 ft. Feeding the measured figure to all of
them would have priced 2.9x the footings an addition needs. The envelope stays
derived because a drawing prints a dimension CHAIN, not an outline - the same
finding that killed the footprint cross-check.

**The split is behaviour-preserving with no plan input**: both perimeters fall
back to the same derived value, verified by hashing 17,280 priced combinations
across every project, finish, size and scope before and after. The back-test
calibration is untouched. Summing rooms does correct a real understatement -
Squier's trim goes 338 to 980 LF - but that is about 1% of a whole-home total,
so do not expect the split alone to move a headline number.

Do not add a rule that reads a perimeter without deciding which one it means;
the ambiguous names were removed so that choice cannot be skipped.

Two traps the verifier locks down: a water closet is not a bathroom (Squier tags
Bath 1, Guest Bath and W.C. 1 on one floor - that is two bathrooms), and on a
`bathroom` project the takeoff MULTIPLIES by `bathroomCount`, so the area must be
divided per bathroom or two baths price as four.

**Test it by POSTing plan sets straight at the endpoint** (four real ones are in
`C:\Users\brost\Downloads`, "Plan Set - *" and "Permit Plans - *"). The API key
is production-only, so this means POSTing at
`https://boiseremodeling.co/api/plans/analyze`, which runs the DEPLOYED build,
not your working tree. Re-gate saved responses locally with
`assessPlanQuality()` before trusting the `quality` block that comes back.

### What all four runs showed

| Set | Result |
|---|---|
| 2 new builds | Only printed area on the sheets was the garage. 16 rooms null. |
| Gambardella, 42-sheet permit | 33 rooms, 11 "printed", coverage 0.33. Blocked. |
| Squier, 18-sheet schematic remodel | 28 rooms, nearly all printed, coverage 0.90. Blocked only for want of a stated total. |

**The reshape hypothesis was WRONG. Do not act on it.** Residential plans do
not uniformly skip room areas: the Squier remodel tags EVERY room on every
floor plan ("Grand Living Room 538 SF", "Kitchen 303 SF"), and where a tag was
illegible the model returned null instead of guessing. Whether rooms carry
areas is a property of the drafting office, not of residential plans. Ripping
out room-level extraction would have thrown away the best data in the corpus.

**What actually blocks good reads is the cross-check, not the measurements.**
Squier scored coverage 0.90 and trusted share 1.00 and was still blocked,
because no sheet in eighteen states a total conditioned area, and `agree ===
null` is a blocker by design.

### The second cross-check: SETTLED, and it is not on the drawing

The footprint dimensions were the candidate and they do NOT work. Settled by
rendering sheet A105 and reading it, not by argument. The full reasoning is in
the comment above `areasAgree()`; the short version:

- what is printed is a dimension CHAIN, not an outline (74'-7" splits into
  22'-7" and 51'-6"; the bottom reads 64'-2" and 21'-4"), and area needs the
  polygon. Only a bounding rectangle is derivable and the plan is nowhere near
  rectangular
- reading the same sheet at full resolution, overall depth is anywhere between
  27'-5" and about 48' depending on which chain is the outer one, so the box
  lands between ~2,000 and ~3,600 SF. A reference with 75% uncertainty cannot
  police a 12% tolerance
- room tags do not tile the floor anyway (hallways, stairs, storage under the
  stairs and "closet by others" carry no tag), and on a remodel the in-scope
  rooms are a subset of the building - which is exactly the case that lacks a
  stated total

Any band loose enough to admit Squier (tagged area ~47% of its bounding box)
would also admit a read that had doubled every room.

**Per-room corroboration was the other candidate and is also dead**: A105 tags
rooms as name plus SF ("KITCHEN 303 SF") with no L x W dimension string, so
there is no second number per room to check the tag against.

**So the second statement comes from the customer.** They know their square
footage, it is genuinely independent of our read of the sheets, and this flow
already reads first and prices only after they confirm what we read. Do not
weaken `areasAgree`; ask for the number. `verify:plans` carries the Squier read
twice, blocked and then allowed by that one number, so the path cannot silently
close.

What the sheets DO carry reliably, and what the uploader should lean on: door
and window schedules, inline rough-opening callouts on every window, and room
area tags where the drafting office prints them.

**The trusted-share-of-nothing failure has now appeared three times**, each in a
new disguise. On Gambardella the eleven "printed rooms" were not rooms at all,
they were the cover sheet's area tabulation ("MAIN LEVEL: 1,370 SF"), and
`roomAreaTotalSqFt` was summed from a subset of those same lines - so
`areasAgree: true` compared the stated total against itself. Coverage was the
only gate that held. Expect this shape again.

**The size ceiling is not measured in bytes and cannot be.** 13.2MB / 27 sheets
of scanned Gambardella went through; 4.7MB / 5 sheets of vector Squier was
rejected outright, though each of those five read fine alone. What the API
carries is the RASTERISED sheet, and a 36x24 drawing with text outlined to
curves is far heavier than a scan of the same size. `MAX_TOTAL_UPLOAD_BYTES`
(24MB) never fires for the sets that actually fail. That rejection used to
surface as the generic "We could not read those drawings"; it now maps to
`too-large` and the "send the floor plans and schedules" advice.

### Still to do

1. ~~Redeploy~~ **DONE, confirmed 2026-08-06.** `819c587` (coverage gate,
   `/remodel-plans-boise`, estimate route all included) was published to
   production at `2026-08-05 19:37:49 UTC`, build `d323a4be-ae22-4f6e-ae1f-
   572d702065f7` - the `ba01e70` "Published your App" marker commit on
   `origin/main`. Checked live: `https://boiseremodeling.co/remodel-plans-boise`
   serves the real four-step wizard, not a 404. Local, `origin/main`, and
   production are all the same commit right now.
2. ~~Verify the wizard live on real drawings~~ **SUPERSEDED, checked
   2026-11-20.** Since `e2b5b547` (24 September 2026) `/api/plans/analyze` and
   `/api/plans/estimate` answer 410 ("This calculator has moved") and
   `PlansWizard` renders the shared document estimator (`P5Estimator`), so the
   four-step drawing wizard described in this section no longer runs anywhere.
   Plans reach the team through the shared estimator's upload. This section is
   history; do not test the retired routes as if they were live.
3. ~~Add `ANTHROPIC_API_KEY` to `.env.local`~~ **DONE, verified 2026-08-07.**
   The key is in `.env.local` (gitignored, never commit it) and
   `check:re10-extraction` ran the whole chain against the live API from this
   machine: synthetic RE-10 read in 16s, 6 repairs mapped, foundation crack
   correctly routed to review. The owner should ROTATE this key once the
   current project wraps, since it transited chat. Note: the tsx scripts load
   it via `--env-file-if-exists=.env.local`; `next dev` loads it natively.

**Rendering a sheet to look at it yourself** needs `pdf-to-img` (pdfjs plus a
prebuilt canvas, no system dependencies); there is no `pdftoppm`, Ghostscript or
working Python on this machine. Render at scale 4 and crop with `sharp` to read
room tags on a 36x24 sheet. Doing this settled in one afternoon what two rounds
of API calls could not.

### The gates that decide if a price may tighten

All must hold, in `app/api/plans/analyze/route.ts`. Narrowing is earned per
measurement, never granted for uploading a file - otherwise a napkin sketch
buys the same confidence as a stamped permit set.

- reads as drawings at all
- room areas agree with the stated total within 12%
- >=60% of in-scope floor area rests on printed dimensions
- >=60% of in-scope ROOMS were actually measured (coverage, not share - a
  share only divides among rooms it managed to measure, so one printed garage
  scored a perfect 1.0 while sixteen rooms were blank)
- a cross-check was possible at all (no stated total = no way to catch a
  misread = not a free pass)

`"scaled"` is deliberately excluded from trustworthy sources. A misread scale
bar produces numbers that are internally consistent and completely wrong, and
nothing downstream can detect it.

## Document processing - REBUILT for whole sets

Both extractors used to send every uploaded file in ONE model request. That
could not scale, and the proof was already in the corpus: 13.2MB / 27 scanned
sheets went through while 4.7MB / 5 vector sheets was rejected outright,
because what the API carries is the RASTERISED sheet, not bytes on disk. One
heavy sheet took the whole set down. **No byte ceiling can be tuned into
correctness - a limit in the wrong unit is wrong at every value.**

Worse, `re10Extract` checked only `stop_reason === "refusal"`. A structured
response that hits the token ceiling STILL PARSES: the decoder closes the array
and returns a shorter list, indistinguishable from a complete one. A long
repair document silently became a quote for part of the job.

**The pipeline is page-level end to end** (`server/services/documentSplit.ts`,
`documentCensus.ts`; `shared/documents/{pageInventory,auditTrail,readiness}.ts`):

1. `buildInventory` paginates with pdf-lib (`ignoreEncryption` - agency portals
   stamp permit sets). Every page gets a record: READ with sheet and title, or
   FAILED with a reason. Never neither.
2. **Census pass** indexes every page with Haiku: kind, vector/scanned/
   handwritten, legibility, and whether it carries quantities. Cheap, complete,
   and the evidence the whole set was looked at.
3. **Deep pass** spends Opus only on pages the census found numbers on, in
   parallel chunks, with a retry ladder that halves a rejected chunk to a
   single page. One bad sheet costs that sheet.
4. Merge dedups on identity, so a room tagged on the plan and again in the
   tabulation counts ONCE. Existing/demolition phases are kept as evidence and
   never summed - that double count once priced 1,714 SF as 3,056 SF.

**Enumeration starvation is a separate failure from truncation, and only a
count catches it.** A three-page RE-10 returned 52 of 65 items at 5,968 output
tokens against a 16,000 ceiling: the model stops enumerating and treats the job
as done. `requestCountOnPages` makes it COUNT before extracting; the caller
reconciles and re-reads a smaller bite when they disagree. That took the same
document to 65 of 65. Repair chunks are 2 pages, not 4, for the same reason.

**Contradictions are recorded, never resolved.** Two sheets stating two areas
for one room is a fact about the document. It becomes a conflict, blocks a
tightened price, and turns into a question. Averaging or picking the newer
sheet is guessing.

**Suspected duplicate repairs are FLAGGED, never merged** (`shared/re10/
duplicates.ts`). Restatements get priced twice if ignored, but a threshold
confident enough to catch every one will eventually eat "bedroom 1" vs
"bedroom 2" - which is the silent-vanish bug wearing a hat. Asking costs one
line of screen.

Live proof (`npm run check:large-documents`): 104 sheets, all 104 read, 55
deep-read, 91s; the deliberate 303-vs-268 SF conflict detected; 6 out-of-
contract items caught. 62-item RE-10: 65 of 65 requests.

**Fixtures live in `scripts/lib/syntheticPlanSet.ts`** and carry the real traps
on purpose. Two fixture bugs cost debugging rounds and are now asserted
against in `verify:documents`: text rendered above the MediaBox (invisible to
the reader, looks exactly like a dropped item), and generated items that
repeated every 20 (so "62 items" held 23 distinct ones and a correct read
looked like truncation). **If a completeness check fails, suspect the fixture
before the pipeline.**

**Structured-output schemas cap at 16 union-typed parameters.** Adding one
nullable field to the plan schema took it to 17 and the API rejected EVERY
request with "too many parameters with union types" - a runtime failure on all
traffic, invisible to tsc and to the build. Use 0 or "" as the absent value
instead of a nullable union. `verify:documents` now counts them and fails the
build first; the plan schema sits exactly at 16.

**Allowances and alternates are not base scope.** `commercialStatus` on each
scope item separates base / allowance / alternate / optional, and the estimate
route filters base-only into the priced list while carrying the others through
to the lead and the result screen. An allowance is a placeholder whose figure
moves with a selection nobody has made; an alternate is explicitly NOT in the
base bid. Pricing either as ordinary work overstates the job, and dropping
them loses a request the customer made.

### Bidding anything: takeoff engine + open rate book (RETIRED 29 November 2026, history)

`shared/takeoff/{units,costBook,bid}.ts`. The goal is to bid commercial as
well as residential, and the split that makes it possible is: **takeoff is
general, rates are not.** A quantity with a unit is the same problem on a
house or a steakhouse; a dollar-per-linear-foot of bar millwork is a business
fact this repo cannot derive.

- Plan scope items now carry `quantity`, `unit` (EA/LF/SF/SY/CY/TON/LB/HR/LS)
  and `trade` (25 trades, at the granularity a sub bids). `parseFeet()` turns
  `18'-2 3/4"` into 18.23 because nothing multiplies a dimension string by a
  rate. Quantity 0 means the drawings did not say - NEVER a guess.
- `COST_BOOK` **ships empty on purpose.** Seeding it with plausible national
  averages would make the estimator produce a number for anything, which is
  the exact failure this codebase exists to prevent. Every rate carries its
  basis (historical / subcontractor / published / judgement), its source, and
  an effective date; anything over a year old prices but is flagged stale.
- `buildBid()` returns THREE outcomes, not two: priced, **measured but
  unpriced** (we know the quantity, nobody has given us a rate), and
  **unmeasured** (the drawings did not say enough). That distinction is the
  useful one: the first is an afternoon with a rate card, the second is a
  question for the architect. `completeBid` is false unless every base item
  priced, and the total is only ever the sum of priced lines.
- Margin is a true gross margin (`cost / (1 - margin)`), asserted in
  `verify:documents` so a third engine cannot drift from the other two.

Verified on a real 103-sheet commercial set (Prime American Steakhouse) with
"estimate all of the millwork and casework only": 22.69 LF and 19.89 LF bar
fronts, 15.69 LF bar island, waterfall edges and glass shelving as EA, server
stations at 12.78 and 6.79 LF, across 13 trades - and a $0 total with
`completeBid: false` because the book is empty. That is the correct output.

### Understanding the work, and asking ONE good question at a time

Rates keyed by trade+unit put a paneled bar front and a glass display shelf in
the same bucket - work that differs by an order of magnitude - and "no rate for
millwork/LF" is not a question anyone can act on. So:

- `server/services/scopeClassifier.ts` is a **separate pass** (Sonnet, cheap,
  re-runnable) that decides what each item IS: a `workType` slug
  (`bar-front`, `back-bar`, `base-cabinet-run`), a grade, material/finish/size,
  a **confidence**, and `needsToKnow`. Separate because the plan schema is at
  the 16-union ceiling and because reclassifying should not re-read drawings.
- `COMMON_WORK_TYPES` seeds ~35 slugs so recurring work converges on one key
  instead of fragmenting into synonyms that hide a rate we already have. The
  classifier may coin new slugs - it produced `bar-island-casework` and
  `countertop-support-bracket` on the first real run, which is how coverage
  reaches "anything".
- **Confidence below 0.6 never reaches a rate.** A misread assembly priced
  confidently is a wrong number wearing a right one's clothes; it becomes a
  scope question instead.
- `matchRate` is a two-rung ladder: exact work type + grade, then same work
  type at another grade **with a caveat the estimator sees**. Nothing looser -
  falling back to "some other millwork rate" is the coarse lookup again.
- `shared/takeoff/clarify.ts` builds the interview. **One question per work
  type, not per line** (three bar elevations are one rate question covering
  58 LF), ordered by how much each answer unblocks, rate questions before
  measurement ones because a rate is answerable on the spot. Rate questions go
  to the estimator; measurement questions go to the customer or architect -
  collapsing them sends half the list to someone who cannot answer it.
- Answers persist via `server/services/rateBookStore.ts` into `siteSettings`
  (no schema migration, same pattern as unit-cost overrides), keyed on
  workType+grade+unit so the same question is never asked twice.

Proven on the real commercial set: 26 questions queued, and answering three
took coverage 0 -> 9 -> 18 -> 23% with the price building as it went. It also
flagged a likely double count unprompted - the overview plan scored 0.35 and
asked whether it duplicated the separate bar front, back bar and island lines
on the same sheet.

**To make it price, the owner supplies rates - by answering questions as they
bid.** Nothing else is blocking.

### Where the interview actually happens

**Two audiences, two surfaces, and the split is load-bearing.** A rate question
asks what this company charges; only the estimator can answer it, and putting
it in front of a customer is asking them to quote themselves. A measurement
question asks how big something is; only the customer or architect can answer
that. Question ids are prefixed `rate:` so a customer surface can filter them,
and `verify:documents` pins that contract.

- `/admin/takeoff` (admin-guarded, 401 anonymous) is where rate questions are
  answered. Paste a scope list, it classifies, then asks ONE question at a
  time with the running bid beside it - priced count, scope coverage, and a
  partial total that says loudly it is partial. Every answer POSTs to
  `/api/takeoff/rates`, which writes it into the book, and the takeoff is
  re-priced against the book that now includes it.
- The plans wizard asks the customer-facing ones, one at a time, on the
  measure step. Answers ride to the lead under ANSWERED BY THE CUSTOMER, above
  the coverage block, because they are answers to things the drawings left
  out. Skipping is always allowed - a question nobody can answer today must
  not block the rest.
- `components/takeoff/ClarifyInterview.tsx` is the shared one-question
  component: prompt, why, the sheets it came from, a running coverage bar, and
  "I do not know yet".

### Cost-stack gaps, NAMED not guessed

Equipment is now priced: `03-02-03`, `03-02-01` and `03-02-05` sat in the card,
priced, referenced by no scope rule, so every estimate ever produced carried
zero equipment - no lift or scaffold on a two-storey addition. Wired where
applicable only; kitchen and bathroom unchanged; goldens updated 2026-08-13
with per-project deltas.

**Two RE-10 components still need the owner's numbers** and are documented at
`CLEANUP` in `re10Repairs.ts` rather than invented:
- **disposal beyond clean-up labour** (haul + tip fee; ~$8.40/repair of tidying
  is priced, haulage is not)
- **permits** ($0 today; `permit-uncertain` is a review reason on one recipe)

Both are DISCLOSED to the customer as excluded, so the omission is visible
rather than absorbed. Also flagged: `RE10_CONTINGENCY_RATE` is 0.08 while its
comment claimed "above the 10% used on remodels" - comment corrected to match
the running value, owner to decide which was intended.

## Estimating assistant - pricing tools RETIRED 29 November 2026 (history below)

A chat assistant mounted site-wide (`components/assistant/AssistantWidget.tsx`,
launcher bottom-right) that prices conversationally. `/api/assistant/chat` runs
a tool loop where the tools ARE the estimators: `price_remodel_estimate` runs
`calculateEstimate` + `resolveQuotedRange`, `price_repair_list` runs
`estimateRe10`, `capture_lead` delivers to the same three destinations as every
other lead (`server/services/assistantLead.ts`). Verified live: chat prices
match direct engine runs to the dollar, and a pool question yields zero numbers
and a redirect to what we do price.

**Pricing accuracy is structural, not prompted, in this order:**

1. Prices exist only in tool results. The model gathers inputs; the engines
   compute. Tool results carry the customer-safe shape only - never cost,
   margin, or an internal band - so the disclosure wall holds in chat.
2. The grounding guard (`server/services/assistantGuard.ts`) scans every
   reply before it leaves: a dollar figure no tool returned and no customer
   typed gets one corrective retry, then the reply is dropped for a safe
   fallback and `[pricing-alert] assistant-ungrounded-price` fires. Exact
   integers only - a "close" number is a different number.
3. The route is stateless; the client stores the transcript HMAC-signed
   (SESSION_SECRET) and the server only continues a history it wrote. A
   forged transcript is a 409 reset, so a crafted client cannot seed "the
   assistant already promised $X".

The lead's estimate block comes from server-side session state written when a
pricing tool ran, never from model arguments. Context pickup sends estimator
settings (project/finish/sqft) but deliberately no prices - the assistant
re-runs the engine instead of trusting the page. `verify:assistant` (in
prebuild) pins all of it without a model: tool prices equal direct engine runs
exactly, no internal field names in any tool result, the guard catches
fabricated/nearby numbers, tampered transcripts fail, capture_lead fails safe
offline, and every partial-scope chip still changes the priced result.

CONTACT_FAQS moved to `shared/content/contactFaqs.ts` (contact page + assistant
fact sheet read the same list). Assistant funnel events:
`shared/assistant/analyticsEvents.ts`.

## Central instant estimator (`/instant-estimate`) - framed, never copied

Owner decision, 13 November 2026: the P5 family's central estimator is the
primary pricing call to action on every family site.

- **There is ONE estimator and it is not in this repository.** It runs on
  p5homeco.com; questions, pricing, property lookup, QuickBooks, lead delivery
  and attribution all happen there. This site frames
  `https://p5homeco.com/estimator/embed?brand=remodeling&project=<id>` through
  `components/estimator/EstimatorFrame.tsx`. Never copy estimator logic,
  pricing, questions or QuickBooks code here.
- `EstimatorFrame.tsx` is kept byte-identical across the family sites. Do not
  edit it in one site; site differences are props.
- `components/estimator/EstimatorAnalytics.tsx` forwards the frame's
  `p5-estimator-event` window events to `trackEvent`. Only
  `estimator_completed` counts as a lead, once per page view: a `generate_lead`
  labelled `instant_estimator` plus the Google Ads lead conversion through
  `trackGoogleAdsLeadConversion` (owner, 13 November 2026), keyed `instant:<id>`
  with an id made in the browser. `trackAcceptedInquiry` is not used: it needs
  an inquiry id from this site's own API, which the estimator cannot supply.
- **CTAs** live in `shared/ctaCopy.ts` and `lib/familyBrand.ts` (`cta`). Header,
  menu and bottom bar say "Instant estimate"; in-page primary buttons say "Get
  an instant estimate"; both go to `/instant-estimate`. A service page opens the
  estimator on its project (`ESTIMATOR_PROJECT_BY_SERVICE`). A service with no
  estimator project (ADU, outdoor living, aging in place) keeps "Request a
  quote" to `/#request`: never send a visitor to an estimator that cannot price
  their project. "Request a quote" stays everywhere as the path to a person.
- **Wording.** Allowed: instant estimate, instant preliminary estimate,
  preliminary price range, in minutes, free, any time, no appointment, no
  waiting for a callback, no obligation. Not allowed: calling it a quote, bid,
  final, firm or guaranteed price; any promise about how fast a person replies
  (`responsePromiseGuard.ts` is unchanged); "no contact information required"
  (the estimator asks for name, email and phone before the range); a specific
  number of minutes or seconds; invented numbers; em dashes; "near me".
- **Existing tools stay until the owner retires them.** The short request
  (`/#request`, `/estimate`), the plans upload, the chat assistant and every
  API route are still mounted. Working lead generation is not removed until the
  replacement is verified live.
- **The homepage price slider is retired** (owner, 21 November 2026: one
  source of prices). `PlanningRangeExplorer` ran this site's own engine and
  showed figures that differed from the instant estimator, so the homepage
  shows `HomeInstantEstimateProjects` in its place: a heading, one sentence, one
  link per project the estimator prices for this brand
  (`HOME_ESTIMATOR_PROJECTS` in `shared/ctaCopy.ts`, the remodeling list in
  p5-home-co `brands.ts`) to `/instant-estimate?project=<id>`, an eighth "Not
  sure yet" tile to the estimator's own chooser (two full rows of four), and
  "Request a quote" and the phone beside them. No figure. The slider component stays in
  the repository, unmounted; do not mount it again. The block keeps a
  `#planning-ranges` anchor for links from outside the site; every link on the
  site goes to `/instant-estimate`.
- Guards: `tests/instant-estimator.test.ts` and
  `tests/home-instant-estimate-block.test.ts` (renders the homepage body).

## One team email per request (owner decision, 17 November 2026)

A consultation request used to put two emails in the shared inbox: this site's
own team email and the "New lead" email p5homeco.com sends when the request is
forwarded to its intake. The p5 email is the one that stays. This site's team
email is the FALLBACK, sent only when p5 does not confirm that its own email
went. A lead must never end with zero team emails: every doubt sends.

- **The bridge** (`server/services/p5IntakeBridge.ts`) sends
  `team_alert: "confirm"` on every post and returns
  `{ forwarded, alert }`, where `alert` is p5's answer read defensively:
  `"sent"`, `"failed"`, `"none"`, or `"unknown"` for anything else (an older
  p5, an HTTP error, a timeout, a thrown fetch). It never throws. The timeout
  is 30 seconds, because p5 waits for HubSpot and its mail server in this mode.
- **The rule** lives in `server/services/teamEmailFallback.ts`.
  `sendSiteTeamEmail()` waits for the bridge, then: `alert === "sent"` leaves
  the shared family inbox to p5 (`isSharedFamilyInbox()`: `hello@` at any of
  the six family domains, one mailbox) and still emails any other admin
  recipient; anything else emails every recipient exactly as before.
  `getAdminRecipientEmails()` returns only the shared inbox today, so a
  confirmed p5 email means this site sends no team email at all.
- **Where it runs.** Step 1 (`app/api/consultation/route.ts`: request,
  callback, request with a planning range) and step 2
  (`server/services/requestDetailsDelivery.ts`: "Details added"). The TEAM
  email waits for the bridge inside `after()`. The VISITOR RESPONSE and the
  CUSTOMER email never wait on p5: nothing on the visitor's path may await the
  bridge. The response's `delivery` now reports the lead dashboard forward and
  the customer's email only; the team email is recorded afterwards
  (`adminEmail` is `pending` with the delivery lock kept, then `sent`,
  `failed`, or `skipped` when p5 confirmed). If the `after()` work never
  finishes, `/api/internal/retry-lead-deliveries` sends the team email once the
  lock lapses.
- **Team notes.** `buildConsultationTeamNotes()` in `consultationEmail.ts`
  sends, as `team_notes`, what this site's team email has that the p5 body does
  not: the lead dashboard link, this site's request id, the planning range
  shown to the visitor, their budget, their selections, the price of each trade
  (the admin email's "Customer" column), a COUNT of pricing alerts, the county
  record with the permitting authority, and the marketing source.
  `Label: value` lines, at most 40 of at most 300 characters. Never repeat a
  field the bridge already sends.
- **No cost or margin in team notes, ever.** A p5 email that carries only
  `team_notes` is a "New lead" email, and p5's inbox sync copies "New lead"
  mail into HubSpot with its full body; costs and margins stay out of HubSpot.
  So no team note carries our cost, a margin, a markup, a profit, a
  contingency or an overhead figure, and pricing alerts and "needs review"
  warnings travel there as a count, never their wording. `cleanTeamNotes()` in
  the bridge is the wall behind the builder: a line that names one of those
  words (`TEAM_NOTE_BLOCKED`) never leaves the site in `team_notes`, and p5
  withholds such lines there too. Do not reword a line to get past it, and do
  not loosen the wall; internal figures have their own field.
- **Internal pricing notes** (owner decision, 17 November 2026: cost and
  margin are back in the one team email, without reaching HubSpot).
  `buildConsultationTeamInternalNotes()` in `consultationEmail.ts` sends, as
  `team_internal_notes`, the internal breakdown the admin email shows for a
  request with a planning range: direct cost, contingency, total internal
  cost, gross profit, the margin and markup line, the quoted range basis, the
  pricing-alert kinds and the "needs review" warnings by name, then our cost
  (beside the customer price) for each trade. Totals and wording come first so
  the limit cannot cut them. `Label: value` lines, at most 60 of at most 300
  characters, cleaned by `cleanTeamInternalNotes()` (the same clean-up, no
  blocked-word wall). p5 prints them under "Internal pricing" and, because
  they are present, sends the email as "Lead and pricing: ..." instead of
  "New lead: ...", which its inbox sync does not copy into HubSpot. That
  subject is the only thing keeping these figures out of HubSpot, so they go
  in this field and nowhere else in the body. Nothing is sent for a request
  with no planning range (so callbacks and plain requests stay "New lead"),
  and nothing for step 2. So when p5 answers `sent`, the team still gets the
  whole internal breakdown, in the p5 email; an older p5 that does not know
  the field ignores it. `tests/team-email-fallback.test.ts` checks both
  fields for every project, finish and size: by word and by value that
  `team_notes` has no internal figure, and by value that the internal notes
  equal the admin email's own rows.
- **The planning range as figures: `estimate`** (owner decisions, 13 and 17
  November 2026: every estimate a visitor is given becomes a customer and an
  UNSENT estimate in QuickBooks). p5 creates both from the `estimate` field of
  a Step 1 request that has a planning range.
  `buildConsultationP5Estimate()` in `consultationEmail.ts` builds it:
  `kind: "planning-range"`, `low` and `high` (the range the visitor was shown),
  a plain-words `label`, `verified: true` (this route recomputes the range on
  the server and never uses the browser's numbers), and one line per trade
  with that trade's CUSTOMER amount, from the same
  `resolveInternalEstimate().admin` view as the internal notes. p5 totals the
  lines and that total is the QuickBooks estimate, so the lines are the
  customer price split to the cent with nothing lost to rounding; no `base`
  is sent. **Customer amounts only**: QuickBooks holds the customer's
  estimate, so no cost, margin, markup, profit, contingency or overhead may
  appear in any field of it, titles and descriptions included. The builder
  reads only `customerAmount` and `customerPrice`, and `cleanP5Estimate()` in
  the bridge is the wall behind it: any such word, a bad number or more than
  60 lines withholds the WHOLE estimate (never one line: that would book a
  wrong total). Building it never throws; on any problem the request goes
  without the field. Nothing is sent for a request with no planning range,
  for a callback (even one that carries a range), or for step 2.
- **Not covered, on purpose:** the RE-10, plans, assistant and Facebook lead
  emails do not forward to the p5 intake, so they still send their own team
  email. Do not gate them on this rule. The document estimator (`lib/p5`) does
  post to the p5 intake, by its own rule: it emails the team itself and tells
  p5 so (`team_alert: "site"`). See "The document estimator's leads go to P5"
  below; it does not use this bridge or this fallback.
- Guards, all in prebuild: `tests/p5-intake-bridge.test.ts`,
  `tests/team-email-fallback.test.ts` (both notes fields and the `estimate`,
  by value for every project, finish and size) and
  `tests/request-form-v2.test.ts` (`verify:p5-intake`), and
  `verify:estimate-routes`, which drives the real
  POST handlers with mail captured through a stubbed fetch (a placeholder
  `RESEND_API_KEY`, nothing leaves the process) and holds p5 open to prove the
  visitor is answered first.

## The document estimator's leads go to P5 (owner decisions, 13, 17 and 18 November 2026)

Every project request and every estimate the document estimator
(`/estimate/scope`, shared code in `lib/p5`) takes becomes a P5 lead and a
HubSpot deal, a priced estimate becomes a QuickBooks customer with an UNSENT
estimate, and the team gets ONE email. This site posts both to
`https://p5homeco.com/api/leads/intake`; P5 does the rest. The contract belongs
to p5homeco.com (`docs/lead-intake-contract.md` there: `team_alert: "site"`,
`p5-project-request`, `request_external_id`).

- **`P5_CRM_DELIVERY=on` is the one switch, and it is already set in
  production** (owner, 18 November 2026). Both paths below are live as soon as
  this code is. Anything else, or unset, means nothing is posted.
- **The project request** (the visitor's unpriced "Send project request").
  `lib/p5/intakeDeliveryRuntime.ts` (brand-owned) wires the `crm` channel of
  the request delivery to the shared `p5LeadIntakeTransport()`
  (`lib/p5/p5LeadIntake.ts`). Form `p5-project-request`, filed under the
  PRIMARY TEAM the request was routed to (a kitchen stays with Boise
  Remodeling Co, an addition goes to Boise Construction Co), named by the
  request's lead key (one per project, the same for every revision), no price
  and no `estimate`, so nothing goes to QuickBooks. The channel is
  `crm-disabled` without the switch, and for a request saved before
  `PROJECT_REQUEST_LEADS_SINCE` (18 November 2026), so older requests the team
  already answered do not all arrive in HubSpot at once.
  `P5_REQUEST_LEADS_SINCE` (an ISO moment) brings older ones in on purpose. A
  failed post is retried with the same id for two hours; P5 answers a repeat
  as a duplicate.
- **The published estimate** (the team prices the request and publishes).
  `syncCrm()` in `lib/p5/deliveryAdapter.ts` (brand-owned) calls the shared
  `forwardEstimateToP5()` with brand "Boise Remodeling Co". Form
  `p5-estimator`, `estimate` of kind `document`: the range the customer was
  shown, the contract price as `base`, `verified: true` (this server priced
  it) and one line per priced line with the CUSTOMER amount, adding up to the
  contract price to the cent. It carries the request's lead key as
  `request_external_id`, so P5 attaches it to the lead the request made. A
  refused post throws a short error and the outbox marks the `crm` job for
  review. The old lead dashboard (`LEAD_DASHBOARD_API_URL`) is no longer
  called from the adapter; the consultation form's own dashboard forward is a
  different path and is unchanged.
- **Customer amounts only.** No cost, margin, markup, profit, contingency or
  overhead figure, and no field of that name, is in either post. The figures
  come from one shared function, `documentEstimate()` in
  `lib/p5/documentEstimateFigures.ts`; do not build them anywhere else.
- **One team email.** This site has already emailed the team (the request's
  own `team` channel; the estimate's internal record with the administrative
  PDF), so both posts say `team_alert: "site"` and P5 sends no "New lead"
  email. When an estimate's figures cannot be sent, the lead goes without
  `estimate` and without `team_alert`, and P5's usual email covers it.
- **A synthetic QA record is never posted**, on either path.
- **The canonical review receiver is not used.** `canonicalReviewTransport.ts`
  and its gates (`INTAKE_RUNTIME_PROOF.crm`) stay as they are; do not activate
  it. `lib/p5/intakeCrmValidation.ts` (brand-owned) is now the shared
  facts-only check, `projectRequestHold()`.
- **The forwarder is loaded with `await import('./p5LeadIntake.ts')` inside
  `syncCrm()`, never a static import:** the shared
  `tests/p5-intake-reply-to.test.ts` runs the adapter with a fixed dependency
  list.
- `lib/p5/p5LeadIntake.ts`, `lib/p5/documentEstimateFigures.ts` and
  `tests/p5-lead-intake.test.ts` are shared files: edit them in p5-home-co
  only, and keep `lib/p5/shared-manifest.json` in step.
- Guards, both in prebuild (`verify:p5-intake`):
  `tests/p5-intake-local-crm.test.ts` (brand-owned: this site's runtime
  channel, both bodies, a refused post) and `tests/p5-lead-intake.test.ts`
  (shared). Fake fetch only; never post a test to the live intake.

## Environment

`ANTHROPIC_API_KEY` is set in Replit Secrets (production only - not local, so
extraction cannot be tested from a dev machine without adding it to
`.env.local`). No `BLOB_READ_WRITE_TOKEN` and none wanted; storage uses
Postgres.

**DEPLOYING TAKES BOTH STEPS, AND EITHER ONE ALONE LOOKS LIKE IT WORKED.**
`git pull` updates the Replit workspace but not the deployment. Redeploy ships
the WORKSPACE, not origin/main - so a Redeploy without a pull first quietly
republishes the previous commit. This has now cost one full validation round:
`e6797fd` was pushed and a redeploy was run, and production came back still
serving `b6abaa0`. Pull, then Redeploy, then confirm against a behaviour only
the new build has rather than against the fact that a deploy ran.

## Scope and one total for customers (owner decision, 16 November 2026)

Every customer-facing estimate shows the full scope of work and ONE price (the
range, or a firm total) for the whole project: no line item, unit, category,
division, room, building or allowance price. This covers the framed instant
estimator (enforced on p5homeco.com) and this site's copy of the shared
document estimator (`lib/p5`: `/estimate/scope`, staff-published estimates,
the customer email, PDF and saved links). `customerPresentation()` in
`lib/p5/customerProjection.ts` is the one customer boundary; edit it in
p5-home-co and apply the same change here, then update
`lib/p5/shared-manifest.json`. Internal records, team emails, the
administrative PDF, the admin page, the CRM payload and QuickBooks keep every
price.

## Publishing to Replit: never approve a DROP

Replit's Republish compares the development database with production and
proposes a migration for the difference. A development database that is behind
makes Replit offer to `DROP TABLE` live tables. On 13 November 2026 this nearly
deleted a real customer estimate on p5homeco.com: the code was pulled and
published without the step below.

Every time, in this order, in the Replit workspace:

1. Pull the latest `main` into the workspace. Redeploy ships the workspace, not GitHub.
2. Run `npm run db:push` against the DEVELOPMENT database, so it matches the drizzle schema in shared/schema.ts.
3. Republish, and read the database step before approving. Approve only "no
   changes" or `CREATE` and `ADD COLUMN` lines you expect.
4. If it shows `DROP` or anything destructive, cancel and stop. Do not publish.

This applies whoever does the pull: a person, Replit's assistant or Claude.
Never run a schema command against the live database. The same checklist is in
`replit.md`, which Replit's assistant reads.

## Interior page refinement (owner approval, 19 November 2026)

Service, city and area landing pages, blog articles and guides were refined to
the homepage standard. Styles live in `app/interior-refinement.css` (imported
last in `app/layout.tsx`); the homepage is untouched.

- **City page photographs are distinct.** Each `/images/city-service/<service>__<city>.webp`
  is its own photograph from the owner's Photo Dump (Drive, "2026-11 Instant
  estimate and website photos"), with its own description in `PATH_ALT`
  (`shared/contentImageAlt.ts`). Do not copy a service hero over a city file
  again. When a file changes, update its description, any `blogImageRegistry`
  entry that uses it, and `VISUAL_DUPLICATE_GROUPS`
  (`tests/landing-image-adjacency.test.ts` recomputes the hashes).
- **Landing template** (`components/seo/LandingPageTemplate.tsx`): a fact row
  under the hero (`.lx-facts`, wording already used elsewhere on the page),
  benefits two across on phones, process steps that swipe on phones, and
  questions as native `<details>` so every answer stays in the HTML. The page
  ends with ONE onward-links block, "Keep exploring" (`components/seo/RelatedLinks.tsx`):
  places and services as photo cards (a swipe row on phones, four across from
  tablet up) that keep their full anchor text for search, guides and articles
  as one list with thumbnails, and no link shown twice. Each card shows the
  photograph of the page it opens. Do
  not stack separate link lists under it again (owner, 19 November 2026).
- **Phones keep copy before the photograph in the landing hero.** That is the
  earlier hero budget decision (headline and action in the first screen at
  360 x 640); do not put the image first.
- **Articles and guides**: quiet header and date line, one "On this page" row
  on phones, downloads and the guide note after the article, one estimate
  prompt at the end on phones, related pages with their photographs. On
  desktop the reading column and the sticky rail fill the container.
- `.guide-section-details[open] .guide-section-summary > span` must keep the
  child combinator: without it the rule hid the last two words of every
  article heading (`.m-keep`).
- **Image alt text is local** (owner, 19 November 2026). Every content image's
  alt is "<work> in <city>, Idaho: <what the picture shows>", built by
  `localAlt()` in `shared/localAlt.ts`. `contentImageAlt()` and
  `getBlogImageAlt()` apply it; a page passes its own service and city, and a
  file's path or a post's topic tags supply them otherwise, with Boise as the
  default place. Owner direction: no qualifier ("idea", "concept",
  "representative") in or beside an image description. New images go through
  one of those helpers, never a bare string. Guard: `tests/local-alt.test.ts`.
  Brand lockups in the shared header and footer keep an empty alt because
  their link carries the company name.
- **No qualifier labels near photographs** (owner, 19 November 2026). Eyebrows,
  headings, captions, card titles and image-sitemap titles do not say "design
  inspiration", "see the possibilities", "design ideas for", "concept",
  "representative" or "final layouts are tailored to your property". Sections
  use plain subject labels ("A closer look", "Inside a kitchen remodel in
  Meridian", "Gallery"). The same labels must not claim a photograph is a
  completed customer job ("recent project", "our client's kitchen"). The
  `/design-ideas` page keeps its name and URL.
- **Second pass, 19 November 2026.**
  - Blog photographs: 31 hero images that showed staged props were replaced
    with prop-free Photo Dump photographs (same file names, new descriptions).
    `gallery-kitchen-eagle-after.webp` still shows a bowl and a plant; it is half
    of a before/after pair and was left.
  - Keep exploring cards never repeat a picture already on the page or in
    another card (`shared/exploreImages.ts`, tested for every area page). Area
    pages gain a "Nearby areas" card group from the internal-links manifest.
    The guides list holds three, four or six links so its rows are full.
  - Cost tier cards (`costTiers` in `shared/seoContent.ts`) restate figures
    already in that service's cost copy. `tests/cost-tiers.test.ts` fails on a
    figure that is not in the copy. Do not add a tier to a service whose copy
    gives one range, and never put a figure in a tier note.
  - Phones: blog, guide, area and service index cards are compact rows (112px
    photograph, name) after the lead item; long-form landing paragraphs after
    the first sit behind "Read more" (`components/marketing/ReadMore.tsx`, a
    native details that is always open from tablet up).

- **Phone length (19 November 2026).** Landing pages shorten on phones without
  removing copy from the HTML: the hero overview and the prose of a cost
  section sit in `ReadMore` (closed on phones, open from 701px), the project
  aside beside the scope list is hidden on phones (the sticky bar carries the
  same action), a run of four or more "<service> in <city>" links shows as two
  columns of city names (`lx-city-links`, the service words stay for screen
  readers) and cost tiers are compact rows (`lx-tiers`). Do not delete copy to
  save height.
- **No photograph stretched past its own pixels.** `shared/smallSourceImages.ts`
  lists every blog photograph narrower than the 1260px article banner; the
  banner stays at that width, centred. The list is empty since 19 November
  2026: every blog photograph is at least banner width. A narrower file added
  later must be listed. Guard: `tests/small-source-images.test.ts`.
- **Four blog pictures are AI stills the owner approved on 19 November 2026**,
  because the Photo Dump had no wide photograph of the subject: basement
  finishing (an empty finished basement), bedroom additions (an addition being
  framed), how long a bathroom remodel takes (a tub alcove mid-remodel) and
  multigenerational living (a kitchenette beside an empty room; also the hero
  of the ADU conversion page). They are not photographs of our work. Their alt
  text, captions and any label beside them say only what the picture shows:
  never "completed", "recent project", "our work" or a customer, and no
  qualifier word either. Their social cards (`-og.jpg`) were regenerated with
  `scripts/generate-og-images.mjs`.
- **The blog registry is edited in two places by hand.**
  `scripts/generate-blog-image-registry.mjs` and `shared/blogImageRegistry.ts`
  have drifted (the generated file carries later descriptions), so running the
  generator would overwrite reviewed alt text. Until they are reconciled,
  change a description in both files and do not run `images:blog`.
- **A replaced photograph gets a new URL.** The optimizer answers with a
  one-year `Cache-Control` and keys its disk cache by URL
  (`minimumCacheTTL`), so a file replaced under the same name kept showing the
  old picture to anyone who had seen it. `components/VersionedImage.tsx` wraps
  `next/image` and appends `?v=<content hash>` for every replaced file
  (`lib/imageVersion.ts`, list in `shared/generated/imageVersions.ts`, seeded
  with the 157 files replaced in November 2026). Page code keeps plain paths
  for alt text, picture identity, sitemaps and structured data. After adding
  or replacing an image run `npm run images:versions`; import
  `@/components/VersionedImage`, never `next/image`. Do not set a custom
  `images.loader`: it switches `/_next/image` off. The shared
  `components/family/HeroPhoto.tsx` is not wrapped (it has no caller here); a
  caller would pass `versionedSrc(src)`. Guard: `tests/image-versions.test.ts`
  (in `verify:interior-images`).
- **No photograph twice on a page.** Article figures and "Related resources"
  cards compare pictures by `imageIdentity()`, not by path.
- **`docs/interior-route-audit.json` pins each interior page's metadata and
  schema code** (`tests/approved-interiors.test.ts`, `verify:interiors`, in
  prebuild since 19 November 2026). It sat stale and unrun through five
  deliberate SEO commits and the removal of `/testimonials` (now a redirect to
  `/design-ideas`). A deliberate SEO change updates the page's `seoSignature`
  in the same commit; a removed page leaves the audit.
- **Guards in prebuild:** `verify:interior-images` (`tests/local-alt.test.ts`,
  `tests/landing-image-adjacency.test.ts`, `tests/cost-tiers.test.ts`,
  `tests/small-source-images.test.ts`,
  `tests/image-versions.test.ts`).
- Contact has one area card, call and text side by side and no repeated
  photo band; seven-card grids use `lx-seven` (four, then three that fill the
  row); document pages (warranty, legal) use one gutter on phones.

- **Every-page sweep (19 November 2026).** Every public route was read at
  390, 768 and 1440. Pages outside the landing, article and guide templates
  follow the same rules: questions are tap-to-open (`/remodel-plans-boise`
  uses native `<details name="plans-faq">`), seven city cards use `lx-seven`
  (now two, two and three on tablets too), document pages stack their "On
  this page" rail above the text from 701px to 1023px, and the permit flow's
  seven steps sit two across on phones (`lx-permit-steps`). The 404 page and
  the RE-10 referral page set their own top padding: `.approved-interior`
  zeroes `--ed-hero-top`, so a first section with no breadcrumb sat flush
  under the header. Hub and topic names render through `toSentenceCase()`
  wherever they are a label (blog card chips, the blog topic filter). The
  subcontractor landing is sentence case like every other heading.
- **Sweep follow-up (19 November 2026).** Buttons on interior pages use
  `familyButtonClass()` from `@/components/family/Button` (sentence case,
  charcoal primary, outlined secondary); the `components/ui/button` `brand`
  and `brandOutline` variants are uppercase and letter-spaced and do not belong
  on a page. The 404 page lays its three out as one row from 640px (primary,
  then call and text) and stacks them on phones. The permit flow's last step
  spans its row at every width. Keep exploring card rows set
  `--lx-cols-tablet` to the card count up to three, so two nearby areas fill a
  tablet row. Stored titles render through `toSentenceCase()` wherever they are
  a label: landing link lists ("Kitchen remodel in Boise"), Keep exploring
  reading rows, related-resource cards, guide download titles and the city
  permit paragraph in `seoContent.ts`. A label whose radio input sits inside
  it carries `data-clarity-mask="True"` in the markup (the Clarity script
  stamps it before hydration; without it the homepage planning ranges failed
  hydration). The site map's link groups may continue into the next column so
  the three columns balance.
- **A closer look never repeats the hero (20 November 2026).** Every gallery
  render of a service is the hero's own render, so all eight service hubs
  showed their hero twice. `getFeaturedGalleryProject(slug, avoid)` now takes
  the pictures already on the page (the hero and the room photographs) and
  features the first gallery project not among them; when there is none it
  shows one other real photograph of the work (a city-service photograph, then
  the service's alternates), titled by subject and described by what it
  shows, never as a before and after and never as a customer's job. The one
  reviewed slider pair (kitchen) has the hero as its after, so no hub shows a
  slider today. `gallery-kitchen-eagle-after.webp` is never featured (props).
  The project rooms leave out a room that is the hero's own picture
  (`withoutRoomsShowing()`; the ranch kitchen on the kitchen hub), and the
  "Guides and planning" rows in Keep exploring follow the cards' rule: a row
  whose picture is already on the page takes a free general picture (never
  another service's work, described by what it shows), or none.
  Guard: `tests/landing-image-adjacency.test.ts`, which renders Keep exploring
  for every service hub.

## SEO audit fixes and owner answers (20 November 2026)

- **`/remodel-plans-boise` is a "send your plans with a project request"
  page** (SW-1). The form is the shared document estimator, which takes a
  request and shows no price. Do not promise a price from drawings, and do not
  bring back the HowTo schema or "see a real number" (`shared/content/plansContent.ts`).
  URL, footer link ("Send your plans") and sitemap entry stay.
- **Service area is the owner's nine cities**, in this order: Boise, Meridian,
  Eagle, Garden City, Nampa, Kuna, Star, Middleton, Caldwell
  (`SERVICE_AREA_CITY_NAMES`). Every service-area sentence, `areaServed` and
  llms.txt name all nine. `SERVICE_AREA_CITIES` holds only the cities with a
  page here (cards, footer links, homepage city row); Garden City has no page,
  so it is named and never linked.
- **Profiles**: P5 Home Co's Facebook is the vanity
  `https://www.facebook.com/p5homeco`, its Instagram
  `https://www.instagram.com/p5_home_co`; both sit with the GBP in the parent
  organization's `sameAs` only. No boiseremodeling profile exists.
- **Footer contractor line**: "P5 Home Co LLC, Idaho Registered Contractor
  #8381215".
- **Author**: articles and guides are by Nick Perkins, founder of P5 Home Co
  (`shared/authors.ts`): a visible byline linking p5homeco.com/about and an
  Article author Person with the P5 graph's `@id`. The company is publisher.
- **Reviews**: the two Google reviews of P5 Home Co sit beside the homepage
  request form (`shared/googleReviews.ts`, `components/approved/GoogleReviews.tsx`).
  Verbatim, whole sentences cut only, no stars, no count, no Review or
  AggregateRating schema. They slide as one continuous row of same-size cards
  (owner, 10 December 2026): `components/ReviewsCarousel.tsx`, the same file as
  p5homeco.com, colours set on `.fr-reviews .rc`. A card opens the whole review
  in a dialog; the row stops on hover, focus, an open review or Pause, and does
  not move with reduced motion. The only local proof the site may cite is "a full
  kitchen and home remodel in Boise's North End", always with that review as
  its source (North End guide).
- **ADUs**: this site covers ADU conversions (garage, basement, attached);
  Boise Construction Co owns detached ADUs. `/blog/adu-cost-boise` is the ADU
  conversion cost post and links Construction's post for detached costs; no
  detached ADU range appears here.
- **Bond**: never say or imply the company carries a bond. The public-claims
  guard has a "carry a bond" pattern beside "bonded".
- **Accents never carry small text**: small numbered markers take the text
  color with the accent as a rule above them.
- **Not done, owner's call**: SW-2 (one engine-sourced range per project
  type). See the PR for why.

## One approved pricing release (owner, 28 November 2026)

The shared estimator (`lib/p5`) prices from ONE approved release of the cost
book and the bid rules, published by an administrator on p5homeco.com
(`/admin/pricing` there). This site never holds its own copy of the rules.

* `lib/p5/pricingReleaseClient.ts` fetches the active release from
  `https://p5homeco.com/api/pricing/release` with
  `Authorization: Bearer <P5_PRICING_RELEASE_TOKEN>`, checks its schema, its
  digest and that it still holds every catalog code this build uses, and
  keeps it for a minute. A release that fails any check never moves a price:
  the last verified release stays in use, and before that the catalog
  compiled into the build (`P5-BID-2026-11-25`). Without the token the site
  prices from the compiled catalog. `P5_PRICING_RELEASE=off` forces that.
* Pricing code reads the release in scope, never a constant: `activeBook()`,
  `activeBookRow()`, `activeBookVersion()` (`priceBook.ts`),
  `releasedJobPolicies()`, `releasedRushFloors()`, `fixedBookCharge()`,
  `releasedVisitMinimum()` (`netPricingPolicy.ts`). `completeSubmission`,
  staff actions and queued pricing jobs run inside `withSitePricing()`, so one
  request uses one release and a queued job finishes under the version it
  started with. A new pricing entry point must do the same.
* The thirteen files are shared: edit them in p5-home-co only. They were
  copied on their own (`pricingRelease` in `lib/p5/shared-manifest.json`), not
  by a full sync.
* Not covered: this site's own planning engines in `shared/` still compute
  their ranges locally and take only their floor from the shared policy. The
  list and what each needs is in p5-home-co
  `docs/p5-pricing-release-cutover.md`.

## Estimator setup screens (owner, 4 December 2026)

`/admin/p5-estimators` is the shared estimator setup page from p5-home-co, as
an app screen: tabs (Costs, Hours, Requests, Estimates, More), a saved
estimate as its own view with three steps, and the costs of an estimate edited
line by line (`components/P5CostEditor.tsx`) instead of as raw text.

* Shared, edit in p5-home-co only: `app/admin/p5-estimators/page.tsx`,
  `components/P5OverheadReview.tsx`, `components/ProjectServiceDefaultsEditor.tsx`,
  `components/P5CostEditor.tsx`, `tests/p5-cost-editor.test.ts`,
  `scripts/p5-admin-pricing-browser.mjs`. They were copied on their own
  (`adminAppScreens` in `lib/p5/shared-manifest.json`), not by a full sync.
* Brand-owned: `app/admin/p5-estimators/layout.tsx` wraps the page in
  `admin-body p5-admin-app` and loads `app-screens.css`. That stylesheet is
  WRITTEN by `node scripts/p5-admin-app-css.mjs <this repo>` in p5-home-co
  (its admin app blocks, plus the colours this site does not define). Never
  edit it here; run the script again when the app blocks change there. Every
  rule is scoped to that wrapper, so no other page on this site changes.
* The cost fields keep `data-clarity-mask="true"`.

## Shared estimator files stay in step with p5-home-co (owner, 5 December 2026)

Owner: "All of them have to be in sync ... Everything has to run off the P5 cost book." This overrides every older note in this file that says shared files "were copied on their own, not by a full sync".

* The shared estimator (`lib/p5`, the `P5*` components, `app/api/p5-estimator`, `app/admin/p5-estimators/page.tsx`, the `tests/p5-*` and `scripts/p5-*` files named in `lib/p5/shared-manifest.json`) is published from p5-home-co with a FULL sync: `node scripts/p5-sync.mjs --all` there. Never edit one of those files here, and never copy a few on their own.
* A shared change in p5-home-co is not finished until this site has the same files, is merged and is republished. From p5-home-co, `node scripts/p5-sync.mjs --all --dry` must print "0 copied" for this site.
* Two files here are this site's own and must follow a shared change by hand, because the shared code calls them: `lib/p5/intakeDeliveryRuntime.ts` (exports `processIntakeDeliveries(limit, options)` and `deliverSavedIntake()`) and `lib/googleAdsConversion.ts` (`trackGoogleAdsLeadConversion(context, key, { accepted })`: a project request counts as a lead only when it was accepted). `npx tsc --noEmit -p .` shows what is missing after a sync.
* A project request named "[QA]" is delivered like any other (team email, P5 lead, HubSpot deal, the marker kept on the name) so a test can be found and deleted. Only the customer confirmation to `@example.invalid` is skipped.
* Every price this site can show comes from the P5 cost book: the instant estimator framed from p5homeco.com, and the shared document estimator on the release fetched from p5homeco.com. Nothing else here computes a price.

## Cabinetry is priced from ProCraft Cabinetry (owner, 5 December 2026)

Owner: "ProCraft Cabinetry will be our standard pricing source for all cabinetry-related products across every estimate, quote, and bid." Permanent, on every P5 brand and tool. The full rule is in p5-home-co `CLAUDE.md`; this is what applies here.

* Cabinetry product (kitchen cabinets, vanities, built-ins, laundry, mudroom, office, pantry and storage cabinetry, accessories, hardware, trim, fillers and panels) is priced from a ProCraft dealer quote by SKU, with freight, tax, assembly, delivery and installation, under the existing pricing and margin rules. A ProCraft quote beats a cost book allowance, a past estimate, an industry average and a price per foot. A product ProCraft does not carry is flagged for another source; never guess its cost.
* Until a job has a ProCraft quote, its cabinetry is priced from the released P5 cost book and the team is told so (price and flag). On this site that is the shared `lib/p5/cabinetSource.ts` and the internal checks of the document estimator (`buildAdminSummary()`); the instant estimator says it in its team email from p5homeco.com. No price changes and nothing is withheld.
* SKUs, dealer costs and the supplier's name are internal. They never reach a customer view, email, PDF or saved link.
* This site computes no cabinet price of its own and must not start. Nothing here logs in to the ProCraft portal.
* Guard: the shared `tests/p5-cabinet-source.test.ts`.
