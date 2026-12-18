const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const convert=(...args)=>require('./vectorize-art.cjs').convert(...args);
const root=path.resolve(__dirname,'../..'),plan=JSON.parse(fs.readFileSync(path.join(__dirname,'storyboards.json')));
const args=process.argv.slice(2),arg=(key,fallback)=>args.includes(key)?args[args.indexOf(key)+1]:fallback;
const originals=path.resolve(arg('--source-dir',path.join(root,'artifacts/color-learn/original-illustrations'))),partial=args.includes('--partial');
const output=path.join(root,'public/color-learn/art'),reportDir=path.join(root,'artifacts/color-learn');
fs.mkdirSync(output,{recursive:true});fs.mkdirSync(reportDir,{recursive:true});
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function text(x,y,value,size=11,bold=false,anchor='start'){return '<text x="'+x+'" y="'+y+'" font-family="Arial" font-size="'+size+'" fill="black" font-weight="'+(bold?'700':'400')+'" text-anchor="'+anchor+'">'+esc(value)+'</text>'}
function wrap(s,max){const rows=[];let line='';for(const word of s.split(/\s+/)){if((line+' '+word).trim().length>max&&line){rows.push(line);line=word}else line+=(line?' ':'')+word}if(line)rows.push(line);return rows}
function native(inner,title,paper){const w=paper==='a4'?595.275591:612,h=paper==='a4'?841.889764:792;return '<svg xmlns="http://www.w3.org/2000/svg" width="'+(paper==='a4'?'210mm':'8.5in')+'" height="'+(paper==='a4'?'297mm':'11in')+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(title)+'"><title>'+esc(title)+'</title><rect width="'+w+'" height="'+h+'" fill="white"/>'+inner+'</svg>'}
function activityLayout(p,meta,paper,inkOnly=false){
 const h=paper==='a4'?841.889764:792,extra=h-792,x=55.5,artH=500,artW=meta.width/meta.height*artH,artX=x+(504-artW)/2;
 let inner=inkOnly?'':text(x,46,'AETHERA ACADEMY / COLOR & LEARN',9.5,true)+text(558.5,46,'GRADES '+p.gradeBand+(p.minGrade===4?' / GRADE 4+':p.minGrade===5?' / GRADE 5':''),9.5,true,'end')+text(x,76,p.title,22,true)+text(x,98,p.storyBeat+' / '+plan.subjects.find(s=>s.id===p.subjects[0]).name,10);
 inner+='<g transform="translate('+artX+' 112) scale('+(artH/meta.height)+')"><!--AETHERA_ART--></g>';
 if(!inkOnly){inner+=text(x,625+extra*.4,'THINK / EXPLAIN / TRY',9,true);const lines=wrap(p.task,80);if(lines.length>3)throw Error('Question too long for layout: '+p.id);lines.forEach((line,i)=>inner+=text(x,643+extra*.4+i*13,line,12));}
 const top=676+extra,base=730+extra;
 inner+='<path d="M54.5 '+top+' H558.5 M54.5 '+base+' H558.5" fill="none" stroke="black" stroke-width=".75"/><path d="M54.5 '+(699.625+extra)+' H558.5" fill="none" stroke="black" stroke-width=".75" stroke-dasharray="4 4"/><path d="M54.5 '+(740.125+extra)+' H558.5" fill="none" stroke="black" stroke-width=".75" stroke-dasharray="2 4"/>';
 {const scale=.84375,advance=Math.min(62,450/p.traceText.length);Array.from(p.traceText).forEach((c,i)=>{if(c===' ')return;const glyph=plan.glyphs[c];if(!glyph)throw Error('Unknown trace glyph '+c);inner+='<g transform="translate('+(x-8+i*advance)+' '+(660.8125+extra)+') scale('+scale+')">'+glyph.paths.map(d=>'<path d="'+d+'" fill="none" stroke="black" stroke-width="1.422222" stroke-dasharray="3.5 3.5" stroke-linecap="round"/>').join('')+'</g>'})}
 const result=native(inner,p.title,paper);return inkOnly?result.replace(/<rect width="[^"]*" height="[^"]*" fill="white"\/>/,''):result;
}
function cover(book,firstArt,meta,paper){
 const h=paper==='a4'?841.889764:792,x=55.5,artH=495,artW=meta.width/meta.height*artH,artX=x+(504-artW)/2;
 let inner=text(x,46,'AETHERA ACADEMY',11,true)+text(x,84,book.title,29,true)+text(x,110,'GRADES '+book.gradeBand+' / '+book.pageIds.length+' ILLUSTRATED ADVENTURES',11,true);
 inner+='<g transform="translate('+artX+' 132) scale('+(artH/meta.height)+')">'+firstArt+'</g>';
 wrap(book.story,83).forEach((line,i)=>inner+=text(x,653+i*15,line,11));
 inner+=text(x,h-73,'Belongs to',11,true)+'<path d="M125 '+(h-70)+' H558.5" fill="none" stroke="black" stroke-width=".7"/>'+text(x,h-44,(paper==='a4'?'A4':'US Letter')+' / Actual Size 100% / single-sided',9);
 return native(inner,book.title+' cover',paper);
}
function keyPage(book,rows,paper,index){
 const h=paper==='a4'?841.889764:792,x=55.5;let inner=text(x,46,'AETHERA ACADEMY / HELPER NOTES',10,true)+text(x,83,book.title+': teaching key',21,true)+text(x,105,'PART '+(index+1)+' / Discuss the reasoning; accept justified alternatives.',10);let y=135;
 for(const p of rows){inner+=text(x,y,p.order+'. '+p.title+(p.minGrade===4?' (grade 4+)':p.minGrade===5?' (grade 5)':''),12,true);y+=17;for(const line of wrap(p.answerKey,93)){inner+=text(x,y,line,10.5);y+=13}y+=15}
 if(y>h-72)throw Error('Teaching key overflow '+book.id);
 inner+=text(x,h-49,'Creative participation is not an answer score. Real-world work needs appropriate supervision.',9);
 return native(inner,book.title+' teaching key '+(index+1),paper);
}
const innerSvg=s=>s.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'').replace(/<title>[\s\S]*?<\/title>/,'');
(async()=>{
 const missing=plan.pages.filter(p=>!fs.existsSync(path.join(originals,p.id+'.png'))&&!fs.existsSync(path.join(output,p.id+'.svg')));
 const sourceIndexPath=path.join(__dirname,'illustration-sources.json'),sourceIndex=fs.existsSync(sourceIndexPath)?JSON.parse(fs.readFileSync(sourceIndexPath)):{};
 if(missing.length&&!partial)throw Error('Missing '+missing.length+' original illustrations. No catalog was replaced.');
 const pages=[],assets={},provenance=[];
 for(const p of plan.pages){delete p.printCalibration;p.instructions=[p.task,'Color the story and trace '+p.traceText+'.']}
 for(const p of plan.pages){
  const png=path.join(originals,p.id+'.png'),file=path.join(output,p.id+'.svg');
  if(!fs.existsSync(png)&&!fs.existsSync(file)){if(partial)continue;throw Error('Missing '+png)}
  const hasPng=fs.existsSync(png),inputHash=hasPng?hash(fs.readFileSync(png)):(sourceIndex[p.id]?.sourceSha256??null),metaPath=path.join(reportDir,'art-metadata',p.id+'.json');fs.mkdirSync(path.dirname(metaPath),{recursive:true});
  let meta=fs.existsSync(metaPath)?JSON.parse(fs.readFileSync(metaPath)):null;
  const knownHash=meta?.sourceSha256??sourceIndex[p.id]?.sourceSha256;
  if(!fs.existsSync(file)||(hasPng&&knownHash&&knownHash!==inputHash)||(hasPng&&meta&&meta.algorithmVersion!==2)){await convert(png,file,p.title);fs.renameSync(file+'.json',metaPath);meta=JSON.parse(fs.readFileSync(metaPath))}
  const svg=fs.readFileSync(file,'utf8');
  if(!meta){const box=svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);if(!box)throw Error('Invalid vector viewBox '+p.id);const regions=[...svg.matchAll(/data-region="([^"]+)" data-label="([^"]+)"/g)].map(m=>({id:m[1],label:m[2].replaceAll('&amp;','&').replaceAll('&quot;','"')}));meta={algorithmVersion:2,width:Number(box[1]),height:Number(box[2]),sourceSha256:inputHash,regions,method:sourceIndex[p.id]?.method??'Stored original vector illustration; source detail is not reconstructed.'};fs.writeFileSync(metaPath,JSON.stringify(meta))}
  sourceIndex[p.id]={sourceSha256:meta.sourceSha256,nativePixels:[meta.width,meta.height],method:meta.method};
  // This build metadata is not a public downloadable asset.
  const relative='color-learn/art/'+p.id+'.svg';assets[p.id]={svg,meta};
  pages.push({...p,assetPath:relative,artworkSvg:'asset:'+relative,printableSvg:activityLayout(p,meta,'letter'),a4Svg:activityLayout(p,meta,'a4'),outlineSvg:activityLayout(p,meta,'letter',true),a4OutlineSvg:activityLayout(p,meta,'a4',true),regions:meta.regions.map(({id,label})=>({id,label})),traceCapToBaselinePt:54,modeSupport:['region-color','brush','eraser','trace','paper-color','discuss']});
  provenance.push({id:p.id,nativePixels:[meta.width,meta.height],sourceSha256:inputHash,svgSha256:hash(Buffer.from(svg)),regions:meta.regions.length,method:meta.method});
  console.log('Prepared '+p.title+' / '+meta.regions.length+' real color areas');
 }
 const coversDir=path.join(root,'public/color-learn/covers');fs.mkdirSync(coversDir,{recursive:true});
 const bookList=[],letter=[],a4=[];let pdfPage=1;
 for(const b of plan.books){
  const rows=pages.filter(p=>p.bookId===b.id);if(!rows.length)continue;
  const coverIds={'K-2':'aethera-k-2-logistics-story','3-5':'aethera-3-5-04-map','6-8':'aethera-6-8-03-truss','9-12':'aethera-9-12-construction-story'};const book={...b,pageIds:rows.map(p=>p.id)},first=assets[coverIds[b.gradeBand]]??assets[rows[0].id],art=innerSvg(first.svg),start=pdfPage;
  for(const paper of ['letter','a4']){
   const coverText=cover(book,art,first.meta,paper),coverName=b.id+'-'+paper+'.svg';fs.writeFileSync(path.join(coversDir,coverName),coverText);
   book[paper==='letter'?'coverSvg':'a4CoverSvg']='asset:color-learn/covers/'+coverName;
   const keys=[];
   for(let i=0;i<rows.length;i+=8){const name=b.id+'-key-'+(i/8+1)+'-'+paper+'.svg';fs.writeFileSync(path.join(coversDir,name),keyPage(book,rows.slice(i,i+8),paper,i/8));keys.push('asset:color-learn/covers/'+name)}
   book[paper==='letter'?'keySvgs':'a4KeySvgs']=keys;book[paper==='letter'?'keySvg':'a4KeySvg']=keys[0];
   const sheets=[coverText,...rows.map(p=>(paper==='letter'?p.printableSvg:p.a4Svg).replace('<!--AETHERA_ART-->',innerSvg(assets[p.id].svg))),...keys.map(k=>fs.readFileSync(path.join(root,'public',k.slice(6)),'utf8'))];
   (paper==='letter'?letter:a4).push(...sheets);
  }
  pdfPage+=1;for(const p of rows){p.pdfPage=pdfPage;pdfPage+=1}pdfPage+=book.keySvgs.length;book.pdfRange=[start,pdfPage-1];bookList.push(book);
 }
 const content={schemaVersion:1,contentVersion:plan.contentVersion,brand:'Aethera Academy',sourceRevision:'d7dd3c7',provenance:{illustrations:'Distinct built-in image_gen story illustrations, converted to smooth printable Bezier ink and closed coloring areas. Native source dimensions and hashes are retained; tracing does not restore absent detail.',characters:'Original Aethera fox/Sprout concepts for young learners; original age-appropriate subjects for older bands. No VSK characters or artwork copied.'},printPolicy:{pagePoints:[612,792],a4PagePoints:[595.275591,841.889764],safeMarginIn:.5,bindingMarginIn:.75,scalePercent:100,bleedIn:0,singleSided:true,traceCapToBaselinePt:54,guidePt:.75,traceStrokePt:1.2,instructionPt:12,rasterMinimumEffectivePpi:300,note:'Final printed art is Bezier vector geometry. Its illustration detail derives from the recorded native generated source, not a claimed reconstructed 600-PPI bitmap.'},subjects:plan.subjects,glyphs:plan.glyphs,books:bookList,pages};
 fs.writeFileSync(path.join(root,'src/app/creative/content.json'),JSON.stringify(content,null,2));
 if(!partial)fs.writeFileSync(sourceIndexPath,JSON.stringify(sourceIndex,null,2));
 fs.writeFileSync(path.join(reportDir,'illustration-provenance.json'),JSON.stringify({partial,expected:plan.pages.length,prepared:pages.length,missing:missing.map(p=>p.id),illustrations:provenance},null,2));
 for(const [paper,sheets] of [['letter',letter],['a4',a4]]){const w=paper==='letter'?'8.5in':'210mm',h=paper==='letter'?'11in':'297mm';const html='<!doctype html><meta charset="utf-8"><title>Aethera illustrated activity books</title><style>@page{size:'+paper+';margin:0}*{box-sizing:border-box}html,body{padding:0;margin:0}section{width:'+w+';height:'+h+';break-after:page}section:last-child{break-after:auto}svg{display:block;width:100%;height:100%}</style>'+sheets.map(s=>'<section>'+s+'</section>').join('');fs.writeFileSync(path.join(reportDir,'books-'+paper+'.html'),html)}
 console.log(JSON.stringify({partial,activities:pages.length,books:bookList.length,printPages:letter.length,regions:pages.reduce((n,p)=>n+p.regions.length,0)}));
})().catch(e=>{console.error(e);process.exit(1)});
