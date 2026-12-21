// Render the existing product designs with measured current counts. No network.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const {playwright,launchOptions}=require('./qa-runtime.cjs'),{createStudioServer}=require('./studio-server.cjs'),{stamp}=require('./product-capture-data.cjs');
const app=path.resolve(__dirname,'..'),claims=JSON.parse(cp.execFileSync(process.env.BUN_EXECUTABLE||'bun',['run','scripts/print-claims.ts'],{cwd:app,encoding:'utf8'}));
(async()=>{
 const server=createStudioServer({root:app}),handler=server.listeners('request')[0];server.removeAllListeners('request');
 const tokens={QUESTIONS:claims.questions.toLocaleString('en-US'),LABS:String(claims.labs),PROJECTS:String(claims.projects),ACCOUNTS:String(claims.accounts)};
 server.on('request',(req,res)=>{const name=new URL(req.url,'http://localhost').pathname.slice(1);if(!['docs/social-card.html','docs/infographic.html'].includes(name))return handler(req,res);let html=fs.readFileSync(path.join(app,name),'utf8');for(const [key,value]of Object.entries(tokens))html=html.replaceAll('{{'+key+'}}',value);res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await playwright().chromium.launch(launchOptions());
 try{for(const [source,target,width,height,scale]of [['docs/social-card.html','public/og-card-2.png',1200,630,1],['docs/infographic.html','docs/infographic.png',1200,1500,2]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:scale}),page=await context.newPage();await page.goto('http://127.0.0.1:'+server.address().port+'/'+source);await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:path.join(app,target)});stamp(path.join(app,target),claims,source);await context.close();console.log(target,claims.questions);
 }}finally{await browser.close();server.close()}
})().catch(error=>{console.error(error);process.exit(1)});
