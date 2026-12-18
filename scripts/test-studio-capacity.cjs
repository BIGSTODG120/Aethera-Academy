// Development regression: a rejected edit must not replace the recoverable drawing.
const {playwright,launchOptions}=require('./qa-runtime.cjs');
const {createStudioServer}=require('./studio-server.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const out=path.resolve('artifacts/color-learn');fs.mkdirSync(out,{recursive:true});
 const server=createStudioServer({root:path.resolve('dist/client')});await new Promise(r=>server.listen(5198,'127.0.0.1',r));
 const browser=await playwright().chromium.launch(launchOptions());
 const checks=[];
 try{
  const context=await browser.newContext({viewport:{width:1440,height:1100},serviceWorkers:'block'}),page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:5198/welcome');await page.getByPlaceholder('e.g. Ada').fill('Capacity QA');await page.getByRole('button',{name:'Start exploring',exact:true}).click();
  await page.goto('http://127.0.0.1:5198/art');await page.getByRole('application').waitFor();
  const stroke=points=>({tool:'brush',points,color:'#3277df',width:2});
  for(const [name,strokes] of [['500 strokes',Array.from({length:500},(_,i)=>stroke([[180+i%10,230+i%10]]))],['50000 points',Array.from({length:100},(_,i)=>stroke(Array.from({length:500},(_,j)=>[180+i%10+j%2,230+i%10+j%2])))]] ){
   const fixture={version:1,documents:[{schemaVersion:1,contentVersion:'2026-12-17.1',id:'capacity:test',learnerId:'capacity',pageId:null,title:name,strokes,regionColors:{},response:'Preserve this supported drawing.',updatedAt:Date.now()}],books:[]};
   const input=path.join(out,'capacity-fixture.json');fs.writeFileSync(input,JSON.stringify(fixture));
   await page.getByLabel('Import studio recovery').setInputFiles(input);await page.getByLabel('Artwork title',{exact:true}).waitFor();
   await page.waitForFunction(title=>document.querySelector('input[aria-label="Artwork title"]')?.value===title,name);
   await page.waitForFunction(()=>!document.documentElement.dataset.creativeSaving);
   const svg=page.getByRole('application');await page.getByRole('button',{name:'Brush',exact:true}).click();await svg.scrollIntoViewIfNeeded();
   const coords=await svg.evaluate(el=>{const q=new DOMPoint(250,350).matrixTransform(el.getScreenCTM());return {x:q.x,y:q.y}});
   await page.mouse.move(coords.x,coords.y);await page.mouse.down();await page.mouse.move(coords.x+8,coords.y+8);await page.mouse.up();
   await page.getByRole('alert').filter({hasText:'This drawing has reached its editing limit.'}).waitFor();
   const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download recovery',exact:true}).click()]);const proof=path.join(out,'verified-capacity-'+(strokes.length===500?'strokes':'points')+'.json');await download.saveAs(proof);
   const recovered=JSON.parse(fs.readFileSync(proof,'utf8')).documents[0];assert.equal(recovered.strokes.length,strokes.length);assert.equal(recovered.strokes.reduce((n,s)=>n+s.points.length,0),strokes.reduce((n,s)=>n+s.points.length,0));assert.equal(recovered.response,fixture.documents[0].response);
   await page.getByRole('button',{name:'Clear my marks',exact:true}).click();await page.waitForFunction(()=>!document.documentElement.dataset.creativeSaving);assert.equal(await page.getByRole('alert').count(),0);
   await page.getByRole('button',{name:'Undo last edit',exact:true}).click();await page.waitForFunction(()=>!document.documentElement.dataset.creativeSaving);assert.equal(await page.getByRole('alert').count(),0);
   checks.push(name+': overflow refused, supported recovery preserved, clear and undo still save');
  }
  assert.deepEqual(errors,[]);const report={status:'PASS',checks,errors};fs.writeFileSync(path.join(out,'capacity-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
