import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useSearchParams } from 'react-router'
import { useAcademy } from '../academy/store'
import { Button,buttonClass } from '../components/ui'
import { ACTIVITIES, activityById, bookById } from './catalog'
import { getDocument } from './storage'
import { ComposedPage } from './svg'
import { resolveSource } from './legacy'
import { CONTENT_VERSION, type CreativeDocument } from './model'
import { loadActivity, loadedActivity, loadSvg, loadedSvg } from './assets'
const xml=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function customPage(title:string,lines:string[],paper:'letter'|'a4') {
 const chars=Array.from(title).slice(0,80),headings=Array.from({length:Math.max(1,Math.ceil(chars.length/30))},(_,i)=>chars.slice(i*30,i*30+30).join(''))
 const heading=headings.map((line,i)=>`<text x="55.5" y="${83+i*20}" font-family="Arial" font-size="16" font-weight="700">${xml(line)}</text>`).join('')
 const w=paper==='letter'?612:595.275591,h=paper==='letter'?792:841.889764,x=55.5
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${xml(title)}"><rect width="${w}" height="${h}" fill="white"/><text x="${x}" y="54" font-family="Arial" font-size="12" font-weight="700">AETHERA / EXPLORER COLLECTION</text>${heading}${lines.flatMap((s,i)=>{const words=s.split(' '),rows:string[]=[];let row='';for(const word of words){if((row+' '+word).length>79){rows.push(row);row=word}else row+=(row?' ':'')+word}if(row)rows.push(row);return rows.slice(0,3).map((ln,j)=>`<text x="${x}" y="${146+i*53+j*14}" font-family="Arial" font-size="11">${xml(ln)}</text>`)}).join('')}<text x="${x}" y="${h-46}" font-family="Arial" font-size="10">${paper==='a4'?'A4':'US Letter'} / Actual Size 100% / single-sided / no bleed</text></svg>`
}
export function ColorPrint() {
 const {activeId}=useAcademy();const [query]=useSearchParams();const [doc,setDoc]=useState<CreativeDocument|null>(null);const [rasterSize,setRasterSize]=useState<{width:number;height:number}|undefined>();const [ready,setReady]=useState(false);const [error,setError]=useState('')
 const paper=query.get('paper')==='a4'?'a4':'letter',kind=query.get('kind')??'blank',docId=query.get('doc'),book=bookById(query.get('book')??'')
 useEffect(()=>{let live=true;setReady(false);setError('');void (async()=>{try{let found:CreativeDocument|null=null;if(docId){found=await getDocument(docId,activeId!);if(!found)throw new Error('This saved print snapshot is unavailable for this learner.')}let nativeSize: {width:number;height:number}|undefined;if(found?.baseRasterDataUrl){const image=new Image();image.src=found.baseRasterDataUrl;await image.decode();nativeSize={width:Math.min(504,image.naturalWidth*72/300),height:Math.min(378,image.naturalHeight*72/300)}}const selected=found?[resolveSource(found.pageId,ACTIVITIES,found.title,found.contentVersion)]:(book?.pageIds??(query.get('ids')??'').split(',').filter(Boolean)).map(activityById).filter((p):p is NonNullable<typeof p>=>!!p);await Promise.all(selected.map(loadActivity));if(book)await Promise.all([book.coverSvg,book.a4CoverSvg,...(book.keySvgs??[book.keySvg]),...(book.a4KeySvgs??[book.a4KeySvg])].map(loadSvg));await document.fonts.ready;if(live){setDoc(found);setRasterSize(nativeSize);setReady(true)}}catch(e){if(live)setError((e as Error).message)}})();return()=>{live=false}},[docId,activeId,query.toString()])
 useEffect(()=>{if(!ready)return;document.body.classList.add('creative-printing');return()=>document.body.classList.remove('creative-printing')},[ready])
 const ids=book?.pageIds??(query.get('ids')??'').split(',').filter(Boolean).slice(0,80)
 const pages:{source:string;outline?:string;doc?:CreativeDocument|null}[]=[]
 if(doc){const p=loadedActivity(resolveSource(doc.pageId,ACTIVITIES,doc.title,doc.contentVersion));pages.push({source:paper==='a4'?p.a4Svg:p.printableSvg,outline:paper==='a4'?p.a4OutlineSvg:p.outlineSvg,doc:kind==='colored'?doc:null})}
 else if(book){if(query.get('cover')!=='0')pages.push({source:loadedSvg(paper==='a4'?book.a4CoverSvg:book.coverSvg)});for(const id of ids){const item=activityById(id);const p=item?loadedActivity(item):undefined;if(p)pages.push({source:paper==='a4'?p.a4Svg:p.printableSvg})}if(query.get('key')==='1')for(const key of (paper==='a4'?book.a4KeySvgs??[book.a4KeySvg]:book.keySvgs??[book.keySvg]))pages.push({source:loadedSvg(key)})}
 else {
  const valid=ids.map(activityById).filter((p):p is NonNullable<typeof p>=>!!p).map(loadedActivity)
  if(query.get('cover')==='1'&&valid.length)pages.push({source:customPage(query.get('title')??'My field journal',['COLOR / TRACE / CREATE','An explorer collection assembled on this device.','Name: __________________________________________',...valid.slice(0,7).map((p,i)=>`${i+1}. ${p.title}`)],paper)})
  for(const p of valid)pages.push({source:paper==='a4'?p.a4Svg:p.printableSvg})
  if(query.get('key')==='1')for(let i=0;i<valid.length;i+=10)pages.push({source:customPage('Teaching key',valid.slice(i,i+10).map((p,j)=>`${i+j+1}. ${p.title}: ${p.answerKey}`),paper)})
 }
 if(error)return <div className="cl-empty"><h1>Print snapshot unavailable</h1><p role="alert">{error}</p><Link className={buttonClass()} to="/color-learn">Back to the library</Link></div>
 if(!ready)return <p role="status">Preparing your pages…</p>
 if(!pages.length)return <div className="cl-empty"><h1>No pages selected</h1><Link to="/color-learn/build" className={buttonClass()}>Build a book</Link></div>
 return <div className="cl-print-preview"><div className="cl-print-toolbar no-print"><div><p className="cl-eyebrow">READY FOR PAPER</p><h1>{kind==='colored'?'My colored work':'Your printable collection'}</h1><p>{pages.length} {pages.length===1?'page':'pages'} / {paper==='a4'?'A4, 210 × 297 mm':'US Letter, 8.5 × 11 in'} / {kind==='colored'?'saved color layers':'original blank activities'}</p><p>Choose Actual Size / 100%, single-sided, high quality. Turn off browser headers and footers.</p>{doc&&doc.contentVersion<CONTENT_VERSION&&<p>This saved preview keeps the illustration selected when it was created.</p>}{doc?.baseRasterDataUrl&&<p>Older raster gallery art is placed at its native 300-PPI size. Its original detail is preserved; it may print smaller than the page.</p>}</div><Button variant="lime" onClick={()=>window.print()}>Print / Save PDF</Button><Link to={doc?.pageId?.startsWith('legacy:')||doc?.pageId===null?'/art':'/color-learn'} className={buttonClass('paper')}>Back to studio</Link></div>
  <div className="cl-preview-grid">{pages.map((p,i)=><svg key={i} viewBox={paper==='a4'?'0 0 595.275591 841.889764':'0 0 612 792'} aria-label={`Print preview page ${i+1}`}><ComposedPage source={p.source} outline={p.outline} document={p.doc} rasterSize={p.doc?rasterSize:undefined} prefix={'preview'+i}/></svg>)}</div>
  {createPortal(<div className={`cl-print-host cl-paper-${paper}`}><style>{`@media print{@page{size:${paper==='a4'?'A4':'letter'};margin:0}}`}</style>{pages.map((p,i)=><div className="cl-print-sheet" key={i}><svg xmlns="http://www.w3.org/2000/svg" viewBox={paper==='a4'?'0 0 595.275591 841.889764':'0 0 612 792'}><ComposedPage source={p.source} outline={p.outline} document={p.doc} rasterSize={p.doc?rasterSize:undefined} prefix={'paper'+i}/></svg></div>)}</div>,document.body)}
 </div>
}
