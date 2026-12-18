const {playwright,launchOptions}=require('./qa-runtime.cjs'),{createStudioServer}=require('./studio-server.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const studio=JSON.parse(fs.readFileSync('src/app/creative/studio-content.json'));
(async()=>{
 const out=path.resolve('artifacts/color-learn');fs.mkdirSync(out,{recursive:true});
 const server=createStudioServer({root:path.resolve('dist/client')});await new Promise(r=>server.listen(5197,'127.0.0.1',r));
 const browser=await playwright().chromium.launch(launchOptions()),report={status:'RUNNING',passed:[],pdfs:[],errors:[]};
 let page;
 try{
  const context=await browser.newContext({viewport:{width:1440,height:1100},serviceWorkers:'block'});page=await context.newPage();page.setDefaultTimeout(20000);page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});
  const base='http://127.0.0.1:5197';
  async function step(name,fn){await fn();report.passed.push(name);console.log('PASS '+name)}
  async function choose(p){await page.getByRole('button',{name:p.title,exact:true}).click();await page.getByRole('application',{name:'Coloring surface: '+p.title,exact:true}).waitFor();await page.waitForFunction(n=>document.querySelector('[role="application"]')?.querySelectorAll('[data-region]').length===n,p.regions.length)}
  const settled=()=>page.waitForFunction(()=>!document.documentElement.dataset.creativeSaving);
  await page.goto(base+'/welcome');await page.getByPlaceholder('e.g. Ada').fill('Art Studio QA');await page.getByRole('button',{name:'Start exploring',exact:true}).click();await page.goto(base+'/art');await page.locator('.cl-studio-picker button').first().waitFor();
  await step('ten thumbnail identities open ten complete illustrations',async()=>{
   assert.equal(await page.locator('.cl-studio-picker button').count(),11);
   for(const p of studio.pages){const button=page.getByRole('button',{name:p.title,exact:true}),image=button.locator('img');assert.ok((await image.getAttribute('src')).endsWith('/'+path.basename(p.assetPath).replace('.svg','.webp')));await image.scrollIntoViewIfNeeded();await image.evaluate(el=>el.decode());await choose(p);assert.equal(await page.getByRole('application').locator('[data-ink]').count(),2);assert.equal(await page.getByRole('application').locator('[data-region]').count(),p.regions.length);assert.equal(await button.getAttribute('aria-pressed'),'true')}
  });
  const representatives=studio.pages.filter(p=>['legacy:kip','legacy:sprout','legacy:rocket'].includes(p.id));assert.equal(representatives.length,3);
  await step('current illustrated drafts preserve source, note and colors after reload',async()=>{
   for(const p of representatives){await choose(p);await page.getByRole('button',{name:'Color Rose',exact:true}).click();await page.getByLabel('Illustration area').selectOption(p.regions[0].id);await page.getByRole('button',{name:'Apply selected color',exact:true}).click();await page.getByLabel('My field note').fill('Current source: '+p.id);await settled();await page.reload();await choose(p);assert.equal(await page.getByLabel('My field note').inputValue(),'Current source: '+p.id);assert.equal(await page.getByRole('application').locator('[data-region="'+p.regions[0].id+'"]').getAttribute('fill'),'#ee80a0')}
  });
  await step('Kip Sprout and Rocket print blank and colored native Letter and A4',async()=>{
   for(const p of representatives)for(const paper of ['letter','a4'])for(const kind of ['blank','colored']){
    await page.goto(base+'/art');await choose(p);await page.getByLabel('Print paper').selectOption(paper);await page.getByRole('button',{name:kind==='blank'?'Print blank activity':'Print my colored work',exact:true}).click();await page.locator('.cl-print-host').waitFor({state:'attached'});assert.equal(await page.locator('.cl-print-sheet').count(),1);const sheet=page.locator('.cl-print-sheet');assert.ok((await sheet.textContent()).includes(p.title));assert.equal(await sheet.locator('[data-ink]').count(),kind==='blank'?1:2);assert.equal(await sheet.locator('[data-region][fill="#ee80a0"]').count(),kind==='blank'?0:1);
    const filename='verified-art-'+p.id.slice(7)+'-'+paper+'-'+kind+'.pdf';await page.pdf({path:path.join(out,filename),preferCSSPageSize:true,printBackground:true});report.pdfs.push({file:filename,paper,kind,id:p.id});
   }
  });
  await step('classic recovery and gallery preserve original art through current-source switching',async()=>{
   await page.goto(base+'/art');await choose(studio.pages.find(p=>p.id==='legacy:kip'));
   const fixture={version:1,documents:[{schemaVersion:1,contentVersion:'2026-12-16.3',id:'classic:kept',learnerId:'classic',pageId:'legacy:kip',title:'Classic Kip preserved',strokes:[],regionColors:{r1:'#ee80a0'},response:'Original Kip source and my note.',updatedAt:Date.now()}],books:[]};const file=path.join(out,'classic-art-fixture.json');fs.writeFileSync(file,JSON.stringify(fixture));await page.getByLabel('Import studio recovery').setInputFiles(file);await page.waitForFunction(()=>document.querySelector('input[aria-label="Artwork title"]')?.value==='Classic Kip preserved');await page.waitForFunction(()=>{const el=document.querySelector('[role="application"]');return el&&el.querySelectorAll('[data-ink]').length===0});assert.equal(await page.getByRole('application').locator('[data-ink]').count(),0);assert.equal(await page.getByLabel('My field note').inputValue(),fixture.documents[0].response);
   await page.getByRole('button',{name:'Keep this artwork',exact:true}).click();await page.getByRole('button',{name:'Open Classic Kip preserved',exact:true}).waitFor();await choose(studio.pages.find(p=>p.id==='legacy:rocket'));await page.getByRole('button',{name:'Open Classic Kip preserved',exact:true}).click();await page.waitForFunction(()=>document.querySelector('input[aria-label="Artwork title"]')?.value==='Classic Kip preserved');await page.waitForFunction(()=>{const el=document.querySelector('[role="application"]');return el&&el.querySelectorAll('[data-ink]').length===0});assert.equal(await page.getByRole('application').locator('[data-ink]').count(),0);
   await page.getByRole('button',{name:'Open current activity',exact:true}).click();await page.waitForFunction(()=>document.querySelector('[role="application"]')?.querySelectorAll('[data-ink]').length===2);assert.notEqual(await page.getByLabel('My field note').inputValue(),fixture.documents[0].response);await page.getByRole('button',{name:'Open saved drawing',exact:true}).click();await page.waitForFunction(()=>document.querySelector('[role="application"]')?.querySelectorAll('[data-ink]').length===0);assert.equal(await page.getByLabel('My field note').inputValue(),fixture.documents[0].response);
   await page.getByRole('button',{name:'Print my colored work',exact:true}).click();await page.locator('.cl-print-host').waitFor({state:'attached'});assert.equal(await page.locator('.cl-print-host [data-ink]').count(),0);assert.ok((await page.locator('.cl-print-host').textContent()).includes('Kip the Cyber-Fox'));await page.pdf({path:path.join(out,'verified-art-classic-kip-letter.pdf'),preferCSSPageSize:true,printBackground:true});report.pdfs.push({file:'verified-art-classic-kip-letter.pdf',paper:'letter',kind:'classic',id:'legacy:kip'});
  });
  assert.deepEqual(report.errors,[]);report.status='PASS';
 }catch(e){report.status='FAIL';report.failure=e.message;if(page)await page.screenshot({path:path.join(out,'art-expansion-failed.png'),fullPage:true});throw e}
 finally{fs.writeFileSync(path.join(out,'art-studio-results.json'),JSON.stringify(report,null,2));await browser.close();server.close()}
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exit(1)});
