import { describe, expect, test } from 'bun:test'
import { buildTrades } from '../src/app/academy/bank/trades'
import { buildEngineering } from '../src/app/academy/bank/engineering'
import { buildCyber, buildAi } from '../src/app/academy/bank/future'
import { earlyCyberExtra, middleCyberExtra, advancedCyberExtra } from '../src/app/academy/bank/cyber-extra'
import { upperDebateExtra, advancedDebateExtra } from '../src/app/academy/bank/debate-extra'
import { buildDebate } from '../src/app/academy/bank/debate'
import { questionBank } from '../src/app/academy/bank'

describe('independent future-skill content regressions', () => {
  test('tile answers follow the area stated in the prompt, not a different unit', () => {
    for (const q of buildTrades().filter(q => q.key.startsWith('tile:'))) {
      const m = q.prompt.match(/floor is (\d+) m by (\d+) m\. Each tile covers ([\d.]+) m²/)!;
      expect(Number(q.answer)).toBe(Math.ceil(Number(m[1]) * Number(m[2]) / Number(m[3])))
    }
  })
  test('safety and simple-machine corrections survive generation', () => {
    for (const items of [buildTrades(), buildEngineering()]) {
      const drill = items.find(q => q.prompt.includes('before changing a drill bit'))!
      expect(drill.answer).toContain('remove the battery')
    }
    const engineering = buildEngineering()
    expect(engineering.find(q => q.prompt.includes('grooved wheel'))?.answer).toBe('Pulley')
    expect(engineering.some(q => /carabiner|anticlockwise/.test(q.prompt + q.answer))).toBe(false)
  })
  test('MFA is enabled, and codes are entered only during a user-started official sign-in', () => {
    const cyber = buildCyber()
    expect(cyber.find(q => q.key === 'habit:Turn off two-factor authentication')?.answer).toBe('Turn on two-factor authentication')
    const middle = middleCyberExtra()
    expect(middle.find(q => q.prompt.includes('You started signing in'))?.answer).toBe('Enter the code only in that official app')
    expect(middle.some(q => q.answer.includes('no honest app'))).toBe(false)
    expect(middle.find(q => q.prompt.includes('code arrives that you did not request'))?.answer).not.toContain('has your password')
  })
  test('every supplemental cyber scenario states an explicit task', () => {
    for (const q of [...earlyCyberExtra(), ...middleCyberExtra(), ...advancedCyberExtra()]) expect(q.prompt).toContain('?')
  })
  test('AI conditional reasoning uses the stated premise, not its converse', () => {
    const q = buildAi().find(q => q.key === 'logic:If the battery is empty, the toy stops.')!
    expect(q.prompt).toContain('The battery is empty.')
    expect(q.answer).toBe('The toy stops.')
  })
  test('novelty, tradition, validity and soundness have distinct meanings', () => {
    const rows = [...upperDebateExtra(), ...advancedDebateExtra()]
    expect(rows.find(q => q.prompt.includes('It is new, so'))?.answer).toBe('Appeal to novelty')
    expect(rows.find(q => q.prompt.includes('ancient people used herbs'))?.answer).toBe('Appeal to tradition')
    expect(rows.find(q => q.answer === 'Soundness')?.prompt).toContain('valid and has true premises')
    // A paraphrase of the correct definition must not appear as another choice.
    const evidence = buildDebate().find(q => q.prompt === 'What does "evidence" mean?')!
    expect(evidence.distractors).not.toContain('Facts that support a claim')
  })
})

// These oracles derive answers from quantities in the published prompt, using
// unit relations, arithmetic and definitions independent of generator keys.
// A match is a checked arithmetic row, not a claim of full semantic coverage.
test('published applied-math families satisfy independent prompt-derived oracles', () => {
  const rules: [RegExp, (...n: number[]) => number][] = [
    [/floor is (\d+) m by (\d+) m\. Each tile covers ([\d.]+) m²/, (a,b,c) => Math.ceil(a*b/c)],
    [/Gear A has (\d+) teeth and turns (\d+) times\. It drives gear B, which has (\d+) teeth/, (a,b,c)=>a*b/c],
    [/A (\d+)-tooth gear turns (\d+) times and drives a (\d+)-tooth gear/, (a,b,c)=>Math.round(a*b/c*100)/100],
    [/Two resistors of (\d+) Ω and (\d+) Ω/, (a,b)=>a+b],
    [/A bolt is (\d+) cm long/, a=>a*10],
    [/A plank is (\d+) m long/, a=>a*100],
    [/A trail is (\d+) km long/, a=>a*1000],
    [/A screw is (\d+) mm long/, a=>a/10],
    [/1 cm stands for (\d+) m\. A wall measures (\d+) cm/, (a,b)=>a*b],
    [/deck (\d+) m by (\d+) m\. What is its area/, (a,b)=>a*b],
    [/A garden is (\d+) m by (\d+) m\. How many meters of fence/, (a,b)=>2*(a+b)],
    [/move forward (\d+) cm" (\d+) times/, (a,b)=>a*b],
    [/robot turns (\d+)° and repeats that (\d+) times/, (a,b)=>a*b],
    [/A board is (\d+) cm long\. How many (\d+) cm pieces/, (a,b)=>a/b],
    [/One liter(?: of paint)? covers (\d+) m²\. How many liters cover (\d+) m²/, (a,b)=>b/a],
    [/A pipe is (\d+) cm long/, a=>a/100],
    [/A room is (\d+) m by (\d+) m\. How many meters of (?:baseboard )?trim/, (a,b)=>2*(a+b)],
    [/speaker talks at (\d+) words per minute\. How many words in (\d+) minute/, (a,b)=>a*b],
    [/speech is (\d+) words\. At (\d+) words per minute/, (a,b)=>Math.round(a/b*10)/10],
    [/panel has (\d+) minutes for questions and (\d+) speakers/, (a,b)=>a/b],
    [/hall has (\d+) rows of (\d+) seats/, (a,b)=>a*b],
    [/slab is (\d+) m by (\d+) m and ([\d.]+) m deep/, (a,b,c)=>Math.round(a*b*c*100)/100],
    [/slab is (\d+) m long, (\d+) m wide and ([\d.]+) m deep/, (a,b,c)=>Math.round(a*b*c*100)/100],
    [/A wall is (\d+) m by (\d+) m\. One sheet covers 3 m²/, (a,b)=>Math.ceil(a*b/3)],
    [/roof covers (\d+) m²\. A package of shingles covers 10 m²/, a=>a/10],
    [/(\d+) boxes stack (\d+) to a pallet/, (a,b)=>a/b],
    [/truck takes (\d+) pallets\. How many pallets do (\d+) trucks/, (a,b)=>a*b],
    [/placed on day (\d+) and takes (\d+) days/, (a,b)=>a+b],
    [/ordered on day (\d+) and takes (\d+) days/, (a,b)=>a+b],
    [/van travels (\d+) km on (\d+) km per liter/, (a,b)=>Math.round(a/b*10)/10],
    [/picker handles (\d+) items an hour for (\d+) hours/, (a,b)=>a*b],
    [/AI model reads (\d+) tokens per second\. How many tokens in (\d+) seconds/, (a,b)=>a*b],
    [/“Large” when it is at least (\d+), otherwise “Small”\. What label does (\d+) get/, (a,b)=> b>=a?1:0],
  ]
  const checked: Record<string,number> = {}
  for (const q of questionBank()) {
    if (!['ai','engineering','trades','debate','construction','logistics'].includes(q.subject)) continue
    for (const [pattern, oracle] of rules) {
      const m = q.prompt.match(pattern)
      if (!m) continue
      const expected = oracle(...m.slice(1).map(Number))
      const actual = /otherwise “Small”/.test(q.prompt) ? (q.answer==='Large'?1:0) : Number(q.answer)
      expect(actual, `${q.id}: ${q.prompt}`).toBeCloseTo(expected, 6)
      checked[q.subject] = (checked[q.subject] ?? 0)+1
      break
    }
  }
  for (const subject of ['ai','engineering','trades','construction','logistics']) expect(checked[subject],subject).toBeGreaterThanOrEqual(100)
  expect(checked.debate).toBeGreaterThanOrEqual(90)
  console.log('Independent future arithmetic rows:', JSON.stringify(checked))
})
