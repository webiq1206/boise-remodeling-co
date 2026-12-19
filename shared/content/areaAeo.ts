/**
 * Week-1 AEO answers for the signed-off area pages. Kitchen dollars come from
 * the same Essential-to-Luxury span the cost guide and kitchen cost post use:
 * p5Span('kitchen-replace-medium') / p5Low + p5High on that figure.
 */
import { p5High, p5Low } from './p5Figures';

const kitchenLow = p5Low('kitchen-replace-medium', 'builder');
const kitchenHigh = p5High('kitchen-replace-medium', 'luxury');

export const AREA_AEO: Record<string, { question: string; answer: string }> = {
  eagle: {
    question: 'What does a remodel cost in Eagle, ID?',
    answer: `Kitchen remodels in Eagle typically fall between ${kitchenLow} and ${kitchenHigh} depending on layout changes, cabinetry, and finishes, with baths and additions scaling by scope. Across Eagle's roughly 13,500 homes, including Banbury and Floating Feather, start with our [instant estimate](/instant-estimate) or review the [Boise remodeling cost guide](/guides/boise-remodeling-cost-guide) before booking a free in-home visit.`,
  },
  kuna: {
    question: 'What does a remodel cost in Kuna, ID?',
    answer: `Remodeling costs in Kuna vary by room and finish level, with kitchen updates generally spanning ${kitchenLow} to ${kitchenHigh}. About a third of Kuna's homes were built from 2000 to 2009, including Crimson Point, Black Cat, and near the Indian Creek Greenbelt. Check our [Boise remodeling cost guide](/guides/boise-remodeling-cost-guide) or [instant estimate](/instant-estimate) before a free in-home visit.`,
  },
  meridian: {
    question: 'What does a remodel cost in Meridian, ID?',
    answer: `In Meridian, kitchen remodels typically run ${kitchenLow} to ${kitchenHigh} based on layout, cabinetry, and material selections, while baths and whole-home updates scale with scope. Around 70% of Meridian homes were built in 2000 or later across Lochsa Falls, Tuscany, Paramount, and Meridian Ranch. Explore the [Boise remodeling cost guide](/guides/boise-remodeling-cost-guide) or our [instant estimate](/instant-estimate).`,
  },
  boise: {
    question: 'What does a remodel cost in Boise, ID?',
    answer: `Boise kitchen remodels generally range from ${kitchenLow} to ${kitchenHigh} depending on layout work, cabinetry, and finishes, with older homes in the North End, Bench, Downtown, and East End often needing plumbing or electrical updates. Review our [Boise remodeling cost guide](/guides/boise-remodeling-cost-guide) or try the [instant estimate](/instant-estimate) for a preliminary range before a free in-home visit.`,
  },
};
