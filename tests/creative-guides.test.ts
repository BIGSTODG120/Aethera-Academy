import {expect,test} from 'bun:test'
import {ACTIVITIES} from '../src/app/creative/catalog'
import {GLYPH_METRICS} from '../src/app/academy/glyphs'

test('printed writing guides align with the actual handwriting x-height and descenders',()=>{
 for(const p of ACTIVITIES)for(const svg of [p.printableSvg,p.a4Svg]){
  const main=svg.match(/M54\.5 ([\d.]+) H558\.5 M54\.5 ([\d.]+) H558\.5/)
  const middle=svg.match(/M54\.5 ([\d.]+) H558\.5" fill="none" stroke="black" stroke-width="\.75" stroke-dasharray="4 4"/)
  const descender=svg.match(/M54\.5 ([\d.]+) H558\.5" fill="none" stroke="black" stroke-width="\.75" stroke-dasharray="2 4"/)
  expect(main).not.toBeNull();expect(middle).not.toBeNull();expect(descender).not.toBeNull()
  const top=Number(main![1]),base=Number(main![2]),scale=(base-top)/(GLYPH_METRICS.baseline-GLYPH_METRICS.capHeight)
  expect(Number(middle![1])).toBeCloseTo(top+(GLYPH_METRICS.xHeight-GLYPH_METRICS.capHeight)*scale,6)
  expect(Number(descender![1])).toBeCloseTo(top+(GLYPH_METRICS.descender-GLYPH_METRICS.capHeight)*scale,6)
  const height=svg.includes('841.889764')?841.889764:792
  expect(Number(descender![1])+.375).toBeLessThan(height-36)
 }
})

test('the first-sound activity uses a concrete spoken-word comparison',()=>{
 const p=ACTIVITIES.find(p=>p.id==='aethera-k-2-02-kip')!
 expect(p.task).toContain('Kip and kite')
 expect(p.task).not.toContain('/k/')
 expect(p.answerKey).toContain('kitten')
})
