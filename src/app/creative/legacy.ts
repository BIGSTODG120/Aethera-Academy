import { COLORING_PAGES } from '../academy/coloring'
import type { Activity } from './catalog'
import outlines from './legacy-outlines.json'
import archived from './archived-content.json'
import studio from './studio-content.json'
export const LEGACY_PAGES=COLORING_PAGES
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function classicLegacyActivity(id:string|null,customTitle?:string):Activity {
 const page=COLORING_PAGES.find(p=>'legacy:'+p.id===id)
 const regions:{id:string;label:string}[]=[]
 const art=page?.paths.map((d,i)=>{const closed=/z\s*$/i.test(d);const rid='r'+(i+1);if(closed)regions.push({id:rid,label:`${page.title}, area ${i+1}`});return `<path d="${d}" fill="${closed?'white':'none'}" stroke="black" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"${closed?` data-region="${rid}" data-label="${escape(page.title)}, area ${i+1}"`:''}/>`}).join('')??''
 const title=page?.title??customTitle??'My picture'
 const letters=Array.from(title),lines=Array.from({length:Math.max(1,Math.ceil(letters.length/26))},(_,i)=>letters.slice(i*26,i*26+26).join(''))
 const heading=lines.map((line,i)=>`<text x="54" y="${80+i*22}" fill="black" font-family="Arial" font-size="${lines.length>1||letters.length>20?18:25}" font-weight="700">${escape(line)}</text>`).join('')
 const inner=`<text x="54" y="49" fill="black" font-family="Arial" font-size="11" font-weight="700">AETHERA / ART STUDIO</text>${heading}<g transform="translate(54 165) scale(.504)">${art}</g>`
 const svg=(a4:boolean)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a4?'595.275591 841.889764':'612 792'}" role="img" aria-label="${escape(title)}"><title>${escape(title)}</title><rect width="${a4?595.275591:612}" height="${a4?841.889764:792}" fill="white"/><g transform="translate(0 0)">${inner}</g></svg>`
 const ink=(outlines as Record<string,{letter:string;a4:string}>)[id??'']
 return {id:id??'blank',bookId:'legacy',order:0,title,gradeBand:'All',minGrade:0,subjects:[],skill:'creative-practice',minutes:0,instructions:[page?.note??'A blank page for your next idea.','The outline stays protected while you draw.'],task:'Make something that feels like you.',answerKey:'Creative work has no single answer.',traceText:'',altText:title,artworkSvg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 750">${art}</svg>`,printableSvg:svg(false),a4Svg:svg(true),outlineSvg:ink?.letter,a4OutlineSvg:ink?.a4,pdfPage:0,regions,safetyNote:''}
}
export function legacyActivity(id:string|null,customTitle?:string):Activity {return studio.pages.find(p=>p.id===id) as Activity??classicLegacyActivity(id,customTitle)}
export function resolveSource(pageId:string|null,activities:Activity[],title?:string,contentVersion?:string) {if(contentVersion&&contentVersion<'2026-12-17.1'){const old=archived.pages.find(p=>p.id===pageId);if(old)return old as Activity;if(pageId?.startsWith('legacy:'))return classicLegacyActivity(pageId,title)}return activities.find(p=>p.id===pageId)??legacyActivity(pageId,title)}
