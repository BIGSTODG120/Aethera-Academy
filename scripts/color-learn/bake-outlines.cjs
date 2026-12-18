// Preserve the illustrator's white-shape occlusion in a separate editable-color/ink composition.
// Output remains SVG geometry: visible curve fragments become sub-point vector polylines, never bitmap traces.
const {playwright,launchOptions}=require('../qa-runtime.cjs');const {chromium}=playwright();
const fs=require('fs');
(async()=>{
 const payload=JSON.parse(fs.readFileSync('src/app/creative/content.json'));if(payload.contentVersion>='2026-12-17.1')throw Error('Use color-learn:source for the current illustrated assets.');
 const legacy=JSON.parse(fs.readFileSync('artifacts/color-learn/legacy-source.json'));
 const browser=await chromium.launch(launchOptions());const page=await browser.newPage();
 async function bake(source){await page.setContent(source);return page.evaluate(()=>{
  const root=document.querySelector('svg');
  // Sampling getPointAtLength across an M would join separate pen lifts.
  for(const el of [...root.querySelectorAll('path')]){
   const d=el.getAttribute('d')||'';
   if(/m/.test(d))throw new Error('Normalize relative moveto commands before baking visible ink.');
   const parts=d.match(/M[^M]*/g)||[];
   if(parts.length>1){for(const part of parts){const copy=el.cloneNode(false);copy.setAttribute('d',part);el.before(copy)}el.remove()}
  }
  const matrix=root.getScreenCTM().inverse(),geometries=[...root.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon')];
  const world=el=>matrix.multiply(el.getScreenCTM());
  const entries=geometries.map((el,index)=>{const m=world(el),inv=m.inverse(),b=el.getBBox(),points=[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].map(p=>new DOMPoint(...p).matrixTransform(m));return{el,index,m,inv,bounds:{x:Math.min(...points.map(p=>p.x)),y:Math.min(...points.map(p=>p.y)),right:Math.max(...points.map(p=>p.x)),bottom:Math.max(...points.map(p=>p.y))}}});
  const fills=entries.filter(o=>o.el.getAttribute('fill')==='white');const output=[];let clipped=0;
  const fmt=n=>String(Math.round(n*1000)/1000);
  function simplify(points,epsilon=.015){if(points.length<=2)return points;const a=points[0],b=points.at(-1),dx=b.x-a.x,dy=b.y-a.y,den=dx*dx+dy*dy;let best=0,split=0;for(let i=1;i<points.length-1;i++){const p=points[i],t=den?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/den)):0;const distance=(p.x-a.x-t*dx)**2+(p.y-a.y-t*dy)**2;if(distance>best){best=distance;split=i}}return best>epsilon*epsilon?[...simplify(points.slice(0,split+1),epsilon).slice(0,-1),...simplify(points.slice(split),epsilon)]:[a,b]}
  for(const item of entries){const {el,m,index}=item,stroke=el.getAttribute('stroke'),black=el.getAttribute('fill')==='black';if((!stroke||stroke==='none')&&!black)continue;
   const after=fills.filter(f=>f.index>index);let length=0;try{length=el.getTotalLength()}catch{continue}
   const scale=Math.hypot(m.a,m.b);const n=Math.max(1,Math.min(12000,Math.ceil(length*scale/.45)));const points=[];let hidden=0;
   for(let i=0;i<=n;i++){const p=el.getPointAtLength(length*i/n),q=p.matrixTransform(m);const covered=after.some(f=>{const b=f.bounds;if(q.x<b.x||q.x>b.right||q.y<b.y||q.y>b.bottom)return false;return f.el.isPointInFill(q.matrixTransform(f.inv))});points.push({q,covered});if(covered)hidden++}
   if(hidden===points.length)continue;
   if(hidden===0||black){const copy=el.cloneNode(false);copy.setAttribute('transform',`matrix(${[m.a,m.b,m.c,m.d,m.e,m.f].map(fmt).join(' ')})`);copy.setAttribute('fill',black?'black':'none');copy.removeAttribute('data-region');copy.removeAttribute('data-label');output.push(copy.outerHTML);continue}
   clipped++;let d='',fragment=[];
   const flush=()=>{if(fragment.length>1)d+=simplify(fragment).map((q,i)=>(i?'L':'M')+fmt(q.x)+' '+fmt(q.y)).join(' ')+' ';fragment=[]};
   for(const {q,covered} of points){if(covered){flush();continue}fragment.push(q)}flush();
   const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);p.setAttribute('fill','none');p.setAttribute('stroke',stroke||'black');p.setAttribute('stroke-width',fmt(Number(el.getAttribute('stroke-width')||1)*scale));p.setAttribute('stroke-linecap',el.getAttribute('stroke-linecap')||'round');p.setAttribute('stroke-linejoin',el.getAttribute('stroke-linejoin')||'round');if(el.hasAttribute('stroke-dasharray'))p.setAttribute('stroke-dasharray',el.getAttribute('stroke-dasharray').split(/[ ,]+/).map(v=>fmt(Number(v)*scale)).join(' '));output.push(p.outerHTML);
  }
  return {svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${root.getAttribute('viewBox')}" role="img" aria-label="Protected visible ink">${output.join('')}</svg>`,clipped};
 })}
 let total=0;
 for(let i=0;i<payload.pages.length;i++){const p=payload.pages[i];const a=await bake(p.printableSvg),b=await bake(p.a4Svg);p.outlineSvg=a.svg;p.a4OutlineSvg=b.svg;total+=a.clipped+b.clipped;if(i%10===9)console.log(`Baked ${i+1}/40 native illustration pairs`)}
 const legacyOutlines={};for(const p of legacy){legacyOutlines[p.id]={letter:(await bake(p.printableSvg)).svg,a4:(await bake(p.a4Svg)).svg}}
 fs.writeFileSync('src/app/creative/content.json',JSON.stringify(payload,null,2));fs.writeFileSync('artifacts/color-learn/generated/03_AETHERA_CONTENT_AND_VECTOR_ART.json',JSON.stringify({...payload,legacyOutlines},null,2));fs.writeFileSync('src/app/creative/legacy-outlines.json',JSON.stringify(legacyOutlines));await browser.close();console.log(`Visible-ink paths finished; ${total} hidden path fragments removed; no raster artwork created.`)
})().catch(e=>{console.error(e);process.exit(1)});
