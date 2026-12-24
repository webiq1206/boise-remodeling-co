import { ReadingCopy } from '@/components/marketing/GuideContentBlocks';
import { ExpandDetailsOnAnchor } from '@/components/marketing/ExpandDetailsOnAnchor';
import { NoOrphan } from '@/components/NoOrphan';
import { toSentenceCase } from '@/shared/sentenceCase';
import { InteriorHeroActions } from '@/components/approved/InteriorHeroActions';
import { InteriorHero,InteriorProjectAside } from '@/components/approved/InteriorLayout';
import { Section } from '@/components/marketing';
import { EstimateCTA } from '@/components/modals/EstimateCTA';
import { ProjectInspirationImage } from "@/components/ProjectInspirationImage";
import { RegistrationText } from '@/components/RegistrationLink';
import { Reveal } from '@/components/Reveal';
import { ReadMore } from '@/components/marketing/ReadMore';
import { FeaturedBeforeAfterSection } from '@/components/sections/FeaturedBeforeAfterSection';
import { FeaturedProjectRoomsSection } from '@/components/sections/FeaturedProjectRoomsSection';
import { GRAIN_URL } from '@/lib/grain';
import { contentImageAlt } from '@/shared/contentImageAlt';
import { localAlt, subjectForService } from '@/shared/localAlt';
import { getFeaturedProjectForService, withoutRoomsShowing } from '@/shared/featuredProjects';
import { gallerySubject,resolveLandingImages,sectionBreatherIndices } from '@/shared/landingImages';
import { testimonialsForPublish } from '@/shared/testimonialsData';
import { CTA_REQUEST, REQUEST_PATH, primaryCtaForService } from '@/shared/ctaCopy';
import { familyButtonClass } from '@/components/family/Button';
import type { GalleryProject } from '@/shared/galleryData';
import type { FAQItem } from '@/shared/seoContent';
import { ArrowRight,ChevronRight,Star } from 'lucide-react';
import Image from '@/components/VersionedImage';
import Link from 'next/link';
import { RelatedLinks } from './RelatedLinks';

function LandingSectionBreather({ src, alt }: { src: string; alt: string }) {
  return (
    <figure className="my-2 overflow-hidden" style={{ border: '1px solid var(--ed-line)' }}>
      <div className="relative aspect-[16/10] md:aspect-[21/9]">
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized={src.startsWith('/images/') && src.endsWith('.webp')}
          sizes="(max-width: 768px) 100vw, 48rem"
          className="object-cover img-brand-grade"
          loading="lazy"
        />
      </div>
    </figure>
  );
}

interface BreadcrumbItem {
  name: string;
  href?: string;
}

interface LandingPageTemplateProps {
  h1: string;
  speakableSummary: string;
  overview: string;
  breadcrumbs: BreadcrumbItem[];
  heroImageUrl?: string;
  heroImageAlt?: string;
  breatherImageUrl?: string;
  processImageUrl?: string;
  manifestPath?: string;
  /**
   * Optional planning starting point ("$14k") shown near the hero CTAs: the
   * low end of an instant estimate range (shared/contentData.ts), with the
   * inputs it was run for in planningFromBasis.
   */
  planningFrom?: string;
  planningFromBasis?: string;
  /**
   * Cost-and-timeline expectation, rendered directly AFTER THE HERO: the first
   * question a visitor researches is what this costs and how long it takes, so
   * it must not sit below inclusions and process. When provided, the `timeline`
   * renders alongside it instead of in the lower planning-details block.
   */
  costGuidance?: {
    heading: string;
    paragraphs: string[];
    links?: { label: string; href: string }[];
  };
  benefits?: string[];
  inclusions?: string[];
  timeline?: string;
  processSteps?: { title: string; description: string }[];
  localNote?: string;
  /**
   * Optional long-form content sections rendered as H2 blocks (with optional H3
   * subsections and link lists). Used to expand thin area/service pages with
   * localized copy and contextual internal links.
   */
  sections?: LandingSection[];
  /**
   * Optional embedded local proof (matched testimonials + before/after
   * projects). Surfacing real, city-specific proof on landing pages is part of
   * the doorway-page mitigation (see seo-audit/doorway-page-analysis.md).
   */
  proof?: LandingProof;
  proofHeading?: string;
  /** Optional featured before/after for service hub pages. */
  featuredProject?: GalleryProject;
  /** Service slug used to attach a multi-room featured project set when available. */
  serviceSlug?: string;
  /**
   * Subject (a service slug, or "general") whose existing images may replace a
   * decorative image that is already on the page. Defaults to serviceSlug.
   */
  imageSubject?: string;
  /** Show contextual estimator prompt band (default true on service/area pages). */
  showEstimatePrompt?: boolean;
  faqs: FAQItem[];
  /**
   * What the page is about, for descriptive section headings (phase 4). The
   * template used the same slogans on all 76 landing pages ("Plan the
   * details.", "Why homeowners choose us", "Ready to begin?"); headings now
   * name the subject: "What a kitchen remodel in Boise includes".
   */
  subject?: { noun: string; place?: string };
  /** A 40 to 60 word direct answer, rendered right under the hero. */
  answer?: { question: string; text: string };
  /**
   * 'visible' renders every question and answer as text (H3 plus paragraph)
   * instead of the accordion, whose closed panels are not in the HTML.
   */
  faqDisplay?: 'accordion' | 'visible';
  related: {
    variant: 'service' | 'area' | 'city-service';
    serviceSlug?: string;
    citySlug?: string;
  };
}

/** A paragraph with one contextual in-body link (phase 4 internal linking). */
export interface LandingLinkedParagraph {
  text: string;
  link: { label: string; href: string };
  after?: string;
}

export interface LandingSection {
  heading: string;
  paragraphs?: Array<string | LandingLinkedParagraph>;
  links?: { label: string; href: string }[];
  subsections?: { heading: string; paragraphs: string[] }[];
  /** Planning tiers shown as cards above the prose. Every figure is already in the section's own copy. */
  tiers?: { label: string; range: string; note?: string }[];
}

export interface LandingProof {
  testimonials?: { name: string; rating: number; quote: string }[];
  projects?: {
    title: string;
    description: string;
    beforeImageUrl: string;
    afterImageUrl: string;
    /** Gallery serviceType; picks a same-subject image if this one repeats. */
    serviceType?: string;
  }[];
}

function HeroBreadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-inverse-foreground/80 [&_a]:inline-flex [&_a]:items-center [&_a]:min-h-11 md:[&_a]:min-h-0">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={index} className="flex items-center gap-1.5">
              {item.href && !isLast ? (
                <Link href={item.href} className="hover:text-inverse-foreground transition-colors">
                  {toSentenceCase(item.name)}
                </Link>
              ) : (
                <span className={isLast ? 'text-inverse-foreground font-normal' : ''}>{toSentenceCase(item.name)}</span>
              )}
              {!isLast && <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 opacity-40" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * The hero keeps one support line: the overview's first sentence. Everything
 * after it opens the section below the hero, unchanged. A leading question
 * ("Looking for a kitchen remodel in Nampa, Idaho?") carries its answer with
 * it, so the support line never ends on a bare question.
 */
export function splitHeroCopy(overview: string): { lead: string; rest: string } {
  const text = overview.trim();
  // A sentence ends at . ! or ? followed by a space and a capital, never after a
  // short abbreviation such as "St." or "Mt.".
  const boundaries = [...text.matchAll(/[.!?](?=\s+[A-Z("'])/g)]
    .map((m) => m.index ?? -1)
    .filter((i) => i > 0 && !/\b(?:St|Mt|Dr|No|Ave|Rd|Ft|vs|e\.g|i\.e)$/.test(text.slice(0, i)));
  if (boundaries.length === 0) return { lead: text, rest: '' };
  let cut = boundaries[0];
  if (text[cut] === '?' && boundaries.length > 1) cut = boundaries[1];
  return { lead: text.slice(0, cut + 1), rest: text.slice(cut + 1).trim() };
}

const accent = { color: 'var(--ed-accent)' } as const;
const line = { borderColor: 'var(--ed-line)' } as const;

/**
 * The landing template behind every service, area and city-service page - the
 * highest-volume SEO routes on the site, dozens of pages from one file.
 *
 * Rebuilt on the family layer. Every band keeps its content and its order (the
 * order is the sales conversation and the SEO structure - untouched), but each
 * takes the layout that suits what it holds rather than the same card grid:
 * benefits as a hairline matrix, inclusions as a split with an inset list,
 * process as the family's image panel, long-form copy on the prose measure,
 * proof as a matrix, FAQ as the parent site's split. Grounds alternate dark /
 * deep / gradient so a long page has a rhythm; there is no light band here by
 * design - these pages are dark-dominant like the rest of the site.
 */
/** Anchor id for a long-form section heading, used by the sticky index. */
/** "a kitchen remodel", "an aging-in-place remodel", "an ADU conversion". */
function withArticle(noun: string): string {
  const first = noun.trim().split(/[\s/-]+/)[0] ?? '';
  const vowel = /^[A-Z]{2,}$/.test(first) ? /^[AEFHILMNORSX]/.test(first) : /^[aeiou]/i.test(first);
  return `${vowel ? 'an' : 'a'} ${noun}`;
}

/** Heading text with its last word carried by the accent, as the slogans were. */
function Accented({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  if (words.length < 2) return <>{text}</>;
  const last = words.pop() as string;
  const prev = words.pop() as string;
  const head = words.join(' ');
  return (
    <>
      {head}{head ? ' ' : ''}<span className="m-keep">{prev} <em className="not-italic" style={accent}>{last}</em></span>
    </>
  );
}

function sectionId(heading: string): string {
  return 'section-' + heading.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/** Render [label](href) pairs as in-body links. Plain answers stay plain text. */
function LinkedAnswer({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((part, i) => {
        const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (!match) return <span key={i}>{part}</span>;
        return (
          <Link key={i} href={match[2]} className="underline underline-offset-2" style={{ display: 'inline', color: 'inherit' }}>
            {match[1]}
          </Link>
        );
      })}
    </>
  );
}

export function LandingPageTemplate({
  h1,
  speakableSummary,
  overview,
  breadcrumbs,
  heroImageUrl,
  heroImageAlt,
  breatherImageUrl,
  processImageUrl,
  manifestPath,
  planningFrom,
  planningFromBasis,
  costGuidance,
  benefits,
  inclusions,
  timeline,
  processSteps,
  localNote,
  sections,
  proof,
  proofHeading,
  featuredProject,
  serviceSlug,
  imageSubject,
  showEstimatePrompt = false,
  faqs,
  subject,
  answer,
  faqDisplay: _faqDisplay = 'accordion',
  related,
}: LandingPageTemplateProps) {
  const noun = subject?.noun ?? 'remodel';
  const where = subject?.place ? ` in ${subject.place}` : '';
  const headings = {
    scope: `What ${withArticle(noun)}${where} includes`,
    start: `Where to start ${withArticle(noun).replace(/^an? /, 'your ')}`,
    benefits: `What you can count on during ${withArticle(noun)}${where}`,
    process: `How ${withArticle(noun)}${where} works, step by step`,
    proof: `Inside ${withArticle(noun)}${where}`,
    faq: `Questions about ${withArticle(noun)}${where}`,
  };
  // Owner decision, 13 November 2026: the primary action is the central estimator, opened on
  // this page's service. A service the estimator cannot price (ADU, outdoor living, aging in
  // place) keeps "Request a quote". Area pages name no service, so the visitor picks a project.
  const primaryCta = primaryCtaForService(related.serviceSlug);
  const estimatorCta = primaryCta.kind === 'estimator';
  const isBathroomParent = related.variant === 'service' && related.serviceSlug === 'bathroom-remodel';
  const ctaHeading = estimatorCta ? `Get an instant estimate for your ${noun}` : `Request a quote for your ${noun}`;
  void showEstimatePrompt;
  void _faqDisplay;
  void proofHeading;
  const heroCopy = isBathroomParent ? { lead: overview, rest: '' } : splitHeroCopy(overview);
  const publishedQuotes = testimonialsForPublish(proof?.testimonials);
  const hasProof =
    publishedQuotes.length > 0 || (proof?.projects?.length ?? 0) > 0;
  // The project's rooms, without one that is the hero's own picture (the kitchen
  // hub's hero is the ranch kitchen; 20 November 2026).
  const featuredRoomsForImages = withoutRoomsShowing(serviceSlug ? getFeaturedProjectForService(serviceSlug) : undefined, heroImageUrl);
  const breatherIndices = sectionBreatherIndices(sections?.length ?? 0);
  // One appearance per picture on the page, never two copies in neighbouring
  // sections. Identity is visual, because one render ships under many names.
  const imageSlots = resolveLandingImages({
    hero: heroImageUrl,
    breather: breatherImageUrl ?? heroImageUrl,
    process: processImageUrl ?? heroImageUrl,
    showcase: [
      featuredProject?.beforeImageUrl,
      featuredProject?.afterImageUrl,
      ...(featuredRoomsForImages?.rooms.map((room) => room.src) ?? []),
    ].filter((src): src is string => Boolean(src)),
    proof: proof?.projects?.map((p) => ({ src: p.afterImageUrl, subject: p.serviceType ? gallerySubject(p.serviceType) : undefined })) ?? [],
    sectionSlots: breatherIndices.length,
    subject: imageSubject ?? serviceSlug,
  });
  // Every photograph names this page's work and place before it describes the picture.
  const altContext = { subject: subjectForService(related.serviceSlug) ?? (noun === 'remodel' ? undefined : noun), city: subject?.place };
  const pageAlt = (src: string | undefined, fallback?: string) => contentImageAlt(src, fallback, altContext);
  const breatherImage = imageSlots.breather;
  const processImage = imageSlots.process;
  const showTimelineBelow = !!timeline && !costGuidance;
  const featuredRooms = featuredRoomsForImages;

  return (
    <div className="flex flex-col ">
      {/* Approved editorial hero. The image is in the server HTML, preloaded, with no entrance animation. */}
      {heroImageUrl ? <link rel="preload" as="image" href={heroImageUrl} fetchPriority="high" /> : null}
      <InteriorHero imageSrc={heroImageUrl} imageAlt={heroImageAlt ? localAlt(heroImageAlt, altContext) : pageAlt(heroImageUrl)} layout="split" className="interior-hero-budget lx-hero">
          <HeroBreadcrumbs items={breadcrumbs} />
          <p data-speakable="summary" className="sr-only">{speakableSummary}</p>
          <h1 className="ed-display ed-statement-display text-inverse-foreground">{h1}</h1>
          {/* Interior hero budget (phase 3): H1, one support line, the planning-from
              chip, one primary action and the phone as a text link, so the whole
              designed hero fits 1280x720 and sits above the bottom bar on phones.
              The rest of the paragraph opens the section below, word for word. */}
          {heroCopy.lead && <p className="interior-hero-support">{heroCopy.lead}</p>}
          {planningFrom && (
            <p className="interior-hero-chip">
              <span>Planning from</span> <strong>{planningFrom}</strong>
            </p>
          )}
          <InteriorHeroActions serviceSlug={related.serviceSlug} showPhone={!isBathroomParent} />
        </InteriorHero>
      {/* Three facts a visitor can check, already stated elsewhere on the page. */}
      <ul className="lx-facts" aria-label="At a glance">
        {planningFrom && (
          <li><strong>From {planningFrom}</strong><span>{planningFromBasis ?? 'Planning range, confirmed at your free in-home visit'}</span></li>
        )}
        {isBathroomParent
          ? <li><strong>Preliminary planning range</strong><span>An online starting point based on your answers</span></li>
          : <li><strong>Free in-home visit</strong><span>60 to 90 minutes, with planning guidance and no obligation</span></li>}
        <li><strong>One written scope</strong><span>Agreed before construction begins, with one accountable team</span></li>
      </ul>
      {manifestPath === "/areas/eagle" && (
        <aside className="p5-step" aria-label="Eagle kitchen planning">
          <div>
            <h2>Can I change my kitchen without moving the plumbing?</h2>
            <p>Keeping the sink and dishwasher together lets you compare new cabinets and counters in the existing layout. For a sink in the island, ask how the supply, drain and vent will reach it. Compare the extra work in the <a style={{display:"inline",color:"inherit"}} href="/guides/boise-remodeling-cost-guide">remodeling cost guide</a>.</p>
          </div>
          <div>
            <a href="/instant-estimate?project=kitchen-remodel">Estimate my kitchen</a>
            <a href="/services/kitchen-remodel/eagle">Kitchen remodeling in Eagle</a>
          </div>
        </aside>
      )}
      {(heroCopy.rest || planningFrom) && (
        <div className="interior-hero-more lx-hero-more">
          <div className="ed-shell">
            {heroCopy.rest && <ReadMore label="Read the overview"><p className="ed-lede">{heroCopy.rest}</p></ReadMore>}
            {planningFrom && <p className="ed-small interior-hero-more-note">Your exact range is confirmed at the free in-home visit</p>}
          </div>
        </div>
      )}
      {/* ─── The short answer: 40 to 60 words, right under the hero ─── */}
      {answer && (
        <Section surface="bone" spacing="lg" edge>
          <div className="ed-shell">
            <div className="ed-split ed-split-narrow">
              <div>
                <p className="ed-eyebrow">The short answer</p>
                <h2 className="ed-h2-sm ed-statement">{answer.question}</h2>
              </div>
              <p className="ed-lede" data-speakable="answer"><LinkedAnswer text={answer.text} /></p>
            </div>
          </div>
        </Section>
      )}
<div className="interior-detail-body lx-detail"><div><p className="interior-eyebrow">A CLEAR SCOPE</p><h2><Accented text={headings.scope} /></h2>{inclusions&&inclusions.length>0&&<ul className="interior-scope-list">{inclusions.map((item,i)=><li key={item}><span>{String(i+1).padStart(2,'0')}</span>{item}</li>)}</ul>}</div><InteriorProjectAside heading={<Accented text={headings.start} />} /></div>

      {/* ─── Cost and timeline expectation ───
          Cost guidance follows the concise scope and estimate sidebar. */}
      {costGuidance && (
        <Section surface="dark" spacing="xl">
          <div className="ed-shell">
            <div className="ed-split ed-split-narrow">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <Reveal>
                  <p className="ed-eyebrow">Cost and timeline</p>
                  <h2 className="ed-h2 ed-statement"><NoOrphan text={costGuidance.heading} /></h2>
                  {timeline && (
                    <div className="ed-inset mt-10">
                      <p className="ed-eyebrow ed-eyebrow-accent">Typical timeline</p>
                      <p className="ed-body">{timeline}</p>
                    </div>
                  )}
                </Reveal>
              </div>
              <Reveal delay={60}>
                {costGuidance.paragraphs.map((p, i) => (
                  <p key={i} className={i === 0 ? 'ed-lede' : 'ed-body mt-5'}><ReadingCopy text={p} /></p>
                ))}
                {costGuidance.links && costGuidance.links.length > 0 && (
                  <ul className="mt-8 flex list-none flex-wrap gap-x-8 gap-y-3 p-0">
                    {costGuidance.links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} className="ed-link ed-link-accent">
                          {link.label}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Reveal>
            </div>
          </div>
        </Section>
      )}

      {/* ─── Benefits: a hairline matrix, not a card grid ─── */}
      {benefits && benefits.length > 0 && (
        <Section surface="bone" spacing="xl" edge>
          <div className="ed-shell">
            <Reveal>
              <p className="ed-eyebrow">Why choose us</p>
              <h2 className="ed-h2 ed-statement-wide">
                <Accented text={headings.benefits} />
              </h2>
            </Reveal>
            <Reveal delay={60}>
              <ul
                className="ed-matrix lx-benefits mt-[clamp(40px,5vw,72px)] list-none p-0"
                style={{ ['--ed-cols' as string]: benefits.length === 4 ? 4 : Math.min(benefits.length, 3), ['--ed-cell-h' as string]: '0' }}
              >
                {/* Each benefit is one sentence and renders whole. Splitting it at a
                    comma or after four words cut titles mid-phrase. (BRC-32, BCONC-06, BHC-12) */}
                {benefits.map((item, i) => (
                  <li key={item} className="flex flex-col">
                    <span className="ed-small" style={accent}>{String(i + 1).padStart(2, '0')}</span>
                    <p className="ed-h4 mt-5 text-pretty">{item}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Section>
      )}

      {/* ─── Full-bleed image breather ─── */}
      {breatherImage && (
        <section className="relative h-[clamp(220px,28vw,360px)] overflow-hidden">
          <Image src={breatherImage} alt={pageAlt(breatherImage)} fill sizes="100vw" className="object-cover img-brand-grade" />
          <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: GRAIN_URL, backgroundRepeat: 'repeat', opacity: 0.03 }} />
        </section>
      )}

      {/* ─── Inclusions: split, list in an inset panel ─── */}


      {/* ─── Featured before/after (service hub) ─── */}
      {featuredProject && <FeaturedBeforeAfterSection project={featuredProject} />}
      {featuredRooms && <FeaturedProjectRoomsSection project={featuredRooms} compact />}

      {/* ─── Process: the family's image panel, timeline leading ─── */}
      {processSteps && processSteps.length > 0 && (
        <Section surface="deep" spacing="none" edge className="p-0">
          <div className="ed-panel ed-panel-reverse">
            <div className="ed-panel-media">
              {processImage && (
                <Image src={processImage} alt={pageAlt(processImage, 'Remodel work in progress')} fill className="object-cover img-brand-grade" sizes="(max-width: 820px) 100vw, 43vw" />
              )}
              <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: GRAIN_URL, backgroundRepeat: 'repeat', opacity: 0.03 }} />
            </div>
            <div className="ed-panel-body">
              <Reveal>
                <p className="ed-eyebrow">How it works</p>
                <h2 className="ed-h2-sm ed-statement">
                  <Accented text={headings.process} />
                </h2>
              </Reveal>
              <div
                className="ed-steps lx-steps mt-[clamp(32px,4vw,56px)]"
                role="group"
                aria-label="Project steps"
                tabIndex={0}
              >
                {processSteps.map((step, i) => (
                  <Reveal key={step.title} delay={Math.min(i, 5) * 60}>
                    <div className="ed-step">
                      <span className="ed-step-n">{String(i + 1).padStart(2, '0')}</span>
                      <div>
                        <h3 className="ed-h4">{step.title}</h3>
                        <p className="ed-body mt-2 text-[0.875rem]">{step.description}</p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </Section>
      )}

      {/* ─── Timeline & local notes ───
          The timeline renders up in the cost section when costGuidance hoisted
          it; showing it twice would be noise. */}
      {(showTimelineBelow || localNote) && (
        <Section surface="dark" spacing="lg" edge>
          <div className="ed-shell">
            {showTimelineBelow && localNote ? (
              <div className="grid gap-[var(--ed-gutter)] lg:grid-cols-2">
                <Reveal>
                  <div className="ed-inset h-full">
                    <p className="ed-eyebrow ed-eyebrow-accent">Planning details</p>
                    <h3 className="ed-h3">Typical timeline</h3>
                    <p className="ed-body mt-4">{timeline}</p>
                  </div>
                </Reveal>
                <Reveal delay={90}>
                  <div className="ed-inset h-full">
                    <p className="ed-eyebrow ed-eyebrow-accent">Local details</p>
                    <h3 className="ed-h3">Local notes</h3>
                    <p className="ed-body mt-4">{localNote}</p>
                  </div>
                </Reveal>
              </div>
            ) : (
              /* One note on its own used to sit in a small box on the left of
                 an otherwise empty band. It is now a split: the heading holds
                 the left column, the note reads as a lede on the right. */
              <div className="ed-split ed-split-narrow">
                <Reveal>
                  <p className="ed-eyebrow ed-eyebrow-accent">{showTimelineBelow ? 'Planning details' : 'Local details'}</p>
                  <h2 className="ed-h2 ed-statement">
                    {showTimelineBelow ? (<>Typical <em className="not-italic" style={accent}>timeline</em></>) : (<>Local <em className="not-italic" style={accent}>notes</em></>)}
                  </h2>
                </Reveal>
                <Reveal delay={60}>
                  <p className="ed-lede">{showTimelineBelow ? timeline : localNote}</p>
                </Reveal>
              </div>
            )}
          </div>
        </Section>
      )}

      {/* ─── Long-form content sections: the prose measure ─── */}
      {sections && sections.length > 0 && (
        <Section surface="dark" spacing="xl" edge>
          <div className="ed-shell">
            <div className="mx-auto grid max-w-3xl gap-10">
              {/* Keep the guide index above centered copy at every width. */}
              <aside aria-label="In this guide" data-reading-index="" className="lx-guide-index">
                <Reveal>
                  <p className="ed-eyebrow">In this guide</p>
                  <ol className="m-0 list-none border-t p-0" style={line}>
                    {sections.map((section, i) => (
                      <li key={section.heading} className="border-b" style={line}>
                        <a
                          href={`#${sectionId(section.heading)}`}
                          className="flex min-h-11 items-baseline gap-4 py-3 text-[0.9375rem] leading-snug transition-colors hover:[color:var(--ed-accent)] focus-visible:[color:var(--ed-accent)]"
                        >
                          <span className="ed-small shrink-0" style={accent}>{String(i + 1).padStart(2, '0')}</span>
                          <span>{section.heading}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </Reveal>
              </aside>
              <div className="reading-topics reading-planning">
                <ExpandDetailsOnAnchor label="Project details" />
                {sections.map((section, i) => {
                  const slot = breatherIndices.indexOf(i);
                  const breatherSrc = slot >= 0 ? imageSlots.sectionBreathers[slot] : undefined;
                  return (
                    <div key={section.heading}>
                      {breatherSrc && (
                        <LandingSectionBreather
                          src={breatherSrc}
                          alt={pageAlt(breatherSrc, 'Remodeled home interior')}
                        />
                      )}
                      <Reveal delay={Math.min(i, 4) * 60}>
                        <details
                          className="guide-section-details reading-topic"
                        >
                          <summary className="guide-section-summary"><h2 id={sectionId(section.heading)} className="ed-h2-sm ed-statement-wide scroll-mt-28"><NoOrphan text={section.heading} /></h2></summary>
                          <div className="reading-copy">
                            {section.tiers && section.tiers.length > 0 && (
                              <ul className="lx-tiers" style={{ ['--lx-tier-cols' as string]: section.tiers.length }}>
                                {section.tiers.map((tier) => (
                                  <li key={tier.label}>
                                    <span className="lx-tier-label">{tier.label}</span>
                                    <strong>{tier.range}</strong>
                                    {tier.note ? <span className="lx-tier-note">{tier.note}</span> : null}
                                  </li>
                                ))}
                              </ul>
                            )}
                            {section.paragraphs?.map((p, j) => (
                              <p key={j} className={i === 0 && j === 0 && !costGuidance ? 'ed-lede mt-6 max-w-[52ch]' : j === 0 ? 'ed-body mt-6 max-w-[62ch]' : 'ed-body mt-4 max-w-[62ch]'}>
                                {typeof p === 'string' ? p : (
                                  <>
                                    {p.text}{' '}
                                    <Link href={p.link.href} className="underline underline-offset-2 transition-colors hover:[color:var(--ed-accent)]">{p.link.label}</Link>
                                    {p.after ?? '.'}
                                  </>
                                )}
                              </p>
                            ))}
                            {section.subsections?.map((sub) => (
                              <div key={sub.heading} className="mt-8 border-t pt-6" style={line}>
                                <h3 className="ed-h4"><NoOrphan text={sub.heading} /></h3>
                                {sub.paragraphs.map((p, k) => (
                                  <p key={k} className="ed-body mt-3 max-w-[62ch]">{p}</p>
                                ))}
                              </div>
                            ))}
                            {section.links && section.links.length > 0 && (() => {
                              // A run of "<service> in <city>" links: on phones each shows its city in two
                              // columns, and the full anchor text stays in the HTML for search and screen readers.
                              const cityRun = section.links.length >= 4 && section.links.every((link) => / in [A-Z][A-Za-z ]+$/.test(link.label));
                              return (
                                <ul className={cityRun ? 'ed-rule-list lx-city-links mt-8' : 'ed-rule-list mt-8'}>
                                  {section.links.map((link) => {
                                    const at = link.label.lastIndexOf(' in ');
                                    return (
                                      <li key={link.href}>
                                        <Link href={link.href} className="ed-rule-link">
                                          {cityRun ? <span><span className="lx-city-prefix">{toSentenceCase(link.label.slice(0, at + 4))}</span>{link.label.slice(at + 4)}</span> : toSentenceCase(link.label)}
                                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                        </Link>
                                      </li>
                                    );
                                  })}
                                </ul>
                              );
                            })()}
                          </div>
                        </details>
                      </Reveal>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Section>
      )}

      {/* ─── Local proof (matched testimonials + projects) ─── */}
      {hasProof && (
        <Section surface="deep" spacing="xl" edge>
          <div className="ed-shell">
            <Reveal>
              <p className="ed-eyebrow">A closer look</p>
              <h2 className="ed-h2 ed-statement-wide">
                <Accented text={headings.proof} />
              </h2>
            </Reveal>

            {proof?.projects && proof.projects.length > 0 && (
              <div className="ed-possibilities mt-[clamp(40px,5vw,72px)]">
                {proof.projects.map((project, index) => (
                  <Reveal key={project.title}>
                    <article className="flex h-full flex-col" style={{ border: '1px solid var(--ed-line)' }}>
                      <ProjectInspirationImage
                        afterSrc={imageSlots.proof[index] ?? project.afterImageUrl}
                        afterAlt={localAlt(toSentenceCase(project.title), altContext)}
                        aspectClass={proof.projects!.length === 1 ? 'aspect-[16/10] md:aspect-[21/9]' : undefined}
                        sizes={proof.projects!.length === 1 ? '(max-width: 1023px) 100vw, 80vw' : undefined}
                      />
                      <div className="p-6">
                        <h3 className="ed-h4">{toSentenceCase(project.title)}</h3>
                        <p className="ed-body mt-2 text-[0.875rem]">{project.description}</p>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            )}

            {publishedQuotes.length > 0 && (
              <div
                className="ed-matrix mt-[clamp(32px,4vw,56px)]"
                style={{ ['--ed-cols' as string]: Math.min(publishedQuotes.length, 2), ['--ed-cell-h' as string]: '0' }}
              >
                {publishedQuotes.map((t) => (
                  <figure key={t.name} className="m-0">
                    <div className="flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
                      {Array.from({ length: Math.round(t.rating) }).map((_, i) => (
                        <Star key={i} className="h-4 w-4" style={{ fill: 'var(--ed-accent)', color: 'var(--ed-accent)' }} aria-hidden="true" />
                      ))}
                    </div>
                    <blockquote className="ed-body mt-4 text-[0.9375rem]">&ldquo;{t.quote}&rdquo;</blockquote>
                    <figcaption className="ed-h4 mt-4 text-[1rem]">{t.name}</figcaption>
                  </figure>
                ))}
              </div>
            )}
          </div>
        </Section>
      )}


      {/* ─── FAQ: the parent site's split ─── */}
      <Section surface="bone" spacing="xl" edge>
        <div className="ed-shell">
          <div className="ed-split ed-split-narrow">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="ed-eyebrow">Common questions</p>
              <h2 className="ed-h2 ed-statement">
                <Accented text={headings.faq} />
              </h2>
            </div>
            {/* Native disclosure: every answer stays in the HTML for search and
                assistive technology, and one question is open at a time. */}
            <div className="lx-faq w-full border-t" style={line}>
              {faqs.map((faq) => (
                <details key={faq.question} name="landing-faq" className="border-b" style={line}>
                  <summary><h3 className="ed-h4 text-left">{faq.question}</h3></summary>
                  <p className="ed-body text-[0.9375rem]"><RegistrationText text={faq.answer} /></p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ─── Related links & posts ─── */}
      <Section surface="deep" spacing="lg" edge>
        <div className="ed-shell">
          <RelatedLinks {...related} manifestPath={manifestPath} exclude={(sections ?? []).flatMap((section) => section.links?.map((link) => link.href) ?? [])} usedImages={[heroImageUrl, breatherImage, processImage, ...imageSlots.sectionBreathers, ...imageSlots.proof, featuredProject?.beforeImageUrl, featuredProject?.afterImageUrl, ...(featuredRooms?.rooms.map((room) => room.src) ?? [])]} />
        </div>
      </Section>

      {/* ─── Bottom CTA: a statement on the gradient ground ─── */}
      <Section surface="gradient" spacing="xl" edge>
        <div className="ed-shell">
          <div className="ed-split ed-split-center">
            <Reveal>
              <p className="ed-eyebrow ed-eyebrow-accent">Start your project</p>
              <h2 className="ed-h2 ed-statement">
                <Accented text={ctaHeading} />
              </h2>
            </Reveal>
            <Reveal delay={60}>
              {estimatorCta ? (
                <>
                  <p className="ed-lede">See a preliminary price range on screen. Free, with no appointment.</p>
                  <p className="ed-body mt-3">{isBathroomParent ? 'A firm written proposal follows a site visit, measurements, and your selections.' : 'A firm written proposal follows a free 60 to 90 minute in-home visit.'}</p>
                  <div className="mt-8 flex flex-col items-start gap-4">
                    <EstimateCTA tone="dark" size="lg" project={primaryCta.project}>{primaryCta.label}</EstimateCTA>
                    <a href={REQUEST_PATH} className={familyButtonClass({ variant: 'tertiary' })} data-testid="link-landing-cta-request">{CTA_REQUEST}</a>
                  </div>
                </>
              ) : (
                <>
                  <p className="ed-lede">Free 60 to 90 minute in-home visit.</p>
                  <p className="ed-body mt-3">Planning guidance, design direction, no obligation.</p>
                  <div className="mt-8"><EstimateCTA tone="dark" size="lg" destination="request">{primaryCta.label}</EstimateCTA></div>
                </>
              )}
            </Reveal>
          </div>
        </div>
      </Section>
    </div>
  );
}
