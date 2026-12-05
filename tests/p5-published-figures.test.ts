import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { money, p5Low } from '../shared/content/p5Figures.ts';
import { BUDGET_EXAMPLE_SOFT, type P5FigureKey, type P5Tier } from '../shared/content/publishedFigureCases.ts';
import { SERVICE_SEO_CONTENT } from '../shared/seoContent.ts';
import { CITY_SERVICE_COPY } from '../shared/content/cityServiceCopy.ts';
import { ALL_BLOG_POSTS } from '../shared/content/allBlogPosts.ts';
import { GUIDE_PAGES } from '../shared/guideContent.ts';
import { CONTENT_HUBS } from '../shared/contentHubs.ts';
import { getHubPillarFaqs } from '../shared/content/hubFaqs.ts';
import { SERVICES } from '../shared/contentData.ts';
import { GBP_POSTS_STARTER, GBP_PRODUCTS, GBP_QA_SEED, GBP_SERVICES } from '../shared/gbpProfile.ts';
import { BUDGET_WORKSHEET_BLOCKS } from '../shared/resourcePdfContent.ts';
import { howToBudgetRemodelBoise } from '../shared/content/wave2/how-to-budget-remodel-boise.ts';

// Owner, 20 November 2026: "We should always base everything off of the
// engine as long as you're getting the actual numbers from the engine/cost
// book. I do not want to mislead people." A page names a case. The dollars
// are filled at request time from priceEstimate and the customer view.
// The comparison below uses whatever release this process can price, and
// asserts equality with the engine. It does not store a dollar or a digest.

test('page figures are priced from the customer estimator, not a stored release', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const pricer = readFileSync(path.join(root, 'server/publishedRanges.ts'), 'utf8');
  assert.match(pricer, /priceEstimate/);
  assert.match(pricer, /customerEstimate/);
  assert.match(pricer, /runWithPricing/);
  assert.match(pricer, /live\.source === 'published' \|\| live\.source === 'fetched' \|\| live\.source === 'cached'/);
  assert.match(pricer, /money\(range\.high\)/);
  assert.doesNotMatch(pricer, /1000 \* 1000|ceil\([^)]*\/\s*1000\)/);
  assert.equal(existsSync(path.join(root, 'shared/content/p5PublishedFigures.json')), false);
  const kitchen = JSON.stringify(SERVICE_SEO_CONTENT['kitchen-remodel']);
  assert.match(kitchen, /\{\{p5:cite:kitchen-replace-medium:mid\}\}/);
  assert.doesNotMatch(kitchen, /\$\d[\d,]* to \$/);
});

test('a sample of page figures equals the estimator for the release in scope', async () => {
  const ranges = await import('../server/publishedRanges.ts');
  const { remodelCostPerSquareFootBoise } = await import('../shared/content/wave2/remodel-cost-per-square-foot-boise.ts');
  const release = (await ranges.loadActiveRelease()) ?? ranges.compiledCatalogForParity();
  const now = new Date();
  const book = ranges.figuresForRelease(release, now);
  const expectRange = (key: P5FigureKey, tier: P5Tier, page: string) => {
    const priced = ranges.customerRange(release, key, tier, now);
    assert.ok(priced, `${key} ${tier}`);
    const shown = ranges.materializeFigures(page, book);
    assert.equal(shown.includes(`${money(priced.low)} to ${money(priced.high)}`), true, `${key} ${tier}`);
    assert.equal(shown.includes('{{p5:'), false, key);
  };
  expectRange('kitchen-replace-medium', 'mid', JSON.stringify(SERVICE_SEO_CONTENT['kitchen-remodel']));
  expectRange('bath-hall-full', 'mid', JSON.stringify(SERVICE_SEO_CONTENT['bathroom-remodel']));
  // The page high is the customer high. It is not raised to the next $1,000.
  for (const item of [
    { key: 'kitchen-replace-medium' as const, tier: 'mid' as const, page: JSON.stringify(SERVICE_SEO_CONTENT['kitchen-remodel']) },
    { key: 'bath-hall-full' as const, tier: 'mid' as const, page: JSON.stringify(SERVICE_SEO_CONTENT['bathroom-remodel']) },
    { key: 'basement-800' as const, tier: 'mid' as const, page: JSON.stringify(SERVICE_SEO_CONTENT['basement-remodel']) },
  ]) {
    const priced = ranges.customerRange(release, item.key, item.tier, now);
    assert.ok(priced, item.key);
    const shown = ranges.materializeFigures(item.page, book);
    const lifted = Math.ceil(priced.high / 1000) * 1000;
    if (lifted !== priced.high) assert.equal(shown.includes(money(lifted)), false, `${item.key} high was rounded up`);
    assert.equal(shown.includes(money(priced.high)), true, `${item.key} high`);
  }
  expectRange('whole-home-2000', 'builder', JSON.stringify(SERVICE_SEO_CONTENT['whole-home-remodel']));
  expectRange('addition-room-300', 'mid', JSON.stringify(SERVICE_SEO_CONTENT['room-addition']));
  expectRange('basement-800', 'mid', JSON.stringify(SERVICE_SEO_CONTENT['basement-remodel']));
  const perSqftPage = JSON.stringify(remodelCostPerSquareFootBoise);
  for (const item of [
    { key: 'whole-home-2000' as const, tier: 'mid' as const, sqft: 2000 },
    { key: 'kitchen-replace-small' as const, tier: 'mid' as const, sqft: 100 },
    { key: 'addition-room-300' as const, tier: 'mid' as const, sqft: 300 },
  ]) {
    const priced = ranges.customerRange(release, item.key, item.tier, now);
    assert.ok(priced, item.key);
    const text = `${money(Math.ceil(priced.low / item.sqft))} to ${money(Math.ceil(priced.high / item.sqft))} per sq ft`;
    assert.equal(ranges.materializeFigures(perSqftPage, book).includes(text), true, item.key);
  }
  const withheld = ranges.materializeFigures('{{p5:range:kitchen-refresh-small:luxury}}', book);
  const luxury = ranges.customerRange(release, 'kitchen-refresh-small', 'luxury', now);
  if (!luxury) assert.equal(withheld, 'Call for pricing');
  else assert.equal(withheld, `${money(luxury.low)} to ${money(luxury.high)}`);
  const from = ranges.customerRange(release, 'kitchen-refresh-small', 'builder', now);
  assert.ok(from);
  const services = ranges.materializeFigures(SERVICES, book);
  const kitchen = services.find((service) => service.slug === 'kitchen-remodel');
  assert.equal(kitchen?.planningFrom, money(from.low));
  const budget = ranges.materializeFigures(howToBudgetRemodelBoise.content, book);
  const high = ranges.customerRange(release, 'kitchen-replace-medium', 'mid', now);
  assert.ok(high);
  const contingency = Math.round((high.high * 0.12) / 1000) * 1000;
  assert.equal(budget.includes(money(high.high)), true);
  assert.equal(budget.includes(money(high.high + contingency + BUDGET_EXAMPLE_SOFT)), true);
  assert.equal(budget.includes('{{p5:'), false);
});

test('the priced copy is the same bytes as the shared estimator', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const sibling = [process.env.P5_HOME_CO, path.resolve(root, '..', 'p5-home-co')].find((dir) => dir && existsSync(path.join(dir, 'app/lib/estimator/price.ts')));
  if (!sibling) return;
  const pairs = [
    ['server/published-pricer/estimator/price.ts', 'app/lib/estimator/price.ts'],
    ['server/published-pricer/estimator/recipes.ts', 'app/lib/estimator/recipes.ts'],
    ['server/published-pricer/estimator/flows.ts', 'app/lib/estimator/flows.ts'],
    ['server/published-pricer/scopes/pricing.ts', 'app/lib/scopes/pricing.ts'],
  ];
  for (const [here, there] of pairs) {
    const left = createHash('sha256').update(readFileSync(path.join(root, here))).digest('hex');
    const right = createHash('sha256').update(readFileSync(path.join(sibling, there))).digest('hex');
    assert.equal(left, right, here);
  }
});

test('the phrase before design, engineering, permits no longer appears', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const files = [
    ...sourceFiles(path.join(root, 'shared')),
    ...sourceFiles(path.join(root, 'app')).filter((f) => !f.includes(`${path.sep}api${path.sep}`) && !f.includes(`${path.sep}admin`)),
    ...sourceFiles(path.join(root, 'components')),
    path.join(root, 'public/llms.txt'),
    path.join(root, 'public/llms-full.txt'),
  ];
  const found: string[] = [];
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    if (/before design, engineering, permits/i.test(text)) found.push(path.relative(root, file));
  }
  assert.deepEqual(found, []);
  const pages = publishedText();
  assert.equal(/before design, engineering, permits/i.test(pages), false);
  assert.match(pages, /design, engineering and permit fees/);
  for (const city of ['boise', 'caldwell', 'eagle', 'kuna', 'meridian', 'middleton', 'nampa', 'star']) {
    assert.equal(CITY_SERVICE_COPY[`room-addition/${city}`].faqs.some((faq) => /design, engineering and permit fees/.test(faq.answer)), true, city);
  }
  assert.match(JSON.stringify(SERVICE_SEO_CONTENT['room-addition']), /design, engineering and permit fees/);
});

// Every "$A to $B" style range in the published copy must be one the JSON
// holds: a finish level's range, a span across finish levels of one figure,
// or a per-square-foot range. The few that are not project prices are named.
const NOT_PROJECT_PRICES: Record<string, string> = {
  '$25,001 to $50,000': 'Kuna permit fee valuation tier (city fee schedule)',
  '$50,001 to $100,000': 'Kuna permit fee valuation tier (city fee schedule)',
  '$25,000 to $49,999': 'Caldwell permit fee valuation tier (city fee schedule)',
  '$50,000 to $99,999': 'Caldwell permit fee valuation tier (city fee schedule)',
  '$50,000 to $80,000': 'a hypothetical spread of three competing bids, in "why remodeling bids vary"',
  '$67,000 to $71,000': 'the same hypothetical bids ("the $67,000 and $71,000 bids")',
};

function allowedRanges(): Set<string> {
  return new Set(Object.keys(NOT_PROJECT_PRICES));
}

function publishedText(): string {
  const hubFaqs = CONTENT_HUBS.map((hub) => getHubPillarFaqs(hub.slug));
  return JSON.stringify([
    SERVICE_SEO_CONTENT,
    CITY_SERVICE_COPY,
    ALL_BLOG_POSTS,
    GUIDE_PAGES,
    hubFaqs,
    SERVICES,
    GBP_SERVICES,
    GBP_PRODUCTS,
    GBP_QA_SEED,
    GBP_POSTS_STARTER,
    BUDGET_WORKSHEET_BLOCKS,
  ]);
}

const RANGE = /\$(\d{1,3}(?:,\d{3})*)(?:\.\d+)?\s*(?:k|K)?\s*(?:to|and|-|–)\s*\$(\d{1,3}(?:,\d{3})*)(?:\.\d+)?/g;

test('every price range in the published copy comes from the instant estimator', () => {
  const allowed = allowedRanges();
  const text = publishedText();
  const strays = new Set<string>();
  let checked = 0;
  for (const match of text.matchAll(RANGE)) {
    const shown = `$${match[1]} to $${match[2]}`;
    checked++;
    if (allowed.has(shown) || NOT_PROJECT_PRICES[shown]) continue;
    strays.add(`${match[0]} (${text.slice(Math.max(0, match.index! - 80), match.index!).replace(/\s+/g, ' ')})`);
  }
  assert.deepEqual([...strays], [], 'a stored project range is still in the copy');
  assert.ok(checked > 0, `the scan found the copy's non-project ranges (${checked})`);
});

// The retired PRICE_MATRIX figures (research note seo-audit/pricing,
// 20 November 2026). None may come back in any form.
const RETIRED = [
  '$37,000', '$47,000', '$16,000 to $21,000', '$16,000-$21,000', '$85,000 to $166,000', '$136,000', '$166,000',
  '$22,000-$28,000', '$150-$190', '$180,000', '$425,000', '$80,000 to $250,000', '$80,000–$250,000',
  '$18,000 to $45,000', '$18,000–$45,000', '$35,000 to $85,000', '$35,000–$85,000', '$40,000 to $100,000',
  '$90,000 to $180,000', '$120,000 to $250,000', '$25,000 to $75,000', '$25,000 to $60,000', '$20,000 to $45,000',
  '$600,000-$816,000', '$40-$53', '$100-$133', '$193-$236', '$240-$560', '$93,000', '$96,000-$224,000',
  '$15k', '$72k', '$90k', '$35K', '$90K',
];

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'costs' || name === 'p5' || name === 'generated') continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) sourceFiles(full, out);
    else if (/\.(ts|tsx|txt)$/.test(name) && !name.includes('.test.')) out.push(full);
  }
  return out;
}

test('no retired price figure is left in the published sources', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const files = [
    ...sourceFiles(path.join(root, 'shared/content')),
    ...sourceFiles(path.join(root, 'app')).filter((f) => !f.includes(`${path.sep}api${path.sep}`) && !f.includes(`${path.sep}admin`)),
    ...sourceFiles(path.join(root, 'components')),
    path.join(root, 'shared/seoContent.ts'),
    path.join(root, 'shared/contentData.ts'),
    path.join(root, 'shared/gbpProfile.ts'),
    path.join(root, 'shared/guideContent.ts'),
    path.join(root, 'shared/resourcePdfContent.ts'),
    path.join(root, 'public/llms.txt'),
    path.join(root, 'public/llms-full.txt'),
  ];
  const found: string[] = [];
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    for (const figure of RETIRED) if (text.includes(figure)) found.push(`${path.relative(root, file)}: ${figure}`);
  }
  assert.deepEqual(found, []);
});

test('starting prices are the Essential low of the figure each names', () => {
  const start: Record<string, P5FigureKey> = {
    'kitchen-remodel': 'kitchen-refresh-small',
    'bathroom-remodel': 'bath-powder-refresh',
    'whole-home-remodel': 'whole-home-1200',
    'room-addition': 'addition-room-200',
    'basement-remodel': 'basement-600',
  };
  for (const service of SERVICES) {
    const key = start[service.slug];
    if (!key) {
      assert.equal(service.planningFrom, undefined, `${service.slug}: the instant estimator does not price it, so no starting figure`);
      continue;
    }
    assert.equal(service.planningFrom, p5Low(key, 'builder'), service.slug);
    assert.match(service.planningFromBasis ?? '', /Essential level, from our instant estimate$/, service.slug);
  }
  const gbp = GBP_SERVICES.filter((s) => s.startingPrice).map((s) => s.startingPrice);
  assert.deepEqual(gbp, (['bath-powder-refresh', 'whole-home-1200', 'addition-room-200', 'basement-600'] as P5FigureKey[]).map((k) => p5Low(k, 'builder')));
});

test('the copy calls it an instant preliminary estimate, never a quote', () => {
  const text = publishedText();
  assert.equal(/instant quote/i.test(text), false);
  assert.equal(/instant estimate (?:quote|bid)/i.test(text), false);
});
