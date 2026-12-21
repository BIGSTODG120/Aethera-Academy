import { describe, expect, test } from 'bun:test'
import { bandOf, labQuestions } from '../src/app/academy/bank'
import { buildHealth } from '../src/app/academy/bank/health'
import { healthLiteracy } from '../src/app/academy/bank/health-literacy'
import { moneyLiteracy } from '../src/app/academy/bank/money-literacy'

// Independent prompt-derived answers: do not read parameters from generator
// keys or recompute an expected answer from the bank's own explanation.
const number = (s: string) => Number(s.replace(/[$,]/g, ''))
const rounded = (n: number) => Math.round(n * 100) / 100

describe('independent quantitative content audit', () => {
  test('math: prompt-derived arithmetic, geometry and algebra', () => {
    let count = 0
    const bands = new Set<string>()
    for (const q of labQuestions('math')) {
      let expected: number | undefined
      let m: RegExpMatchArray | null
      if ((m = q.prompt.match(/^What is (-?\d+(?:\.\d+)?) ([+−×÷]) (-?\d+(?:\.\d+)?)\?$/))) {
        const a = Number(m[1]), b = Number(m[3])
        expected = m[2] === '+' ? a + b : m[2] === '−' ? a - b : m[2] === '×' ? a * b : a / b
      } else if ((m = q.prompt.match(/^What number comes just (after|before) (\d+)\?$/))) expected = Number(m[2]) + (m[1] === 'after' ? 1 : -1)
      else if ((m = q.prompt.match(/^What is (\d+)% of (\d+)\?$/))) expected = Number(m[1]) / 100 * Number(m[2])
      else if ((m = q.prompt.match(/^A rectangle is (\d+) cm wide and (\d+) cm tall\. What is its area\?$/))) expected = Number(m[1]) * Number(m[2])
      else if ((m = q.prompt.match(/^A rectangle is (\d+) m by (\d+) m\. What is its perimeter\?$/))) expected = (Number(m[1]) + Number(m[2])) * 2
      else if ((m = q.prompt.match(/^Solve for x: (\d+)x \+ (\d+) = (\d+)$/))) expected = (Number(m[3]) - Number(m[2])) / Number(m[1])
      else if ((m = q.prompt.match(/^Solve the system: x \+ y = (\d+) and x − y = (-?\d+)\. What is x\?$/))) expected = (Number(m[1]) + Number(m[2])) / 2
      else if ((m = q.prompt.match(/^What is the slope of the line through \((-?\d+), (-?\d+)\) and \((-?\d+), (-?\d+)\)\?$/))) expected = (Number(m[4]) - Number(m[2])) / (Number(m[3]) - Number(m[1]))
      if (expected === undefined) continue
      expect(number(q.answer), q.prompt).toBe(rounded(expected)); count++; bands.add(bandOf(q))
    }
    expect(count).toBeGreaterThan(1000)
    expect(bands.has('3-5')).toBe(true)
    expect(bands.has('9-12')).toBe(true)
    expect(bands.has('K-2')).toBe(true)
    console.log(`Independent math calculations: ${count}; bands ${[...bands].join(', ')}`)
  })

  test('money: prompt-derived simple interest, discount, tax, pay and savings', () => {
    let count = 0
    for (const q of labQuestions('money')) {
      let expected: number | undefined
      let m: RegExpMatchArray | null
      if ((m = q.prompt.match(/(?:invest|interest on) (\$[\d,.]+) at (\d+)% (?:per year )?(?:simple interest )?for (\d+) years?/))) expected = number(m[1]) * Number(m[2]) / 100 * Number(m[3])
      else if ((m = q.prompt.match(/^A (\$[\d,.]+) (?:item|jacket) is (\d+)% off\. What is the sale price\?$/))) expected = number(m[1]) * (100 - Number(m[2])) / 100
      else if ((m = q.prompt.match(/^A (\$[\d,.]+) purchase has (\d+)% sales tax\. How much tax do you pay\?$/))) expected = number(m[1]) * Number(m[2]) / 100
      else if ((m = q.prompt.match(/^You earn (\$[\d,.]+) an hour and work (\d+) hours\./))) expected = number(m[1]) * Number(m[2])
      else if ((m = q.prompt.match(/^You earn (\$[\d,.]+) a week and spend (\$[\d,.]+)\./))) expected = number(m[1]) - number(m[2])
      if (expected === undefined) continue
      expect(number(q.answer), q.prompt).toBe(rounded(expected)); count++
    }
    expect(count).toBeGreaterThan(500)
    console.log(`Independent money calculations: ${count}`)
  })

  test('health: stated-rate calculations without treating them as prescriptions', () => {
    let count = 0
    for (const q of labQuestions('health')) {
      let expected: number | undefined
      let m: RegExpMatchArray | null
      if ((m = q.prompt.match(/^A resting heart beats (\d+) times every minute\. How many beats in (\d+) minutes\?$/))) expected = Number(m[1]) * Number(m[2])
      else if ((m = q.prompt.match(/^A child breathes (\d+) times a minute\. How many breaths in (\d+) minutes\?$/))) expected = Number(m[1]) * Number(m[2])
      else if ((m = q.prompt.match(/^You sleep (\d+) hours each night\. How many hours of sleep in (\d+) nights\?$/))) expected = Number(m[1]) * Number(m[2])
      else if ((m = q.prompt.match(/^A child is (\d+) cm tall and grows (\d+) cm this year/))) expected = Number(m[1]) + Number(m[2])
      else if ((m = q.prompt.match(/^One sugar cube is 4 g\. How many sugar cubes is (\d+) g/))) expected = Number(m[1]) / 4
      if (expected === undefined) continue
      expect(number(q.answer), q.prompt).toBe(expected); count++
    }
    expect(count).toBeGreaterThan(100)
    console.log(`Independent health calculations: ${count}`)
  })

  test('music: quarter-note beats and intervals independently counted', () => {
    const lengths: Record<string, number> = { 'quarter note': 1, 'half note': 2, 'whole note': 4, 'quarter rest': 1, 'dotted half note': 3 }
    const semitones: Record<string, number> = { 'minor second': 1, 'major second': 2, 'minor third': 3, 'major third': 4, 'perfect fourth': 5, tritone: 6, 'perfect fifth': 7, 'minor sixth': 8, 'major sixth': 9, 'minor seventh': 10, 'major seventh': 11, octave: 12, 'minor ninth': 13, 'major ninth': 14, 'minor tenth': 15, 'major tenth': 16, 'perfect eleventh': 17, 'perfect twelfth': 19 }
    let count = 0
    const bands = new Set<string>()
    for (const q of labQuestions('music')) {
      let expected: number | undefined
      if (q.family === 'clap' || q.family === 'rhythm') {
        const names = q.prompt.match(/dotted half note|quarter note|half note|whole note|quarter rest/g) ?? []
        // The explicit beat-unit clause is context, not a note in the pattern.
        if (q.prompt.startsWith('With a quarter note')) names.shift()
        expected = names.reduce((n, name) => n + lengths[name], 0)
      } else {
        const m = q.prompt.match(/^How many semitones are in a (.+)\?$/)
        if (m) expected = semitones[m[1]]
      }
      if (expected === undefined) continue
      expect(number(q.answer), q.prompt).toBe(expected); count++; bands.add(q.band!)
    }
    expect(count).toBeGreaterThan(200)
    expect([...bands].sort()).toEqual(['3-5', '6-8', '9-12', 'K-2'])
    console.log(`Independent music calculations: ${count}; all four bands`)
  })
})

describe('reviewed factual and ambiguity regressions', () => {
  const find = (subject: 'health' | 'music' | 'money', text: string) => {
    const q = labQuestions(subject).find(q => q.prompt.includes(text))
    expect(q, text).toBeDefined()
    return q!
  }
  test('sun protection and child emergency actions', () => {
    expect(find('health', 'after swimming or towel drying').answer).toBe('Right away, following the label')
    expect(find('health', 'a pan catches fire').answer).toContain('Move away')
    expect(find('health', 'A friend fainted.')).toBeDefined()
    for (const q of labQuestions('health').filter(q => q.family === 'aid')) {
      expect(q.prompt).toContain('Get an adult right away')
      expect(q.band).not.toBe('K-2')
      expect(q.prompt).not.toContain('has swallowed')
    }
  })
  test('beans have two MyPlate food-group roles and adult teeth are qualified', () => {
    for (const food of ['beans', 'lentils']) {
      const q = buildHealth().find(q => q.key.startsWith('group:') && q.prompt.includes(`does ${food}`))
      expect(q?.answer).toBe('Protein and vegetables')
    }
    expect(find('health', 'including four wisdom teeth').answer).toBe('32')
  })
  test('compound meter counts eighth notes, not primary beats', () => {
    for (const meter of ['9/8', '12/8']) {
      const q = find('music', `How many eighth notes are in one measure of ${meter}`)
      expect(q.answer).toBe(meter.split('/')[0])
    }
    const pac = find('music', 'What is a perfect authentic cadence?')
    expect(pac.answer).toContain('tonic in the soprano')
    expect(find('money', 'What is insurance?').answer).toBe('An agreement that covers specified financial losses')
  })
  test('senior health literacy teaches evidence, absolute risk and privacy boundaries', () => {
    const rows = healthLiteracy()
    expect(rows).toHaveLength(40)
    expect(new Set(rows.map(q => q.prompt)).size).toBe(40)
    const pool = new Set(labQuestions('health').map(q => q.prompt))
    for (const q of rows) {
      expect(q.band).toBe('9-12')
      expect(pool.has(q.prompt), q.prompt).toBe(true)
      expect(new Set([q.answer, ...q.distractors]).size).toBe(4)
    }
    expect(find('health', '10 of 1,000').answer).toBe(`${10 / 1000 * 100}%`)
    expect(find('health', 'What is the absolute reduction?').answer).toBe(`${4 - 2} percentage points`)
    expect(find('health', 'What is the relative reduction?').answer).toBe(`${(4 - 2) / 4 * 100}%`)
    expect(find('health', 'automatically protect every consumer app?').answer).toBe('No; coverage depends on who provides the app and its role')
    expect(find('health', 'An observational study links').answer).toBe('An association exists, but it may not prove causation')
  })
  test('senior money compares fees, terms, timing and compound growth', () => {
    const rows = moneyLiteracy()
    const dealt = new Set(labQuestions('money').map(q => q.prompt))
    expect(rows).toHaveLength(40)
    let checked = 0
    for (const q of rows) {
      expect(q.band).toBe('9-12')
      expect(dealt.has(q.prompt)).toBe(true)
      let expected: number | undefined
      let m: RegExpMatchArray | null
      if ((m = q.prompt.match(/^Two (\$[\d,.]+) accounts/))) {
        const p = number(m[1]); let compounded = p
        for (let year = 0; year < 2; year++) compounded += compounded / 10
        expected = compounded - (p + p / 10 * 2)
      } else if ((m = q.prompt.match(/^A budget includes a (\$[\d,.]+) yearly bill/))) expected = (number(m[1]) + 30 * 4) / 12
      else if ((m = q.prompt.match(/^Plan A costs (\$[\d,.]+) a month/))) expected = (number(m[1]) + 5) * 12 - (number(m[1]) * 12 + 30)
      else if ((m = q.prompt.match(/^For a (\$[\d,.]+) one-year loan/))) expected = number(m[1]) * 8 / 100 + 20
      else if ((m = q.prompt.match(/^A student starts with (\$[\d,.]+)\./))) expected = number(m[1]) - 120
      if (expected !== undefined) {
        expect(number(q.answer), q.prompt).toBe(rounded(expected)); checked++
      }
    }
    expect(checked).toBe(20)
  })
})
