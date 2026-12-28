import { projectReading } from "@/lib/project-reading";
import ProjectNextStep from "@/components/ProjectNextStep";
import { InteriorPage } from '@/components/approved/InteriorLayout';
import { JsonLd } from '@/components/seo/JsonLd';
import type { LandingProof,LandingSection } from '@/components/seo/LandingPageTemplate';
import { LandingPageTemplate } from '@/components/seo/LandingPageTemplate';
import { withBrandPageMetadata } from '@/lib/brand-page-metadata';
import { publishFoundingCopy } from '@/shared/publicClaims';
import {
landingAreaBusinessSchema,
landingBreadcrumbs,
landingFAQSchema,
} from '@/lib/landing-schema';
import { buildPageMetadata } from '@/lib/page-metadata';
import { isIndexedPath } from '@/lib/siteUrls';
import { permitGuidance, permitSource } from '@/lib/permitGuidance';
import { generateSpeakableSchema } from '@/lib/schema';
import { CITY_SEO_DATA } from '@/lib/seo';
import { areaPath,CITY_SLUGS,getCityBySlug } from '@/lib/seo-routes';
import { getAreaImageSet } from '@/shared/cityServiceImages';
import { getCountyLabel,SERVICES } from '@/shared/contentData';
import { getGalleryProjectsForCity } from '@/shared/galleryData';
import { AREA_AEO } from '@/shared/content/areaAeo';
import { AREA_CITY_COPY } from '@/shared/content/areaCopy';
import { AREA_PAGE_FAQS,getAreaIntro } from '@/shared/seoContent';
import { notFound } from 'next/navigation';

export function generateStaticParams() {
  return CITY_SLUGS.map((city) => ({ city }));
}

export async function generateMetadata(
  props: {
    params: Promise<{ city: string }>;
  }
) {
  const params = await props.params;
  const cityData = getCityBySlug(params.city);
  if (!cityData) return {};
  return withBrandPageMetadata(await (buildPageMetadata({
    kind: 'area',
    cityName: cityData.name,
    citySlug: cityData.slug,
    path: areaPath(cityData.slug),
  })), "/areas/[city]");
}

const planningQuestions: Record<string, { question: string; answer: string }> = {
  "boise": {"question": "How should I budget for surprises in an older Boise kitchen?", "answer": "Separate the work you can see from possible repairs behind walls or flooring. Ask the contractor to identify assumptions, price known upgrades and explain how changes will be approved."},
  "eagle": {"question": "What should I compare in kitchen remodeling bids in Eagle?", "answer": "Compare cabinet construction, island dimensions, countertop area and appliance allowances. Ask each contractor to identify any plumbing moves, floor repairs and finish work excluded from the price."},
  "meridian": {"question": "Can I keep using my Meridian home during a kitchen remodel?", "answer": "Ask for the dates when the sink, refrigerator and cooking area will be unavailable. Agree on a temporary kitchen, dust barriers and a clear route through the house before demolition."},
  "kuna": {"question": "Should I remodel both bathrooms at once in my Kuna home?", "answer": "If those are the only bathrooms, ask for a phased schedule that keeps one usable. Compare the extra setup costs with the cost of staying elsewhere during overlapping work."},
  "nampa": {"question": "Should I open up my Nampa kitchen or extend the house?", "answer": "Start with a layout that uses the existing footprint. Compare the storage and seating it adds with an addition that also requires foundation, roof and exterior work."},
  "star": {"question": "How can I compare adding a bedroom with repurposing an existing room in Star?", "answer": "Sketch both layouts with furniture, storage and circulation. Check bedroom requirements for the property and compare the cost of adapting the existing space with expanding the footprint."},
  "middleton": {"question": "What should a phased whole-home remodel in Middleton include?", "answer": "Map the finished layout before starting a single room. Plan shared flooring, trim and utility changes together so later phases do not undo completed work."},
  "caldwell": {"question": "How can I compare bathroom layouts in my Caldwell home?", "answer": "Mark door swings, shower entry and vanity drawers on a measured drawing. Price a layout that keeps the drain locations alongside one that moves fixtures for more clearance."},
};

export default async function AreaPage(props: { params: Promise<{ city: string }> }) {
  const params = await props.params;
  const city = getCityBySlug(params.city);
  if (!city) notFound();

  const seo = CITY_SEO_DATA[city.name];
  const county = getCountyLabel(city.county);
  const path = areaPath(city.slug);
  const reading = projectReading[path];
  const answerFirst = new Set(['eagle', 'boise', 'nampa', 'kuna', 'meridian']).has(city.slug)
    ? `${publishFoundingCopy(`Boise Remodeling Co is a design-build remodeling contractor in ${city.name}, founded in 2020 and part of P5. A free in-home visit includes a written scope and a workmanship guarantee. The first figures are budget ranges, not quotes.`)} `
    : '';
  const overview = publishFoundingCopy(`${answerFirst}${getAreaIntro(city)}`);
  const images = getAreaImageSet(city.slug);
  const localNote = seo
    ? `We serve ${city.name} homeowners across ${seo.neighborhoods.slice(0, 3).join(', ')}, and all of ${county}. Confirm the permitting authority for the project address before applying.`
    : `We serve ${city.name} and all of ${county} with design-build remodeling.`;

  const neighborhoods = seo?.neighborhoods ?? [];
  const landmarks = seo?.landmarks ?? [];
  const cityCopy = AREA_CITY_COPY[city.slug];

  const sections: LandingSection[] = [
    {
      heading: `Remodeling services in ${city.name}`,
      paragraphs: [
        `Boise Remodeling Co is a full-service design-build remodeler serving ${city.name} and the surrounding ${county} area. Whether you are updating a single room or reimagining your whole home, every project runs through one accountable team - from the first in-home consultation and design, through permits, construction, and the final walkthrough.`,
        reading
          ? { text: reading.before.trimEnd(), link: { label: reading.label, href: reading.href }, after: reading.after }
          : `Compare the scope and planning details for each service in ${city.name} below.`,
        city.slug === 'boise'
          ? 'Kitchen remodeling, bathroom remodeling and whole-home remodeling are listed with the Boise services below. All three stay design-build, with a written scope before construction.'
          : `For how each service works across the whole valley, see kitchen remodeling, bathroom remodeling and whole-home remodeling at the end of the list.`,
      ],
      links: [
        // Same index rule as the sitemap: a noindexed combo is not linked.
        ...SERVICES.map((s) => ({
          label: `${s.name} in ${city.name}`,
          href: `/services/${s.slug}/${city.slug}`,
        })).filter((link) => isIndexedPath(link.href)),
        // Phase 4: the money service pages, with service anchors, from every
        // area page, so the parents take the generic terms back from this page.
        { label: 'Kitchen remodeling', href: '/services/kitchen-remodel' },
        { label: 'Bathroom remodeling', href: '/services/bathroom-remodel' },
        { label: 'Whole-home remodeling', href: '/services/whole-home-remodel' },
        { label: 'Room additions and bump-outs', href: '/services/room-addition' },
      ],
    },
    {
      heading: `Neighborhoods and homes we work on in ${city.name}`,
      paragraphs: [
        neighborhoods.length
          ? `We remodel homes throughout ${city.name}, including ${neighborhoods.join(', ')}. Housing stock varies block by block, so our designers tailor layouts, structural plans, and finish selections to the age and style of your specific home.`
          : `We remodel homes throughout ${city.name}, tailoring layouts, structural plans, and finish selections to the age and style of your specific home.`,
        ...(cityCopy?.creekNote ? [cityCopy.creekNote] : []),
        landmarks.length
          ? `As a local team familiar with ${city.name} landmarks like ${landmarks.slice(0, 3).join(', ')}, we understand the area's character and how to design remodels that fit the neighborhood and protect resale value.`
          : `As a local team, we understand the area's character and how to design remodels that fit the neighborhood and protect resale value.`,
      ],
    },
    {
      heading: `Permits and planning in ${city.name}`,
      links: permitSource(city.name)
        ? [{ label: `Official ${city.name} permit guidance`, href: permitSource(city.name)! }]
        : undefined,
      paragraphs: [
        permitGuidance(city.name),
        'We confirm the required submissions and inspection steps for your scope, then account for them in the project schedule.',
        seo?.climate
          ? `Our ${city.name} designs also account for the local ${seo.climate} - from insulation and window upgrades to exterior materials that hold up to freeze-thaw cycles.`
          : `Our designs also account for the local Treasure Valley climate, from insulation and window upgrades to durable exterior materials.`,
      ],
    },
  ];

  // Representative design imagery only, no seeded testimonials or star ratings
  // until genuine, verified reviews exist.
  const cityProjects = getGalleryProjectsForCity(city.slug);
  const proof: LandingProof | undefined =
    cityProjects.length > 0
      ? {
          projects: cityProjects.map((p) => ({
            title: p.title,
            description: p.description,
            beforeImageUrl: p.beforeImageUrl,
            afterImageUrl: p.afterImageUrl,
            serviceType: p.serviceType,
          })),
        }
      : undefined;

  const h1 = new Set(['eagle', 'boise', 'nampa', 'kuna', 'meridian']).has(city.slug)
    ? `Remodeling contractors in ${city.name}, Idaho`
    : `Remodeling contractor in ${city.name}, Idaho`;
  const existingFaqs = cityCopy?.faqs ?? [
    ...AREA_PAGE_FAQS,
    {
      question: `Do you serve ${city.name}, Idaho?`,
      answer: `Yes. ${city.name} is part of our Treasure Valley service area. We handle kitchen, bathroom, whole-home, and addition projects locally.`,
    },
  ];

  const planning = planningQuestions[city.slug];
  const faqs = planning ? [planning, ...existingFaqs] : existingFaqs;
  const schemas = [
    landingBreadcrumbs([
      { name: 'Home', url: '/' },
      { name: 'Service Areas', url: '/areas' },
      { name: city.name, url: path },
    ]),
    landingAreaBusinessSchema(city.name),
    landingFAQSchema(faqs),
    generateSpeakableSchema({ path, name: h1 }),
  ];

  return (
    <InteriorPage kind="areas"><>
      <JsonLd data={schemas} />
      <LandingPageTemplate
        h1={h1}
        speakableSummary={overview}
        overview={overview}
        heroImageUrl={images.hero}
        breatherImageUrl={images.breather}
        processImageUrl={images.process}
        imageSubject="general"
        manifestPath={path}
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Service Areas', href: '/areas' },
          { name: city.name },
        ]}
        benefits={[
          `Local experience in ${city.name} and ${county}`,
          'Design-build team, one accountable contact',
          'Written scope before construction',
          'Written workmanship guarantee',
        ]}
        localNote={localNote}
        inclusions={[
          `Kitchen remodeling in ${city.name}: layout, cabinetry, surfaces and lighting`,
          `Bathroom remodeling in ${city.name}: showers, vanities, tile and waterproofing`,
          `Whole-home remodeling across ${city.name}: one coordinated plan and schedule`,
          'Room additions, basements and outdoor living where the home allows',
          `${county} permits, inspections and scheduling handled in-house`,
        ]}
        sections={sections}
        proof={proof}
        proofHeading={`Recent ${city.name} remodeling projects`}
        showEstimatePrompt
        answer={AREA_AEO[city.slug] ? { question: AREA_AEO[city.slug].question, text: AREA_AEO[city.slug].answer } : undefined}
        faqs={faqs}
        subject={{ noun: 'remodel', place: city.name }}
        related={{ variant: 'area', citySlug: city.slug }}
      />
      <ProjectNextStep topic={city.slug} />
    </></InteriorPage>
  );
}
