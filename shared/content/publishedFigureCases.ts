/**
 * The inputs behind every published project range.
 *
 * Each case is one run of the instant estimator (priceEstimate, then the
 * customer view). Pages never store the dollars. They name the case, and
 * server/publishedRanges.ts prices it from the active release at request time.
 * The words in `label` are the inputs a sentence can state: size, scope and
 * finish level. Illustrative amounts that are not estimator output do not
 * belong here.
 */
export const PUBLISHED_FIGURE_CASES = {
  'kitchen-refresh-small': { project: 'kitchen-remodel', answers: { size: 'small', scope: 'refresh' }, sqft: 100, label: 'a small kitchen (about 100 sq ft) refresh: painted cabinets, new counters, backsplash and hardware' },
  'kitchen-refresh-medium': { project: 'kitchen-remodel', answers: { size: 'medium', scope: 'refresh' }, sqft: 150, label: 'a medium kitchen (about 150 sq ft) refresh: painted cabinets, new counters, backsplash and hardware' },
  'kitchen-refresh-large': { project: 'kitchen-remodel', answers: { size: 'large', scope: 'refresh' }, sqft: 250, label: 'a large kitchen (about 250 sq ft) refresh: painted cabinets, new counters, backsplash and hardware' },
  'kitchen-replace-small': { project: 'kitchen-remodel', answers: { size: 'small', scope: 'replace' }, sqft: 100, label: 'a small kitchen (about 100 sq ft) with new cabinets and finishes in the same layout' },
  'kitchen-replace-medium': { project: 'kitchen-remodel', answers: { size: 'medium', scope: 'replace' }, sqft: 150, label: 'a medium kitchen (about 150 sq ft) with new cabinets and finishes in the same layout' },
  'kitchen-replace-large': { project: 'kitchen-remodel', answers: { size: 'large', scope: 'replace' }, sqft: 250, label: 'a large kitchen (about 250 sq ft) with new cabinets and finishes in the same layout' },
  'kitchen-redesign-medium': { project: 'kitchen-remodel', answers: { size: 'medium', scope: 'redesign', island: 'yes' }, sqft: 150, label: 'a medium kitchen (about 150 sq ft) in a new layout with a new island' },
  'kitchen-redesign-large': { project: 'kitchen-remodel', answers: { size: 'large', scope: 'redesign', island: 'yes' }, sqft: 250, label: 'a large kitchen (about 250 sq ft) in a new layout with a new island' },
  'bath-powder-refresh': { project: 'bathroom-remodel', answers: { bath: 'powder', scope: 'refresh' }, sqft: 20, label: 'a powder room refresh: new vanity, toilet, fixtures, lighting and paint' },
  'bath-hall-refresh': { project: 'bathroom-remodel', answers: { bath: 'hall', scope: 'refresh' }, sqft: 40, label: 'a hall or guest bath (about 5 x 8 ft) refresh: new vanity, toilet, fixtures, lighting and paint' },
  'bath-hall-full': { project: 'bathroom-remodel', answers: { bath: 'hall', scope: 'full', bathing: 'combo', vanity: 'single' }, sqft: 40, label: 'a hall or guest bath (about 5 x 8 ft) remodeled to the studs in the same layout, with a tub and tiled shower walls' },
  'bath-hall-walkin': { project: 'bathroom-remodel', answers: { bath: 'hall', scope: 'full', bathing: 'walkin', vanity: 'single' }, sqft: 40, label: 'a hall or guest bath (about 5 x 8 ft) remodeled to the studs in the same layout, with a walk-in tiled shower' },
  'bath-primary-full': { project: 'bathroom-remodel', answers: { bath: 'primary', scope: 'full', bathing: 'walkin', vanity: 'double' }, sqft: 100, label: 'a primary bath (about 10 x 10 ft) remodeled to the studs in the same layout, with a walk-in tiled shower and a double vanity' },
  'bath-primary-relocate': { project: 'bathroom-remodel', answers: { bath: 'primary', scope: 'relocate', bathing: 'both', vanity: 'double' }, sqft: 100, label: 'a primary bath (about 10 x 10 ft) in a new layout, with a freestanding tub, a tiled shower and a double vanity' },
  'basement-600': { project: 'basement-finish', answers: { sqft: 600 }, sqft: 600, label: '600 sq ft of basement finished, no bathroom' },
  'basement-800': { project: 'basement-finish', answers: { sqft: 800 }, sqft: 800, label: '800 sq ft of basement finished, no bathroom' },
  'basement-1000': { project: 'basement-finish', answers: { sqft: 1000 }, sqft: 1000, label: '1,000 sq ft of basement finished, no bathroom' },
  'basement-1000-bath': { project: 'basement-finish', answers: { sqft: 1000, bath: 'yes' }, sqft: 1000, label: '1,000 sq ft of basement finished with a new bathroom' },
  'basement-1200-bath-bar': { project: 'basement-finish', answers: { sqft: 1200, bath: 'yes', bar: 'yes' }, sqft: 1200, label: '1,200 sq ft of basement finished with a new bathroom and a bar' },
  'whole-home-1200': { project: 'whole-home', answers: { sqft: 1200 }, sqft: 1200, label: 'a 1,200 sq ft whole-home renovation' },
  'whole-home-1600': { project: 'whole-home', answers: { sqft: 1600 }, sqft: 1600, label: 'a 1,600 sq ft whole-home renovation' },
  'whole-home-2000': { project: 'whole-home', answers: { sqft: 2000 }, sqft: 2000, label: 'a 2,000 sq ft whole-home renovation' },
  'whole-home-2400': { project: 'whole-home', answers: { sqft: 2400 }, sqft: 2400, label: 'a 2,400 sq ft whole-home renovation' },
  'whole-home-3000': { project: 'whole-home', answers: { sqft: 3000 }, sqft: 3000, label: 'a 3,000 sq ft whole-home renovation' },
  'addition-room-200': { project: 'addition', answers: { type: 'room', sqft: 200 }, sqft: 200, label: 'a 200 sq ft room addition' },
  'addition-room-300': { project: 'addition', answers: { type: 'room', sqft: 300 }, sqft: 300, label: 'a 300 sq ft room addition' },
  'addition-room-400': { project: 'addition', answers: { type: 'room', sqft: 400 }, sqft: 400, label: 'a 400 sq ft room addition' },
  'addition-suite': { project: 'addition', answers: { type: 'suite' }, sqft: null, label: 'a primary suite addition' },
  'addition-second': { project: 'addition', answers: { type: 'second' }, sqft: null, label: 'a second-story addition' },
  'flooring-lvp-500': { project: 'flooring', answers: { material: 'lvp', sqft: 500 }, sqft: 500, label: '500 sq ft of luxury vinyl plank, installed' },
  'paint-4-rooms': { project: 'interior-paint', answers: { rooms: 4 }, sqft: null, label: 'four rooms of interior painting' },
} as const;

export type P5FigureKey = keyof typeof PUBLISHED_FIGURE_CASES;
export type P5Tier = 'builder' | 'mid' | 'high' | 'luxury';

export const P5_TIER_NAMES: Record<P5Tier, string> = {
  builder: 'Essential',
  mid: 'Signature',
  high: 'Premium',
  luxury: 'Luxury',
};

/** Soft costs in the budget article's worked example. Not an estimator output. */
export const BUDGET_EXAMPLE_SOFT = 9000;

export function publishedFigureCase(key: P5FigureKey) {
  return PUBLISHED_FIGURE_CASES[key];
}
