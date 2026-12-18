import { createElement, Fragment, memo, useMemo } from 'react'
import { strokePath, type CreativeDocument, type CreativeStroke } from './model'
const ELEMENTS=new Set(['svg','g','path','rect','circle','ellipse','line','polyline','polygon','text','title','desc'])
const ATTRS=new Set(['d','x','y','x1','y1','x2','y2','width','height','rx','ry','cx','cy','r','points','fill','fill-rule','stroke','stroke-width','stroke-linecap','stroke-linejoin','stroke-dasharray','font-family','font-size','font-weight','text-anchor','transform','viewBox','data-region','data-label','data-ink','aria-label','role'])
const names:Record<string,string>={'fill-rule':'fillRule','stroke-width':'strokeWidth','stroke-linecap':'strokeLinecap','stroke-linejoin':'strokeLinejoin','stroke-dasharray':'strokeDasharray','font-family':'fontFamily','font-size':'fontSize','font-weight':'fontWeight','text-anchor':'textAnchor'}
export function parseSafeSvg(source:string) {
  const doc=new DOMParser().parseFromString(source,'image/svg+xml')
  if(doc.querySelector('parsererror')||doc.documentElement.localName!=='svg')throw new Error('The illustration could not be read.')
  let count=0
  for(const el of Array.from(doc.querySelectorAll('*'))){if(++count>5000||!ELEMENTS.has(el.localName))throw new Error('Unsupported SVG element.');for(const a of Array.from(el.attributes)){if(a.name==='xmlns')continue;if(!ATTRS.has(a.name)||/url\s*\(|javascript:|https?:|data:/i.test(a.value))throw new Error('Unsafe SVG attribute.')}}
  return doc.documentElement
}
type SvgMode = 'base' | 'paint' | 'outline' | 'labels' | 'highlight'
function renderNode(el:Element,key:string,mode:SvgMode,colors:Record<string,string>,regions:boolean):ReturnType<typeof createElement> | null {
 if(mode==='highlight'&&!['svg','g'].includes(el.localName)&&!colors[el.getAttribute('data-region')??''])return null
 if(mode==='outline'&&['text','title','desc'].includes(el.localName))return null
 if(mode==='paint'&&['text','title','desc'].includes(el.localName))return null
 if(mode==='labels'&&!['svg','g','text'].includes(el.localName))return null
 const props:Record<string,unknown>={key}
 for(const a of Array.from(el.attributes))if(a.name!=='xmlns')props[names[a.name]??a.name]=a.value
 const region=el.getAttribute('data-region')
 if(mode==='outline'&&el.localName!=='text'&&el.getAttribute('fill')==='white')props.fill='none'
 if((mode==='base'||mode==='paint')&&region&&colors[region])props.fill=colors[region]
 if(mode==='highlight'&&region){props.fill='none';props.stroke='#3277df';props.strokeWidth=2;props.strokeDasharray='5 3';props.vectorEffect='non-scaling-stroke'}
 if(regions&&region){props.style={cursor:'pointer'};props['aria-label']=el.getAttribute('data-label')??region}
 const children=Array.from(el.childNodes).map((n,i)=>n.nodeType===1?renderNode(n as Element,`${key}-${i}`,mode,colors,regions):n.nodeType===3?n.textContent:null)
 return createElement(el.localName==='svg'?'g':el.localName,props,...children)
}
export const SvgArt=memo(function SvgArt({source,mode='base',colors={},regions=false}:{source:string;mode?:SvgMode;colors?:Record<string,string>;regions?:boolean}) {
 const root=useMemo(()=>parseSafeSvg(source),[source]);return renderNode(root,'art',mode,colors,regions)
})
function mark(s:CreativeStroke) {
 const [x,y]=s.points[0]
 if(s.tool!=='stamp')return <path d={strokePath(s)} fill="none" stroke={s.color} strokeWidth={s.width} strokeLinecap="round" strokeLinejoin="round"/>
 const kind=s.stamp??'star'
 const d=kind==='star'?'M0 -23 L7 -7 L25 -7 L11 4 L16 22 L0 12 L-16 22 L-11 4 L-25 -7 L-7 -7 Z':kind==='leaf'?'M0 20 C-35 5 -20 -30 20 -25 C35 0 20 28 0 20 Z':kind==='crest'?'M-24 -25 Q0 -35 24 -25 V0 Q24 25 0 37 Q-24 25 -24 0 Z':kind==='brick'?'M-28 -16 H28 V16 H-28 Z M-28 0 H28 M0 -16 V0':kind==='sprout'?'M-23 -22 H23 V22 Q0 35 -23 22 Z M-10 -4 H-3 M5 -4 H12 M-8 12 Q0 20 8 12':'M-23 -8 L-29 -35 L-6 -20 M23 -8 L29 -35 L6 -20 M-25 0 A25 25 0 1 0 25 0 A25 25 0 1 0 -25 0 M-15 -5 H15 V6 H-15 Z'
 return <path d={d} transform={`translate(${x} ${y})`} fill="none" stroke={s.color} strokeWidth={Math.min(s.width,4)} strokeLinejoin="round"/>
}
export function StrokeLayer({strokes,prefix}:{strokes:CreativeStroke[];prefix:string}) {
 return <>{strokes.map((s,i)=>s.tool==='eraser'?null:<Fragment key={i}>
  <defs><mask id={`${prefix}-${i}`} maskUnits="userSpaceOnUse" x="0" y="0" width="612" height="842"><rect width="612" height="842" fill="white"/>{strokes.slice(i+1).filter(e=>e.tool==='eraser').map((e,j)=><path key={j} d={strokePath(e)} fill="none" stroke="black" strokeWidth={e.width} strokeLinecap="round"/>)}</mask></defs>
  <g mask={`url(#${prefix}-${i})`}>{mark(s)}</g>
 </Fragment>)}</>
}
export function ComposedPage({source,outline,document,prefix='print',rasterSize}:{source:string;outline?:string;document?:CreativeDocument|null;prefix?:string;rasterSize?:{width:number;height:number}}) {
 if(!document)return <SvgArt source={source}/>
 const a4=source.includes('841.889764'),extra=49.889764
 const newStudio=source.includes('Aethera illustrated Art Studio');
 const newLayout=document.contentVersion>='2026-12-17.1'&&document.pageId&&!document.pageId.startsWith('legacy:'),start=newLayout?632:576,end=newLayout?696:658
 const strokes=a4?document?.strokes.map(s=>({...s,points:s.points.map(([x,y])=>[x,y+(newStudio?(y<=712?0:y>=756?extra:extra*(y-712)/44):newLayout?(y<=612?0:y<=631?extra*.4*(y-612)/19:y<=669?extra*.4:y<=676?extra*(.4+.6*(y-669)/7):extra):(y<=start?0:y>=end?extra:extra*(y-start)/(end-start)))] as [number,number])})):document?.strokes
 const rasterWidth=rasterSize?.width??504,rasterHeight=rasterSize?.height??378
 return <><SvgArt source={source} mode="paint" colors={document.regionColors}/>{document.baseRasterDataUrl&&<image href={document.baseRasterDataUrl} x={54+(504-rasterWidth)/2} y={165+(378-rasterHeight)/2} width={rasterWidth} height={rasterHeight} preserveAspectRatio="xMidYMid meet"/>}<StrokeLayer strokes={strokes??[]} prefix={prefix}/><g pointerEvents="none" aria-hidden="true"><SvgArt source={outline??source} mode={outline?'base':'outline'}/><SvgArt source={source} mode="labels"/></g></>
}
