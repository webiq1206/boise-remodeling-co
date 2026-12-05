/**
 * Published page ranges, priced when a page renders.
 *
 * The dollars are priceEstimate() then customerEstimate() for the case's
 * inputs, inside the active pricing release. They are not a net quote on one
 * cost-book line, and they are not the catalog compiled into the build. When
 * the release cannot be read, the token stays "Call for pricing".
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { ActivePricing } from '../lib/p5/pricingContext';
import { sitePricing } from '../lib/p5/pricingReleaseClient';
import { baselinePricing, runWithPricing } from '../lib/p5/pricingReleaseScope';
import { money } from '../shared/content/p5Figures';
import {
  BUDGET_EXAMPLE_SOFT,
  P5_TIER_NAMES,
  PUBLISHED_FIGURE_CASES,
  type P5FigureKey,
  type P5Tier,
} from '../shared/content/publishedFigureCases';
import { customerEstimate, priceEstimate } from './published-pricer/estimator/price';
import { DEFAULT_SCOPE_SETTINGS } from './published-pricer/scopes/types';

export type Range = { low: number; high: number };
export type FigureBook = Record<string, Partial<Record<P5Tier, Range>>>;

const TIERS: P5Tier[] = ['builder', 'mid', 'high', 'luxury'];
const ADDRESS = '100 Example Ave, Boise, ID 83702';
const UNAVAILABLE = 'Call for pricing';
const TTL_MS = 60_000;

let cache: { digest: string; at: number; book: FigureBook } | null = null;

function readSnapshot(): ActivePricing | null {
  const named = process.env.P5_PRICING_RELEASE_SNAPSHOT?.trim();
  const local = path.join(process.cwd(), 'scripts/pricing/.release-snapshot.json');
  const file = named || (existsSync(local) ? local : '');
  if (!file || !existsSync(file)) return null;
  const release = JSON.parse(readFileSync(file, 'utf8')) as ActivePricing;
  if (!release?.snapshot || !release.version || !release.digest || release.source === 'baseline') return null;
  return release;
}

/** The published release this process can price from. The compiled book is never a stand-in. */
export async function loadActiveRelease(): Promise<ActivePricing | null> {
  const live = await sitePricing();
  if (live.source === 'published' || live.source === 'fetched' || live.source === 'cached') return live;
  return readSnapshot();
}

function laborRate(release: ActivePricing): number {
  const services = (release.snapshot as { rules?: { projectServices?: { rate?: number }[] } }).rules?.projectServices ?? [];
  const rate = services.find((role) => typeof role.rate === 'number')?.rate;
  if (typeof rate !== 'number' || !(rate > 0)) throw new Error('The pricing release has no project-service hourly rate.');
  return rate;
}

/** The customer range for one case and finish level. Null when the estimator withholds it. */
export function customerRange(release: ActivePricing, key: P5FigureKey, tier: P5Tier, now = new Date()): Range | null {
  const figure = PUBLISHED_FIGURE_CASES[key];
  const settings = { ...DEFAULT_SCOPE_SETTINGS, laborRate: laborRate(release) };
  return runWithPricing(release, () => {
    const priced = priceEstimate(
      { brand: 'remodeling', project: figure.project, tier, answers: { ...figure.answers }, address: ADDRESS, property: null },
      { now, settings },
    );
    const view = customerEstimate(priced, { token: 't'.repeat(40), address: null, createdAt: now, officialCopy: 'after-review' });
    const range = view.range;
    if (!range || typeof range.low !== 'number' || typeof range.high !== 'number') return null;
    return { low: range.low, high: range.high };
  });
}

export function figuresForRelease(release: ActivePricing, now = new Date()): FigureBook {
  const book: FigureBook = {};
  for (const key of Object.keys(PUBLISHED_FIGURE_CASES) as P5FigureKey[]) {
    const tiers: Partial<Record<P5Tier, Range>> = {};
    for (const tier of TIERS) {
      try {
        const range = customerRange(release, key, tier, now);
        if (range) tiers[tier] = range;
      } catch {
        // A tier the estimator cannot price is left out. The page says so.
      }
    }
    book[key] = tiers;
  }
  return book;
}

export async function publishedBook(): Promise<FigureBook | null> {
  const release = await loadActiveRelease();
  if (!release) return null;
  const now = Date.now();
  if (cache && cache.digest === release.digest && now - cache.at < TTL_MS) return cache.book;
  const book = figuresForRelease(release);
  cache = { digest: release.digest, at: now, book };
  return book;
}

function rangeOf(book: FigureBook | null, key: string, tier: string): Range | null {
  if (!book) return null;
  const found = book[key]?.[tier as P5Tier];
  return found ?? null;
}

function budgetFrom(high: number) {
  const contingency = Math.round((high * 0.12) / 1000) * 1000;
  const total = high + contingency + BUDGET_EXAMPLE_SOFT;
  return {
    contingency,
    total,
    gap: contingency + BUDGET_EXAMPLE_SOFT,
    ceiling: Math.ceil((total + 1000) / 5000) * 5000,
  };
}

function perSqft(key: string, range: Range): string | null {
  const figure = PUBLISHED_FIGURE_CASES[key as P5FigureKey];
  if (!figure?.sqft) return null;
  return `${money(Math.ceil(range.low / figure.sqft))} to ${money(Math.ceil(range.high / figure.sqft))} per sq ft`;
}

function fillToken(kind: string, key: string, a: string | undefined, b: string | undefined, book: FigureBook | null): string {
  if (kind === 'span') {
    const from = rangeOf(book, key, a || 'builder');
    const to = rangeOf(book, key, b || 'luxury');
    if (!from || !to) return UNAVAILABLE;
    return `${money(from.low)} to ${money(to.high)}`;
  }
  const tier = a || 'mid';
  const range = rangeOf(book, key, tier);
  if (!range) return UNAVAILABLE;
  if (kind === 'range') return `${money(range.low)} to ${money(range.high)}`;
  if (kind === 'low') return money(range.low);
  if (kind === 'high') return money(range.high);
  if (kind === 'persqft') return perSqft(key, range) ?? UNAVAILABLE;
  if (kind === 'cite') {
    const figure = PUBLISHED_FIGURE_CASES[key as P5FigureKey];
    const name = P5_TIER_NAMES[tier as P5Tier] ?? tier;
    return `${money(range.low)} to ${money(range.high)} for ${figure.label}, at the ${name} level`;
  }
  const budget = budgetFrom(range.high);
  if (kind === 'round12') return money(budget.contingency);
  if (kind === 'total') return money(budget.total);
  if (kind === 'gap') return money(budget.gap);
  if (kind === 'ceiling') return money(budget.ceiling);
  return UNAVAILABLE;
}

const TOKEN = /\{\{p5:([a-z0-9]+):([a-z0-9-]+)(?::([a-z0-9]+))?(?::([a-z0-9]+))?\}\}/g;

export function materializeFigures<T>(value: T, book: FigureBook | null): T {
  const walk = (input: unknown): unknown => {
    if (typeof input === 'string') return input.replace(TOKEN, (_match, kind, key, a, b) => fillToken(kind, key, a, b, book));
    if (Array.isArray(input)) return input.map(walk);
    if (input && typeof input === 'object') {
      const out: Record<string, unknown> = {};
      for (const [key, item] of Object.entries(input)) out[key] = walk(item);
      return out;
    }
    return input;
  };
  return walk(value) as T;
}

/** Fill every published-figure token in a page's data from the active release. */
export async function liveCopy<T>(value: T): Promise<T> {
  return materializeFigures(value, await publishedBook());
}

/** A starting price the estimator did not return is left off the page. */
export function shownFrom(value: string | undefined): string | undefined {
  if (!value || value.includes(UNAVAILABLE) || value.includes('{{p5:')) return undefined;
  return value;
}

/** The compiled catalog, for a parity check only. Pages never publish it. */
export function compiledCatalogForParity(): ActivePricing {
  return baselinePricing();
}
