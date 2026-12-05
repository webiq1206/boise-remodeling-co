import {ESTIMATE_FAMILY_PS,estimatePostscriptHtml,scheduleBlockHtml,scheduleBlockText} from './scheduleEmail.ts';
/**
 * Brand-owned. What this site adds to the document estimator customer emails.
 * The shared estimateEmail.ts and intakeEmail.ts read it; the type must match p5-home-co lib/p5/brandEmail.ts.
 */
export interface BrandEmailBlock {html:string;text:string}
export interface BrandEmail {
  greeting?:(firstName:string)=>string;
  estimateAction?:(input:{link:string;accent:string})=>BrandEmailBlock|null;
  estimatePostscript?:(input:{color:string})=>BrandEmailBlock|null;
  requestSchedule?:(input:{accent:string})=>BrandEmailBlock|null;
}

const secondary=(link:string)=>link?{href:link,label:'View or update your estimate online'}:undefined;
export const BRAND_EMAIL:BrandEmail={
  greeting:first=>`Hey ${first},`,
  // Schedule now leads. The saved-estimate link stays, as the quieter action.
  estimateAction:({link,accent})=>({html:scheduleBlockHtml({kind:'estimate',accent,secondary:secondary(link)}),text:scheduleBlockText({kind:'estimate',secondary:secondary(link)})}),
  // The P.S. closes the letter (scheduleEmail.ts owns the words).
  estimatePostscript:({color})=>({html:estimatePostscriptHtml({color:color||undefined,fontSize:15}),text:ESTIMATE_FAMILY_PS}),
  requestSchedule:({accent})=>({html:scheduleBlockHtml({kind:'request',intent:'walkthrough',accent}),text:scheduleBlockText({kind:'request',intent:'walkthrough',accent})}),
};
