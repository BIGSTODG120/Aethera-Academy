import { describe,expect,test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { freshDocument, validDocument, validBook, strokePath, traceCoverage,bookCount } from '../src/app/creative/model'
import { ACTIVITIES,BOOKS } from '../src/app/creative/catalog'
import { parseCreative } from '../src/app/creative/storage'
describe('creative documents and actual authored content',()=>{
 test('retains all books, known subjects, stable ids and region references',()=>{
  expect(ACTIVITIES.length).toBe(57);expect(BOOKS.length).toBe(4)
  expect(new Set(ACTIVITIES.map(p=>p.id)).size).toBe(57)
  expect(new Set(ACTIVITIES.flatMap(p=>p.subjects)).size).toBe(14)
  for(const p of ACTIVITIES){expect(BOOKS.find(b=>b.id===p.bookId)?.pageIds).toContain(p.id);expect(p.printableSvg).toContain('612 792');expect(p.a4Svg).toContain('595.275591 841.889764');expect(new Set(p.regions.map(r=>r.id)).size).toBe(p.regions.length);const source=readFileSync('public/'+p.assetPath,'utf8');for(const r of p.regions)expect(source).toContain(`data-region="${r.id}"`)}
 })
 test('explicit suitability prevents a broad band being called exact grade',()=>{expect(ACTIVITIES.find(p=>p.id.endsWith('cyber4'))?.minGrade).toBe(4);expect(ACTIVITIES.find(p=>p.id.endsWith('ai5'))?.minGrade).toBe(5)})
 test('both native paper layouts place authored text inside the binding allowance',()=>{for(const p of ACTIVITIES)for(const svg of [p.a4Svg,p.printableSvg])for(const m of svg.matchAll(/<text x="([\d.]+)"/g))expect(Number(m[1])).toBeGreaterThanOrEqual(54)})
 test('validates a full editable document and returns detached stroke points',()=>{const d=freshDocument('a','legacy:kip','Kip');d.strokes=[{tool:'brush',color:'#3277df',width:7,points:[[10,20],[40,50]]}];const next=validDocument(d)!;expect(next.pageId).toBe('legacy:kip');next.strokes[0].points[0][0]=77;expect(d.strokes[0].points[0][0]).toBe(10)})
 test('rejects nonfinite points and out-of-bounds dimensions',()=>{const d=freshDocument('a',null,'Test');d.strokes=[{tool:'brush',color:'#3277df',width:7,points:[[NaN,20]]}];expect(validDocument(d)).toBeNull();d.strokes[0].points=[[1001,20]];expect(validDocument(d)).toBeNull();d.strokes[0].points=[[10,20]];d.strokes[0].width=200;expect(validDocument(d)).toBeNull()})
 test('rejects active color payloads, unknown tools and SVG raster imports',()=>{const d=freshDocument('a',null,'Test');d.regionColors={r1:'url(https://example.com)'};expect(validDocument(d)).toBeNull();d.regionColors={};d.baseRasterDataUrl='data:image/svg+xml,<svg onload="alert(1)"/>';expect(validDocument(d)).toBeNull()})
 test('enforces document limits without silently discarding strokes',()=>{const d=freshDocument('a',null,'Test');d.strokes=Array.from({length:501},()=>({tool:'brush' as const,color:'#3277df',width:2,points:[[1,1]] as [number,number][]}));expect(validDocument(d)).toBeNull()})
 test('a complete multi-stroke A covers its whole model',()=>{const left=Array.from({length:65},(_,i)=>[50-i*24/64,18+i] as [number,number]);const right=left.map(([x,y])=>[100-x,y] as [number,number]);const bar=Array.from({length:33},(_,i)=>[34+i,60] as [number,number]);const all=[...left,...right,...bar];expect(traceCoverage(all,all)).toBe(100);expect(traceCoverage(left,all)).toBeLessThan(75);expect(traceCoverage([],all)).toBe(0)})
 test('shape paths keep their document coordinates, including reverse drags',()=>{expect(strokePath({tool:'square',points:[[100,90],[20,40]],color:'#3277df',width:2})).toBe('M100 90 H20 V40 H100 Z');expect(strokePath({tool:'circle',points:[[20,20],[20,40]],color:'#3277df',width:2})).toBe('')})
 test('book counts include one cover and correctly paginated teaching keys',()=>{const b={schemaVersion:1 as const,id:'a:custom',learnerId:'a',title:'Test',pageIds:Array.from({length:11},(_,i)=>'page'+i),cover:true,key:true,paper:'a4' as const};expect(validBook(b)).not.toBeNull();expect(bookCount(b)).toBe(14);expect(bookCount({...b,key:false,cover:false})).toBe(11)})
 test('old backups remain accepted; unsupported studio versions are refused',()=>{expect(parseCreative(undefined)).toEqual({version:1,documents:[],books:[]});expect(parseCreative({version:2,documents:[],books:[]})).toBeNull();expect(parseCreative({version:1,documents:[{bad:'data'}],books:[]})).toBeNull()})
 test('the backup round trip preserves page identity, layers and completion evidence',()=>{const d=freshDocument('a','aethera-k-2-01-shapes','My parade');d.completedAt=123;d.response='Three sides';d.regionColors={r2:'#ee80a0'};const parsed=parseCreative(JSON.parse(JSON.stringify({version:1,documents:[d],books:[]})));expect(parsed?.documents[0]).toEqual(d)})
})
