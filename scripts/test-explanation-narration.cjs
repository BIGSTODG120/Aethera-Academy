// The speech engine is instrumented, not an audio-quality oracle. Real Opera
// voice availability is recorded separately in docs/explanation-audit.md.
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict');
const {playwright,launchOptions}=require('./qa-runtime.cjs'),{createStudioServer}=require('./studio-server.cjs');
const fixtures=JSON.parse(cp.execFileSync(process.env.BUN_EXECUTABLE||'bun',['run','scripts/explanation-fixture.ts'],{encoding:'utf8'}));
(async()=>{
 const prefix=(process.env.TEST_BASE||'').replace(/\/$/,''),server=createStudioServer({base:prefix});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+prefix,browser=await playwright().chromium.launch(launchOptions()),contexts=[];
 const report={status:'RUNNING',checks:[],errors:[],limits:'Instrumented WebSpeech checks prove text, queue, offsets and controls; they do not prove subjective voice warmth or certify every factual question.'};
 fs.mkdirSync('artifacts/explanation-audit',{recursive:true});
 const fresh=async fixture=>{
  const c=await browser.newContext({viewport:{width:1440,height:1050},serviceWorkers:'block',reducedMotion:'reduce'});contexts.push(c);
  await c.addInitScript(({fixture})=>{
   const key='aethera-academy/v5';if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:5,activeId:'explain-qa',learners:[{id:'explain-qa',profile:{explorer:'Explanation QA',ageBand:fixture.band,stateCode:'US',createdAt:1},answers:fixture.history,questionHistory:fixture.history.map(q=>q.questionId),xp:0}],voice:{autoRead:false,narrator:'kip',voiceURI:null,rate:1},sound:false,music:{on:false}}));
   const voices=[{name:'Microsoft Zira - English (United States)',lang:'en-US',localService:true,voiceURI:'local-zira',default:true},{name:'Microsoft David',lang:'en-US',localService:true,voiceURI:'local-david'},{name:'Online Natural',lang:'en-US',localService:false,voiceURI:'remote'}];
   const t=window.__tts={rows:[],queue:[],cancels:0};
   window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
   Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>voices,addEventListener(){},removeEventListener(){},speaking:false,pending:false,cancel(){t.cancels++;t.queue=[]},speak(u){t.rows.push({text:u.text,voice:u.voice?.voiceURI,rate:u.rate,pitch:u.pitch});t.queue.push(u)}}});
  },{fixture});const p=await c.newPage();p.on('pageerror',e=>report.errors.push(e.message));return p;
 };
 const drain=p=>p.evaluate(()=>{let n=0;while(window.__tts.queue.length&&n++<200){const u=window.__tts.queue.shift();u.onend?.(new Event('end'))}if(n>=200)throw Error('Speech queue did not finish');return window.__tts.rows});
 try{
  for(const fixture of fixtures){
   const p=await fresh(fixture),q=fixture.target;await p.goto(base+'/quest/reading');await p.getByRole('heading',{name:q.prompt,exact:true}).waitFor();
   if(q.prompt.includes('Bring your notebook')){
    const option=p.locator('button[aria-disabled="false"]').first();await option.scrollIntoViewIfNeeded();await p.mouse.move(0,0);
    const box=await option.boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height-.5);
    const positions=await option.evaluate(async el=>{const values=[];for(let i=0;i<30;i++){await new Promise(requestAnimationFrame);values.push(el.getBoundingClientRect().y)}return values});
    const range=Math.max(...positions)-Math.min(...positions);assert.ok(range<.25,'Answer hit area must stay still at its bottom edge');await p.mouse.move(0,0);
    report.checks.push({pointerEdgeRange:range,frames:positions.length,reason:'Hover feedback must not oscillate out from under the pointer'});
   }
   await p.getByRole('button',{name:fixture.band==='K-2'?'Read it to me':'Listen',exact:true}).click();
   const first=await p.evaluate(()=>window.__tts.rows[0]);assert.equal(first.voice,'local-zira');assert.ok(first.rate<1);
   if(q.prompt.includes('___')){
    assert.match(first.text,/school blank gave/);assert.doesNotMatch(first.text,/underscore/);
    await p.evaluate(()=>{const u=window.__tts.queue[0];u.onboundary?.({charIndex:u.text.indexOf('gave')})});
    assert.equal(await p.locator('h1 span.bg-lime').innerText(),'gave');
    await p.evaluate(()=>window.__tts.queue.shift().onend(new Event('end')));
    await p.evaluate(()=>window.__tts.queue[0].onboundary?.({charIndex:0}));
    assert.equal(await p.locator('h1 span.bg-lime').count(),0,'Options must not highlight the prompt again');
   }
   const read=await drain(p);if(q.family==='punc')for(const word of ['period','question mark','exclamation point'])assert.ok(read.some(x=>x.text.includes(word)),word+' is audible');
   const choices=p.locator('button[aria-disabled="false"]'),labels=await choices.locator('span.flex-1').allTextContents();await choices.nth(labels.indexOf(q.answer)).click();
   const steps=p.getByRole('list',{name:'Why this answer works'});await steps.waitFor();assert.ok(await steps.locator('li').count()>=2);assert.doesNotMatch(await steps.innerText(),/It is a command\.$|mark is correct here/);
   await p.getByRole('button',{name:'Hear the reason',exact:true}).click();const reason=await drain(p);assert.ok(reason.some(x=>x.text.includes('Correct.')));assert.ok(reason.every(x=>x.voice==='local-zira'));
   await p.getByRole('button',{name:'Hear the reason',exact:true}).click();const old=await p.evaluate(()=>{window.__oldSpeech=window.__tts.queue[0];return window.__tts.rows.length});await p.getByRole('button',{name:'Stop',exact:true}).click();
   await p.evaluate(()=>window.__oldSpeech.onend(new Event('end')));assert.equal(await p.evaluate(()=>window.__tts.rows.length),old,'Cancelled callbacks cannot restart a queue');
   if(q.prompt.includes('Bring your notebook')){await p.screenshot({path:'artifacts/explanation-audit/command-desktop.png',fullPage:true});await p.setViewportSize({width:390,height:844});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:'artifacts/explanation-audit/command-mobile.png',fullPage:true})}
   report.checks.push({prompt:q.prompt,answer:q.answer,visibleSteps:await steps.locator('li').count(),speechChunks:reason.length});await p.context().close();
  }
  const p=await fresh(fixtures[0]);await p.goto(base+'/coach?subject=reading');await p.getByText(fixtures[0].target.prompt,{exact:true}).waitFor();
  const chat=p.locator('[class*="max-h-[420px]"]');await p.getByRole('button',{name:'Explain the answer',exact:true}).click();await chat.getByText(/^Answer: Command\./).waitFor();assert.match(await chat.innerText(),/1\..*\n2\./s);assert.match(await chat.innerText(),/listener to do an action/);
  await p.getByRole('button',{name:'Say that another way',exact:true}).click();await chat.getByText(/^In simpler words:/).waitFor();assert.match(await chat.innerText(),/listener to do an action/);
  report.checks.push({coach:'Explicit explanation and simpler follow-up use the current card’s actual evidence'});
  assert.deepEqual(report.errors,[]);report.status='PASS';
 }catch(e){report.status='FAIL';report.errors.push(String(e));throw e}finally{fs.writeFileSync('artifacts/explanation-audit/browser-results.json',JSON.stringify(report,null,2));for(const c of contexts)await c.close().catch(()=>{});await browser.close();server.close()}
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exit(1)});
