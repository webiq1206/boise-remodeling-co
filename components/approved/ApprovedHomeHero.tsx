import ProjectStudio from "@/components/studio/ProjectStudio";
import planningPage from "@/components/studio/remodeling.json";
import ProjectCover, { ProjectPlanner } from "@/components/ProjectCover";
import { ProofStrip } from "@/components/family/ProofStrip";
import { DOPL_LICENSE_SEARCH, REGISTRATION_LINE } from "@/components/RegistrationLine";
import { SERVICES } from "@/shared/contentData";

/** The published "planning from" figure on the kitchen service page, read from the same data. */
const KITCHEN_PLANNING_FROM = SERVICES.find((service) => service.slug === "kitchen-remodel")?.planningFrom;

export function ApprovedHomeHero() {
  return (
    <>
      <ProjectCover brand="remodeling" />
      <ProjectStudio page={planningPage} />
      <details className="p5-extra">
        <summary>Remodeling services, estimates and credentials</summary>
      {/* Facts already published on this site, nothing new: the DOPL-linked registration,
          the written scope, the warranty term and the kitchen planning-from figure. */}
      <ProofStrip
        items={[
          {
            label: "Registered",
            text: REGISTRATION_LINE,
            href: DOPL_LICENSE_SEARCH,
            linkTitle: "Idaho contractor registration 8381215",
            newTab: true,
          },
          { label: "Scope first", text: "Written scope before any price" },
          { label: "Warranty", text: "One-year workmanship warranty" },
          ...(KITCHEN_PLANNING_FROM
            ? [{ label: "Planning", text: `Kitchen remodels planning from ${KITCHEN_PLANNING_FROM}` }]
            : []),
        ]}
      />
      <ProjectPlanner brand="remodeling" />
      </details>
    </>
  );
}
