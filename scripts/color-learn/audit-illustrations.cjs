// Technical source/layout checks. Artistic review is recorded separately.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url'),{playwright,launchOptions}=require('../qa-runtime.cjs');
(async()=>{
 const root=path.resolve(__dirname,'../..'),catalog=JSON.parse(fs.readFileSync(path.join(root,'src/app/creative/content.json')));
 assert.equal(catalog.pages.length,57);assert.equal(catalog.books.length,4);
 const hashes=new Set(),subjects={};let regions=0;
 for(const b of catalog.books){subjects[b.gradeBand]=new Set(catalog.pages.filter(p=>p.bookId===b.id).flatMap(p=>p.subjects)).size;assert.equal(subjects[b.gradeBand],14)}
 for(const p of catalog.pages){
  const svg=fs.readFileSync(path.join(root,'public',p.assetPath),'utf8'),ink=svg.match(/data-ink="true"\s+d="([^"]+)"/)?.[1];assert.ok(ink,p.id);
  hashes.add(crypto.createHash('sha256').update(ink).digest('hex'));
  assert.ok(!/<script|<foreignObject|<image|<use|\son[a-z]+=/i.test(svg),p.id);
  assert.equal([...svg.matchAll(/data-region="/g)].length,p.regions.length,p.id);
  for(const r of p.regions)assert.ok(svg.includes('data-region="'+r.id+'"'),p.id+' '+r.id);
  assert.ok(p.regions.length>50&&p.regions.length<=1500,p.id);regions+=p.regions.length;
 }
 assert.equal(hashes.size,57,'Repeated protected ink');
 const browser=await playwright().chromium.launch(launchOptions()),page=await browser.newPage(),papers={};
 try{
  for(const paper of ['letter','a4']){
   await page.goto(pathToFileURL(path.join(root,'artifacts/color-learn/books-'+paper+'.html')).href);await page.evaluate(()=>document.fonts.ready);
   const result=await page.evaluate(()=>{
    const issues=[],pages=[...document.querySelectorAll('section>svg')];let checked=0;
    for(let i=0;i<pages.length;i++){const root=pages[i],inverse=root.getScreenCTM().inverse(),v=root.viewBox.baseVal;
     for(const el of root.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon,text')){
      const stroke=el.getAttribute('stroke'),fill=el.getAttribute('fill'),ink=el.localName==='text'||(stroke&&stroke!=='none')||['black','#000','#000000'].includes(fill);
      if(!ink)continue;
      const box=el.getBBox(),m=inverse.multiply(el.getScreenCTM()),corners=[[box.x,box.y],[box.x+box.width,box.y],[box.x,box.y+box.height],[box.x+box.width,box.y+box.height]].map(p=>new DOMPoint(...p).matrixTransform(m));
      const pad=stroke&&stroke!=='none'?Number(el.getAttribute('stroke-width')||1)*Math.max(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d))/2:0;
      const b={left:Math.min(...corners.map(p=>p.x))-pad,top:Math.min(...corners.map(p=>p.y))-pad,right:Math.max(...corners.map(p=>p.x))+pad,bottom:Math.max(...corners.map(p=>p.y))+pad};checked++;
      if(b.left<53.95||b.right>v.width-35.95||b.top<35.95||b.bottom>v.height-35.95)issues.push({page:i+1,element:el.localName,text:el.localName==='text'?el.textContent:undefined,...b});
     }
    }
    return {pages:pages.length,checked,issues};
   });
   assert.equal(result.pages,69);assert.deepEqual(result.issues,[],paper+' actual ink/text safe area');papers[paper]=result;
  }
 }finally{await browser.close()}
 const report={status:'PASS',illustrations:57,distinctInk:hashes.size,regions,subjectsByGrade:subjects,papers,limits:'Checks asset completeness, exact reuse, SVG safety and native visible geometry bounds; it does not certify artistic quality, physical printers or device support.'};
 fs.writeFileSync(path.join(root,'artifacts/color-learn/illustration-audit.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({...report,papers:Object.fromEntries(Object.entries(papers).map(([k,v])=>[k,{pages:v.pages,checked:v.checked,issues:v.issues.length}]))},null,2));
})().catch(e=>{console.error(e);process.exit(1)});
