import {expect,test} from 'bun:test'
import {DEFAULT_MELODY,melodyTimeline,resizeMelody,validMelody} from '../src/app/lib/melody'
test('a timed rest keeps half a beat instead of collapsing later notes',()=>{
 const p=melodyTimeline([60,null,67,null],120)
 expect(p.stepSeconds).toBe(.25);expect(p.duration).toBe(1);expect(p.notes).toHaveLength(2)
 expect(p.notes[1].at).toBe(.5);expect(p.notes[0].f).toBeCloseTo(261.625565,4)
 expect(p.notes[1].d).toBeCloseTo(.205,6)
})
test('one and two 4/4 bars preserve duration at the selected tempo',()=>{
 expect(melodyTimeline(DEFAULT_MELODY,60).duration).toBe(4)
 expect(melodyTimeline(resizeMelody(DEFAULT_MELODY,16),120).duration).toBe(4)
 expect(melodyTimeline(Array(8).fill(null),100).notes).toEqual([])
})
test('resizing preserves the first bar and adds real rests without mutating the draft',()=>{
 const original=[...DEFAULT_MELODY],extended=resizeMelody(original,16)
 expect(extended.slice(0,8)).toEqual(original);expect(extended.slice(8)).toEqual(Array(8).fill(null))
 expect(resizeMelody(extended,8)).toEqual(original);expect(original).toHaveLength(8)
})
test('device melody drafts reject unsupported notes, lengths and tempo values',()=>{
 const good={version:1,steps:[...DEFAULT_MELODY],bpm:100}
 expect(validMelody(good)).toEqual(good)
 for(const bad of [{...good,bpm:0},{...good,bpm:161},{...good,bpm:100.5},{...good,steps:[60]},{...good,steps:Array(8).fill(999)},{...good,version:2}])expect(validMelody(bad)).toBeNull()
 const read=validMelody(good)!;read.steps[0]=null;expect(good.steps[0]).toBe(60)
})
