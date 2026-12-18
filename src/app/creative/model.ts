export type CreativeTool = 'brush' | 'eraser' | 'trace' | 'line' | 'circle' | 'square' | 'stamp'
export type CreativePoint = [number, number]
export interface CreativeStroke { tool: CreativeTool; points: CreativePoint[]; color: string; width: number; stamp?: string }
export interface CreativeDocument {
  schemaVersion: 1; contentVersion: string; id: string; learnerId: string; pageId: string | null
  title: string; strokes: CreativeStroke[]; regionColors: Record<string, string>; response: string
  updatedAt: number; completedAt?: number; baseRasterDataUrl?: string
}
export interface CreativeBook { schemaVersion: 1; id: string; learnerId: string; title: string; pageIds: string[]; cover: boolean; key: boolean; paper: 'letter' | 'a4' }
export const CONTENT_VERSION = '2026-12-17.1'
export const PALETTE = [
  ['Midnight','#17243b'],['Ocean','#3277df'],['Lagoon','#35c9c5'],['Lime','#b9ef52'],['Sunshine','#ffd45c'],
  ['Tangerine','#ff9a62'],['Rose','#ee80a0'],['Violet','#a28de5'],['Cocoa','#a47d61'],['White','#ffffff'],
] as const
const TOOLS: string[] = ['brush','eraser','trace','line','circle','square','stamp']
const invalidText = (s: string) => /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(s)
const colorOK = (s: unknown): s is string => typeof s === 'string' && /^#[\da-f]{6}$/i.test(s)
export function validDocument(raw: unknown): CreativeDocument | null {
  if (!raw || typeof raw !== 'object') return null
  const v = raw as CreativeDocument
  if (v.schemaVersion !== 1 || typeof v.id !== 'string' || v.id.length > 160 || typeof v.learnerId !== 'string' || v.learnerId.length > 100 || !(v.pageId === null || typeof v.pageId === 'string') || typeof v.title !== 'string' || v.title.length > 100 || invalidText(v.title) || !Number.isFinite(v.updatedAt) || typeof v.response !== 'string' || v.response.length > 2000 || typeof v.contentVersion !== 'string' || !['2026-12-16.3',CONTENT_VERSION].includes(v.contentVersion)) return null
  if (!Array.isArray(v.strokes) || v.strokes.length > 500 || !v.regionColors || typeof v.regionColors !== 'object' || Array.isArray(v.regionColors) || Object.keys(v.regionColors).length > 1500) return null
  let points = 0
  for (const s of v.strokes) {
    if (!s || !TOOLS.includes(s.tool) || !colorOK(s.color) || !Number.isFinite(s.width) || s.width < .5 || s.width > 50 || !Array.isArray(s.points) || !s.points.length || s.points.length > 10000) return null
    points += s.points.length
    if (s.points.some(p => !Array.isArray(p) || p.length !== 2 || p.some(n => !Number.isFinite(n) || n < -50 || n > 1000))) return null
    if (s.stamp !== undefined && !['star','kip','crest','sprout','leaf','brick'].includes(s.stamp)) return null
  }
  if (points > 50000 || Object.entries(v.regionColors).some(([k,c]) => !/^r\d{1,5}$/.test(k) || !colorOK(c))) return null
  if (v.completedAt !== undefined && !Number.isFinite(v.completedAt)) return null
  if (v.baseRasterDataUrl !== undefined && (typeof v.baseRasterDataUrl !== 'string' || v.baseRasterDataUrl.length > 2000000 || !/^data:image\/(?:png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v.baseRasterDataUrl))) return null
  return { schemaVersion:1, contentVersion:v.contentVersion, id:v.id,learnerId:v.learnerId,pageId:v.pageId,title:v.title,strokes:v.strokes.map(s=>({...s,points:s.points.map(p=>[p[0],p[1]])})),regionColors:{...v.regionColors},response:v.response,updatedAt:v.updatedAt,...(v.completedAt === undefined?{}:{completedAt:v.completedAt}),...(v.baseRasterDataUrl?{baseRasterDataUrl:v.baseRasterDataUrl}:{}) }
}
export function freshDocument(learnerId: string, pageId: string | null, title: string, id = `${learnerId}:${pageId ?? 'art-draft'}`): CreativeDocument {
  return {schemaVersion:1,contentVersion:CONTENT_VERSION,id,learnerId,pageId,title,strokes:[],regionColors:{},response:'',updatedAt:Date.now()}
}
export function validBook(raw: unknown): CreativeBook | null {
  if (!raw || typeof raw !== 'object') return null
  const v=raw as CreativeBook
  return v.schemaVersion===1 && typeof v.id==='string' && typeof v.learnerId==='string' && typeof v.title==='string' && v.title.length<=100 && !invalidText(v.title) && Array.isArray(v.pageIds) && v.pageIds.length<=80 && v.pageIds.every(p=>typeof p==='string'&&p.length<120) && typeof v.cover==='boolean' && typeof v.key==='boolean' && ['letter','a4'].includes(v.paper) ? {schemaVersion:1,id:v.id,learnerId:v.learnerId,title:v.title,pageIds:[...v.pageIds],cover:v.cover,key:v.key,paper:v.paper} : null
}
export function strokePath(s: CreativeStroke): string {
  const [a,b=a]=s.points
  if(s.tool==='line') return `M${a.join(' ')} L${b.join(' ')}`
  if(s.tool==='square') return `M${a[0]} ${a[1]} H${b[0]} V${b[1]} H${a[0]} Z`
  if(s.tool==='circle') {const cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2,rx=Math.abs(a[0]-b[0])/2,ry=Math.abs(a[1]-b[1])/2;return rx<.1||ry<.1?'':`M${cx-rx} ${cy} A${rx} ${ry} 0 1 0 ${cx+rx} ${cy} A${rx} ${ry} 0 1 0 ${cx-rx} ${cy}`}
  return `M${a.join(' ')} `+(s.points.length===1?`l0.01 0.01`:s.points.slice(1).map(p=>`L${p.join(' ')}`).join(' '))
}
export function traceCoverage(drawn: CreativePoint[], samples: CreativePoint[], tolerance=9): number {
  if(!drawn.length||!samples.length) return 0
  return Math.round(100*samples.filter(s=>drawn.some(p=>Math.hypot(s[0]-p[0],s[1]-p[1])<=tolerance)).length/samples.length)
}
export function bookCount(book: CreativeBook) { return book.pageIds.length+(book.cover?1:0)+(book.key?Math.ceil(book.pageIds.length/10):0) }
