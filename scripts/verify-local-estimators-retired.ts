/**
 * Owner, 29 November 2026: "Absolutely nothing can use the old original
 * estimators."
 *
 * This site's own pricing engines stay in the repository, but nothing that
 * runs may reach them. After this date the only prices this site can produce
 * come from the framed instant estimator (/instant-estimate, priced on
 * p5homeco.com) and the shared document estimator in lib/p5 (the released
 * cost book). This verifier holds that in two ways:
 *
 *   1. DIRECT. No file under app/, components/, server/, lib/ or hooks/
 *      imports a value from an engine module. Type-only imports are allowed
 *      (they are erased). The only exceptions are the files named in RETIRED
 *      below: old screens and delivery code kept unmounted, which rule 2
 *      proves nothing runs.
 *   2. REACHABLE. Starting from every file under app/ (each page, layout and
 *      API route), following every static and dynamic import, no engine
 *      module and no RETIRED file is ever reached.
 *
 * It also pins the entry points that used to price: each answers 410 or shows
 * a notice, the consultation request carries no planning range, the p5 bridge
 * has no `estimate` or internal pricing field, and the assistant has no
 * pricing tool.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const rel = (path: string) => relative(ROOT, path).split("\\").join("/");

/** The local pricing engines. Kept, never run. */
const ENGINE = (file: string): boolean =>
  file.startsWith("shared/costs/") ||
  file.startsWith("shared/takeoff/") ||
  file.startsWith("shared/estimate/") ||
  [
    "shared/estimateEngine.ts",
    "shared/costCatalog.ts",
    "shared/p5PlanningSellRates.ts",
    "shared/plans/estimateInput.ts",
    "shared/re10/extraction.ts",
    "shared/re10/duplicates.ts",
  ].includes(file);

/**
 * Old screens and delivery code that still import an engine. Kept in the
 * repository, unmounted. Nothing may import them and nothing under app/ may
 * reach them. Do not add a file here to get a new caller past this check.
 */
const RETIRED = new Set([
  "components/approved/PlanningRangeExplorer.tsx",
  "components/estimate/EstimateResultPanel.tsx",
  "components/estimate/StickyEstimateBar.tsx",
  "components/takeoff/ClarifyInterview.tsx",
  "components/re10/Re10Wizard.tsx",
  "server/services/re10Lead.ts",
  "server/services/re10Email.ts",
  "server/services/re10Extract.ts",
  "server/services/planLead.ts",
  "server/services/planEmail.ts",
  "server/services/planExtract.ts",
  "server/services/rateBookStore.ts",
  "server/services/scopeClassifier.ts",
  "lib/unitCostOverrides.ts",
]);

let checks = 0;
const failures: string[] = [];
function check(ok: boolean, message: string): void {
  checks += 1;
  if (!ok) failures.push(message);
}

function walk(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.(ts|tsx|mts|mjs|js|jsx)$/.test(name) && !/\.d\.ts$/.test(name)) out.push(path);
  }
  return out;
}

type Import = { spec: string; typeOnly: boolean };

/** Every import, export-from, require and dynamic import() in a file. */
function importsOf(source: string): Import[] {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
  const out: Import[] = [];
  const statement = /(?:^|[\n;])\s*(import|export)\s+(type\s+)?([^'";]*?)\s*from\s*["']([^"']+)["']/g;
  for (let m = statement.exec(code); m; m = statement.exec(code)) {
    const clause = m[3].trim();
    // `import { type A, type B } from` is erased too: every named binding says `type`.
    const named = /^\{([\s\S]*)\}$/.exec(clause);
    const allTyped = Boolean(named) && named![1].split(",").map((part) => part.trim()).filter(Boolean).every((part) => part.startsWith("type "));
    out.push({ spec: m[4], typeOnly: Boolean(m[2]) || allTyped });
  }
  for (const pattern of [/(?:^|[\n;])\s*import\s*["']([^"']+)["']/g, /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g, /\brequire\s*\(\s*["']([^"']+)["']\s*\)/g]) {
    for (let m = pattern.exec(code); m; m = pattern.exec(code)) out.push({ spec: m[1], typeOnly: false });
  }
  return out;
}

function resolveImport(from: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = join(ROOT, spec.slice(2));
  else if (spec.startsWith(".")) base = resolve(dirname(from), spec);
  else return null;
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, `${base}.mjs`, `${base}.js`, join(base, "index.ts"), join(base, "index.tsx")]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

const sources = new Map<string, string>();
const read = (path: string) => {
  if (!sources.has(path)) sources.set(path, readFileSync(path, "utf8"));
  return sources.get(path)!;
};
const valueImports = (path: string): string[] =>
  importsOf(read(path))
    .filter((entry) => !entry.typeOnly)
    .map((entry) => resolveImport(path, entry.spec))
    .filter((target): target is string => Boolean(target));

// 1. DIRECT ----------------------------------------------------------------
const running = ["app", "components", "server", "lib", "hooks"].flatMap((dir) => walk(join(ROOT, dir)));
for (const path of running) {
  const file = rel(path);
  // lib/p5 is the shared document estimator: it prices from the released cost book, not these engines.
  if (ENGINE(file) || RETIRED.has(file)) continue;
  for (const target of valueImports(path)) {
    const to = rel(target);
    check(!ENGINE(to), `${file} imports the local pricing engine ${to}`);
    check(!RETIRED.has(to), `${file} imports the retired ${to}`);
  }
}
for (const file of RETIRED) check(existsSync(join(ROOT, file)), `RETIRED lists ${file}, which does not exist: remove it from the list`);

// 2. REACHABLE -------------------------------------------------------------
const seen = new Map<string, string | null>();
const queue: string[] = [];
for (const entry of walk(join(ROOT, "app"))) {
  seen.set(entry, null);
  queue.push(entry);
}
while (queue.length) {
  const path = queue.pop()!;
  for (const target of valueImports(path)) {
    if (seen.has(target)) continue;
    seen.set(target, path);
    queue.push(target);
  }
}
const chain = (path: string): string => {
  const steps: string[] = [];
  for (let at: string | null | undefined = path; at; at = seen.get(at)) steps.push(rel(at));
  return steps.reverse().join(" -> ");
};
let reachedEngine = 0;
for (const path of seen.keys()) {
  const file = rel(path);
  if (ENGINE(file) || RETIRED.has(file)) {
    reachedEngine += 1;
    failures.push(`reachable from a page or route: ${chain(path)}`);
  }
}
check(reachedEngine === 0, "an engine or retired file is reachable from app/");
check(seen.size > 300, `the import walk covered only ${seen.size} files; it is not following imports`);
// The walk must be able to see an engine if one were imported: prove it on a known chain.
check(
  valueImports(join(ROOT, "shared/costs/resolve.ts")).some((target) => ENGINE(rel(target))),
  "the import reader no longer sees the engines' own imports, so it could not catch a new caller",
);

// 3. THE ENTRY POINTS THAT USED TO PRICE -----------------------------------
const text = (file: string) => readFileSync(join(ROOT, file), "utf8");
for (const route of [
  "app/api/takeoff/classify/route.ts",
  "app/api/takeoff/rates/route.ts",
  "app/api/admin/pricing/route.ts",
  "app/api/pricing/unit-costs/route.ts",
  "app/api/quotes/calculate/route.ts",
]) {
  check(/status: 410/.test(text(route)), `${route} must answer 410`);
}
for (const route of ["app/api/re10/estimate/route.ts", "app/api/re10/analyze/route.ts", "app/api/plans/estimate/route.ts", "app/api/plans/analyze/route.ts", "app/api/estimate-lead/route.ts"]) {
  check(/retiredEstimatorResponse\(\)/.test(text(route)), `${route} must stay retired`);
}
for (const page of ["app/admin/takeoff/page.tsx", "app/admin/pricing/page.tsx"]) {
  check(/p5homeco\.com/.test(text(page)) && !/fetch\(/.test(text(page)), `${page} must be a notice that links to p5homeco.com`);
}
const consultation = text("app/api/consultation/route.ts");
check(/estimate: z\.unknown\(\)\.optional\(\)/.test(consultation), "the consultation route accepts an old page's planning range without reading it");
check(!/data\.estimate/.test(consultation), "the consultation route must never read a posted planning range");
check(!/estimateLow|estimateHigh|priceLow|priceHigh/.test(consultation), "the consultation route stores and forwards no price");
const bridge = text("server/services/p5IntakeBridge.ts");
check(!/body\.estimate\b|body\.team_internal_notes/.test(bridge), "the p5 bridge must not be able to send estimate or team_internal_notes");
const tools = text("server/services/assistantTools.ts");
check(!/name: "price_/.test(tools), "the assistant has no pricing tool");
check(/name: "capture_lead"/.test(tools), "the assistant keeps capture_lead");
for (const form of ["components/approved/HeroConversion.tsx", "components/ConsultationForm.tsx", "components/modals/ConsultDialog.tsx"]) {
  check(!/estimate:\s|estimate,\n|getItem\("brc_estimate"\)/.test(text(form)), `${form} must not read or send a planning range`);
}

if (failures.length) {
  console.error(`verify-local-estimators-retired: ${failures.length} problem(s)`);
  for (const failure of [...new Set(failures)]) console.error(`  FAIL: ${failure}`);
  process.exit(1);
}
console.log(`Local estimators are retired: nothing under app/ reaches a local pricing engine (${checks} checks, ${seen.size} files walked).`);
