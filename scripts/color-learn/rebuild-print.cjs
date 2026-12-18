// Rebuild the native books from the shipped catalog and SVGs. No generation API
// or original PNGs/Potrace installation is needed to reproduce print layouts.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),content=JSON.parse(fs.readFileSync(path.join(root,'src/app/creative/content.json')));
if(content.pages.length!==57||content.books.length!==4)throw Error('The illustrated collection is incomplete.');
const read=reference=>{if(!/^asset:color-learn\/(?:art|covers)\/[a-z0-9-]+\.svg$/.test(reference))throw Error('Invalid illustration reference');return fs.readFileSync(path.join(root,'public',reference.slice(6)),'utf8')};
const inner=s=>s.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'').replace(/<title>[\s\S]*?<\/title>/,'');
const out=path.join(root,'artifacts/color-learn');fs.mkdirSync(out,{recursive:true});
for(const paper of ['letter','a4']){
 const sheets=[];
 for(const b of content.books){
  sheets.push(read(paper==='a4'?b.a4CoverSvg:b.coverSvg));
  for(const id of b.pageIds){const p=content.pages.find(p=>p.id===id);if(!p)throw Error('Unknown activity '+id);sheets.push((paper==='a4'?p.a4Svg:p.printableSvg).replace('<!--AETHERA_ART-->',inner(read('asset:'+p.assetPath))))}
  for(const key of (paper==='a4'?b.a4KeySvgs:b.keySvgs))sheets.push(read(key));
 }
 if(sheets.length!==69)throw Error('Incorrect print collection length.');
 const w=paper==='letter'?'8.5in':'210mm',h=paper==='letter'?'11in':'297mm';
 const html='<!doctype html><meta charset="utf-8"><title>Aethera illustrated activity books</title><style>@page{size:'+paper+';margin:0}*{box-sizing:border-box}html,body{padding:0;margin:0}section{width:'+w+';height:'+h+';break-after:page}section:last-child{break-after:auto}svg{display:block;width:100%;height:100%}</style>'+sheets.map(s=>'<section>'+s+'</section>').join('');
 fs.writeFileSync(path.join(out,'books-'+paper+'.html'),html);console.log('Prepared '+sheets.length+' native '+paper+' pages from stored vector assets.');
}
