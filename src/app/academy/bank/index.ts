// Assembles the deterministic question bank. Generators over-produce; this
// module de-duplicates by prompt text and takes a balanced 20,000.

import { hashSeed, shuffleWith, type BankQuestion, type Draft, type SubjectId } from './core'
import { absoluteBand, assignBands, bandIndex, difficultyScore, QUESTION_BANDS, type QuestionBand } from './difficulty'
import { buildEngineering } from './engineering'
import { buildTrades } from './trades'
import { buildDebate } from './debate'
import {
  constructionExtras,
  debateExtras,
  engineeringExtras,
  healthExtras,
  logisticsExtras,
  mathExtras,
  moneyExtras,
  scienceExtras,
  tradesExtras,
} from './extras'
import {
  constructionExtras2,
  engineeringExtras2,
  healthExtras2,
  logisticsExtras2,
  mathExtras2,
  moneyExtras2,
  scienceExtras2,
} from './extras2'
import { buildAi, buildCyber, buildMoney } from './future'
import { buildHealth } from './health'
import { advancedMath } from './advanced'
import { earlyMath } from './early'
import { buildMath } from './math'
import { buildReading } from './reading'
import { advancedReading } from './reading-advanced'
import { buildScience } from './science'
import { buildSocial } from './social'

export type { BankQuestion, SubjectId } from './core'

export const SUBJECT_IDS: SubjectId[] = [
  'math',
  'reading',
  'science',
  'social',
  'health',
  'money',
  'cyber',
  'ai',
  'engineering',
  'trades',
  'debate',
  'construction',
  'logistics',
]

interface SubjectBuild {
  id: SubjectId
  build: () => Draft[]
  cap: number
  xp: number
}

// Caps keep any one lab from swallowing the bank; total supply clears 20,000.
const SUBJECT_BUILDS: SubjectBuild[] = [
  { id: 'math', build: () => [...earlyMath(), ...advancedMath(), ...buildMath(), ...mathExtras(), ...mathExtras2()], cap: 6600, xp: 60 },
  { id: 'reading', build: () => [...advancedReading(), ...buildReading()], cap: 1400, xp: 65 },
  { id: 'science', build: () => [...buildScience(), ...scienceExtras(), ...scienceExtras2()], cap: 3600, xp: 65 },
  { id: 'social', build: buildSocial, cap: 821, xp: 65 },
  { id: 'health', build: () => [...buildHealth(), ...healthExtras(), ...healthExtras2()], cap: 890, xp: 65 },
  { id: 'money', build: () => [...buildMoney(), ...moneyExtras(), ...moneyExtras2()], cap: 2520, xp: 75 },
  { id: 'cyber', build: buildCyber, cap: 231, xp: 85 },
  { id: 'ai', build: buildAi, cap: 704, xp: 75 },
  { id: 'engineering', build: () => [...buildEngineering(), ...engineeringExtras(), ...engineeringExtras2()], cap: 1205, xp: 70 },
  { id: 'trades', build: () => [...buildTrades(), ...tradesExtras()], cap: 950, xp: 70 },
  { id: 'debate', build: () => [...buildDebate(), ...debateExtras()], cap: 400, xp: 70 },
  { id: 'construction', build: () => [...constructionExtras(), ...constructionExtras2()], cap: 1000, xp: 75 },
  { id: 'logistics', build: () => [...logisticsExtras(), ...logisticsExtras2()], cap: 900, xp: 75 },
]

export const TARGET_TOTAL = 20_000

function normalise(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim()
}

function prepare(subject: SubjectId, drafts: Draft[], cap: number, xp: number): BankQuestion[] {
  const seen = new Set<string>()
  const out: BankQuestion[] = []
  for (const item of drafts) {
    const key = normalise(item.prompt)
    if (seen.has(key)) continue
    if (!item.answer || item.distractors.length < 3) continue
    seen.add(key)
    const options = shuffleWith([item.answer, ...item.distractors.slice(0, 3)], `${subject}:${item.key}`)
    out.push({
      id: `${subject}-${hashSeed(item.key + item.prompt).toString(36)}`,
      subject,
      prompt: item.prompt,
      options,
      answer: item.answer,
      explanation: item.explanation,
      xp,
      band: item.band,
      family: item.key.split(':')[0],
    })
    if (out.length >= cap) break
  }
  return out
}

const POOLS = Object.fromEntries(
  SUBJECT_BUILDS.map((entry) => [entry.id, prepare(entry.id, entry.build(), entry.cap, entry.xp)]),
) as Record<SubjectId, BankQuestion[]>

/** Round-robin across subjects so no single subject swallows the bank. */
function assemble(total: number): BankQuestion[] {
  const cursors = Object.fromEntries(SUBJECT_IDS.map((id) => [id, 0])) as Record<SubjectId, number>
  const out: BankQuestion[] = []
  const seen = new Set<string>()
  let progressed = true
  while (out.length < total && progressed) {
    progressed = false
    for (const subject of SUBJECT_IDS) {
      if (out.length >= total) break
      const pool = POOLS[subject]
      let cursor = cursors[subject]
      while (cursor < pool.length) {
        const candidate = pool[cursor]
        cursor += 1
        const key = normalise(candidate.prompt)
        if (seen.has(key)) continue
        seen.add(key)
        out.push(candidate)
        progressed = true
        break
      }
      cursors[subject] = cursor
    }
  }
  return out
}

export const QUESTION_BANK: BankQuestion[] = assemble(TARGET_TOTAL)

export const BANK_COUNTS = Object.fromEntries(
  SUBJECT_IDS.map((id) => [id, QUESTION_BANK.filter((question) => question.subject === id).length]),
) as Record<SubjectId, number>

export const SUPPLY_COUNTS = Object.fromEntries(
  SUBJECT_IDS.map((id) => [id, POOLS[id].length]),
) as Record<SubjectId, number>

/**
 * Draw `count` questions for a subject, avoiding the recently seen ids.
 * Deterministic per seed so a quest is stable while it is open.
 */
/** Numeric science is never early elementary, however small the numbers. */
function scoreOf(question: BankQuestion): number {
  const base = difficultyScore(question.prompt, question.answer)
  if (question.subject === 'science' && /\d/.test(question.prompt)) return base + 4
  // Health arithmetic (heart rates, step counts) is not early-elementary either.
  if (question.subject === 'health' && /\d/.test(question.prompt)) return base + 2.5
  return base
}

/** Family floors for math: a rounding question is never K-2, whatever its numbers. */
const MATH_FLOOR: Record<string, QuestionBand> = {
  add: 'K-2',
  sub: 'K-2',
  min: '3-5',
  'x-unit': '3-5',
  mul: '3-5',
  mul2: '3-5',
  div: '3-5',
  pattern: 'K-2',
  cmp: 'K-2',
  place: 'K-2',
  parity: 'K-2',
  money: '3-5',
  round10: '3-5',
  round100: '3-5',
  prime: '3-5',
  frac: '3-5',
  fradd: '3-5',
  dec: '3-5',
  avg: '3-5',
  perim: '3-5',
  area: '3-5',
  vol: '3-5',
  tri: '3-5',
  unit: '3-5',
  order: '3-5',
  pct: '6-8',
  ratio: '6-8',
  int: '6-8',
  multi: '6-8',
  sq: '6-8',
  speed: '6-8',
}

export const QUESTION_BAND: Record<string, QuestionBand> = (() => {
  const out: Record<string, QuestionBand> = {}
  for (const subject of SUBJECT_IDS) {
    const pool = QUESTION_BANK.filter((question) => question.subject === subject)
    const ranked = assignBands(pool, scoreOf)
    for (const question of pool) {
      const rank = ranked.get(question) ?? '3-5'
      if (question.band) {
        // Hand-set bands are exact (reading families, science facts).
        out[question.id] = question.band
        continue
      }
      if (subject === 'math') {
        // Math uses content difficulty, not a forced quartile, so the top band
        // is genuinely advanced; a family floor only raises a question.
        const content = absoluteBand(scoreOf(question))
        const floor = question.family ? MATH_FLOOR[question.family] : undefined
        out[question.id] = floor && bandIndex(floor) > bandIndex(content) ? floor : content
        continue
      }
      out[question.id] = rank
    }
  }
  return out
})()

/** Difficulty measured from the text alone, independent of the lab's own scale. */
export const ABSOLUTE_BAND: Record<string, QuestionBand> = Object.fromEntries(
  QUESTION_BANK.map((question) => [question.id, absoluteBand(scoreOf(question))]),
)

export const BAND_COUNTS = Object.fromEntries(
  QUESTION_BANDS.map((band) => [
    band,
    Object.fromEntries(SUBJECT_IDS.map((id) => [id, QUESTION_BANK.filter((q) => q.subject === id && QUESTION_BAND[q.id] === band).length])),
  ]),
) as Record<QuestionBand, Record<SubjectId, number>>

export function drawQuestions(
  subject: SubjectId,
  count: number,
  seed = Date.now(),
  exclude: string[] = [],
  band?: QuestionBand,
): BankQuestion[] {
  const pool = POOLS[subject] ?? []
  if (pool.length === 0) return []
  const blocked = new Set(exclude)
  const target = band ? bandIndex(band) : null

  // Prefer the requested band, then the nearest one, so a short band never
  // leaves a child with an empty mission.
  const distance = (id: string) => {
    if (target === null) return 0
    const relative = Math.abs(bandIndex(QUESTION_BAND[id] ?? '3-5') - target)
    const absolute = Math.abs(bandIndex(ABSOLUTE_BAND[id] ?? '3-5') - target)
    return absolute * 5 + relative
  }
  const ordered = target === null ? pool : [...pool].sort((a, b) => distance(a.id) - distance(b.id))

  const picked: BankQuestion[] = []
  // One question per family: "3 + 5" and "3 + 7" should not both be in a set.
  const stems = new Set<string>()
  const families = new Map<string, number>()
  const stem = (prompt: string) => prompt.toLowerCase().replace(/\d+(?:\.\d+)?/g, '#').replace(/\s+/g, ' ').trim().slice(0, 64)
  const shape = (prompt: string) => {
    const text = stem(prompt)
    const marks: [string, string][] = [
      ['simple interest', 'interest'],
      ['×', 'mul'],
      ['+', 'add'],
      ['−', 'sub'],
      ['÷', 'div'],
      ['%', 'pct'],
      ['perimeter', 'perimeter'],
      ['volume', 'volume'],
      ['area', 'area'],
      ['round', 'round'],
      ['prime', 'prime'],
      ['average', 'average'],
      ['ratio', 'ratio'],
      ['speed', 'speed'],
    ]
    for (const [mark, name] of marks) if (text.includes(mark)) return name
    return text
      .replace(/“[^”]*”/g, 'q')
      .replace(/\b(a|an|the)\b/g, '')
      .replace(/\s+/g, ' ')
      .split(' ')
      .filter(Boolean)
      .slice(0, 3)
      .join(' ')
  }
  const take = (item: BankQuestion, force = false) => {
    if (blocked.has(item.id) || picked.includes(item)) return
    const key = stem(item.prompt)
    if (!force && stems.has(key) && picked.length < count) return
    const family = shape(item.prompt)
    const used = families.get(family) ?? 0
    if (!force && used >= 2 && picked.length < count) return
    stems.add(key)
    families.set(family, used + 1)
    picked.push(item)
  }

  // Exact band first, shuffled so one big family cannot take the whole set.
  const exact = band ? pool.filter((question) => QUESTION_BAND[question.id] === band) : ordered
  const exactItems = shuffleWith(exact, `draw:${seed}:${subject}`)
  for (const item of exactItems) {
    if (picked.length >= count) break
    take(item)
  }
  for (const item of exactItems) {
    if (picked.length >= count) break
    take(item, true)
  }
  // Only a genuinely short band spills into the nearest other band.
  for (let step = 0; step < ordered.length && picked.length < count; step += 1) {
    take(ordered[step], true)
  }
  return picked
}

export function bankReport() {
  return {
    total: QUESTION_BANK.length,
    target: TARGET_TOTAL,
    counts: BANK_COUNTS,
    supply: SUPPLY_COUNTS,
    uniquePrompts: new Set(QUESTION_BANK.map((q) => q.prompt)).size,
    uniqueIds: new Set(QUESTION_BANK.map((q) => q.id)).size,
    fourOptions: QUESTION_BANK.filter((q) => q.options.length === 4).length,
    answerInOptions: QUESTION_BANK.filter((q) => q.options.includes(q.answer)).length,
  }
}
