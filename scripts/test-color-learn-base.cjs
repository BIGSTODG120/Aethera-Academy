// Run after VITE_BASE=/Aethera-Academy/ bun run build.
const {playwright,launchOptions}=require('./qa-runtime.cjs');
const {createStudioServer}=require('./studio-server.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const prefix='/Aethera-Academy',base='http://127.0.0.1:5193'+prefix;
 const server=createStudioServer({base:prefix});await new Promise(r=>server.listen(5193,'127.0.0.1',r));
 const browser=await playwright().chromium.launch(launchOptions());
 try{
  const ctx=await browser.newContext(),page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/welcome');await page.getByPlaceholder('e.g. Ada').fill('Path Test');await page.getByRole('button',{name:'Start exploring',exact:true}).click();
  await page.goto(base+'/color-learn');await page.locator('.cl-activity-card').first().waitFor();assert.equal(await page.locator('.cl-activity-card').count(),57);
  for(const paper of ['letter','a4']){const link=page.getByRole('link',{name:paper==='letter'?'Letter PDF ↓':'A4 PDF ↓',exact:true});const href=await link.getAttribute('href');assert.ok(href.startsWith(prefix+'/color-learn/'));assert.equal((await ctx.request.get(base.replace(prefix,'')+href)).status(),200)}
  const content=JSON.parse(fs.readFileSync('src/app/creative/content.json'));const id=content.pages[2].id;
  await page.goto(base+'/color-learn/activity/'+id);await page.getByLabel('My field note').fill('A subpath draft survives reload.');await page.getByRole('button',{name:'Save',exact:true}).click();await page.getByText('Saved on this device',{exact:true}).waitFor();await page.reload();assert.equal(await page.getByLabel('My field note').inputValue(),'A subpath draft survives reload.');
  await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();await page.waitForTimeout(700);await ctx.setOffline(true);
  await page.goto(base+'/color-learn/activity/'+content.pages[36].id);await page.getByRole('application').waitFor();
  await page.goto(base+'/color-learn/print?book='+content.books[0].id+'&paper=a4&cover=1&key=1');await page.locator('.cl-print-host').waitFor({state:'attached'});assert.equal(await page.locator('.cl-print-sheet').count(),content.books[0].pageIds.length+1+content.books[0].a4KeySvgs.length);await ctx.setOffline(false);
  assert.equal((await ctx.request.get(base+'/.env')).status(),404);assert.equal((await ctx.request.get('http://127.0.0.1:5193/color-learn')).status(),404);assert.deepEqual(errors,[]);
  fs.writeFileSync('artifacts/color-learn/subpath-results.json',JSON.stringify({status:'PASS',base:prefix,checks:['57 activities','both native PDF downloads','deep-link draft reload','offline unvisited activity','offline A4 book with 18 pages','private paths blocked','outside prefix blocked'],errors},null,2));console.log('PASS subpath deployment: assets, drafts, offline deep links and native A4 printing');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
