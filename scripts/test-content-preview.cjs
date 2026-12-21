// Browser integration evidence, not an independent factual-answer oracle.
const fs = require('node:fs'), cp = require('node:child_process'), assert = require('node:assert/strict');
const { playwright, launchOptions } = require('./qa-runtime.cjs');
const { createStudioServer } = require('./studio-server.cjs');
const source = JSON.parse(cp.execFileSync(process.env.BUN_EXECUTABLE || 'bun', ['-e', `import {labQuestions,SUBJECT_IDS,bandOf} from './src/app/academy/bank';import {labsForGrade} from './src/app/academy/curriculum';console.log(JSON.stringify({rows:SUBJECT_IDS.flatMap(id=>labQuestions(id).map(q=>({...q,band:bandOf(q)}))),bands:['K-2','3-5','6-8','9-12'].map(band=>({band,labs:labsForGrade(band).map(q=>q.id)}))}));`], {encoding:'utf8',maxBuffer:48_000_000}));
const promptKey=text=>text.replace(/\s+/g,' ').trim();
const byPrompt = new Map(source.rows.map(q=>[q.subject+'|'+promptKey(q.prompt),q]));
const seed = band => ({version:5,activeId:'content-qa',pin:'2026',learners:[{id:'content-qa',profile:{explorer:'Content QA',ageBand:band,stateCode:'US',createdAt:1},answers:[],xp:0}],voice:{autoRead:false},sound:false,music:{on:false}});
(async()=>{
 const prefix=(process.env.TEST_BASE||'').replace(/\/$/,''), server=createStudioServer({base:prefix});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+prefix,browser=await playwright().chromium.launch(launchOptions());
 const report={status:'RUNNING',libraryByLab:{},missions:[],wordSets:[],errors:[],limits:'Rendering, controls, stored rotation and source-to-screen agreement. Factual correctness is separately checked by independent content tests and documented source review.'};
 const contexts=[];
 const newContext=async band=>{const c=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce',serviceWorkers:'block'});contexts.push(c);await c.addInitScript(record=>{if(!localStorage.getItem('aethera-academy/v5'))localStorage.setItem('aethera-academy/v5',JSON.stringify(record))},seed(band));return c};
 fs.mkdirSync('artifacts/content-audit',{recursive:true});
 try{
  const ctx=await newContext('3-5'),page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(e.message));
  await page.goto(base+'/question-library');await page.getByRole('heading',{name:'Look inside every question.',exact:true}).waitFor();await page.getByLabel('Reveal page answers',{exact:true}).check();
  for(const subject of [...new Set(source.rows.map(q=>q.subject))]){
   const seen=new Set();await page.getByLabel('Lab',{exact:true}).selectOption(subject);
   for(const {band,labs} of source.bands){if(!labs.includes(subject))continue;await page.getByLabel('Practice band',{exact:true}).selectOption(band);
    const cards=page.locator('main section').filter({has:page.locator('h2')});await cards.first().waitFor();assert.equal(await cards.count(),40,subject+' '+band);
    for(const card of await cards.all()){
     const prompt=await card.locator('h2').innerText(),row=byPrompt.get(subject+'|'+promptKey(prompt));assert.ok(row,'Rendered prompt is in the source');assert.equal(row.band,band);assert.equal(await card.locator('li').count(),4);assert.ok((await card.innerText()).includes('Answer: '+row.answer));assert.ok((await card.innerText()).includes(row.explanation));seen.add(row.id);
    }
   }
   if(seen.size<100){
    const extra=source.bands.find(({band,labs})=>labs.includes(subject)&&source.rows.filter(q=>q.subject===subject&&q.band===band).length>=60);
    assert.ok(extra);await page.getByLabel('Practice band',{exact:true}).selectOption(extra.band);await page.getByRole('button',{name:'Next page',exact:true}).click();
    const cards=page.locator('main section').filter({has:page.locator('h2')});await cards.first().waitFor();
    for(const card of await cards.all()){const row=byPrompt.get(subject+'|'+promptKey(await card.locator('h2').innerText()));assert.ok(row);assert.equal(await card.locator('li').count(),4);assert.ok((await card.innerText()).includes('Answer: '+row.answer));seen.add(row.id)}
   }
   assert.ok(seen.size>=100,subject+' must preview at least100 distinct rows');report.libraryByLab[subject]=seen.size;console.log('Library',subject,seen.size);
  }
  await page.getByLabel('Lab',{exact:true}).selectOption('all');await page.getByLabel('Practice band',{exact:true}).selectOption('all');await page.getByLabel('Search questions and answers',{exact:true}).fill('school speech');
  assert.equal(await page.locator('main h2').count(),1);assert.ok((await page.locator('main').innerText()).includes('Answer: principal'));
  await page.screenshot({path:'artifacts/content-audit/principal-preview.png',fullPage:true});
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download filtered questions',exact:true}).click()]);await download.saveAs('artifacts/content-audit/filtered-download.json');assert.equal(JSON.parse(fs.readFileSync('artifacts/content-audit/filtered-download.json')).questions[0].answer,'principal');
  await page.getByLabel('Search questions and answers',{exact:true}).fill('no-such-question-xyz');await page.getByText('No questions match these filters.',{exact:false}).waitFor();
  await page.goto(base+'/word-practice');
  for(const name of ['Start small','Build confidence','Read further']){
   await page.getByRole('button',{name:new RegExp('^'+name)}).click();const practiced=[];
   for(let i=0;i<8;i++){const word=await page.locator('main h2').innerText();practiced.push(word);await page.getByRole('button',{name:'Cover the word and try',exact:true}).click();await page.getByRole('button',{name:word,exact:true}).click();await page.getByRole('status').filter({hasText:'You found it.'}).waitFor();await page.getByRole('button',{name:'Next word',exact:true}).click()}
   await page.getByRole('heading',{name:'Eight words practiced.',exact:true}).waitFor();await page.getByRole('button',{name:'Try another eight',exact:true}).click();assert.ok(!practiced.includes(await page.locator('main h2').innerText()));report.wordSets.push(name);
  }
  for(const width of [360,390,768]){await page.setViewportSize({width,height:900});for(const route of ['/word-practice','/question-library?q=school%20speech']){await page.goto(base+route);await page.locator('main h1').waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route+' overflow at'+width)}}
  await page.screenshot({path:'artifacts/content-audit/library-mobile.png',fullPage:true});await ctx.close();
  for(const {band,labs} of source.bands){
   const c=await newContext(band),p=await c.newPage();p.on('pageerror',e=>report.errors.push(e.message));
   for(const lab of labs){const prompts=new Set();await p.goto(base+'/quest/'+lab);
    for(let turn=0;turn<2;turn++){
     for(let i=0;i<10;i++){
      const choices=p.locator('button[aria-disabled="false"]');await choices.first().waitFor();const prompt=(await p.locator('main h1').innerText()).trim(),row=byPrompt.get(lab+'|'+promptKey(prompt));assert.ok(row,prompt);assert.equal(row.band,band);assert.ok(!prompts.has(prompt),'Immediate repeat '+lab+' '+band);prompts.add(prompt);
      const labels=await choices.locator('span.flex-1').allTextContents(),index=labels.findIndex(x=>x.trim()===row.answer);assert.ok(index>=0);await choices.nth(index).click();await p.getByText('Correct · +',{exact:false}).first().waitFor();await p.getByRole('button',{name:i===9?'See results':'Next question',exact:true}).click();
     }
     if(turn===0)await p.getByRole('button',{name:/^Another .* quest$/}).click();
    }
    report.missions.push({lab,band,answered:20,uniquePrompts:prompts.size});console.log('Missions',lab,band,prompts.size);
   }
   const record=await p.evaluate(()=>JSON.parse(localStorage.getItem('aethera-academy/v5')));assert.ok(record.learners[0].questionHistory.length>=20);await p.reload();const restored=await p.evaluate(()=>JSON.parse(localStorage.getItem('aethera-academy/v5')));assert.deepEqual(restored.learners[0].questionHistory,record.learners[0].questionHistory);await c.close();
  }
  assert.deepEqual(report.errors,[]);report.status='PASS';report.libraryTotal=Object.values(report.libraryByLab).reduce((a,b)=>a+b,0);report.answeredTotal=report.missions.reduce((a,b)=>a+b.answered,0);
 }catch(error){report.status='FAIL';report.errors.push(String(error));throw error}finally{fs.writeFileSync('artifacts/content-audit/browser-results.json',JSON.stringify(report,null,2));for(const context of contexts)await context.close().catch(()=>{});await browser.close();server.close()}
 console.log(JSON.stringify({status:report.status,library:report.libraryTotal,answered:report.answeredTotal,wordSets:report.wordSets.length}));
})().catch(error=>{console.error(error);process.exit(1)});
