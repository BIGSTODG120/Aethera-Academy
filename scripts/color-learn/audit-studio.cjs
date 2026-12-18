// Technical asset and print checks. Artistic assessment is recorded separately.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url'),{playwright,launchOptions}=require('../qa-runtime.cjs');
const root=path.resolve(__dirname,'../..'),reportPath=path.join(root,'artifacts/color-learn/studio-illustration-audit.json');
const expectedIds=['crest','kip','sprout','truck','bridge','house-frame','circuit','rocket','badge','planet'].map(id=>'legacy:'+id);
const report={status:'FAIL',illustrations:0,distinctInk:0,regions:0,papers:{},limits:'Checks identities, asset completeness, exact ink reuse, SVG safety and visible native geometry bounds. It does not certify artistic quality, physical printers or device support.'};
(async()=>{
 const catalog=JSON.parse(fs.readFileSync(path.join(root,'src/app/creative/studio-content.json')));
 assert.equal(catalog.pages.length,10,'Exactly ten Art Studio activities are required');
 assert.deepEqual(catalog.pages.map(p=>p.id).sort(),[...expectedIds].sort(),'Existing Art Studio identities must stay stable');
 const hashes=new Set();
 for(const p of catalog.pages){
  assert.match(p.assetPath,/^color-learn\/art\/studio-[a-z0-9-]+\.svg$/,p.id);
  const svg=fs.readFileSync(path.join(root,'public',p.assetPath),'utf8'),ink=svg.match(/data-ink="true"\s+d="([^"]+)"/)?.[1];
  assert.ok(ink,'Missing protected ink '+p.id);assert.equal((svg.match(/data-ink="true"/g)||[]).length,1,'One protected source ink path '+p.id);
  hashes.add(crypto.createHash('sha256').update(ink).digest('hex'));
  assert.ok(!/<script\b|<foreignObject\b|<image\b|<use\b|<iframe\b|<style\b|\son[a-z]+\s*=|\b(?:href|src)\s*=|javascript:/i.test(svg),'Unsafe SVG content '+p.id);
  const declared=[...svg.matchAll(/data-region="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(declared).size,declared.length,'Duplicate region id '+p.id);
  assert.deepEqual([...declared].sort(),p.regions.map(r=>r.id).sort(),'Catalog region references '+p.id);
  assert.ok(p.regions.length>50&&p.regions.length<=1500,'Real bounded color regions '+p.id);
  report.regions+=p.regions.length;
 }
 assert.equal(hashes.size,10,'Repeated protected ink across Art Studio pages');report.illustrations=10;report.distinctInk=hashes.size;
 const browser=await playwright().chromium.launch(launchOptions()),page=await browser.newPage();
 try{
  for(const paper of ['letter','a4']){
   await page.goto(pathToFileURL(path.join(root,'artifacts/color-learn/studio-'+paper+'.html')).href);await page.evaluate(()=>document.fonts.ready);
   const result=await page.evaluate(()=>{
    const issues=[],sheets=[...document.querySelectorAll('section>svg')];let checked=0;
    for(let i=0;i<sheets.length;i++){
     const root=sheets[i],inverse=root.getScreenCTM().inverse(),v=root.viewBox.baseVal;
     for(const el of root.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon,text')){
      const stroke=el.getAttribute('stroke'),fill=el.getAttribute('fill'),visible=el.localName==='text'||(stroke&&stroke!=='none')||['black','#000','#000000'].includes(fill);if(!visible)continue;
      const box=el.getBBox(),m=inverse.multiply(el.getScreenCTM()),corners=[[box.x,box.y],[box.x+box.width,box.y],[box.x,box.y+box.height],[box.x+box.width,box.y+box.height]].map(p=>new DOMPoint(...p).matrixTransform(m));
      const pad=stroke&&stroke!=='none'?Number(el.getAttribute('stroke-width')||1)*Math.max(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d))/2:0;
      const bounds={left:Math.min(...corners.map(p=>p.x))-pad,top:Math.min(...corners.map(p=>p.y))-pad,right:Math.max(...corners.map(p=>p.x))+pad,bottom:Math.max(...corners.map(p=>p.y))+pad};checked++;
      if(bounds.left<53.95||bounds.right>v.width-35.95||bounds.top<35.95||bounds.bottom>v.height-35.95)issues.push({page:i+1,element:el.localName,text:el.localName==='text'?el.textContent:undefined,...bounds});
     }
    }
    return {pages:sheets.length,checked,sizes:[...new Set(sheets.map(s=>[s.viewBox.baseVal.width,s.viewBox.baseVal.height].join('x')))],issues};
   });
   report.papers[paper]=result;assert.equal(result.pages,10,'Ten native '+paper+' pages');assert.equal(result.sizes.length,1,'Consistent native sheet dimensions');const [w,h]=result.sizes[0].split('x').map(Number);assert.ok(Math.abs(w-(paper==='a4'?595.275591:612))<.001&&Math.abs(h-(paper==='a4'?841.889764:792))<.001,'Correct native paper dimensions');assert.ok(result.checked>0,'Visible geometry was checked');assert.deepEqual(result.issues,[],paper+' actual ink/text safe area');
  }
 }finally{await browser.close()}
 report.status='PASS';fs.writeFileSync(reportPath,JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
})().catch(e=>{report.failure=e.message;fs.mkdirSync(path.dirname(reportPath),{recursive:true});fs.writeFileSync(reportPath,JSON.stringify(report,null,2));console.error(e);process.exit(1)});
