// Build-time only. Requires pinned potrace 2.1.8 (POTRACE_MODULE may point to it).
// Curves preserve the generated composition; tracing does not invent source detail.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const modulePath=process.env.POTRACE_MODULE||'potrace';
const {Potrace}=require(modulePath);
const utils=require(path.join(path.dirname(require.resolve(modulePath)),'utils'));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const xml=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
function classify(tracer,ring){
 let signed=0;
 for(let i=0;i<ring.pt.length;i+=1){const a=ring.pt[i],b=ring.pt[(i+1)%ring.pt.length];signed+=a.x*b.y-b.x*a.y}
 const sign=signed>0?1:-1,bitmap=tracer._luminanceData;let votes=0,valid=0;
 for(let i=0;i<ring.pt.length;i+=Math.max(1,Math.floor(ring.pt.length/12))){
  const a=ring.pt[i],b=ring.pt[(i+1)%ring.pt.length],dx=b.x-a.x,dy=b.y-a.y;
  const x=Math.floor((a.x+b.x)/2-dy*sign*.4),y=Math.floor((a.y+b.y)/2+dx*sign*.4);
  if(x<0||y<0||x>=bitmap.width||y>=bitmap.height)continue;
  votes+=bitmap.data[y*bitmap.width+x]>=165?1:-1;valid+=1;
 }
 return valid>0&&votes>0;
}
async function convert(input,output,title){
 const bytes=fs.readFileSync(input),tracer=new Potrace({threshold:165,turdSize:4,alphaMax:1,optCurve:true,optTolerance:.3});
 await new Promise((resolve,reject)=>tracer.loadImage(bytes,e=>e?reject(e):resolve()));
 const inkTag=tracer.getPathTag('black').replace('<path ','<path data-ink="true" '),w=tracer._luminanceData.width,h=tracer._luminanceData.height;
 const white=tracer._pathlist.filter(p=>classify(tracer,p)).sort((a,b)=>a.minY-b.minY||b.area-a.area);
 const shapes=white.filter(p=>p.area>=200);
 const regions=shapes.map((p,i)=>{const x=(p.minX+p.maxX)/2,y=(p.minY+p.maxY)/2;return {id:'r'+(i+1),label:(y<h/3?'Upper':y>h*2/3?'Lower':'Middle')+' '+(x<w/3?'left':x>w*2/3?'right':'center')+' coloring area '+(i+1),d:utils.renderCurve(p.curve)+' Z',area:p.area}});
 const selected=new Map(shapes.map((p,i)=>[p,regions[i]]));
 const regionMarkup=white.map(p=>{const r=selected.get(p);return '<path d="'+utils.renderCurve(p.curve)+' Z" fill="white"'+(r?' data-region="'+r.id+'" data-label="'+r.label+'"':'')+'/>'}).join('');
 const art='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+xml(title)+'"><title>'+xml(title)+'</title><rect width="'+w+'" height="'+h+'" fill="white"/>'+regionMarkup+inkTag+'</svg>';
 fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,art);
 const meta={algorithmVersion:2,width:w,height:h,sourceSha256:hash(bytes),svgSha256:hash(Buffer.from(art)),regions:regions.map(({d,...r})=>r),inkTag,regionMarkup,method:'Potrace 2.1.8 smooth Bezier tracing; native source composition preserved; no detail restoration claim'};
 fs.writeFileSync(output+'.json',JSON.stringify(meta));return {file:output,width:w,height:h,regions:regions.length,svgBytes:Buffer.byteLength(art)};
}
module.exports={convert};
if(require.main===module)convert(process.argv[2],process.argv[3],process.argv[4]||'Aethera coloring illustration').then(r=>console.log(JSON.stringify(r))).catch(e=>{console.error(e);process.exit(1)});
