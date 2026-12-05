import { toSentenceCase } from '@/shared/sentenceCase';
import { publishFoundingCopy } from '@/shared/publicClaims';
import type { ServiceData, CityData } from './contentData';
import { getCountyLabel } from './contentData';
import type { LandingSection } from '@/components/seo/LandingPageTemplate';
import { AREA_CITY_COPY } from './content/areaCopy';
import { getCityServiceCopy } from './content/cityServiceCopy';
import { P5_AS_OF, p5Cite, p5Range, p5Span } from './content/p5Figures';
import {
  BATHROOM_NEAR_ME_FAQS,
  BATHROOM_NEAR_ME_H1,
  BATHROOM_NEAR_ME_KEYWORD,
  BATHROOM_NEAR_ME_OVERVIEW,
} from './content/bathroomNearMePage';

export interface FAQItem {
  question: string;
  answer: string;
}

/** Minimal shape of a CITY_SEO_DATA entry needed to build local sections. */
export interface CitySeoFacts {
  neighborhoods: string[];
  landmarks: string[];
  climate: string;
  population?: string;
}

export interface ServiceSEOContent {
  slug: string;
  name: string;
  headline: string;
  primaryKeyword: string;
  overview: string;
  benefits: string[];
  inclusions: string[];
  timeline: string;
  processSteps: { title: string; description: string }[];
  faqs: FAQItem[];
  /**
   * Server-rendered cost planning copy. The estimator's price bands are
   * client-side JS and invisible to crawlers and AI engines; this section puts
   * the same planning ranges in static HTML (local-seo-audit/10-aeo-geo-plan.md
   * Fix A). Ranges must stay consistent with the estimator and pillar guides.
   */
  costGuidance?: { heading: string; paragraphs: string[] };
  /**
   * Planning tiers shown as cards above the cost copy. Hand-copied from the
   * sentences in costGuidance: tests/cost-tiers.test.ts fails if a figure here is
   * not in that copy. Only for services whose copy states distinct tiers.
   */
  costTiers?: { label: string; range: string; note?: string }[];
  /** Phase 4: the subject noun the landing template names its headings with. */
  noun?: string;
  /** Phase 4: a 40 to 60 word direct answer near the top of the parent page. */
  answer?: { question: string; text: string };
}

export const SERVICE_SEO_CONTENT: Record<string, ServiceSEOContent> = {
  'kitchen-remodel': {
    slug: 'kitchen-remodel',
    noun: 'kitchen remodel',
    answer: {
      question: 'What does a kitchen remodel in the Treasure Valley include and cost?',
      text: `A kitchen remodel with Boise Remodeling Co puts layout, cabinetry, counters, lighting, plumbing and permits under one written scope. As of ${P5_AS_OF}, our instant estimate shows ${p5Cite('kitchen-replace-medium')}, and most kitchens run 6 to 12 weeks of on-site construction after permit approval, longer for a full gut with layout changes. Your written scope follows a free in-home visit.`,
    },
    name: 'Kitchen Remodel',
    headline: 'Kitchen remodeling in Boise and the Treasure Valley',
    primaryKeyword: 'kitchen remodeling boise idaho',
    overview: publishFoundingCopy(
      'Boise Remodeling Co is a design-build kitchen remodeler in Boise and the Treasure Valley, founded in 2020 and part of P5. A free in-home visit includes a written scope. The first figures are budget ranges, not quotes. A well-planned kitchen remodel improves how your family cooks, gathers, and moves through the home. Boise Remodeling Co handles design, permitting, and construction under one roof so layout, cabinetry, lighting, and finishes stay aligned from first visit to final walkthrough.',
    ),
    benefits: [
      'Single design-build team, no juggling separate designers and contractors',
      'Written scope and finish selections before construction begins',
      'Ada and Canyon County permits handled in-house',
      'Weekly written schedule updates every Friday',
    ],
    inclusions: [
      'Layout planning and design direction',
      'Cabinetry, countertops, and backsplash coordination',
      'Lighting and electrical updates as needed',
      'Plumbing adjustments for sinks and fixtures',
      'Dust barriers, floor protection, and daily cleanup',
    ],
    timeline: 'Most kitchen remodels run 6 to 12 weeks of on-site construction after permit approval, and up to about 16 weeks for a full gut with layout changes, depending on custom lead times.',
    processSteps: [
      { title: 'In-home consultation', description: 'We walk your space, discuss goals, and share a planning range on the spot.' },
      { title: 'Design and scope', description: 'You receive selections guidance and a written scope with your project investment.' },
      { title: 'Permits and scheduling', description: 'We file permits and build a week-by-week schedule before demo day.' },
      { title: 'Construction and walkthrough', description: 'Our crew executes the plan; you receive a final walkthrough and workmanship guarantee.' },
    ],
    faqs: [
      {
        question: 'How much does a kitchen remodel cost in the Treasure Valley?',
        answer:
          'Investment depends on size, layout changes, and finish level. Request a quote or schedule a free in-home visit for a written scope tailored to your home.',
      },
      {
        question: 'Can I use my kitchen during the remodel?',
        answer:
          'Most kitchens are out of use for several weeks of construction. We set up a temporary kitchen on request, install dust barriers, and protect adjacent rooms. Exact downtime is written into the schedule after the free visit.',
      },
      {
        question: 'Is design included in the planning range?',
        answer:
          'Layout, design direction and finish selections are coordinated with the written scope. Optional 3D visualizations are a design upgrade discussed before we proceed.',
      },
      {
        question: 'Do you handle permits for kitchen remodels?',
        answer:
          'Yes. Permits are included and managed in-house for Ada and Canyon County jurisdictions.',
      },
      {
        question: 'How long does a kitchen remodel take in Boise?',
        answer:
          'Most kitchen remodels run 6 to 12 weeks of construction after permit approval, and up to about 16 weeks for a full gut with layout changes. Cabinet lead times can add several weeks before demo, so design lock is the real schedule driver.',
      },
      {
        question: 'Do I need a permit to remodel a kitchen in Idaho?',
        answer:
          'Cosmetic updates like paint and counters usually do not. Layout changes, new circuits, moved plumbing, or structural work require permits through Ada or Canyon County. We confirm the permit path during your consultation and handle submissions in-house.',
      },
      {
        question: 'Should I move walls or keep my existing kitchen layout?',
        answer:
          'Keeping plumbing and walls in place saves meaningful budget. We recommend layout changes only when they solve a real problem, like isolation from the living space or unworkable traffic flow, and we price both paths so you can decide.',
      },
      {
        question: 'Do you supply appliances?',
        answer:
          'Appliances are client-supplied. We guide selection, coordinate rough-in dimensions, and schedule around delivery, but we do not purchase or install appliances.',
      },
      {
        question: 'What kitchen upgrades add the most resale value in the Treasure Valley?',
        answer:
          'Mid-range kitchen updates aligned with your neighborhood comps deliver the most reliable return: quality cabinetry, quartz counters, and improved lighting. Over-improving beyond your street rarely pays back at sale.',
      },
    ],
    costTiers: [
      { label: 'Refresh, medium kitchen', range: p5Range('kitchen-refresh-medium'), note: 'Painted cabinets, new counters, backsplash and hardware, about 150 sq ft, Signature level' },
      { label: 'New kitchen, same layout', range: p5Range('kitchen-replace-medium'), note: 'New cabinets and finishes, about 150 sq ft, Signature level' },
      { label: 'New layout with an island', range: p5Range('kitchen-redesign-large'), note: 'A large kitchen of about 250 sq ft, Signature level' },
    ],
    costGuidance: {
      heading: 'Kitchen remodel cost in the Treasure Valley',
      paragraphs: [
        `As of ${P5_AS_OF}, our instant estimate shows a preliminary range of ${p5Cite('kitchen-replace-medium')}, the most popular choice. A refresh of that kitchen with painted cabinets, new counters, backsplash and hardware shows ${p5Range('kitchen-refresh-medium')}, and a large kitchen of about 250 sq ft in a new layout with a new island shows ${p5Range('kitchen-redesign-large')} at Signature and ${p5Range('kitchen-redesign-large', 'luxury')} at Luxury.`,
        'These are preliminary ranges, not bids. Size, layout changes, and finish level drive the final number, which we confirm with a written scope after your free in-home visit.',
      ],
    },
  },
  'bathroom-remodel': {
    slug: 'bathroom-remodel',
    noun: 'bathroom remodel',
    answer: {
      question: 'What does a bathroom remodel in the Treasure Valley include?',
      text: 'A bathroom remodel with Boise Remodeling Co plans the shower or tub, tile, vanity, ventilation, lighting and plumbing in one written scope before demolition. Most bathroom remodels run 3 to 6 weeks from permit approval. Permits are handled in-house for Ada and Canyon County addresses, and the first step is a free in-home consultation.',
    },
    name: 'Bathroom Remodel',
    headline: BATHROOM_NEAR_ME_H1,
    primaryKeyword: BATHROOM_NEAR_ME_KEYWORD,
    overview: BATHROOM_NEAR_ME_OVERVIEW,
    benefits: [
      'Design-build accountability from layout through tile and fixtures',
      'Waterproofing and plumbing scope defined in writing',
      'Transparent project investment, no surprise line-item games',
      'Written workmanship guarantee on our labor',
    ],
    inclusions: [
      'Vanity, shower, and tub planning',
      'Tile, flooring, and fixture selections guidance',
      'Ventilation and lighting improvements',
      'Plumbing and electrical updates as scoped',
      'Daily protection of adjacent living spaces',
    ],
    // City pages still render this duration. The parent route overrides it
    // with BATHROOM_NEAR_ME_TIMELINE until ops confirms a week count. [VERIFY]
    timeline: 'Most bathroom remodels run 3 to 6 weeks from permit approval, depending on custom materials and layout changes.',
    processSteps: [
      { title: 'Consultation', description: 'We assess your bath, discuss storage and accessibility needs, and outline a planning range.' },
      { title: 'Selections and scope', description: 'Finishes and fixtures are documented before demolition.' },
      { title: 'Build', description: 'Our crew and trade partners coordinate waterproofing, tile, and trim with weekly updates.' },
      { title: 'Final walkthrough', description: 'We review every detail with you before sign-off.' },
    ],
    faqs: BATHROOM_NEAR_ME_FAQS,
    costTiers: [
      { label: 'Guest bath refresh', range: p5Range('bath-hall-refresh'), note: 'New vanity, toilet, fixtures, lighting and paint, Signature level' },
      { label: 'Guest bath, full remodel', range: p5Range('bath-hall-full'), note: 'To the studs in the same layout, tub and tiled walls, Signature level' },
      { label: 'Primary bath, full remodel', range: p5Range('bath-primary-full'), note: 'Walk-in tiled shower and double vanity, same layout, Signature level' },
    ],
    costGuidance: {
      heading: 'Bathroom remodel cost in the Treasure Valley',
      paragraphs: [
        `As of ${P5_AS_OF}, our instant estimate shows ${p5Cite('bath-hall-full')}. A refresh of the same bath shows ${p5Range('bath-hall-refresh')}, and ${p5Cite('bath-primary-full')}. From Essential to Luxury, that guest bath spans ${p5Span('bath-hall-full')} and that primary bath ${p5Span('bath-primary-full')}.`,
        'These are preliminary ranges, not bids. Waterproofing scope, plumbing relocations, and fixture selections drive the final number, which we confirm in a written scope after your free in-home visit.',
      ],
    },
  },
  'whole-home-remodel': {
    slug: 'whole-home-remodel',
    noun: 'whole-home remodel',
    answer: {
      question: 'What does a whole-home remodel in the Treasure Valley involve?',
      text: `A whole-home remodel brings several rooms, systems and finishes into one master plan run by one design-build team. As of ${P5_AS_OF}, our instant estimate shows ${p5Cite('whole-home-2000')}, and most run 3 to 6 months of construction, with design, engineering and permits adding 6 to 12 weeks first.`,
    },
    name: 'Whole-Home Remodel',
    headline: 'Whole-home remodeling in the Treasure Valley',
    primaryKeyword: 'whole home remodeling boise idaho',
    overview:
      'Whole-home remodeling brings multiple rooms into one cohesive plan, open concepts, updated systems, new finishes, and better flow. Our design-build approach keeps one team accountable across phases so your home feels intentional, not piecemeal.',
    benefits: [
      'Phased scheduling to balance livability and progress',
      'Unified design language across rooms',
      'Single point of contact for scope, budget, and schedule',
      'Experience with Treasure Valley homes from ranchers to new construction',
    ],
    inclusions: [
      'Whole-home planning and prioritization',
      'Structural and layout changes as scoped',
      'Flooring, paint, and trim packages',
      'Kitchen and bath updates within the master plan',
      'Permit coordination across trades',
    ],
    timeline: 'Whole-home renovations typically run 3 to 6 months depending on scope, phasing, and permit timelines.',
    processSteps: [
      { title: 'Discovery', description: 'We map goals room by room and identify must-haves vs. nice-to-haves.' },
      { title: 'Master scope', description: 'A written plan sequences work to minimize disruption.' },
      { title: 'Phased construction', description: 'Trades follow an agreed schedule with Friday written updates.' },
      { title: 'Completion', description: 'Final walkthrough covers every space in the scope.' },
    ],
    faqs: [
      {
        question: 'Can we live in the home during a whole-home remodel?',
        answer:
          'Sometimes yes, sometimes no. We will give you an honest assessment based on HVAC, electrical, and dust exposure during your consultation.',
      },
      {
        question: 'How do you keep a large project on budget?',
        answer:
          'Written scope, documented selections, and change orders for any additional work, all approved before we proceed.',
      },
      {
        question: 'Is design-build better than hiring separate contractors?',
        answer:
          'For multi-room work, design-build reduces coordination risk and keeps design intent intact through construction.',
      },
      {
        question: 'How much does a whole-home remodel cost in the Treasure Valley?',
        answer:
          `Our instant estimate shows ${p5Cite('whole-home-2000')}, ${p5Range('whole-home-2000', 'builder')} at Essential and ${p5Range('whole-home-2000', 'high')} at Premium, before any structural changes, design and permits. Phasing can spread the investment; a written master scope keeps phases cohesive.`,
      },
      {
        question: 'Should I remodel everything at once or in phases?',
        answer:
          'One mobilization is usually cheaper and faster overall, but phasing can fit cash flow and livability. We price both approaches against one master plan so finishes and systems stay consistent either way.',
      },
      {
        question: 'How long does a whole-home remodel take?',
        answer:
          'Most run 3 to 6 months of construction; large structural programs can run longer. Design, engineering, and permits add 6 to 12 weeks before construction starts.',
      },
      {
        question: 'Is it better to remodel or move in the Boise market?',
        answer:
          'Compare total cost of ownership: selling costs, moving costs, and current mortgage rates against the remodel investment. Many Treasure Valley homeowners with low locked-in rates find remodeling wins. We help you run that math honestly.',
      },
      {
        question: 'Do older Boise homes have surprises behind the walls?',
        answer:
          'Pre-1990 homes, especially in the North End and on the Bench, often reveal wiring, plumbing, or framing conditions once drywall opens. We recommend holding a 10 to 15 percent contingency and we flag known risk areas during design.',
      },
    ],
    costTiers: [
      { label: 'Essential', range: p5Range('whole-home-2000', 'builder'), note: 'A 2,000 sq ft whole-home renovation, value-focused selections' },
      { label: 'Signature', range: p5Range('whole-home-2000'), note: 'The same 2,000 sq ft home, the most popular finish level' },
      { label: 'Premium', range: p5Range('whole-home-2000', 'high'), note: 'The same home with upgraded materials and details throughout' },
    ],
    costGuidance: {
      heading: 'Whole-home remodel cost in the Treasure Valley',
      paragraphs: [
        `As of ${P5_AS_OF}, our instant estimate shows ${p5Cite('whole-home-2000')}. The same home shows ${p5Range('whole-home-2000', 'builder')} at Essential and ${p5Range('whole-home-2000', 'high')} at Premium, and ${p5Cite('whole-home-1600')}. Those ranges leave out structural changes, design and permits, which a master scope prices after the free in-home visit.`,
        'These are planning ranges, not bids. Phasing options can spread the investment across stages while keeping finishes and systems consistent.',
      ],
    },
  },
  'adu': {
    slug: 'adu',
    noun: 'ADU conversion',
    answer: {
      question: 'What is an ADU conversion, and who builds new ADUs?',
      text: 'An ADU conversion turns space you already have, a garage, a basement or an attached wing, into a self-contained living unit. Boise Remodeling Co designs and builds those conversions with permits handled in-house, and prices each one after a feasibility visit: request a quote to start. New detached ADUs are built by Boise Construction Co.',
    },
    name: 'ADU / Guest House',
    headline: 'ADU conversions in the Treasure Valley',
    primaryKeyword: 'adu construction boise idaho',
    overview:
      'Accessory dwelling units add livable square footage, rental income potential, and long-term property value without leaving your lot. Boise Remodeling Co designs and builds detached and attached ADUs with full permit handling, structural planning, and interior finishes under one accountable design-build team.',
    benefits: [
      'Single team from design through final inspection, no coordinating separate trades',
      'Ada and Canyon County ADU permitting handled in-house',
      'Rental-ready finish packages designed for durability and appeal',
      'A conversion reuses the foundation and shell you already own',
    ],
    inclusions: [
      'Site feasibility evaluation and setback review',
      'Foundation, framing, and structural engineering',
      'Plumbing, electrical, and HVAC for a fully self-contained unit',
      'Kitchen and bath fit-out with finish selections guidance',
      'Permit coordination and final inspection through certificate of occupancy',
    ],
    timeline: 'Most ADU projects run 4 to 7 months from design through certificate of occupancy, depending on unit size, site conditions, and permit timelines.',
    processSteps: [
      { title: 'Site visit and feasibility', description: 'We review your lot, setbacks, utility access, and HOA rules to confirm the ADU approach that works best.' },
      { title: 'Design and engineering', description: 'Plans are drawn to meet code, match your property, and maximize livability within your investment target.' },
      { title: 'Permitting and construction', description: 'We file permits and manage every trade from foundation through finish with weekly written updates.' },
      { title: 'Inspections and closeout', description: 'Final inspections are coordinated and we walk through every detail before handoff.' },
    ],
    faqs: [
      {
        question: 'How much does an ADU cost in the Treasure Valley?',
        answer:
          'Our instant estimate does not price ADU conversions, because size, utility connections and site conditions vary too much from one property to the next. Request a quote and we price your garage, basement or attached conversion in a written scope after a free in-home visit. New detached ADUs are built by Boise Construction Co.',
      },
      {
        question: 'Do I need a permit for an ADU in Boise or Ada County?',
        answer:
          'Yes. ADUs require permits in all Treasure Valley jurisdictions. Requirements vary by city and lot. We handle permitting as part of our design-build scope and are current on local ADU ordinances.',
      },
      {
        question: 'Can an ADU be rented out as a long-term or short-term rental?',
        answer:
          'In many cases yes, subject to local zoning and HOA rules. We can discuss what your city allows during your consultation so you can plan your unit accordingly.',
      },
      {
        question: 'How big can an ADU be in Boise?',
        answer:
          'Boise generally allows ADUs up to 900 square feet under its current zoning code, though setbacks and lot coverage on your specific lot often set the practical limit. We confirm the buildable envelope during feasibility.',
      },
      {
        question: 'Is a garage conversion cheaper than building a detached ADU?',
        answer:
          'Usually yes. Garage conversions reuse the existing foundation and shell; a detached new build adds a foundation, framing, roof and its own utility runs. New detached ADUs are built by Boise Construction Co. The tradeoff is losing garage storage and parking.',
      },
      {
        question: 'Does an ADU need separate utilities?',
        answer:
          'It depends on the city and design. Many units share the main house\'s water and sewer with properly sized lines; electrical usually needs a panel evaluation. We resolve the utility strategy during design, before pricing is final.',
      },
      {
        question: 'How long does an ADU take to build?',
        answer:
          'Plan 4 to 7 months from design through certificate of occupancy: 6 to 10 weeks of design and engineering, plan review that varies by jurisdiction, then 3 to 5 months of construction for a detached unit.',
      },
      {
        question: 'Will an ADU increase my property value?',
        answer:
          'A permitted ADU adds appraisable square footage and rental income potential that Treasure Valley buyers increasingly search for. Unpermitted units do the opposite, creating disclosure and insurance problems at sale.',
      },
    ],
    costGuidance: {
      heading: 'ADU cost in the Treasure Valley',
      paragraphs: [
        'We price garage, basement and attached ADU conversions after a feasibility visit, not from a published range: our instant estimate does not price ADU conversions, so request a quote and we write a scope for your property. New detached ADUs are built by our sister company Boise Construction Co, which publishes its own detached ADU costs.',
        'Site conditions and utility strategy drive ADU budgets more than any other project type, which is why feasibility review comes first in our process.',
      ],
    },
  },
  'room-addition': {
    slug: 'room-addition',
    noun: 'room addition',
    answer: {
      question: 'What room additions does Boise Remodeling Co handle?',
      text: 'Boise Remodeling Co handles additions within or just beyond the existing footprint: bump-outs that extend a kitchen or bathroom a few feet, sometimes cantilevered to avoid a full foundation, and conversions of existing space into new rooms. New-footprint additions and second-story additions are built by Boise Construction Co, our P5 Home Co sibling.',
    },
    name: 'Room Addition',
    headline: 'Room additions and bump-outs in the Treasure Valley',
    primaryKeyword: 'home additions boise idaho',
    overview: publishFoundingCopy(
      'Boise Remodeling Co builds room additions in Boise and the Treasure Valley as a design-build remodeler founded in 2020 and part of P5. A free in-home visit includes a written scope, and Ada and Canyon permitting is part of the project. The first figures are budget ranges, not quotes. Room additions expand living space without moving. We design attached additions, in-law suites, and bonus rooms that match your roof lines, foundation, and interior architecture, with permits and structural scope handled professionally.',
    ),
    benefits: [
      'Structural and architectural planning before breaking ground',
      'Exterior materials matched to your existing home',
      'Clear permit path for Ada and Canyon County',
      'Integrated HVAC and electrical planning',
    ],
    inclusions: [
      'Feasibility and site evaluation',
      'Foundation and framing',
      'Roof tie-in and exterior finish',
      'Interior finish to match existing home',
      'Permit and inspection coordination',
    ],
    timeline: 'Additions vary widely; many projects run 3 to 5 months from design through certificate of occupancy.',
    processSteps: [
      { title: 'Site visit', description: 'We review setbacks, access, and structural implications.' },
      { title: 'Design and engineering', description: 'Plans address code, loads, and aesthetic match.' },
      { title: 'Construction', description: 'Foundation through finish with weekly communication.' },
      { title: 'Inspections and closeout', description: 'We coordinate final inspections and walkthrough.' },
    ],
    faqs: [
      {
        question: 'Do I need a permit for a room addition in Idaho?',
        answer: 'Yes. Additions require permits in Ada and Canyon County. We handle permitting as part of our scope.',
      },
      {
        question: 'Will an addition match my existing home?',
        answer: 'That is a core part of our design process, roof lines, siding, and interior trim are planned to blend, not bolt on.',
      },
      {
        question: 'How do additions affect property taxes?',
        answer: 'Added square footage may affect assessed value. We can discuss timing and scope during planning; consult your tax advisor for specifics.',
      },
      {
        question: 'How much does a room addition cost in Boise?',
        answer:
          `As of ${P5_AS_OF}, our instant estimate shows ${p5Cite('addition-room-300')}, and ${p5Cite('addition-suite')}. Second-story additions run higher because of the structural scope: ${p5Range('addition-second')} at Signature.`,
      },
      {
        question: 'How long does a room addition take?',
        answer:
          'Many additions run 3 to 5 months of construction after design and permits. Engineering and plan review add 6 to 12 weeks up front, and HOA design review in communities like Eagle can add more.',
      },
      {
        question: 'Is a second-story addition possible on my home?',
        answer:
          'It depends on your foundation and framing capacity, which an engineer evaluates during feasibility. When the structure allows it, building up preserves yard space that Treasure Valley lots often cannot spare.',
      },
      {
        question: 'Can I stay in my home during an addition?',
        answer:
          'Usually yes. Most of the work happens outside the existing envelope until tie-in, and we sequence the breakthrough phase to minimize the days your living space is open.',
      },
      {
        question: 'Addition or ADU - which adds more value?',
        answer:
          'An addition grows your main living space; an ADU creates a separate rentable unit. If income potential matters, compare both paths - we build each and will price your lot honestly in either direction.',
      },
    ],
    costTiers: [
      { label: 'Room addition', range: p5Range('addition-room-300'), note: 'About 300 sq ft, Signature level' },
      { label: 'Primary suite addition', range: p5Range('addition-suite'), note: 'A typical size, Signature level' },
      { label: 'Second-story addition', range: p5Range('addition-second'), note: 'A typical size, Signature level' },
    ],
    costGuidance: {
      heading: 'Room addition cost in the Treasure Valley',
      paragraphs: [
        `As of ${P5_AS_OF}, our instant estimate shows ${p5Cite('addition-room-300')}, and ${p5Range('addition-room-300', 'builder')} at Essential. It shows ${p5Cite('addition-suite')}, and ${p5Range('addition-second')} for a second-story addition, at Signature. The range includes design, engineering and permit fees. Surveys and soils reports are priced separately.`,
        'These are planning ranges, not bids. Foundation, roof tie-in, and whether plumbing is included drive addition budgets, which we confirm in a written scope after your free in-home visit.',
      ],
    },
  },
  'basement-remodel': {
    slug: 'basement-remodel',
    noun: 'basement remodel',
    answer: {
      question: 'What does finishing a basement in the Treasure Valley involve?',
      text: `Finishing a basement adds livable square footage without changing the footprint: egress, framing, insulation, moisture control, mechanicals and finishes, all permitted and inspected. As of ${P5_AS_OF}, our instant estimate shows ${p5Cite('basement-800')}, and most run 6 to 12 weeks after permits, depending on egress work and any bathroom or kitchenette.`,
    },
    name: 'Basement Remodeling',
    headline: 'Basement remodeling and finishing in the Treasure Valley',
    primaryKeyword: 'basement remodel boise',
    overview:
      'A finished basement is the most cost-effective way to add livable square footage in the Treasure Valley, turning an unused lower level into a family room, guest suite, home office, gym, or income-generating apartment. Boise Remodeling Co handles the full basement remodel under one design-build team: egress, framing, insulation, moisture control, mechanicals, and finishes, all permitted and inspected.',
    benefits: [
      'More livable square footage without changing your home\'s footprint or roofline',
      'Egress windows, insulation, and moisture control done to code for a dry, healthy space',
      'One accountable team for framing, mechanicals, and finishes, with no separate subs to coordinate',
      'Flexible layouts: family room, guest suite, home theater, office, or a basement apartment',
    ],
    inclusions: [
      'Design and layout planning for your lower level',
      'Egress windows and code-compliant emergency exits where required',
      'Framing, insulation, and vapor and moisture management',
      'Electrical, lighting, HVAC extension, and optional wet bar or kitchenette',
      'Flooring, drywall, trim, and finish selections guidance',
    ],
    timeline: 'Most basement remodels run 6 to 12 weeks after permits, depending on square footage, egress work, and whether a bathroom or kitchenette is included.',
    processSteps: [
      { title: 'Assessment and moisture check', description: 'We evaluate ceiling height, moisture, existing mechanicals, and egress so the plan starts on a dry, code-ready foundation.' },
      { title: 'Design and layout', description: 'We design the lower level around how you will use it and confirm a written scope and allowances before construction.' },
      { title: 'Permitting and construction', description: 'We file permits and manage framing, mechanicals, and finishes with weekly written updates.' },
      { title: 'Inspections and walkthrough', description: 'Final inspections are coordinated and we walk every detail with you before handoff.' },
    ],
    faqs: [
      {
        question: 'How much does it cost to finish a basement in Boise?',
        answer:
          `Our instant estimate shows ${p5Cite('basement-800')}. Adding a bathroom moves it higher: ${p5Cite('basement-1000-bath')}. Get an instant estimate for your own size, then book a free in-home visit for a written scope.`,
      },
      {
        question: 'Do I need a permit to finish a basement in Idaho?',
        answer:
          'Yes. Finishing a basement requires building, electrical, plumbing, and mechanical permits in Ada and Canyon County. We handle permitting and inspections in-house as part of our design-build scope.',
      },
      {
        question: 'Does my basement bedroom need an egress window?',
        answer:
          'Yes. Idaho code requires an egress window or door in any basement bedroom so occupants can exit and firefighters can enter. We include egress cutting, wells, and code-compliant sizing when a bedroom is part of the plan.',
      },
      {
        question: 'How do you handle moisture and radon in Treasure Valley basements?',
        answer:
          'We assess moisture before framing and address it with proper drainage, vapor barriers, and sealed assemblies. Radon is common in parts of the Treasure Valley; we can plan for testing and mitigation so the finished space stays healthy.',
      },
      {
        question: 'Can I add a bathroom or kitchenette in my basement?',
        answer:
          'In most cases yes. Adding a basement bathroom or kitchenette depends on access to plumbing and, sometimes, a sewage ejector pump. We confirm the plumbing strategy during design so it is priced accurately.',
      },
      {
        question: 'Can a basement be turned into a rental or ADU?',
        answer:
          'Sometimes. A basement apartment can qualify as an accessory dwelling unit if it meets egress, ceiling height, separate-entrance, and zoning requirements for your city. We review feasibility during design and can coordinate with our ADU service.',
      },
      {
        question: 'How long does finishing a basement take?',
        answer:
          'Plan 6 to 12 weeks after permits. Open living space finishes fastest; egress cutting, a bathroom, or a kitchenette add time for rough-ins and inspections.',
      },
    ],
    costTiers: [
      { label: 'Essential', range: p5Range('basement-800', 'builder'), note: 'About 800 sq ft finished, no bathroom' },
      { label: 'Signature', range: p5Range('basement-800'), note: 'About 800 sq ft finished, the most popular finish level' },
      { label: 'With a bathroom', range: p5Range('basement-1000-bath'), note: 'About 1,000 sq ft with a new bathroom, Signature level' },
    ],
    costGuidance: {
      heading: 'Basement finishing cost in the Treasure Valley',
      paragraphs: [
        `As of ${P5_AS_OF}, our instant estimate shows ${p5Cite('basement-800')}, and ${p5Range('basement-800', 'builder')} at Essential. It shows ${p5Cite('basement-1000-bath')}. Egress windows, waterproofing, design and permits are priced separately.`,
        'These are planning ranges, not bids. Egress work, plumbing access, and moisture or radon mitigation drive basement budgets, which we confirm in a written scope after your free in-home visit.',
      ],
    },
  },
  'outdoor-living': {
    slug: 'outdoor-living',
    noun: 'outdoor living project',
    answer: {
      question: 'What outdoor living projects does Boise Remodeling Co build?',
      text: 'Boise Remodeling Co designs and builds decks, covered patios, pergolas and outdoor kitchens as one design-build project, with footings and permits handled in-house. Most run 3 to 8 weeks after permits, depending on size and covered structures, and each is priced in a written scope after a free visit: request a quote to start.',
    },
    name: 'Outdoor Living & Decks',
    headline: 'Decks, covered patios and outdoor living in the Treasure Valley',
    primaryKeyword: 'deck builder boise',
    overview:
      'Outdoor living space is one of the highest-return ways to expand how you use your home in Idaho\'s climate. Boise Remodeling Co designs and builds decks, covered patios, pergolas, and outdoor kitchens as a single design-build project, coordinated with your home\'s architecture and permitted for Ada and Canyon County.',
    benefits: [
      'Decks, covered patios, pergolas, and outdoor kitchens from one accountable team',
      'Designed to match your home\'s materials, rooflines, and sightlines',
      'Structural, footing, and permit requirements handled in-house',
      'Durable materials chosen for Treasure Valley sun, snow, and temperature swings',
    ],
    inclusions: [
      'Design and layout for decks, patios, or a full outdoor room',
      'Footings, framing, and structural engineering where required',
      'Composite, cedar, or hardwood decking and railing options',
      'Covered structures, pergolas, and integrated lighting or electrical',
      'Optional outdoor kitchen, fireplace, or built-in seating',
    ],
    timeline: 'Most outdoor living projects run 3 to 8 weeks after permits, depending on size, covered structures, and whether utilities are extended for an outdoor kitchen.',
    processSteps: [
      { title: 'Site and design consultation', description: 'We review your yard, grade, and how you want to use the space, then design a deck or patio that fits your home.' },
      { title: 'Engineering and permitting', description: 'We handle footings, structural details, and permits so the build is safe and code-compliant.' },
      { title: 'Construction', description: 'Our team builds framing, decking, covers, and finishes with weekly written updates.' },
      { title: 'Final walkthrough', description: 'We confirm every detail and finish with you before handoff.' },
    ],
    faqs: [
      {
        question: 'How much does a deck cost in Boise?',
        answer:
          'It depends on size, height, railing and material, and our instant estimate does not price decks. Composite decking costs more upfront than wood but lasts longer with less maintenance. Request a quote and we price your deck in a written scope after a free visit.',
      },
      {
        question: 'Do I need a permit to build a deck or covered patio in Ada County?',
        answer:
          'Usually yes. Decks above a certain height, attached decks, and covered structures require permits in Ada and Canyon County. We handle permitting and inspections as part of our scope.',
      },
      {
        question: 'Composite or wood decking, which is better for Idaho?',
        answer:
          'Both work well here. Composite resists Treasure Valley sun, snow, and moisture with almost no maintenance and lasts decades, at a higher upfront cost. Cedar and hardwood cost less to install but need regular sealing. We help you weigh lifetime cost during design.',
      },
      {
        question: 'Can you build a covered patio or pergola?',
        answer:
          'Yes. We design and build covered patios, pergolas, and roofed outdoor rooms that tie into your home\'s roofline and provide shade and shelter through Idaho\'s seasons.',
      },
      {
        question: 'Do you build outdoor kitchens?',
        answer:
          'Yes. We build outdoor kitchens with built-in grills, counters, and, where you want them, gas, water, and electrical runs. We plan the utilities during design so the space is fully functional.',
      },
      {
        question: 'How long does a deck or patio take to build?',
        answer:
          'Plan 3 to 8 weeks after permits. A straightforward deck builds fastest; covered structures, outdoor kitchens, and extended utilities add time for engineering and rough-ins.',
      },
    ],
    costGuidance: {
      heading: 'Deck and outdoor living cost in the Treasure Valley',
      paragraphs: [
        'Our instant estimate does not price decks or outdoor living, so we do not publish a range for them. Ground-level wood decks cost the least; large composite decks, covered patios and outdoor kitchens cost the most. Request a quote and we price yours in a written scope after a free visit.',
        'These are planning ranges, not bids. Material choice, deck height, covered structures, and utility runs drive outdoor budgets, which we confirm in a written scope after your free in-home visit.',
      ],
    },
  },
  'aging-in-place': {
    slug: 'aging-in-place',
    noun: 'aging-in-place remodel',
    answer: {
      question: 'What does an aging-in-place remodel include?',
      text: 'An aging-in-place remodel makes a home safer to stay in as needs change: curbless showers, grab bars, comfort-height fixtures, wider doorways, zero-step entries and main-floor living. Targeted safety upgrades can take just a few days, and each project is priced in a written scope after a free visit: request a quote to start.',
    },
    name: 'Aging-in-Place Remodeling',
    headline: 'Aging-in-place remodeling in Boise and the Treasure Valley',
    primaryKeyword: 'aging in place remodel boise',
    overview:
      'Aging-in-place remodeling makes it possible to stay safely and comfortably in the home you love as your needs change. Boise Remodeling Co designs accessible, universal-design remodels, from curbless showers and grab bars to widened doorways, zero-step entries, and main-floor living, that look like the rest of your home rather than a clinic.',
    benefits: [
      'Universal design that is safe and accessible without looking institutional',
      'Curbless showers, grab bars, comfort-height fixtures, and slip-resistant surfaces',
      'Widened doorways, zero-step entries, and single-floor living adaptations',
      'One accountable company and one point of contact for design, structural changes, and finishes',
    ],
    inclusions: [
      'Accessibility assessment of your home and daily routines',
      'Curbless or roll-in showers, grab-bar blocking, and comfort-height vanities and toilets',
      'Widened doorways and hallways, lever hardware, and improved lighting',
      'Zero-step entries, thresholds, or ramps where needed',
      'Main-floor bedroom or bathroom conversions for single-level living',
    ],
    timeline: 'Aging-in-place projects range from a few days for targeted safety upgrades to several weeks for a full accessible bathroom or a main-floor suite conversion.',
    processSteps: [
      { title: 'Accessibility assessment', description: 'We review how you move through your home today and where safety, access, and comfort can improve.' },
      { title: 'Universal-design plan', description: 'We design changes that meet your needs now and adapt for the future, with a written scope before construction.' },
      { title: 'Construction', description: 'Our team makes structural and finish changes with minimal disruption and weekly written updates.' },
      { title: 'Walkthrough and orientation', description: 'We confirm every detail works for you and walk through how to use new features safely.' },
    ],
    faqs: [
      {
        question: 'How much does an aging-in-place remodel cost in Boise?',
        answer:
          'It depends on scope, from grab bars and lever handles to a full accessible bathroom or a main-floor suite. Our instant estimate does not price aging-in-place work, so request a quote and we price yours in a written scope after a free visit.',
      },
      {
        question: 'What is universal design?',
        answer:
          'Universal design makes a home usable by people of all ages and abilities without looking specialized. Curbless showers, comfort-height fixtures, lever hardware, wider doorways, and good lighting all improve safety and access while still looking like a normal, attractive home.',
      },
      {
        question: 'Can you make a bathroom wheelchair accessible?',
        answer:
          'Yes. We build curbless roll-in showers, provide a five-foot turning radius where space allows, install grab-bar blocking and comfort-height fixtures, and widen the doorway so a bathroom works for a wheelchair or walker.',
      },
      {
        question: 'What are the most important aging-in-place upgrades?',
        answer:
          'The highest-impact changes are a curbless or walk-in shower with grab bars, a zero-step entry into the home, at least one main-floor bedroom and full bathroom, wider doorways, lever hardware, and brighter, evenly distributed lighting.',
      },
      {
        question: 'Will Medicare or insurance pay for accessibility remodeling?',
        answer:
          'Generally, Medicare does not cover home modifications. Some costs may be offset through Medicaid home and community-based waivers, VA grants such as HISA or SAH for eligible veterans, or long-term-care policies. We recommend confirming with your provider; we can supply a written scope for those applications.',
      },
      {
        question: 'Do you widen doorways and add zero-step entries?',
        answer:
          'Yes. We widen doorways and hallways, adjust thresholds, and build zero-step entries or ramps so every room and the entry itself are accessible, coordinating any structural changes in-house.',
      },
    ],
    costGuidance: {
      heading: 'Aging-in-place remodeling cost in the Treasure Valley',
      paragraphs: [
        'Aging-in-place work ranges widely, from grab bars and lever hardware to a full accessible or curbless bathroom, a main-floor suite conversion or a zero-step entry. Our instant estimate does not price it, so we do not publish a range: request a quote and we price yours in a written scope after a free visit.',
        'These are planning ranges, not bids. Scope, structural changes, and finish level drive accessibility budgets, which we confirm in a written scope after your free in-home visit.',
      ],
    },
  },
};

export function getAreaIntro(city: CityData): string {
  const custom = AREA_CITY_COPY[city.slug];
  if (custom) return custom.intro;
  const county = getCountyLabel(city.county);
  const neighborhood = ''; // filled from CITY_SEO_DATA at runtime in pages
  return `Boise Remodeling Co provides design-build remodeling for homeowners in ${city.name}, Idaho and throughout ${county}. From kitchen and bathroom renovations to whole-home remodels and room additions, you work with one accountable team from consultation through final walkthrough.`;
}

export function getCityServiceIntro(
  service: ServiceSEOContent,
  city: CityData,
  localFact?: string,
): string {
  const override = getCityServiceCopy(service.slug, city.slug);
  if (override) return override.intro;
  const county = getCountyLabel(city.county);
  const fact = localFact
    ? ` ${localFact}`
    : ` We understand ${county} permit requirements and typical ${city.name} home styles.`;
  return `Looking for ${service.name.toLowerCase()} in ${city.name}, Idaho?${fact} Boise Remodeling Co offers design-build ${service.name.toLowerCase()} with clear written scope, proactive weekly updates, and a written workmanship guarantee. Schedule a free in-home consultation or use our project estimator for a planning range.`;
}

/** Letter names that start with a vowel sound, so an acronym such as ADU takes "an". */
const ACRONYM_VOWEL_SOUND = /^[aefhilmnorsx]/i;

/** Keep an all-caps acronym (ADU) and lowercase the rest of the display name. */
export function serviceCostLabel(name: string): string {
  return name.replace(/[A-Za-z]+(?:-[A-Za-z]+)*/g, (word) => {
    const letters = word.replace(/-/g, '');
    if (letters.length > 1 && letters === letters.toUpperCase()) return word;
    return word.toLowerCase();
  });
}

/** "an" before a vowel sound, "a" before a consonant sound. */
export function indefiniteArticle(name: string): 'a' | 'an' {
  const firstWord = name.trim().split(/[\s/]+/)[0] ?? '';
  const acronym = /^[A-Z]{2,}$/.test(firstWord);
  if (acronym) return ACRONYM_VOWEL_SOUND.test(firstWord[0] ?? '') ? 'an' : 'a';
  const word = firstWord.toLowerCase();
  if (/^(hour|honest|honou?r|heir)/.test(word)) return 'an';
  if (/^(uni|use|usu|uti|ute|ure|eu|ewe|one|once)/.test(word)) return 'a';
  return /^[aeiou]/i.test(word) ? 'an' : 'a';
}

export function cityServiceCostQuestion(service: ServiceSEOContent, city: CityData): string {
  return `How much does ${indefiniteArticle(service.name)} ${serviceCostLabel(service.name)} cost in ${city.name}?`;
}

export function getCityServiceFaqs(service: ServiceSEOContent, city: CityData): FAQItem[] {
  const override = getCityServiceCopy(service.slug, city.slug);
  if (override) return override.faqs;
  const county = getCountyLabel(city.county);
  // First sentence of the cost band, reused as a direct city-level answer for
  // "{service} cost in {city}" queries (voice/AI extractable).
  const costSentence = service.costGuidance
    ? `${service.costGuidance.paragraphs[0].split('. ')[0]}.`
    : undefined;
  return [
    ...(costSentence
      ? [
          {
            question: cityServiceCostQuestion(service, city),
            answer: `${city.name} pricing tracks the broader Treasure Valley market. ${costSentence} Schedule a free in-home visit for a written scope specific to your home.`,
          },
        ]
      : []),
    ...service.faqs.filter((faq) => !costSentence || !/^how much\b/i.test(faq.question)).slice(0, 2),
    {
      question: `Do you offer ${service.name.toLowerCase()} in ${city.name}?`,
      answer: `Yes. We regularly serve ${city.name} and surrounding ${county} neighborhoods with ${service.name.toLowerCase()} projects.`,
    },
    {
      question: `How do I get a quote for ${service.name.toLowerCase()} in ${city.name}?`,
      answer: `Use our online project estimator for a planning range, then book a free 60 to 90 minute in-home visit. We will leave you with design direction and clear next steps.`,
    },
  ];
}

/**
 * Build localized long-form sections for a city x service page. This is the
 * core doorway-page mitigation: instead of a single keyword-swapped paragraph,
 * each page gets service-scoped local substance (neighborhoods, landmarks,
 * climate, and county permit specifics) drawn from CITY_SEO_DATA. See
 * seo-audit/doorway-page-analysis.md.
 */
export function getCityServiceSections(
  service: ServiceSEOContent,
  city: CityData,
  seo: CitySeoFacts | undefined,
): LandingSection[] {
  const county = getCountyLabel(city.county);
  const neighborhoods = seo?.neighborhoods ?? [];
  const landmarks = seo?.landmarks ?? [];
  const serviceLC = service.name.toLowerCase();

  const sections: LandingSection[] = [
    // Server-rendered cost bands (extractable by crawlers and AI engines,
    // unlike the client-side estimator). See local-seo-audit/10-aeo-geo-plan.md.
    ...(service.costGuidance
      ? [
          {
            heading: `${toSentenceCase(service.name)} cost in ${city.name}`,
            paragraphs: [
              `Planning ranges for ${city.name} match the broader Treasure Valley market. ${service.costGuidance.paragraphs[0]}`,
              service.costGuidance.paragraphs[1],
            ],
            tiers: service.costTiers,
            links: [
              {
                label: 'Boise Remodeling Cost Guide',
                href: '/guides/boise-remodeling-cost-guide',
              },
            ],
          },
        ]
      : []),
    {
      heading: `${toSentenceCase(service.name)} across ${city.name} neighborhoods`,
      paragraphs: [
        neighborhoods.length
          ? `We design and build ${serviceLC} projects throughout ${city.name}, including ${neighborhoods.join(', ')}. Housing stock varies between these neighborhoods, so we tailor layouts, structural details, and finish selections to the age and style of your specific ${city.name} home.`
          : `We design and build ${serviceLC} projects throughout ${city.name}, tailoring layouts, structural details, and finishes to the age and style of your specific home.`,
        landmarks.length
          ? `As a local team familiar with ${city.name} landmarks like ${landmarks.slice(0, 3).join(', ')}, we understand the character of the area and plan ${serviceLC} work that fits the neighborhood and protects resale value.`
          : `As a local team, we plan ${serviceLC} work that fits the neighborhood and protects resale value.`,
      ],
    },
    {
      heading: `${toSentenceCase(service.name)} permits and planning in ${county}`,
      paragraphs: [
        `${toSentenceCase(service.name)} projects in ${city.name} that change layout, structure, plumbing, or electrical require permits through ${county}. We build plan review and inspection timelines into your schedule from day one and handle submissions, fees, and inspections as part of the design-build contract.`,
        seo?.climate
          ? `Our ${city.name} ${serviceLC} designs also account for the local ${seo.climate} - from insulation and ventilation choices to materials that hold up to Treasure Valley freeze-thaw cycles.`
          : `Our ${city.name} ${serviceLC} designs account for the local Treasure Valley climate, including durable materials and proper insulation.`,
      ],
      links: [
        { label: `${city.name} remodeling contractor overview`, href: `/areas/${city.slug}` },
        { label: 'Ada vs Canyon County permit timelines', href: '/resources/ada-canyon-permit-flow' },
      ],
    },
  ];

  return sections;
}

export const AREA_PAGE_FAQS: FAQItem[] = [
  {
    question: 'What remodeling services do you offer?',
    answer:
      'Kitchen remodels, bathroom remodels, whole-home renovations, and room additions, all managed design-build with one team.',
  },
  {
    question: 'Are you a registered contractor and insured?',
    answer:
      'Yes. Boise Remodeling Co is an Idaho Registered Contractor #8381215 and insured.',
  },
  {
    question: 'How do I start a project?',
    answer:
      'Call us, use our project estimator, or schedule a free in-home consultation through our website.',
  },
];

export const HOMEPAGE_FAQS_FOR_SCHEMA: FAQItem[] = [
  {
    question: 'How are you different from other remodeling companies in the Treasure Valley?',
    answer:
      'We operate as a true design-build firm with one accountable team from first visit to final walkthrough, not separate designers and contractors you have to coordinate.',
  },
  {
    question: 'What areas do you serve?',
    answer:
      'Boise, Meridian, Eagle, Garden City, Nampa, Kuna, Star, Middleton, and Caldwell, across Ada County and Canyon County.',
  },
  {
    question: 'Do you handle permits?',
    answer: 'Yes. Permits are included in our scope and handled in-house for Ada and Canyon County.',
  },
  {
    question: 'What is your workmanship guarantee?',
    answer: 'We provide a written workmanship guarantee on our labor.',
  },
];
