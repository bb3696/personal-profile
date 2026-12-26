const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require(process.env.ATLAS_PLAYWRIGHT || 'playwright');
const output = path.resolve(process.argv[2] || '../portfolio-evidence/final-qa');
const fixtures = { visitedStates: '["06",41,2,15,11]', visited_Acadia: 'true', 'visited_Yosemite': 'true', visited_Arches: 'false' };
const profiles=[[1440,960],[1920,1080],[768,1024],[390,844],[375,812]];
const routes=['/','/projects','/parks','/usmap'];
const origins = new Set();
function local(url) { return origins.has(new URL(url).origin); }
const id=(r)=>r.substring(1)||'home';
const origin=process.env.ATLAS_ORIGIN||'http://127.0.0.1:4293';
origins.add(origin);
const server=process.env.ATLAS_ORIGIN ? null : spawn(process.execPath,[path.join(__dirname,'static.cjs')],{env:{...process.env,ATLAS_PORT:'4293'},stdio:'ignore'});
async function screenshot(p,name,fullPage=false) {await p.screenshot({path:path.join(output,name+'.png'),animations:'disabled',fullPage});}
async function waitForServer(){for(let i=0;i<70;i++){try{if((await fetch(origin)).ok)return;}catch{} await new Promise(r=>setTimeout(r,150))}throw Error('Preview unavailable');}
async function navigate(p,route){const response=await p.goto(origin+route,{waitUntil:'networkidle'});assert.equal(response.status(),200); await p.getByRole('heading',{level:1}).waitFor(); await p.evaluate(()=>document.fonts.ready);}
async function quality(p){
  return p.evaluate(async()=>{
    const metrics=performance.getEntriesByType('navigation')[0];
    const images=[...document.images];
    await Promise.allSettled(images.map(i=>{i.loading='eager';return i.decode()}));
    return {width:document.documentElement.clientWidth,over:document.documentElement.scrollWidth-document.documentElement.clientWidth, broken:images.filter(i=>!i.naturalWidth).map(i=>i.src),cls:window.__qaCLS||0,requests:performance.getEntriesByType('resource').length,routeMs:Math.round(metrics.duration),title:document.title,h1:document.querySelector('h1')?.textContent};
  });
}
async function init(b,profile,seed=false){
  const [width,height]=profile;
  const context=await b.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:width<500,isMobile:width<500,reducedMotion:'reduce',acceptDownloads:true});
  await context.addInitScript(({seed,origin,fixtures})=>{
    if(location.origin===origin&&seed&&!sessionStorage.getItem('atlas-test-fixture')){
      Object.entries(fixtures).forEach(([k,v])=>localStorage.setItem(k,v));sessionStorage.setItem('atlas-test-fixture','1');
    }
    try{new PerformanceObserver(l=>l.getEntries().filter(e=>!e.hadRecentInput).forEach(e=>{window.__qaCLS=(window.__qaCLS||0)+e.value})).observe({type:'layout-shift',buffered:true});}catch{}
  },{seed,origin,fixtures});
  return context;
}
function watch(p){
 const errors=[]; const external=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 p.on('request',r=>{if(/^https?:/.test(r.url())&&!local(r.url()))external.push(r.url())});return {errors,external};
}
async function download(p,button){
  const promise=p.waitForEvent('download',{timeout:18000});
  await button.click();
  const d=await promise;
  assert.match(d.suggestedFilename(),/\.png$/i);
  assert.equal(await d.failure(),null);
  const f=await fs.readFile(await d.path());
  assert.ok(f.length>10000);
  assert.equal(f.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.deepEqual([f.readUInt32BE(16), f.readUInt32BE(20)], [2880, 3600]);
}
async function interaction(p,width){
  const mobile=width<500;
  let results=[];
  await navigate(p,'/#travel-log');
  assert.equal(await p.locator('a[href="/parks"]').count(),1);
  assert.equal(await p.locator('a[href="/usmap"]').count(),1);
  await p.locator('a[href="/parks"]').click();
  await p.waitForURL('**/parks');
  await p.getByRole('heading',{name:/national parks/i,level:1}).waitFor();
  assert.equal(await p.locator('.passport-counter strong').textContent(),'2');
  assert.equal(await p.locator('.park-map-point').count(),64);
  const activePark=p.locator('.park-map-point[tabindex="0"]');
  await activePark.focus();
  await p.keyboard.press('ArrowRight');
  const focusedPark=await p.locator('.park-map-point:focus').getAttribute('aria-label');
  await p.keyboard.press('Enter');
  assert.ok(focusedPark.startsWith((await p.locator('#park-dossier-title').textContent()) + ','));
  const zoom=p.getByRole('button',{name:'Zoom in'});
  await zoom.click();
  assert.match(await p.locator('.park-map-world').getAttribute('style'),/matrix\(1.6,/);
  await p.getByRole('button',{name:'Reset map view'}).click();
  const search=p.getByRole('searchbox');
  await search.fill('american samoa');
  assert.equal(await p.locator('.park-map-point').count(),1);
  assert.equal(await p.locator('#park-dossier-title').textContent(),'American Samoa');
  const log=p.getByRole('button',{name:'Log a visit'});
  if(mobile)await log.tap();else{await log.focus();await p.keyboard.press('Enter');}
  assert.equal(await p.evaluate(()=>localStorage.getItem('visited_American Samoa')),'true');
  await p.reload({waitUntil:'networkidle'});
  assert.equal(await p.locator('.passport-counter strong').textContent(),'3');
  await p.getByRole('searchbox').fill('no-park-with-this-name');
  assert.equal(await p.locator('.park-map-point').count(),0);
  await p.getByRole('button',{name:'Reset filters'}).click();
  assert.equal(await p.locator('.park-map-point').count(),64);
  await p.locator('.park-dossier').scrollIntoViewIfNeeded();
  await screenshot(p,'flow-parks-detail-'+width);
  assert.deepEqual(await p.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(fixtures)),fixtures);
  if(width===1440) await download(p,p.getByRole('button',{name:'Export PNG'}));
  results.push('parks route, synthetic legacy keys, map/query sync, no matches, keyboard/touch logging, reload'+(width===1440?', PNG':''));
  await navigate(p,'/usmap');
  assert.ok(await p.locator('.states-coverage').getAttribute('aria-label').then(s=>s.startsWith('4 of 50')),await p.locator('.states-coverage').getAttribute('aria-label'));
  assert.equal(await p.locator('.states-shape').count(),51);
  const selectedState=p.locator('.states-shape[tabindex="0"]');
  await selectedState.focus();
  await p.keyboard.press('ArrowRight');
  const focusedState=await p.locator('.states-shape:focus').getAttribute('aria-label');
  await p.keyboard.press('Enter');
  assert.ok(focusedState.includes(await p.locator('#state-selection-title').textContent()));
  await p.getByRole('searchbox').fill('Alaska');
  assert.equal(await p.locator('#state-selection-title').textContent(),'Alaska');
  await p.getByRole('searchbox').fill('Hawaii');
  assert.equal(await p.locator('#state-selection-title').textContent(),'Hawaii');
  await p.getByRole('searchbox').fill('Arkansas');
  assert.equal(await p.locator('#state-selection-title').textContent(),'Arkansas');
  const mark=p.getByRole('button',{name:'Mark as visited'});
  if(mobile)await mark.tap();else {await mark.focus();await p.keyboard.press('Enter');}
  assert.ok(await p.locator('.states-coverage').getAttribute('aria-label').then(s=>s.startsWith('5 of 50')));
  await p.reload({waitUntil:'networkidle'});
  assert.ok(await p.locator('.states-coverage').getAttribute('aria-label').then(s=>s.startsWith('5 of 50')));
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('visitedStates')));
  JSON.parse(fixtures.visitedStates).forEach(v=>assert.ok(saved.includes(v),JSON.stringify(saved)));
  await p.locator('.states-regions').getByRole('button',{name:/Northeast/}).click();
  assert.match(await p.locator('.states-filter-summary').textContent(),/Northeast/);
  await p.getByRole('button',{name:'Clear region filter'}).click();
  await p.getByRole('searchbox').fill('Hawaii');
  await p.locator('.states-details').scrollIntoViewIfNeeded();
  await screenshot(p,'flow-usmap-detail-'+width);
  if(width===1440){
    await download(p,p.getByRole('button',{name:'Export PNG',exact:true}));
  }
  results.push('states route, legacy mixed IDs + DC, Alaska/Hawaii, keyboard/touch logging, persistence, regions'+(width===1440?', PNG':''));
  return results;
}
(async()=>{
 await fs.mkdir(output,{recursive:true});
 await waitForServer();
 const report=[];
 try{
 for(const profile of profiles.filter(([w])=>!process.env.ATLAS_WIDTH||Number(process.env.ATLAS_WIDTH)===w)){
   const [width]=profile;
   const b=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote']});
   try{
    const c=await init(b,profile);
    const p=await c.newPage();
    for(const route of routes){
      const problems=watch(p);
      const result={route,width};
      try{
        await navigate(p,route);
        await screenshot(p,'after-'+id(route)+'-'+width);
        if(route==='/parks'||route==='/usmap'){
          await p.locator(route==='/parks'?'.parks-atlas-spread':'.states-chart').scrollIntoViewIfNeeded();
          await screenshot(p,'after-'+id(route)+'-map-'+width);
        }
        result.metrics=await quality(p);
        result.issues={errors:[...problems.errors],external:[...problems.external]};
        assert.equal(result.metrics.over,0);
        assert.deepEqual(result.metrics.broken,[]);
        assert.deepEqual(problems.errors,[]);
        assert.deepEqual(problems.external,[]);
        if(route==='/parks'||route==='/usmap'){
          assert.equal(await p.evaluate(()=>localStorage.length),0,'Initial editorial preview must not write a log.');
        }
      }catch(e){result.failure=e.message;}
      report.push(result);console.log(JSON.stringify(result));
    }
    // Fresh browser instances prevent Linux headless shell's single-process context limitations.
   }finally{await b.close();}
   if(width===1440||width===390){
    const b=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote']});
    try{
      const p=await (await init(b,profile,true)).newPage();p.setDefaultTimeout(9000);
      const problems=watch(p); const result={width,mode:'interactions'};
      try{result.flows=await interaction(p,width);assert.deepEqual(problems.errors,[]);assert.deepEqual(problems.external,[]);}catch(e){result.failure=e.stack;await screenshot(p,'failed-flow-'+width).catch(()=>{});}
      report.push(result);console.log(JSON.stringify(result));
    }finally{await b.close();}
   }
 }
 await fs.writeFile(path.join(output,'results.json'),JSON.stringify(report,null,2)+'\n');
 if(report.some(r=>r.failure))process.exitCode=1;
 }finally{server?.kill();}
})().catch(e=>{console.error(e);server?.kill();process.exitCode=1});
