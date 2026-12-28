/** One editorial suggestion for a specific article or local planning question.
 * Keys and destinations are public site paths. Unlisted pages render no extra text. */
type Reading = { before: string; label: string; href: string; after: string };

export const projectReading: Readonly<Partial<Record<string, Reading>>> = {
  "/guides/boise-kitchen-remodeling-guide": {
    before: "Comparing kitchen remodel contractors? Give each one the same appliance list and mark any plumbing moves. Check the ",
    label: "kitchen remodeling scope", href: "/services/kitchen-remodel",
    after: " for cabinets, counters, flooring and finish work.",
  },
  "/guides/boise-home-addition-guide": {
    before: "When you ",
    label: "compare estimates for an addition", href: "/blog/how-to-compare-remodeling-estimates",
    after: ", look for the tie-in to the existing roof, exterior patching and floor transitions. Two bids for the same square footage can cover different work.",
  },
  "/guides/boise-remodeling-cost-guide": {
    before: "A ",
    label: "room addition", href: "/services/room-addition",
    after: " needs more than interior finishes. Separate foundation, roof and exterior work from the cost to furnish the new space.",
  },
  "/guides/choose-remodeling-contractor-boise": {
    before: "For a ",
    label: "kitchen remodel", href: "/services/kitchen-remodel",
    after: ", ask each contractor to mark which walls, appliance locations and utility connections will change. Compare the same plan before comparing totals.",
  },
  "/guides/nampa-remodeling-guide": {
    before: "If removing a wall won’t make enough room, compare the existing floor plan with a ",
    label: "room addition in Nampa", href: "/services/room-addition/nampa",
    after: ". Draw the same furniture in both layouts.",
  },
  "/guides/whole-home-remodeling-guide": {
    before: "If a new layout still leaves you short of a bedroom, compare the work inside the house with a ",
    label: "room addition", href: "/services/room-addition",
    after: ". Include the hallway and storage each option needs.",
  },
  "/blog/kitchen-remodel-cost-boise": {
    before: "Before comparing prices, separate the cabinets and finishes from work that moves a wall, sink or range. Use the ",
    label: "kitchen remodel scope", href: "/services/kitchen-remodel",
    after: " to check what each bid includes.",
  },
  "/blog/kitchen-remodel-timeline-boise": {
    before: "Planning a ",
    label: "kitchen remodel", href: "/services/kitchen-remodel",
    after: "? Ask which selections have to be final before cabinets are ordered and which dates depend on field measurements.",
  },
  "/blog/open-concept-kitchen-remodeling": {
    before: "When planning an ",
    label: "open kitchen remodel", href: "/services/kitchen-remodel",
    after: ", draw the main walking path through the room. Check whether it crosses the work area between the sink and range.",
  },
  "/blog/kitchen-layout-ideas-boise-homes": {
    before: "Bring two layouts to your ",
    label: "kitchen remodeling consultation", href: "/services/kitchen-remodel",
    after: ". Keep the appliances in place on one drawing so you can see what moving them adds to the scope.",
  },
  "/blog/small-kitchen-remodel-ideas-boise": {
    before: "For a ",
    label: "small kitchen remodel", href: "/services/kitchen-remodel",
    after: ", draw each appliance door fully open. Check that someone can still reach the sink and walk past the island.",
  },
  "/blog/garage-conversions": {
    before: "A spare room and a separate dwelling start with different questions. For a ",
    label: "garage conversion to an ADU", href: "/services/adu",
    after: ", sketch the entrance, bathroom and kitchen before comparing bids.",
  },
  "/blog/basement-finishing-boise": {
    before: "If someone will live downstairs independently, compare a finished basement with a ",
    label: "basement ADU conversion", href: "/services/adu",
    after: ". Discuss access and the property’s requirements before settling on a layout.",
  },
  "/blog/adu-cost-boise": {
    before: "If you only need another bedroom or office, compare your conversion budget with a ",
    label: "room addition", href: "/services/room-addition",
    after: " before including a separate kitchen and entrance.",
  },
  "/blog/how-to-compare-remodeling-estimates": {
    before: "Comparing ",
    label: "home addition contractors", href: "/services/room-addition",
    after: "? Ask each one to mark where the new foundation, roof and siding meet the existing house and who finishes those transitions.",
  },
  "/blog/why-remodeling-bids-vary": {
    before: "For ",
    label: "kitchen remodeling bids", href: "/services/kitchen-remodel",
    after: ", compare the cabinet and countertop quantities before the allowances. Two bids can use the same unit price and cover different amounts of work.",
  },
  "/blog/multigenerational-living-remodels": {
    before: "If family members want their own kitchen and entrance, compare a shared suite with an ",
    label: "attached ADU or conversion", href: "/services/adu",
    after: ". Start by mapping which spaces would stay shared.",
  },
  "/blog/luxury-remodel-cost-boise": {
    before: "When comparing ",
    label: "whole-home remodeling", href: "/services/whole-home-remodel",
    after: " budgets, separate custom millwork, stone and lighting from changes to the floor plan. That makes the cost of each design choice easier to see.",
  },
  "/areas/boise": {
    before: "Before you ",
    label: "choose a Boise remodeling contractor", href: "/guides/choose-remodeling-contractor-boise",
    after: ", ask each team to walk the same rooms and list what stays, what moves and what needs repair.",
  },
  "/areas/eagle": {
    before: "When you ",
    label: "compare remodeling estimates", href: "/blog/how-to-compare-remodeling-estimates",
    after: ", check whether both bids include the same island size, cabinet interiors and floor repairs. Ask each team to mark exclusions on the plan.",
  },
  "/areas/nampa": {
    before: "If opening the kitchen won’t give you enough room, sketch the table and chairs in both plans. Use the ",
    label: "home addition guide", href: "/guides/boise-home-addition-guide",
    after: " to check how an extension changes the roof and foundation work.",
  },
  "/areas/kuna": {
    before: "If both bathrooms need work, check the ",
    label: "bathroom remodel timeline", href: "/blog/how-long-does-a-bathroom-remodel-take",
    after: " with your contractor. Ask which dates leave you without a shower and whether the work can be staggered.",
  },
  "/areas/meridian": {
    before: "Use the ",
    label: "kitchen planning guide", href: "/guides/boise-kitchen-remodeling-guide",
    after: " to mark the sink, refrigerator and prep space you’ll need during construction. Agree on a temporary setup before demolition.",
  },
  "/areas/star": {
    before: "When weighing a ",
    label: "bedroom addition", href: "/blog/bedroom-additions",
    after: " against converting a spare room, draw the bed, closet and door swings in both plans. Check what storage each option leaves you.",
  },
  "/areas/middleton": {
    before: "Before phasing the work, use this ",
    label: "whole-home planning checklist", href: "/blog/whole-home-remodel-planning-checklist",
    after: " to flag flooring, trim and utility changes that cross room boundaries.",
  },
  "/areas/caldwell": {
    before: "Use the ",
    label: "bathroom layout guide", href: "/blog/bathroom-layout-planning-guide",
    after: " to check clearances at the vanity, door and shower. Compare a plan that keeps the drains in place with one that moves them.",
  },
};
