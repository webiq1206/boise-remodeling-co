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
 const description=publishFoundingCopy(override?.description||meta.description||'')||undefined;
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
  ...(override?{title:{absolute:title},description}:{}),
  ...(icons?{icons}:{}),
  openGraph:{...meta.openGraph,...(shareUrl?{url:shareUrl}:{}),title,description,siteName:brand.name,images:[image]},
  twitter:{...meta.twitter,card:'summary_large_image',title,description,images:[BRAND_PAGE_IMAGE]},
 } as Metadata;
}
