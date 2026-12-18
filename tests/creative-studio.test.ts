import {expect,test} from 'bun:test'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {COLORING_PAGES} from '../src/app/academy/coloring'
import {ACTIVITIES} from '../src/app/creative/catalog'
import {classicLegacyActivity,legacyActivity,resolveSource} from '../src/app/creative/legacy'
import {freshDocument,validDocument} from '../src/app/creative/model'
import studio from '../src/app/creative/studio-content.json'

test('all ten existing Art Studio identities have distinct real illustrated source assets',()=>{
 expect(studio.pages.map(p=>p.id)).toEqual(COLORING_PAGES.map(p=>'legacy:'+p.id))
 const hashes=new Set<string>()
 for(const page of [...ACTIVITIES,...studio.pages]){
  expect(page.assetPath).toBeDefined()
  const source=readFileSync('public/'+page.assetPath,'utf8'),ink=source.match(/data-ink="true"\s+d="([^"]+)"/)?.[1]
  expect(ink).toBeDefined();hashes.add(createHash('sha256').update(ink!).digest('hex'))
  expect((source.match(/data-region="/g)||[]).length).toBe(page.regions.length)
  expect(page.regions.length).toBeGreaterThan(50)
 }
 expect(hashes.size).toBe(67)
})

test('classic saved Art Studio drawings keep their original source while current documents get new illustrations',()=>{
 for(const page of COLORING_PAGES){
  const id='legacy:'+page.id,classic=classicLegacyActivity(id),old=resolveSource(id,ACTIVITIES,undefined,'2026-12-16.3'),current=resolveSource(id,ACTIVITIES,undefined,'2026-12-17.1')
  expect(old.printableSvg).toBe(classic.printableSvg);expect(old.outlineSvg).toBe(classic.outlineSvg);expect(old.assetPath).toBeUndefined()
  expect(current).toBe(legacyActivity(id));expect(current.assetPath).toMatch(/^color-learn\/art\/studio-[a-z-]+\.svg$/)
  expect(current.printableSvg).not.toBe(old.printableSvg)
  expect(current.title).toBe(old.title)
 }
})

test('both supported Art Studio source versions remain valid without discarding saved marks',()=>{
 const doc=freshDocument('learner','legacy:kip','Saved Kip');doc.regionColors={r1:'#ee80a0'};doc.response='Keep my earlier idea.'
 for(const contentVersion of ['2026-12-16.3','2026-12-17.1']){const restored=validDocument({...doc,contentVersion});expect(restored?.regionColors).toEqual(doc.regionColors);expect(restored?.response).toBe(doc.response);expect(restored?.pageId).toBe('legacy:kip')}
 expect(legacyActivity(null,'A blank original').assetPath).toBeUndefined()
})
