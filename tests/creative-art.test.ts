import {expect,test} from 'bun:test'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {ACTIVITIES,BOOKS} from '../src/app/creative/catalog'
import {freshDocument,validDocument,validBook} from '../src/app/creative/model'
import {resolveSource} from '../src/app/creative/legacy'
import archive from '../src/app/creative/archived-content.json'

test('every grade band has an actual distinct illustration for every academy subject',()=>{
 expect(ACTIVITIES).toHaveLength(57);expect(BOOKS).toHaveLength(4)
 const hashes=new Set<string>()
 for(const book of BOOKS){
  const rows=ACTIVITIES.filter(p=>p.bookId===book.id)
  expect(new Set(rows.flatMap(p=>p.subjects)).size).toBe(14)
  expect(book.keySvgs).toHaveLength(2)
  for(const p of rows){
   expect(p.assetPath).toMatch(/^color-learn\/art\/[a-z0-9-]+\.svg$/)
   const source=readFileSync('public/'+p.assetPath,'utf8')
   const ink=source.match(/data-ink="true"\s+d="([^"]+)"/)?.[1];expect(ink).toBeDefined();hashes.add(createHash('sha256').update(ink!).digest('hex'))
   expect(source).toContain('data-ink="true"')
   expect(source).toContain('fill-rule="evenodd"')
   expect(source.length).toBeGreaterThan(50000)
   expect(p.regions.length).toBeGreaterThan(50)
   expect(source).not.toMatch(/<script|<foreignObject|<image|<use|\son[a-z]+=/i)
  }
 }
 expect(hashes.size).toBe(57)
})

test('saved drawings keep the original illustration when the current page changes',()=>{
 const old=archive.pages[0],current=ACTIVITIES.find(p=>p.id===old.id)!
 expect(current.assetPath).toBeDefined()
 const restored=resolveSource(old.id,ACTIVITIES,'My saved art','2026-12-16.3')
 expect(restored.printableSvg).toBe(old.printableSvg)
 expect(restored.title).toBe(old.title)
 expect(resolveSource(old.id,ACTIVITIES,undefined,'2026-12-17.1')).toBe(current)
})

test('unknown illustration versions are refused instead of applying marks to unrelated art',()=>{
 const doc=freshDocument('learner','aethera-k-2-03-seed','My plant')
 expect(validDocument({...doc,contentVersion:'2099-01-01.99'})).toBeNull()
 expect(validDocument({...doc,contentVersion:'2026-12-16.3'})).not.toBeNull()
})

test('ordinary quoted book titles remain valid while XML control characters are refused',()=>{
 const book={schemaVersion:1 as const,id:'learner:custom',learnerId:'learner',title:'My "River" & Garden Book',pageIds:[],cover:true,key:true,paper:'letter' as const}
 expect(validBook(book)?.title).toBe(book.title)
 expect(validBook({...book,title:'Bad\u0001title'})).toBeNull()
 const doc=freshDocument('learner',null,'A picture')
 expect(validDocument({...doc,title:'Bad\u0000title'})).toBeNull()
})
