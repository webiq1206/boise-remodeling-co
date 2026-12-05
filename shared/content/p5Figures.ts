/**
 * Published project ranges.
 *
 * Owner, 20 November 2026: "We should always base everything off of the
 * engine as long as you're getting the actual numbers from the engine/cost
 * book. I do not want to mislead people."
 *
 * These helpers do not carry a dollar. Each one leaves a token. At request
 * time server/publishedRanges.ts runs priceEstimate and the customer view
 * inside the active pricing release and fills the token. A release that is
 * not the published book never fills a token with the catalog compiled into
 * the build.
 *
 * Wording: these are instant preliminary estimates, a range shown on screen.
 * Never call one a quote, a bid or a final price.
 */
import {
  P5_TIER_NAMES,
  publishedFigureCase,
  type P5FigureKey,
  type P5Tier,
} from './publishedFigureCases';

export type { P5FigureKey, P5Tier };

/** The month we describe the ranges as current. Not a price. */
export const P5_AS_OF = 'December 2026';

export const P5_SOURCE_NOTE = `Preliminary ranges from our instant estimate, as of ${P5_AS_OF}. Your written scope after the free in-home visit sets the price.`;

const TOKEN = (kind: string, key: P5FigureKey, rest = '') => `{{p5:${kind}:${key}${rest}}}`;

export function p5Figure(key: P5FigureKey) {
  const figure = publishedFigureCase(key);
  if (!figure) throw new Error(`Unknown P5 figure ${String(key)}`);
  return figure;
}

/** 58000 -> "$58,000". */
export function money(n: number): string {
  return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** 58000 -> "$58k", 6100 -> "$6.1k". Exact dollars when the amount is not a round hundred. */
export function moneyShort(n: number): string {
  if (n % 100 !== 0) return money(n);
  const k = n / 1000;
  return '$' + (Number.isInteger(k) ? String(k) : k.toFixed(1)) + 'k';
}

export function tierName(tier: P5Tier): string {
  return P5_TIER_NAMES[tier];
}

/** The published range at one finish level, priced at request time. */
export function p5Range(key: P5FigureKey, tier: P5Tier = 'mid'): string {
  p5Figure(key);
  return TOKEN('range', key, `:${tier}`);
}

export function p5Low(key: P5FigureKey, tier: P5Tier = 'mid'): string {
  p5Figure(key);
  return TOKEN('low', key, `:${tier}`);
}

export function p5High(key: P5FigureKey, tier: P5Tier = 'mid'): string {
  p5Figure(key);
  return TOKEN('high', key, `:${tier}`);
}

/** Essential low to Luxury high, priced at request time. */
export function p5Span(key: P5FigureKey, from: P5Tier = 'builder', to: P5Tier = 'luxury'): string {
  p5Figure(key);
  return TOKEN('span', key, `:${from}:${to}`);
}

/** The range per square foot: the customer total divided by the stated size. */
export function p5PerSqft(key: P5FigureKey, tier: P5Tier = 'mid'): string {
  const figure = p5Figure(key);
  if (!figure.sqft) throw new Error(`P5 figure ${String(key)} has no size`);
  return TOKEN('persqft', key, `:${tier}`);
}

export function p5Label(key: P5FigureKey): string {
  return p5Figure(key).label;
}

/**
 * A range with its basis, ready for a sentence.
 */
export function p5Cite(key: P5FigureKey, tier: P5Tier = 'mid'): string {
  p5Figure(key);
  return TOKEN('cite', key, `:${tier}`);
}

/**
 * The budget article's worked example, derived from the Signature high of a
 * medium kitchen replacement. Contingency is 12 percent of that high, rounded
 * to the nearest thousand. Soft costs stay the article's own illustrative
 * amount and are added, not estimated.
 */
export function p5BudgetPiece(kind: 'round12' | 'total' | 'gap' | 'ceiling', key: P5FigureKey = 'kitchen-replace-medium', tier: P5Tier = 'mid'): string {
  p5Figure(key);
  return TOKEN(kind, key, `:${tier}`);
}
