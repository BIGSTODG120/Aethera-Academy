const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {playwright,launchOptions}=require('./qa-runtime.cjs'),{createStudioServer}=require('./studio-server.cjs');
(async()=>{
 const prefix=(process.env.TEST_BASE||'').replace(/\/$/,'');const out=path.resolve('artifacts/color-learn'),server=createStudioServer({base:prefix});await new Promise(r=>server.listen(0,'0.0.0.0',r));const base='http://127.0.0.1:'+server.address().port+prefix,browser=await playwright().chromium.launch(launchOptions()),page=await browser.newPage({viewport:{width:1440,height:1050}}),passed=[],errors=[],metrics={};page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 try{
  await page.goto(base+'/welcome');await page.getByPlaceholder('e.g. Ada').fill('Play Regression QA');await page.getByRole('button',{name:'Start exploring',exact:true}).click();
  await page.goto(base+'/builder');await page.getByRole('heading',{name:'Build the word.',exact:true}).waitFor();
  const solved=await page.evaluate(async()=>{
   const frame=()=>new Promise(r=>requestAnimationFrame(r)),button=name=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===name),words=[];
   for(let n=0;n<126;n++){
    for(let t=0;t<32&&button('Check')?.disabled;t++){button('Hint').click();await frame()}
    if(!button('Check')||button('Check').disabled)throw Error('Unsolvable word '+(n+1));button('Check').click();await frame();
    const feedback=[...document.querySelectorAll('p')].find(p=>p.textContent.includes('— built it.'));if(!feedback)throw Error('No completion at word '+(n+1));words.push(feedback.textContent.split('—')[0].trim());button('Next word').click();await frame();
   }
   return {solved:words.length,distinct:new Set(words).size,text:document.body.innerText};
  });assert.equal(solved.solved,126);assert.equal(solved.distinct,126);assert.match(solved.text,/126 solved/i);assert.match(solved.text,/Word 127/i);assert.equal(await page.getByRole('button',{name:'Hint',exact:true}).isEnabled(),true);metrics.wordDeck={solved:126,distinct:126,nextWord:127};passed.push('All126WordBuilder entries solve once and word127 starts without exhausting the deck');
  await page.goto(base+'/flashcards');await page.getByRole('button',{name:'Show the answer',exact:true}).waitFor();await page.locator('h1').click();await page.keyboard.down('Space');await page.getByRole('button',{name:'Show the question',exact:true}).waitFor();for(let i=0;i<5;i++)await page.keyboard.down('Space');assert.equal(await page.getByRole('button',{name:'Show the question',exact:true}).count(),1);await page.keyboard.up('Space');await page.keyboard.press('2');await page.getByRole('button',{name:'Show the answer',exact:true}).waitFor();assert.match(await page.locator('body').innerText(),/2\/20/);await page.getByLabel('Flashcard lab',{exact:true}).focus();await page.keyboard.press('2');assert.match(await page.locator('body').innerText(),/2\/20/);passed.push('HeldSpace flips only once and focused Lab numeric keys do not rate a card');
  for(const reduced of [false,true]){
   await page.setViewportSize({width:360,height:800});await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'});await page.goto(base+'/play');
   for(const [name,count] of [['Make something',3],['Think and play',3],['Practice and keep',4]]){const group=page.getByRole('region',{name,exact:true});await group.waitFor();await group.getByRole('link').first().waitFor({state:'attached'});assert.equal(await group.getByRole('link').count(),count,name)}
   const kip=page.getByRole('button',{name:'High-five Kip',exact:true}),sprout=page.getByRole('button',{name:'Cheer with Sprout',exact:true});await kip.click();await page.getByText('Kip is cheering you on!',{exact:true}).waitFor();await sprout.click();await page.getByText('Sprout celebrates your effort!',{exact:true}).waitFor();
   for(const button of [kip,sprout]){const b=await button.boundingBox();assert.ok(b.x>=0&&b.x+b.width<=360&&b.height>=44,JSON.stringify(b))}
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(reduced){await page.waitForTimeout(60);const names=await page.locator('.play-teammates .kip-body,.play-teammates .kip-sparkles,.play-teammates .sprout-body').evaluateAll(es=>es.map(e=>getComputedStyle(e).animationName));assert.ok(names.every(n=>n==='none'));}
   await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(out,`play-360-${reduced?'reduced':'normal'}.png`),fullPage:true});passed.push('360pxPlay groups and mascot buttons work with '+(reduced?'reduced':'normal')+' motion');
  }
  for(const width of [360,768,1440]){
   await page.setViewportSize({width,height:1000});for(const route of ['/','/play','/color-learn']){
    await page.goto(base+route);if(route==='/color-learn')await page.locator('.cl-hero-tag').waitFor();else await page.getByRole('region',{name:'Color & Learn',exact:true}).waitFor();
    const issues=await page.evaluate(()=>{const out=[];for(const child of document.querySelectorAll('.cl-hero-tag,.cl-sticker,[aria-label="Color & Learn"] a span')){if(!child.textContent.trim())continue;const parent=child.closest('.cl-hero')||child.closest('a'),a=child.getBoundingClientRect(),b=parent.getBoundingClientRect();if(a.left<b.left-.5||a.right>b.right+.5||a.top<b.top-.5||a.bottom>b.bottom+.5)out.push({text:child.textContent,left:a.left,right:a.right,parentLeft:b.left,parentRight:b.right})}return out});assert.deepEqual(issues,[],route+' tag bounds at'+width);
   }
  }passed.push('Home/Play/ColorLearn hero tags stay inside their panels at360/768/1440px');assert.deepEqual(errors,[]);
  const report={status:'PASS',environment:'Root production build, isolated Chrome, synthetic learner',passed,metrics,errors,limits:'Viewport/reduced-motion emulation; no actual device or screen-reader certification.'};fs.writeFileSync(path.join(out,'play-regression-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
 }catch(e){await page.screenshot({path:path.join(out,'play-regression-failed.png'),fullPage:true});fs.writeFileSync(path.join(out,'play-regression-results.json'),JSON.stringify({status:'FAIL',passed,metrics,errors,failure:e.message},null,2));throw e}
 finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
