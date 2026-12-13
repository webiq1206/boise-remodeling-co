// A uniform scrim over every gallery photo allows a worst-case all-white bound.
// Check the actual computed foreground and overlay for every slide, with no network beyond localhost.
const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const origin='http://127.0.0.1:34865';
const samples=[];
(async()=>{
 const browser=await chromium.launch();
 try{
 for(const [width,height] of [[320,568],[390,844],[768,1024],[1440,900]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'});
   await page.route('**/*',r=>r.request().url().startsWith(origin+'/')&&r.request().method()==='GET'&&!r.request().url().includes('/api/')?r.continue():r.abort());
   await page.goto(origin,{waitUntil:'domcontentloaded'});
   await page.locator('.p5-rotation:not([hidden])').waitFor();
   await page.evaluate(()=>document.fonts.ready);
   for(let i=0;i<4;i++){
    const row=await page.evaluate(()=>{
      const scope=document.querySelector('.p5-cover'), get=s=>scope.querySelector(s);
      const style=getComputedStyle(get('.p5-slides'),'::after');
      const overlay=style.backgroundColor.match(/[\d.]+/g).map(Number);
      const rgba=v=>v.match(/[\d.]+/g).map(Number);
      function L([r,g,b]){const [x,y,z]=[r,g,b].map(c=>c/255<=.04045?c/3294.6:((c/255+.055)/1.055)**2.4);return .2126*x+.7152*y+.0722*z}
      const worst=overlay.slice(0,3).map(n=>n*overlay[3]+255*(1-overlay[3]));
      const metrics=['.p5-kicker','h1','h1 em','.p5-intro','.p5-actions a:first-child','.p5-actions a:last-child'].map(selector=>{
        const css=getComputedStyle(get(selector)),fore=L(rgba(css.color)),bg=rgba(css.backgroundColor),back=L(bg.length===4&&bg[3]===0?worst:bg);
        return [selector,(Math.max(fore,back)+.05)/(Math.min(fore,back)+.05),css.color];
      });
      return {src:get('img[data-active=true]').getAttribute('src'),metrics,overlay,paint:style.backgroundImage};
    });
    samples.push({width,height,...row});assert.equal(row.paint,'none');assert.equal(row.overlay.length,4);
    for(const [name,ratio] of row.metrics) assert.ok(ratio>=4.5,name+' '+ratio+' at '+width);
    await page.locator('.p5-rotation button[aria-label="Next image"]').click();
   }
   await page.close();
 }
 assert.equal(new Set(samples.map(x=>x.src)).size,4);
 }finally{await browser.close();fs.mkdirSync('test-results/hero-video',{recursive:true});fs.writeFileSync('test-results/hero-video/contrast.json',JSON.stringify(samples,null,2))}
})().catch(error=>{console.error(error);process.exitCode=1});
