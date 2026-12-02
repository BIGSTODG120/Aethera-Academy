// Assembles the deterministic question bank. Generators over-produce; this
// module de-duplicates by prompt text and takes a balanced 20,000.

import { hashSeed, shuffleWith, type BankQuestion, type Draft, type SubjectId } from './core'
import { absoluteBand, assignBands, bandIndex, difficultyScore, QUESTION_BANDS, type QuestionBand } from './difficulty'
import { liftBand } from './band-rules'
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
import { buildMusic } from './music'
import { buildReading } from './reading'
import { advancedReading, middleReading } from './reading-advanced'
import { advancedReadingExtra, earlyReadingExtra, middleReadingExtra } from './reading-extra'
import { advancedCyberExtra, earlyCyberExtra, middleCyberExtra } from './cyber-extra'
import { advancedDebateExtra, earlyDebateExtra, middleDebateExtra, upperDebateExtra } from './debate-extra'
import { buildScience } from './science'
import { buildSocial } from './social'
import { earlyDebate, earlyEngineering, earlyMoney, earlyScience, earlySocial } from './early-labs'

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
  'music',
]

interface SubjectBuild {
  id: SubjectId
  build: () => Draft[]
  cap: number
  xp: number
}

// Caps keep any one lab from swallowing the bank; total supply clears 20,000.
const SUBJECT_BUILDS: SubjectBuild[] = [
  // Music takes 700 of the old math share so the total stays exactly 20,000.
  { id: 'math', build: () => [...earlyMath(), ...advancedMath(), ...buildMath(), ...mathExtras(), ...mathExtras2()], cap: 5900, xp: 60 },
  { id: 'reading', build: () => [...advancedReading(), ...middleReading(), ...buildReading(), ...advancedReadingExtra(), ...middleReadingExtra(), ...earlyReadingExtra()], cap: 1750, xp: 65 },
  { id: 'science', build: () => [...earlyScience(), ...buildScience(), ...scienceExtras(), ...scienceExtras2()], cap: 3600, xp: 65 },
  { id: 'social', build: () => [...earlySocial(), ...buildSocial()], cap: 821, xp: 65 },
  { id: 'health', build: () => [...buildHealth(), ...healthExtras(), ...healthExtras2()], cap: 890, xp: 65 },
  { id: 'money', build: () => [...earlyMoney(), ...buildMoney(), ...moneyExtras(), ...moneyExtras2()], cap: 2520, xp: 75 },
  { id: 'cyber', build: () => [...buildCyber(), ...earlyCyberExtra(), ...middleCyberExtra(), ...advancedCyberExtra()], cap: 700, xp: 85 },
  { id: 'ai', build: buildAi, cap: 704, xp: 75 },
  { id: 'engineering', build: () => [...earlyEngineering(), ...buildEngineering(), ...engineeringExtras(), ...engineeringExtras2()], cap: 1205, xp: 70 },
  { id: 'trades', build: () => [...buildTrades(), ...tradesExtras()], cap: 950, xp: 70 },
  { id: 'debate', build: () => [...earlyDebate(), ...buildDebate(), ...debateExtras(), ...earlyDebateExtra(), ...middleDebateExtra(), ...upperDebateExtra(), ...advancedDebateExtra()], cap: 1000, xp: 70 },
  { id: 'construction', build: () => [...constructionExtras(), ...constructionExtras2()], cap: 1000, xp: 75 },
  { id: 'logistics', build: () => [...logisticsExtras(), ...logisticsExtras2()], cap: 900, xp: 75 },
  { id: 'music', build: buildMusic, cap: 900, xp: 60 },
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
    // Variants like "fox1999" and "Fox1999" are the same choice to a reader;
    // a four-option question must offer four genuinely different options.
    if (new Set(options.map((option) => normalise(option))).size < 4) continue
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

/**
 * Labs whose easiest quartile is still above kindergarten. Their K-2 band is
 * hand-authored only: relative ranking made "W = F x d" into a K-2 question.
 */
const HAND_BANDED_EARLY = new Set<SubjectId>(['science', 'social', 'debate', 'engineering', 'money'])

/** Labs that do not open until grade 3 or later must not carry a K-2 label. */
const CLOSED_BEFORE_K2 = new Set<SubjectId>(['cyber', 'ai', 'trades', 'construction', 'logistics'])

export const QUESTION_BAND: Record<string, QuestionBand> = (() => {
  const out: Record<string, QuestionBand> = {}
  for (const subject of SUBJECT_IDS) {
    const pool = QUESTION_BANK.filter((question) => question.subject === subject)
    const ranked = assignBands(pool, scoreOf)
    for (const question of pool) {
      const rank = ranked.get(question) ?? '3-5'
      if (question.band) {
        // Hand-set bands are a starting point; the band rules can still raise
        // one (a long K-2 prompt, a numeric science fact).
        out[question.id] = liftBand(question, question.band)
        continue
      }
      if (HAND_BANDED_EARLY.has(subject) && rank === 'K-2') {
        out[question.id] = liftBand(question, '3-5')
        continue
      }
      if (subject === 'math') {
        // Math uses content difficulty, not a forced quartile, so the top band
        // is genuinely advanced; a family floor only raises a question.
        const content = absoluteBand(scoreOf(question))
        const floor = question.family ? MATH_FLOOR[question.family] : undefined
        const candidate = floor && bandIndex(floor) > bandIndex(content) ? floor : content
        out[question.id] = liftBand(question, candidate)
        continue
      }
      out[question.id] = liftBand(question, rank)
    }
  }
  // A closed lab keeps its questions, but none of them may be labelled K-2:
  // a deep link or a future feature must never surface grade-6 work to a
  // five-year-old. Lifting is one-way, so this cannot lower anything.
  for (const question of QUESTION_BANK) {
    if (CLOSED_BEFORE_K2.has(question.subject) && out[question.id] === 'K-2') {
      out[question.id] = liftBand(question, '3-5')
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
