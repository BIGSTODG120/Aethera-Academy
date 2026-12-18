// Detect invented dark ink away from the original in every composited page.
const {playwright,launchOptions}=require('../qa-runtime.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const payload=JSON.parse(fs.readFileSync('src/app/creative/content.json'));
 const legacy=JSON.parse(fs.readFileSync('artifacts/color-learn/legacy-source.json'));
 const legacyInk=JSON.parse(fs.readFileSync('src/app/creative/legacy-outlines.json'));
 const browser=await playwright().chromium.launch(launchOptions()),page=await browser.newPage();
 const results=[];
 async function compare(id,paper,source,outline,control=false){
  const result=await page.evaluate(async({source,outline})=>{
   const parser=new DOMParser(),src=parser.parseFromString(source,'image/svg+xml').documentElement,ink=parser.parseFromString(outline,'image/svg+xml').documentElement;
   const v=src.viewBox.baseVal,w=Math.ceil(v.width),h=Math.ceil(v.height);
   async function pixels(svg){svg.setAttribute('width',String(w));svg.setAttribute('height',String(h));const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));const image=new Image();await new Promise((r,j)=>{image.onload=r;image.onerror=j;image.src=url});const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,w,h);x.drawImage(image,0,0,w,h);URL.revokeObjectURL(url);return x.getImageData(0,0,w,h).data}
   const original=await pixels(src.cloneNode(true));for(const child of [...ink.children])src.appendChild(child.cloneNode(true));const combined=await pixels(src);
   let extra=0;const examples=[];
   const dark=(data,x,y,threshold=420)=>{const i=(y*w+x)*4;return data[i]+data[i+1]+data[i+2]<threshold};
   for(let y=3;y<h-3;y++)for(let x=3;x<w-3;x++){if(!dark(combined,x,y)||dark(original,x,y,750))continue;let near=false;for(let dy=-2;dy<=2&&!near;dy++)for(let dx=-2;dx<=2;dx++)if(dark(original,x+dx,y+dy,750)){near=true;break}if(!near){extra++;if(examples.length<3)examples.push([x,y])}}
   return {extraInkPixels:extra,examples}
  },{source,outline});
  if(control){assert.ok(result.extraInkPixels>100,'The audit must detect a deliberately invented diagonal.');return}
  results.push({id,paper,...result});assert.equal(result.extraInkPixels,0,id+' '+paper+': invented ink '+JSON.stringify(result));
 }
 try{
  await compare('intentional-regression-control','letter',payload.pages[0].printableSvg,payload.pages[0].outlineSvg.replace('</svg>','<path d="M80 200 L500 500" fill="none" stroke="black" stroke-width="2"/></svg>'),true);
  for(const p of payload.pages){await compare(p.id,'letter',p.printableSvg,p.outlineSvg);await compare(p.id,'a4',p.a4Svg,p.a4OutlineSvg)}
  for(const p of legacy){await compare(p.id,'letter',p.printableSvg,legacyInk[p.id].letter);await compare(p.id,'a4',p.a4Svg,legacyInk[p.id].a4)}
  fs.writeFileSync('artifacts/color-learn/ink-audit.json',JSON.stringify({status:'PASS',compositions:results.length,negativeControlDetected:true,scope:'No added dark pixels more than two pixels from original ink at one point per pixel. Edge antialiasing is tolerated.',results},null,2));console.log('PASS: '+results.length+' interactive compositions; no invented ink away from original.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
