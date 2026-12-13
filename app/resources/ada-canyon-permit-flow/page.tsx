import { familyButtonClass } from '@/components/family/Button';
import { InteriorDocument,InteriorPage } from '@/components/approved/InteriorLayout';
import { Section } from '@/components/marketing/Section';
import { EstimateCTA } from '@/components/modals/EstimateCTA';
import { JsonLd } from '@/components/seo/JsonLd';
import { withBrandPageMetadata } from '@/lib/brand-page-metadata';
import { buildPageMetadata,fitDescription } from '@/lib/page-metadata';
import {
generateArticleSchema,
generateBreadcrumbSchema,
generateHowToSchema,
} from '@/lib/schema';
import { CTA_PRIMARY } from '@/shared/ctaCopy';
import { ArrowLeft,ArrowRight,Download } from 'lucide-react';
import { Metadata } from 'next';
import Link from 'next/link';
import { PermitFlowGraphic } from './PermitFlowGraphic';

const PERMIT_ANSWER =
  'Usually, if the work goes beyond cosmetic changes. Moving plumbing, removing walls, adding circuits or structural work needs plan review and inspections. Property inside city limits starts with that city\'s building department; unincorporated property follows the Ada or Canyon County process. Confirm fees, inspections and review times for the actual address.';

const PERMIT_FLOW_DESCRIPTION =
  fitDescription('Visual guide to remodeling permits in Ada and Canyon County - jurisdiction, review steps, and inspections for Treasure Valley homeowners.');

export const metadata: Metadata = withBrandPageMetadata((buildPageMetadata({
  kind: 'blog',
  path: '/resources/ada-canyon-permit-flow',
  titleOverride: 'Ada vs Canyon County Permit Flow | Boise Remodeling Co',
  descriptionOverride: PERMIT_FLOW_DESCRIPTION,
})), "/resources/ada-canyon-permit-flow");

export default function AdaCanyonPermitFlowPage() {
  const schemas = [
    generateBreadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'Resources', url: '/resources' },
      { name: 'Ada vs Canyon County Permit Flow', url: '/resources/ada-canyon-permit-flow' },
    ]),
    generateArticleSchema({
      title: 'Ada vs Canyon County Permit Flow',
      description: PERMIT_FLOW_DESCRIPTION,
      publishedAt: '2026-05-01',
      slug: 'ada-canyon-permit-flow',
      pathPrefix: 'resources',
    }),
    generateHowToSchema({
      name: 'How remodeling permits move through Ada and Canyon County',
      description: PERMIT_FLOW_DESCRIPTION,
      url: '/resources/ada-canyon-permit-flow',
      steps: [
        { name: 'Confirm jurisdiction', text: 'Determine whether your address falls under Ada County, Canyon County, or a specific city building department.' },
        { name: 'Prepare and submit plans', text: 'Submit construction documents - including structural and MEP sheets for layout changes - through the correct county or city portal.' },
        { name: 'Plan review', text: 'The building department reviews plans for code compliance; layout and structural remodels often need several weeks of review.' },
        { name: 'Permit issuance', text: 'Pay fees and receive approved permits before covered construction begins.' },
        { name: 'Inspections', text: 'Schedule required inspections at framing, rough-in, and final stages as construction progresses.' },
      ],
    }),
  ];

  return (
    <InteriorPage kind="resources"><div className="flex flex-col">
      <JsonLd data={schemas} />
      <Section spacing="default" className="pt-28 md:pt-32">
        <InteriorDocument heading={<h1 className="text-3xl md:text-4xl font-serif tracking-tight text-foreground mb-4">
            Ada vs Canyon County permit flow
          </h1>} contents={[]}>
          <Link
            href="/resources"
            className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Planning resources
          </Link>

          <p className="text-xs font-normal uppercase tracking-wider text-accent-legible mb-3">
            Visual guide
          </p>
          <p className="text-sm text-muted-foreground mb-4">By Boise Remodeling Co · Published <time dateTime="2026-05-01">May 1, 2026</time></p>

          <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
            A step-by-step view of how remodeling permits move through review and inspections in
            the Treasure Valley. Timelines vary by project scope.
          </p>

          {/* Phase 4: this page owns "permit" for the site; posts link here. */}
          <section aria-labelledby="permit-answer" className="mb-8 max-w-2xl border-l-2 pl-5" style={{ borderColor: 'var(--ed-accent)' }}>
            <h2 id="permit-answer" className="text-xl font-serif text-foreground mb-2">
              Do I need a permit to remodel in Ada or Canyon County?
            </h2>
            <p className="text-base text-foreground" data-speakable="answer">
              {PERMIT_ANSWER}
            </p>
          </section>

          <div className="flex flex-wrap gap-3 mb-10">
            <a href="/downloads/ada-canyon-permit-guide.pdf" download className={familyButtonClass({ variant: "primary" })}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Download PDF reference
            </a>
            <Link href="/blog/boise-permit-guide" className={familyButtonClass({ variant: "secondary" })}>
              Read the Boise permit guide
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <PermitFlowGraphic />

          <div className="mt-12 prose-measure text-sm text-muted-foreground space-y-4">
            <p>
              <strong className="text-foreground">Note:</strong> HOAs in Eagle, Harris Ranch,
              Hidden Springs, and similar communities may require architectural review in addition
              to county permits.
            </p>
            <p>
              Design-build contracts should state who submits plans, pays fees, and schedules
              inspections. Cosmetic work without layout changes may not need the full path above.
            </p>
            <p>
              <strong className="text-foreground">Cosmetic versus layout work:</strong> paint and
              fixture swaps may need minimal review, while moving plumbing or removing walls requires
              plan check in both counties.
            </p>
            <p>
              <strong className="text-foreground">Canyon County is not Ada County:</strong> Canyon
              County uses different portals, fees and comment cycles, so do not assume Ada County
              timelines for a Nampa, Middleton or Caldwell address. A mailing city or county name
              does not establish the permitting jurisdiction either: property inside city limits
              starts with that city&apos;s building department.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap gap-4">
            <EstimateCTA variant="brand">
              {CTA_PRIMARY}
              <ArrowRight className="ml-2 h-4 w-4" />
            </EstimateCTA>
            <Link
              href="/guides/boise-remodeling-process-guide"
              className="inline-flex items-center min-h-11 lg:min-h-0 text-sm text-accent-legible hover:underline"
            >
              Remodeling process guide
            </Link>
          </div>
        </InteriorDocument>
      </Section>
    </div></InteriorPage>
  );
}
