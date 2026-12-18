import type { Activity } from './catalog'
import { parseSafeSvg } from './svg'
const activities=new Map<string,Activity>(),sources=new Map<string,string>(),pending=new Map<string,Promise<string>>()
export function assetUrl(source:string) {return source.startsWith('asset:')?import.meta.env.BASE_URL+source.slice(6):'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source)}
export function previewUrl(source:string) {return /^asset:color-learn\/(art|covers)\/[a-z0-9-]+\.svg$/.test(source)?assetUrl(source.replace(/\/(art|covers)\//,'/previews/').replace(/\.svg$/,'.webp')):assetUrl(source)}
export async function loadSvg(source:string):Promise<string> {
 if(!source.startsWith('asset:'))return source
 if(sources.has(source))return sources.get(source)!
 let request=pending.get(source)
 if(!request){request=(async()=>{const response=await fetch(import.meta.env.BASE_URL+source.slice(6));if(!response.ok)throw new Error('This illustration could not load. Check the connection and try again.');const value=await response.text();parseSafeSvg(value);sources.set(source,value);return value})().catch(e=>{pending.delete(source);throw e});pending.set(source,request)}
 return request
}
export const loadedSvg=(source:string)=>sources.get(source)??source
export const loadedActivity=(page:Activity)=>page.assetPath?(activities.get(page.id)??page):page
export async function loadActivity(page:Activity):Promise<Activity> {
 if(!page.assetPath)return page
 const cached=activities.get(page.id);if(cached)return cached
 const source=await loadSvg('asset:'+page.assetPath),root=parseSafeSvg(source)
 const ink=root.querySelector('[data-ink]');if(!ink)throw new Error('This illustration is incomplete.')
 const content=Array.from(root.children).filter(n=>n.localName!=='title').map(n=>n.outerHTML).join('')
 const next={...page,printableSvg:page.printableSvg.replace('<!--AETHERA_ART-->',content),a4Svg:page.a4Svg.replace('<!--AETHERA_ART-->',content),outlineSvg:page.outlineSvg?.replace('<!--AETHERA_ART-->',ink.outerHTML),a4OutlineSvg:page.a4OutlineSvg?.replace('<!--AETHERA_ART-->',ink.outerHTML)}
 activities.set(page.id,next);return next
}
