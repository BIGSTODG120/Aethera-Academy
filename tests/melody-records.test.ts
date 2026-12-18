import {expect,test} from 'bun:test'
import {learnerFromRecord,readVault,recordFileFor,recordSetFileFor,recordsFromFile} from '../src/app/academy/store'
import {DEFAULT_MELODY} from '../src/app/lib/melody'
const profile={explorer:'Melody Ada',ageBand:'3-5',stateCode:'US',createdAt:1}
const draft={version:1 as const,steps:[...DEFAULT_MELODY],bpm:120}
test('optional melody drafts round-trip through single and complete v5 learner records',()=>{
 const learner=learnerFromRecord({version:5,id:'ada',profile,melody:draft})!
 expect(learner.melody).toEqual(draft)
 expect(recordsFromFile(recordFileFor(learner))[0].learner.melody).toEqual(draft)
 expect(recordsFromFile(recordSetFileFor([learner]))[0].learner.melody).toEqual(draft)
 expect(learnerFromRecord({version:5,id:'old',profile})?.melody).toBeUndefined()
 expect(learnerFromRecord({version:5,id:'bad',profile,melody:{...draft,steps:Array(8).fill('javascript:')}})?.melody).toBeUndefined()
})
test('local-only melody migration respects learner identity and an existing v5 draft',()=>{
 const values:Record<string,string>={'aethera-academy/v5':JSON.stringify({version:5,learners:[{id:'ada',profile},{id:'bea',profile:{...profile,explorer:'Bea'},melody:{...draft,bpm:80}}],activeId:'ada'}),'aethera-melody-v1:ada':JSON.stringify(draft),'aethera-melody-v1:bea':JSON.stringify({...draft,bpm:160})}
 const vault=readVault(k=>values[k]??null)
 expect(vault.learners[0].melody).toEqual(draft);expect(vault.learners[1].melody?.bpm).toBe(80)
 expect(readVault(k=>k==='aethera-academy/v5'?JSON.stringify({version:5,learners:[]}):values[k]??null).learners).toHaveLength(0)
})
