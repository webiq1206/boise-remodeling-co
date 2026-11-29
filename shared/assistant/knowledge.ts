import { CONTACT_FAQS } from "../content/contactFaqs";
import { ESTIMATOR_PATH, HOME_ESTIMATOR_PROJECTS, estimatorHref } from "../ctaCopy";
import { SITE_CONFIG } from "../siteConfig";

/**
 * Everything the assistant is allowed to know.
 *
 * Owner, 29 November 2026: "Absolutely nothing can use the old original
 * estimators." This sheet used to be derived from this site's own estimate
 * engine (its project types, finish levels, size bounds and detail
 * questions), so the assistant could gather inputs for it. That engine prices
 * nothing any more, so none of its vocabulary is here. What is here: company
 * facts, the contact questions, and the projects the instant estimator on
 * p5homeco.com prices for this brand, each with its link. No price, ever:
 * the instant estimator shows the visitor a preliminary range on its own
 * screen.
 */

export interface AssistantProjectOption {
  /** The instant estimator's project id. */
  id: string;
  label: string;
  /** Where the visitor gets a preliminary range for it. */
  href: string;
}

export function getAssistantProjectOptions(): AssistantProjectOption[] {
  return HOME_ESTIMATOR_PROJECTS.map((project) => ({
    id: project.id,
    label: project.label,
    href: estimatorHref(project.id),
  }));
}

/** Readable fact sheet for the system prompt. Data only; no instructions. */
export function buildAssistantFactSheet(): string {
  return [
    `BUSINESS FACTS`,
    `Company: ${SITE_CONFIG.name}, part of P5 Home Co`,
    `Phone: ${SITE_CONFIG.phone}  Email: ${SITE_CONFIG.email}`,
    `Based in ${SITE_CONFIG.address.cityState}; service area: ${SITE_CONFIG.address.serviceArea}`,
    ``,
    `FREQUENTLY ASKED`,
    ...CONTACT_FAQS.map((f) => `Q: ${f.question}\nA: ${f.answer}`),
    ``,
    `PROJECTS THE INSTANT ESTIMATE PRICES (a preliminary range on screen, at ${ESTIMATOR_PATH})`,
    ...getAssistantProjectOptions().map((option) => `- ${option.label}: ${option.href}`),
    `Anything else: the visitor sends a request ("Request a quote") or calls.`,
  ].join("\n");
}
