// Isolated production-browser proof. Run after the root production build.
const {playwright,launchOptions}=require('./qa-runtime.cjs'),{createStudioServer}=require('./studio-server.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const root=path.resolve(process.env.TEST_DIST||'dist/client'),out=path.resolve('artifacts/color-learn');fs.mkdirSync(out,{recursive:true});
 const server=createStudioServer({root});await new Promise(r=>server.listen(5196,'0.0.0.0',r));
 const browser=await playwright().chromium.launch(launchOptions()),ctx=await browser.newContext({viewport:{width:1440,height:1050}}),page=await ctx.newPage();page.setDefaultTimeout(15000);
 const errors=[],passed=[],base='http://127.0.0.1:5196';page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const save=()=>fs.writeFileSync(path.join(out,'app-polish-results.json'),JSON.stringify({status:'PASS',environment:'Root production build, isolated Chrome context, synthetic learner',passed,errors,limits:'Desktop/mobile viewport and reduced-motion emulation; no actual mobile hardware or screen-reader proof.'},null,2));
 try{
  await page.goto(base+'/welcome');await page.getByPlaceholder('e.g. Ada').fill('Polish QA');await page.getByRole('button').filter({hasText:/^9/}).first().click();await page.getByRole('button',{name:'Start exploring',exact:true}).click();
  for(const route of ['/','/play']){
   await page.goto(base+route);const feature=page.getByRole('region',{name:'Color & Learn',exact:true});await feature.waitFor();assert.match(await feature.innerText(),/57 illustrated adventures/i);
   const image=feature.locator('img');await image.scrollIntoViewIfNeeded();await image.evaluate(i=>i.decode());assert.ok(await image.evaluate(i=>i.naturalWidth>100&&i.complete));
   assert.equal(await feature.getByRole('link',{name:'Build my book',exact:true}).getAttribute('href'),'/color-learn/build');assert.equal(await feature.getByRole('link',{name:'Open Art Studio',exact:true}).getAttribute('href'),'/art');
   await feature.getByRole('link',{name:'Browse all illustrated coloring activities',exact:true}).click();await page.locator('.cl-activity-card').first().waitFor();assert.equal(await page.locator('.cl-activity-card').count(),57);passed.push((route==='/'?'Home':'Play')+' feature loads the real preview and opens all 57 activities');
  }
  await page.goto(base+'/coach');await page.getByRole('heading',{name:'Kip Coach.',exact:true}).waitFor();assert.equal(await page.locator('.coach-intro-steps span').count(),3);
  await page.getByRole('button',{name:'I need a hint',exact:true}).click();await page.getByText(/^Hint 1 —/).waitFor();assert.ok(await page.locator('.kip-hint').count()>0);assert.equal(await page.locator('.kip-hint .kip-bulb').first().evaluate(e=>getComputedStyle(e).animationIterationCount),'2');await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(out,'coach-desktop.png'),fullPage:true});
  await page.setViewportSize({width:390,height:844});const extraAction=page.getByRole('button',{name:'Say that another way',exact:true});assert.equal(await extraAction.isVisible(),false);await page.getByRole('button',{name:'More',exact:true}).click();assert.equal(await extraAction.isVisible(),true);await page.getByRole('button',{name:'Fewer',exact:true}).click();assert.equal(await extraAction.isVisible(),false);await page.evaluate(()=>scrollTo(0,0));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:path.join(out,'coach-mobile.png'),fullPage:true});passed.push('Coach introduction, actual first hint, mobile More/Fewer controls and 390px layout');
  await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:'I need a hint',exact:true}).click();await page.getByText(/^Hint 2 —/).waitFor();assert.equal(await page.locator('.kip-hint .kip-bulb').first().evaluate(e=>getComputedStyle(e).animationName),'none');await page.waitForTimeout(350);assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length),0);passed.push('Reduced-motion Coach hint has no active page animations');
  await page.setViewportSize({width:1440,height:1050});await page.goto(base+'/quest/ai');await page.locator('button[aria-disabled="false"]').first().waitFor();await page.locator('button[aria-disabled="false"]').first().click();
  await page.waitForFunction(()=>{const v=JSON.parse(localStorage.getItem('aethera-academy/v5')||'null');return v?.learners.find(l=>l.id===v.activeId)?.answers.some(a=>a.subject==='ai')});
  await page.goto(base+'/');assert.equal(await page.getByRole('link',{name:/^Continue with /}).getAttribute('href'),'/quest/ai');
  await page.goto(base+'/welcome');await page.getByRole('button').filter({hasText:/^K/}).first().click();await page.getByRole('button',{name:'Start exploring',exact:true}).click();await page.getByRole('link',{name:/^Continue with /}).waitFor();assert.equal(await page.getByRole('link',{name:/^Continue with /}).getAttribute('href'),'/quest/math');
  const history=await page.evaluate(()=>{const v=JSON.parse(localStorage.getItem('aethera-academy/v5'));const l=v.learners.find(l=>l.id===v.activeId);return {band:l.profile.ageBand,aiAnswers:l.answers.filter(a=>a.subject==='ai').length}});assert.equal(history.band,'K-2');assert.equal(history.aiAnswers,1);passed.push('Changing 9–12 to K–2 preserves AI history while recommending open Math instead of locked AI');
  assert.deepEqual(errors,[]);save();console.log(JSON.stringify({status:'PASS',passed,errors},null,2));
 }catch(e){fs.writeFileSync(path.join(out,'app-polish-results.json'),JSON.stringify({status:'FAIL',passed,errors,failure:e.message},null,2));await page.screenshot({path:path.join(out,'app-polish-failed.png'),fullPage:true});throw e}
 finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
