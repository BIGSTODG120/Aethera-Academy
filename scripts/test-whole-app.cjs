// Reproducible whole-app route, CTA and six-turn mission audit.
// Prerequisites: built dist/client, Node Playwright plus Chromium/Chrome (see
// scripts/qa-runtime.cjs), and Python 3 for the existing scripts/built_copy.py
// standard-library server. Python Playwright is NOT needed by this script.
// Set PLAYWRIGHT_MODULE to an installed Node module path and CHROME_PATH if
// runtime/browser discovery fails. PYTHON_PATH is a Python executable path;
// otherwise the executable named "python" on PATH is used.
// Run from the app root: node scripts/test-whole-app.cjs
// The original Python audits remain available when Python Playwright is installed.
// Equivalent checks for the existing Python app/CTA audits when Python Playwright is absent.
const fs=require('fs'),path=require('path'),cp=require('child_process'),{once}=require('events');
const app=path.resolve(__dirname,'..'),{playwright,launchOptions}=require('./qa-runtime.cjs');
const python=process.env.PYTHON_PATH||'python';
const audit=fs.readFileSync(path.join(app,'scripts/audit-app.py'),'utf8'),seed=audit.match(/SEED = """([\s\S]*?)"""/)[1];
const routes=[...fs.readFileSync(path.join(app,'scripts/routes.py'),'utf8').matchAll(/^    "([^"]+)",/gm)].map(x=>x[1]);
const report={status:'RUNNING',basis:'Node Playwright equivalents of existing audit-app.py and replay-cta.py; original Python scripts blocked by missing Python playwright. Uses their existing built_copy Python server.',passed:[],failures:[],errors:[],routes:routes.length};
const check=(ok,label,detail)=>{(ok?report.passed:report.failures).push(ok?label:{label,detail});if(!ok)console.log('FAIL',label,JSON.stringify(detail))};
let server,browser;
(async()=>{
 server=cp.spawn(python,['-u','-c',"import sys;sys.path.insert(0,'scripts');from built_copy import serve_built_copy;base,server=serve_built_copy();print(base,flush=True);sys.stdin.read();server.shutdown()"],{cwd:app,stdio:['pipe','pipe','pipe']});
 const base=await new Promise((r,j)=>{server.stdout.once('data',b=>r(b.toString().trim()));server.once('error',j);server.stderr.once('data',b=>j(Error(b.toString())))});
 console.log('Built copy:',base);report.base=base;
 browser=await playwright().chromium.launch(launchOptions());const context=await browser.newContext({viewport:{width:1440,height:900}});await context.addInitScript(seed);const page=await context.newPage();page.setDefaultTimeout(25000);let errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource'))errors.push(m.text())});page.on('response',r=>{if(r.status()>=400&&r.request().resourceType()!=='document')errors.push(r.status()+' '+r.url())});
 for(const route of routes){
  errors=[];await page.setViewportSize({width:1440,height:900});await page.goto(base+route,{waitUntil:'load'});await page.waitForFunction(()=>!!document.querySelector('h1')?.textContent?.trim());await page.waitForTimeout(route==='/'?500:350);
  check(!errors.length,route+': runtime',errors);report.errors.push(...errors.map(e=>({route,error:e})));
  const headings=await page.locator('h1').allTextContents();check(headings.length===1,route+': single main heading',headings);check(!!(await page.title()).trim(),route+': page title');
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+': desktop width');
  const unnamed=await page.evaluate(()=>[...document.querySelectorAll('button,a[href],input,select,textarea')].filter(el=>!el.hasAttribute('disabled')&&!(el.getAttribute('aria-label')||el.getAttribute('title')||(el.labels&&[...el.labels].map(x=>x.innerText).join(' '))||el.innerText||el.value||'').trim()).slice(0,3).map(x=>x.outerHTML.slice(0,160)));
  check(!unnamed.length,route+': named controls',unnamed);check(await page.locator('a button,button a').count()===0,route+': no nested CTA');
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(150);check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+': mobile width');
 }
 console.log('Route checks finished.');
 await page.setViewportSize({width:1000,height:1000});await page.goto(base+'/play');const cta=page.getByRole('link',{name:'Start 20 minutes',exact:true});await cta.waitFor();check(await cta.count()===1,'Play primary CTA is one link');const box=await cta.boundingBox();check(box&&box.height>=48&&box.height<=56,'Play primary CTA height',box);
 let reached=false;for(let i=0;i<40;i++){await page.keyboard.press('Tab');const f=await page.evaluate(()=>({tag:document.activeElement.tagName,text:document.activeElement.textContent}));if(f.text.includes('Start 20 minutes')){reached=true;check(f.tag==='A','Play CTA keyboard link');break}}
 check(reached,'Play CTA reached within 40 Tab stops');if(reached){await page.keyboard.press('Enter');await page.waitForURL(/\/session$/);check(true,'Play CTA Enter opens session')}
 await page.goto(base+'/services');const academy=page.getByRole('link',{name:'Open the academy',exact:true});await academy.waitFor();const ab=await academy.boundingBox();check(ab&&ab.height>=40&&ab.height<=48,'Services CTA size',ab);check(await page.getByRole('button',{name:'Open the academy',exact:true}).count()===0,'Services CTA is not nested button');
 await page.goto(base+'/');await page.getByText('Welcome back,',{exact:false}).first().waitFor();for(const name of ['Grade plan','Parent corner','Worksheet','Progress']){check(await page.getByRole('link',{name,exact:true}).count()>=1,'Home '+name+' link');check(await page.getByRole('button',{name,exact:true}).count()===0,'Home '+name+' no button duplicate')}
 for(const route of ['/play','/services','/']){await page.setViewportSize({width:360,height:900});await page.goto(base+route);await page.waitForTimeout(300);check(await page.evaluate(()=>document.documentElement.scrollWidth<=360),route+': narrow 360px width')}
 await page.setViewportSize({width:1440,height:900});await page.goto(base+'/quest/math');await page.waitForFunction(()=>document.body.innerText.includes('Question 1 of 10'));
 const seen=new Set();for(let turn=1;turn<=6;turn++){const deck=[];for(let i=0;i<10;i++){deck.push((await page.locator('h1').first().innerText()).toLowerCase().split(/\s+/).join(' '));await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press('1');await page.waitForFunction(()=>/Correct|Not quite/.test(document.body.innerText));await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press('Enter');if(i<9)await page.waitForFunction(n=>document.body.innerText.includes('Question '+n+' of 10'),i+2)}
  check(deck.length===10,'Math turn '+turn+': ten prompts');check(new Set(deck).size===10,'Math turn '+turn+': no internal reuse');check(deck.every(x=>!seen.has(x)),'Math turn '+turn+': no earlier-turn reuse',deck.filter(x=>seen.has(x)));deck.forEach(x=>seen.add(x));check((await page.locator('body').innerText()).toLowerCase().includes('quest complete'),'Math turn '+turn+': results');if(turn<6){await page.getByRole('button',{name:'Another math quest',exact:true}).first().click();await page.waitForFunction(()=>document.body.innerText.includes('Question 1 of 10'))}}
 check(!errors.length,'CTA and live missions runtime',errors);report.errors.push(...errors.map(error=>({phase:'CTA and missions',error})));report.mathPrompts=seen.size;report.status=report.failures.length?'FAIL':'PASS';
})().catch(e=>{report.status='FAIL';report.failure=e.stack;console.error(e)}).finally(async()=>{if(browser)await browser.close();if(server&&server.pid&&server.exitCode===null){server.stdin.end();await once(server,'exit')}fs.writeFileSync(path.join(app,'artifacts/color-learn/whole-app-equivalent-audit.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,passed:report.passed.length,failures:report.failures,runtimeErrors:report.errors,mathPrompts:report.mathPrompts,exception:report.failure}));if(report.status!=='PASS')process.exitCode=1});
