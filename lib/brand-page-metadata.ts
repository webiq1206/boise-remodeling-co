import type {Metadata} from 'next';
import {publishFoundingCopy} from '../shared/publicClaims.ts';
import {p5High,p5Low,p5SpanHyphen} from '../shared/content/p5Figures.ts';
import {ESTIMATOR_BRAND as brand} from './p5/brand.ts';
import {publicPreviewPath} from '@/shared/foundingClaim';

const KITCHEN_SPAN_LOW=p5Low('kitchen-replace-medium','builder');
const KITCHEN_SPAN_HIGH=p5High('kitchen-replace-medium','luxury');
const KITCHEN_SPAN_HYPHEN=p5SpanHyphen('kitchen-replace-medium');

/** Branded sharing previews are the owner's preference. Product/article schema
 * retains its real subject image. Neither favicon nor preview display is guaranteed.
 * page-preview.png is the seal, whose lower arc reads EST 2020, so it is
 * withheld with the founding-year flag. */
export const BRAND_PAGE_IMAGE=`https://${brand.domain}${publicPreviewPath()}`;
export const BRAND_SEARCH_ICON=`https://${brand.domain}/brand/search-icon-96.png`;
type Copy={title:string;description:string};
const COPY:Record<string,Record<string,Copy>>={
 construction:{
  '/':{title:'Custom Home Builder in Boise, ID',description:'Build a custom or semi-custom home in Boise and the Treasure Valley. Explore design-build services, build-on-your-lot options and clear project budgets.'},
  '/services':{title:'Home Building & Design-Build Services',description:'Explore custom homes, semi-custom homes, additions and build-on-your-lot services across Boise and the Treasure Valley. Plan your project with our team.'},
  '/about':{title:'About Our Boise Home Building Team',description:'Learn how Boise Construction Co plans and manages Treasure Valley home builds, from lot evaluation and design through permits, construction and handover.'},
  '/contact':{title:'Contact a Boise Home Builder',description:'Discuss your new home, building lot or addition with Boise Construction Co. Call our team or request project guidance for Boise and the Treasure Valley.'},
  '/resources':{title:'Home Building Worksheets & Guides',description:'Download home-building budget worksheets and lot evaluation checklists. Compare Ada and Canyon County permit steps before planning your Idaho build.'},
  '/blog':{title:'Idaho Home Building Advice & Guides',description:'Read practical Idaho home-building guides on budgets, land, permits, design choices and construction timelines from the Boise Construction Co team.'}},
 remodeling:{
  "/areas":{title:"Treasure Valley Remodeling Areas",description:"Find remodeling services near you in Boise, Eagle, Meridian, Nampa and nearby Idaho communities. Explore kitchens, bathrooms and additions by city."},
  "/guides/boise-remodeling-cost-guide":{title:"Boise Remodeling Costs (2026)",description:"Compare Boise kitchen, bathroom, whole-home and addition remodeling budgets. Plan your scope, allowances and contingency, and see what changes the price."},
  "/blog/kitchen-remodel-cost-boise":{title:`Boise Kitchen Remodel Cost (2026): ${KITCHEN_SPAN_HYPHEN}`,description:`See 2026 Boise kitchen remodel costs from ${KITCHEN_SPAN_LOW} to ${KITCHEN_SPAN_HIGH}, timelines, and what drives scope. Try our instant estimate or book a free in-home visit.`},
  "/blog/bathroom-remodel-cost-boise":{title:"Boise Bathroom Remodel Costs (2026)",description:"Compare Boise bathroom remodel costs for showers, tile, vanities and layout changes. Review planning ranges, cost drivers and questions to ask before starting."},
  "/blog/home-addition-cost-boise":{title:"Boise Home Addition Costs (2026)",description:"Plan a Boise home addition with cost ranges for bedrooms, suites and second stories. Review structural work, permits, site conditions and budget allowances."},
  "/blog/adu-cost-boise":{title:"ADU conversion costs in Boise (2026)",description:"Compare Boise ADU conversion costs for garage, basement and attached units. Review plumbing, finish levels and permits. Detached ADUs: Boise Construction Co."},
  '/':{title:'Boise Remodeling Contractor | Kitchen, Bath & Whole-Home',description:'Kitchen, bathroom, addition, and whole-home remodeling across Boise, Eagle, and Meridian. See an instant estimate and get a written scope before work.'},
  '/areas/eagle':{title:'Eagle Home Remodeling | Kitchen, Bath & Additions',description:'Eagle, ID remodeling contractor for Banbury, Floating Feather, and nearby neighborhoods. Get an instant estimate and a written scope before work starts.'},
  '/areas/kuna':{title:'Kuna Home Remodeling | Kitchen, Bath & Additions',description:'Kuna, ID remodeling contractor for Crimson Point, Black Cat, and Indian Creek homes. Start with an instant estimate and a written scope before work starts.'},
  '/areas/meridian':{title:'Meridian Home Remodeling | Kitchen, Bath & Additions',description:'Meridian, ID remodeling for Lochsa Falls, Tuscany, Paramount, and Meridian Ranch homes. Start with an instant estimate and a written scope before work.'},
  '/areas/boise':{title:'Boise Home Remodeling | Kitchen, Bath & Additions',description:'Boise, ID remodeling contractor for North End, Bench, Downtown, and East End homes. Start with an instant estimate and a written scope before work starts.'},
  '/services':{title:'Kitchen, Bath & Home Remodeling',description:'Explore kitchen, bathroom and whole-home remodeling, additions and ADUs in Boise and the Treasure Valley. See the scope of our design-build services.'},
  '/about':{title:'Design-build remodeler since 2020',description:'Design-build remodeler founded in 2020 and part of P5. Kitchen, bathroom. Free in-home visit, written scope, workmanship guarantee, Ada and Canyon permitting.'},
  '/contact':{title:'Contact Our Boise Remodeling Team',description:'Discuss your kitchen, bathroom or whole-home renovation with Boise Remodeling Co. Call our team or request a consultation for your Treasure Valley project.'}},
 handyman:{
  '/':{title:'Handyman & Home Repairs in Boise, ID',description:'Get help with repairs, installations and home maintenance in Boise and the Treasure Valley. Describe your project or send a repair list for an estimate.'},
  '/services':{title:'Handyman Repair & Installation Services',description:'Explore drywall repair, painting, carpentry, mounting and maintenance services in Boise and the Treasure Valley. Send your repair list to our local team.'},
  '/about':{title:'About Our Boise Handyman Team',description:'Learn how Boise Handyman Co handles Treasure Valley home repairs and installations, with clear project scopes, scheduling and attention to small jobs.'},
  '/contact':{title:'Contact a Boise Handyman',description:'Contact Boise Handyman Co about your repair list, installation or maintenance project. Call our team or send your scope for a Treasure Valley estimate.'}},
 cabinet:{
  '/':{title:'Kitchen Cabinets & Vanities in Boise',description:'Explore kitchen cabinets, bathroom vanities and built-in storage for Boise and the Treasure Valley. Review finishes, design options and installation.'},
  '/about':{title:'About Our Boise Cabinet Team',description:'Learn how Boise Cabinet Co helps Treasure Valley homeowners and contractors with cabinet layouts, finish selections, supply and installation planning.'},
  '/contact':{title:'Contact Our Boise Cabinet Team',description:'Discuss cabinet layouts, finishes, supply or installation with Boise Cabinet Co. Call our team or request help with your Treasure Valley cabinet project.'},
  '/resources':{title:'Cabinet Planning Worksheets & Guides',description:'Plan your cabinetry with budget worksheets, kitchen and bath checklists, and local permit guidance from Boise Cabinet Co in Idaho’s Treasure Valley.'}},
 p5:{
  '/':{title:'Boise Home Construction, Remodeling & Repairs',description:'Find the P5 Home Co team for new construction, remodeling, home repairs or cabinets in Boise and the Treasure Valley. Compare services and plan your project.'},
  '/quote':{title:'Get a Home Project Estimate in Boise',description:'Describe your remodel, new home, cabinet or repair project and attach plans or a scope. Start your Treasure Valley estimate with the right P5 Home Co team.'},
  '/sitemap':{title:'P5 Home Co Pages & Company Directory',description:'Find P5 Home Co pages, project estimate forms and links to our Boise construction, remodeling, handyman and cabinet companies in Idaho’s Treasure Valley.'}}
};
// These pages previously clipped the end of a sentence while fitting the
// description to a fixed character budget. Keep each summary specific to
// its page, without overriding article titles, schema or visible excerpts.
export const EDITORIAL_DESCRIPTIONS: Readonly<Record<string, string>> = {
  "/guides/hidden-springs-remodeling-guide": "Planning a remodel in Hidden Springs? See how HOA design review can affect an addition and which kitchen and bath updates suit local homes.",
  "/blog/category/remodeling-costs": "What will your Boise remodel cost? Compare planning ranges for kitchens, baths and additions, then see how allowances and contingencies affect the budget.",
  "/blog/category/kitchen-remodeling": "Plan a Boise kitchen remodel with guides to island clearances, small kitchens, countertop materials and the time between design and installation.",
  "/blog/category/bathroom-remodeling": "Compare bathroom layouts and shower options for your Boise home. Find ideas for small spaces, aging in place and working around one bathroom.",
  "/blog/category/home-additions": "Should you build up, add on or convert space you already have? Compare Boise projects from garage conversions to second stories and primary suites.",
  "/blog/category/whole-home-remodeling": "Remodel in stages or tackle the whole house at once? Compare timelines, plan where to live during construction and weigh the cost of moving in Boise.",
  "/blog/category/contractor-selection": "Choosing a Boise remodeler? Compare estimates line by line, spot gaps in the scope and ask how the contractor handles changes before you sign.",
  "/blog/category/remodeling-process": "What happens between a first visit and a final walkthrough? Plan a Boise remodel with guides to permits, material choices and construction schedules.",
  "/blog/category/remodeling-roi": "Weigh the resale value and everyday benefits of Boise remodeling projects, from kitchen and bath updates to new siding and better insulation.",
  "/blog/category/outdoor-living": "Plan an outdoor kitchen, deck or covered patio in Boise. Compare layouts, shade, materials and ways to make the space work through changing seasons.",
  "/blog/whole-home-remodel-cost-boise": "How much does a whole-home remodel cost in Boise? See where the budget goes, what can raise the price and when it makes sense to split the work into phases.",
  "/blog/remodel-cost-per-square-foot-boise": "Two Boise houses can have the same floor plan and very different remodeling costs. See when a price per square foot helps and what it can miss.",
  "/blog/how-to-budget-remodel-boise": "Build a budget for your Boise remodel. Follow a sample project from the construction estimate through design fees, contingency and financing.",
  "/blog/luxury-remodel-cost-boise": "What drives the cost of a high-end remodel in Boise or Eagle? Compare kitchen, primary suite and whole-home budgets and the finishes behind each one.",
  "/blog/questions-to-ask-remodeling-contractor": "Who will run your remodel, and what happens if the scope changes? Take these questions about scheduling, allowances and warranties to contractor interviews.",
  "/blog/remodeling-contractor-red-flags": "Before hiring a Boise remodeler, look for 12 warning signs, including pressure to sign, vague estimates and requests for a large deposit.",
  "/blog/design-build-vs-general-contractor": "Compare design-build with hiring a general contractor for a Boise remodel. See who coordinates plans, prices the work and handles changes.",
  "/blog/how-to-compare-remodeling-estimates": "Do both bids include the same work? Compare remodeling estimates line by line, check allowances and identify costs left out of the total.",
  "/blog/why-remodeling-bids-vary": "Why are two bids for the same Boise remodel so far apart? Check how each contractor priced materials, labor, permits and unexpected work.",
  "/blog/fixed-price-vs-cost-plus": "Who pays if a remodel goes over budget? Compare fixed-price and cost-plus contracts, how each handles changes and what to ask before signing.",
  "/blog/kitchen-remodel-timeline-boise": "How long will your Boise kitchen remodel take? Follow a sample week-by-week schedule and see how cabinet orders and permits affect demolition day.",
  "/blog/kitchen-layout-ideas-boise-homes": "Compare galley, L-shaped and U-shaped kitchens for Boise homes. See how an island or peninsula changes prep space and the path between appliances.",
  "/blog/quartz-vs-quartzite-countertops": "Quartz and quartzite look similar but need different care. Compare heat resistance, sealing, scratches and cost before choosing a countertop.",
  "/blog/kitchen-island-design-guide": "Will an island fit your kitchen? Plan for clear walkways, open appliances, seating and storage, then decide whether a peninsula would work better.",
  "/blog/small-kitchen-remodel-ideas-boise": "Make a small Boise kitchen easier to use. Compare compact appliances, peninsula layouts, cabinet storage and lighting before opening a wall.",
  "/blog/open-concept-kitchen-remodeling": "Thinking of opening up your Boise kitchen? See how beams, utilities inside the wall and ventilation can change the scope and cost of the remodel.",
  "/blog/small-bathroom-remodel-ideas": "Find room for storage in a small bathroom without crowding the floor. Compare floating vanities, shower layouts, mirrors and lighting.",
  "/blog/aging-in-place-bathroom-design": "Plan a bathroom for aging in place. Compare curbless showers, grab bars, doorway widths and lighting with everyday access in mind.",
  "/blog/luxury-bathroom-features": "Would you use a soaking tub every day or prefer a larger shower? Compare heated floors, double vanities and other upgrades for a primary bath.",
  "/blog/bathroom-layout-planning-guide": "Before moving a bathroom wall or drain, map out door swings, fixture clearances and storage. See how plumbing locations affect the budget.",
  "/blog/how-long-does-a-bathroom-remodel-take": "How long will your bathroom be out of use? Follow a Boise remodel week by week, from ordering materials to setting tile and waiting for it to cure.",
  "/blog/garage-conversions": "Can your Boise garage become living space? Review conversion costs, permits, egress, heating and insulation, plus what to do about lost storage.",
  "/blog/basement-finishing-boise": "Planning to finish a Boise basement? Check ceiling height, moisture and bedroom egress early, then weigh layout options and likely costs.",
  "/blog/primary-suite-additions": "Compare a ground-floor primary suite with a second-story addition in Boise. See how the bathroom, closet and connection to the house affect cost.",
  "/blog/second-story-additions": "Is a full or partial second story a better fit for your Boise home? See how the existing structure, roof and staircase shape the cost and layout.",
  "/blog/bedroom-additions": "Need another bedroom in your Boise home? Compare a bump-out with a full addition and plan for egress, closet space and the cost of building out.",
  "/blog/multigenerational-living-remodels": "Compare an in-law suite with an ADU in Boise. Consider privacy, entrances, accessibility and what to ask about adding a second kitchen.",
  "/blog/home-addition-timeline-guide": "How long does a Boise home addition take? Follow the work from design and permits through construction and see what can delay the schedule.",
  "/blog/whole-home-remodel-timeline": "Estimate how long a whole-home remodel could take in Boise. Compare working in phases with moving out and renovating the entire house at once.",
  "/blog/remodeling-vs-moving": "Would your Boise home still work with a new layout or an addition? Compare renovation and moving costs, location and disruption before you decide.",
  "/blog/living-through-a-remodel": "Staying home during a remodel? Set up a temporary kitchen, prepare for utility shutoffs and plan how to keep dust away from kids, pets and belongings.",
  "/blog/remodeling-mistakes-to-avoid": "Avoid costly remodeling mistakes by planning for unexpected work, comparing contractor bids and choosing finishes before construction starts.",
  "/blog/whole-home-remodel-planning-checklist": "Use this whole-home remodel checklist to set priorities, budget for surprises, choose a contractor and prepare your Boise home for construction.",
  "/blog/consultation-process-remodeling": "What happens at an in-home remodeling consultation? See what to bring, what the contractor will check and which questions to ask during the visit.",
  "/blog/material-selection-guide": "Choosing finishes for a remodel? Compare durability and cost, coordinate samples and check delivery times before finalizing your materials.",
  "/blog/boise-permit-guide": "Planning a remodel in Boise? Find out which permit questions to ask, who handles applications and how review time can affect construction.",
  "/blog/kitchen-remodel-roi": "Which kitchen updates could help your Boise home sell? Compare midrange and luxury remodels and weigh resale value against how you use the room.",
  "/blog/bathroom-remodel-roi": "Would a new bathroom add more value than updating the one you have? Compare Boise remodeling options, resale potential and daily use.",
  "/blog/energy-efficiency-roi": "Compare insulation, air sealing, windows and HVAC upgrades for a Boise remodel. Weigh comfort, potential energy savings and payback time.",
  "/blog/exterior-remodeling-roi": "Compare exterior updates for a Boise home, from paint and siding to garage doors and landscaping. Weigh curb appeal, upkeep and resale value.",
  "/blog/outdoor-kitchens-boise": "Plan a Boise outdoor kitchen around the way you cook. Compare appliances, counter layouts, utility connections and materials for Idaho winters.",
  "/blog/covered-patios-boise": "Compare attached and freestanding patio covers in Boise. Review roof styles, shade, snow loads, permit questions and costs before choosing a design.",
};

function titleText(meta:Metadata):string{
 const value=meta.title;
 return typeof value==='string'?value:value&&'absolute' in value?value.absolute||brand.name:value&&'default' in value?value.default||brand.name:brand.name;
}
function pagePath(meta:Metadata,hint?:string):string{
 const canonical=meta.alternates?.canonical;
 const value=typeof canonical==='string'?canonical:canonical instanceof URL?canonical.toString():canonical&&typeof canonical==='object'&&'url' in canonical?String(canonical.url):'';
 if(value){try{return new URL(value,`https://${brand.domain}`).pathname.replace(/\/$/,'')||'/';}catch{}}
 return hint&&!hint.includes('[')&&hint!=='__layout__'?(hint.replace(/\/$/,'')||'/'):'';
}
/** Signed-off Week-1 titles already fit the 60-character rendered budget, so
 * they are published as written. Other authored titles still take the brand suffix. */
const ABSOLUTE_OVERRIDE_PATHS=new Set([
 '/','/blog/kitchen-remodel-cost-boise','/areas/eagle','/areas/kuna','/areas/meridian','/areas/boise',
]);
export function withBrandPageMetadata(meta:Metadata,routeHint?:string):Metadata{
 const path=pagePath(meta,routeHint);
 const override=routeHint==='__layout__'?undefined:COPY[brand.id]?.[path];
 const original=publishFoundingCopy(titleText(meta));
 const title=override?(ABSOLUTE_OVERRIDE_PATHS.has(path)?publishFoundingCopy(override.title):`${publishFoundingCopy(override.title)} | ${brand.name}`):original.includes(brand.name)?original:`${original} | ${brand.name}`;
 const editorial = routeHint !== '__layout__' && brand.id === 'remodeling'
   ? EDITORIAL_DESCRIPTIONS[path] : undefined;
 const description=publishFoundingCopy(override?.description||editorial||meta.description||'')||undefined;
 // Keep preview cards on the public page URL even for campaign and calculator variants.
 const stablePath=routeHint==="__layout__"?"":pagePath(meta,routeHint);
 const shareUrl=stablePath.startsWith("/")&&!stablePath.startsWith("//")&&!/[?#\\[\]]/.test(stablePath)
   ?new URL(stablePath, "https://"+brand.domain).href:undefined;
 const image={url:BRAND_PAGE_IMAGE,width:1200,height:630,alt:brand.name};
 const originUrl='https://'+brand.domain+'/';
 const icons:Metadata['icons']=routeHint==='__layout__'?{
  icon:[
   {url:BRAND_SEARCH_ICON+'?v=p5-white-1',sizes:'96x96',type:'image/png'},
   {url:originUrl+'favicon-16.png?v=p5-white-1',sizes:'16x16',type:'image/png'},
   {url:originUrl+'favicon-32.png?v=p5-white-1',sizes:'32x32',type:'image/png'},
   {url:originUrl+'favicon.svg?v=p5-white-1',sizes:'any',type:'image/svg+xml'},
  ],
  apple:[{url:originUrl+'brand/search-icon-180.png?v=p5-white-1',sizes:'180x180',type:'image/png'}],
  shortcut:originUrl+'favicon.ico?v=p5-white-1',
 }:meta.icons;
 return {
  ...meta,
  ...(override?{title:{absolute:title}}:{}),
  ...(override||editorial?{description}:{}),
  ...(icons?{icons}:{}),
  openGraph:{...meta.openGraph,...(shareUrl?{url:shareUrl}:{}),title,description,siteName:brand.name,images:[image]},
  twitter:{...meta.twitter,card:'summary_large_image',title,description,images:[BRAND_PAGE_IMAGE]},
 } as Metadata;
}
