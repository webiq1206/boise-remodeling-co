// The homepage now uses a four-image gallery. Exercise actual motion, keyboard,
// responsive cropping, scrolling, focus and static fallback on the isolated app.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const fs=require('node:fs');
const base='http://127.0.0.1:34865';
const path='test-results/hero-video';
const results=[];
const viewports=[[320,568],[360,640],[390,844],[430,932],[640,900],[768,1024],[1024,768],[1280,720],[1440,900],[1920,1080],[844,390]];
async function verify(engine,dims){
 const browser=await engine.launch();
 try{
 for(const [width,height] of dims){
 const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'});
 await ctx.route('**/*',r=>{let url=new URL(r.request().url());return url.origin===base&&r.request().method()==='GET'&&!url.pathname.startsWith('/api/')?r.continue():r.abort()});
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(12000);
 const res=await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:120000});assert.equal(res.status(),200);
 await page.locator('.p5-rotation:not([hidden])').waitFor();
 await page.evaluate(()=>document.fonts.ready);
 await page.locator('.p5-slides img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
 const metrics=await page.evaluate(()=>{
   const c=document.querySelector('.p5-cover'),a=c.querySelector('[data-hero-cta]'),b=c.getBoundingClientRect(),r=a.getBoundingClientRect();
   const images=[...c.querySelectorAll('img')];const bar=document.querySelector('[data-family-bar]');
   const floor=bar?.dataset.state==='visible'&&bar.offsetHeight?bar.getBoundingClientRect().top:innerHeight;
   return {overflow:document.documentElement.scrollWidth-innerWidth,heading:document.querySelectorAll('h1').length,
    full:images.every(i=>i.naturalWidth>0&&Math.abs(i.offsetWidth-b.width)<=1&&Math.abs(i.offsetHeight-b.height)<=1&&getComputedStyle(i).objectFit==='cover'),
    slides:images.length,cta:a.getAttribute('href'),ctaBottom:r.bottom,floor,
    hit:a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),buttons:[...c.querySelectorAll('button')].map(el=>el.offsetHeight)};
 });
 results.push({width,height,engine:engine.name(),metrics});
 const label=engine.name()+'-'+width+'x'+height;
 await page.screenshot({path:path+'/'+label+'.jpg',quality:80});
 assert.ok(metrics.overflow<=1,label);assert.equal(metrics.slides,4);assert.equal(metrics.heading,1);
 assert.ok(metrics.full,label);assert.ok(metrics.buttons.every(h=>h>=44),label);
 assert.equal(metrics.cta,'/instant-estimate');
 if(height>=568){assert.ok(metrics.ctaBottom<=metrics.floor+1,label+JSON.stringify(metrics));assert.ok(metrics.hit,label)}
 const get=n=>page.getByRole('button',{name:n,exact:true});
 const active=()=>page.locator('.p5-slides img[data-active="true"]').getAttribute('src');
 const first=await active();
 await get('Next image').click();assert.notEqual(await active(),first);
 await get('Previous image').click();assert.equal(await active(),first);
 await get('Next image').press('ArrowLeft');assert.notEqual(await active(),first);
 await get('Next image').press('ArrowRight');assert.equal(await active(),first);
 await get('Play slideshow').click();await get('Pause slideshow').click();
 if(width===390){
   await page.mouse.move(1,1);
   await page.emulateMedia({reducedMotion:'no-preference'});
   await page.waitForFunction(src=>document.querySelector('.p5-slides img[data-active="true"]').getAttribute('src')!==src,first,{timeout:15000});
   await get('Pause slideshow').click();
   await page.locator('.p5-cover a[href="#studio"]').click();
   await page.locator('.p5-study[data-active="true"] #studio').waitFor();
   const planner=page.locator('.p5-study .workbench');
   await planner.scrollIntoViewIfNeeded();
   await page.locator('[data-family-bar][data-state="hidden"]').waitFor({state:'attached'});
   const options=planner.locator('[data-space],[data-set="Style"]');
   assert.ok(await options.count() >= 3);
   for(const option of await options.all()){
     await option.click();
     assert.equal(await option.getAttribute('aria-pressed'),'true');
   }
   // One planner owns every choice and its estimate, including optional scope.
   assert.equal(await page.locator('#planning').count(),1);
   assert.equal(await page.locator('details.p5-extra .p5-planner').count(),0);
   const action=planner.locator('[data-start]');
   assert.equal(await action.count(),1);
   if(await planner.locator('[data-space]').count()){
     for(const [room,project] of ['kitchen-remodel','bathroom-remodel','whole-home','addition'].entries()){
       await planner.locator('[data-space="'+room+'"]').click();
       assert.equal(await action.getAttribute('data-start'),project);
       assert.equal(await planner.locator('#scope-options').isVisible(),room<2);
     }
     await planner.locator('[data-space="1"]').click();
     await planner.locator('#scope-options summary').click();
     await planner.locator('#bathroom-scope').selectOption('3');
     assert.match(decodeURIComponent(await page.locator('.study-plan a').getAttribute('href')),/relocate/);
   }else{
     await planner.locator('#sqft').selectOption('2400');
     await planner.locator('#scope-options summary').click();
     await planner.locator('#lot-status').selectOption('1');
     assert.equal(await action.getAttribute('data-start'),'custom-home');
     assert.match(decodeURIComponent(await page.locator('.study-plan a').getAttribute('href')),/2400/);
   }
   await page.locator('.study-plan [data-brief]').click();
   await page.locator('#brief[open] .plan-data').waitFor();
   assert.match(await page.locator('#brief .plan-data').innerText(),/Move fixtures|Lot selected/);
   await page.keyboard.press('Escape');
 }
 assert.deepEqual(errors,[]);await ctx.close();
 }
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
 await nojs.route('**/*',route=>route.request().url().startsWith(base+'/')&&route.request().method()==='GET'&&!route.request().url().includes('/api/')?route.continue():route.abort());
 const n=await nojs.newPage();await n.goto(base,{waitUntil:'domcontentloaded'});
 assert.ok(await n.locator('.p5-cover h1').isVisible());
 assert.equal(await n.locator('.p5-cover [data-hero-cta]').getAttribute('href'),'/instant-estimate');
 assert.ok(await n.locator('.p5-slides img[data-active=true]').isVisible());
 assert.equal(await n.locator('.p5-rotation').isVisible(),false);
 await nojs.close();
 } finally {await browser.close()}
}
fs.mkdirSync(path,{recursive:true});
(async()=>{await verify(chromium,viewports);if(process.env.HERO_TEST_WEBKIT==='1')await verify(webkit,[[390,844],[1280,720]])})()
 .catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{fs.writeFileSync(path+'/gallery.json',JSON.stringify(results,null,2));console.log(results.length+' responsive gallery checks')});
