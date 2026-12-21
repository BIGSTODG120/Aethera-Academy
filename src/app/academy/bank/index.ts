// Assembles the deterministic question bank. Generators over-produce; this
// module de-duplicates by prompt text and publishes every distinct prompt the
// fourteen lab pools hold. The independently measured count lives in target.ts.

import { hashSeed, shuffleWith, type BankQuestion, type Draft, type SubjectId } from './core'
import { BANK_SIZE } from './target'
import { teachingExplanation } from './teaching'
import { absoluteBand, bandIndex, difficultyScore, type QuestionBand } from './difficulty'
import { bandCeiling, liftBand } from './band-rules'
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
import { frequentWordQuestions } from '../high-frequency'
import { seniorFuture } from './future-senior'
import { seniorCyberEvidence, seniorDebateEvidence } from './evidence-practice'
import { advancedCyberExtra, earlyCyberExtra, middleCyberExtra } from './cyber-extra'
import { advancedDebateExtra, earlyDebateExtra, middleDebateExtra, upperDebateExtra } from './debate-extra'
import { buildScience } from './science'
import { buildSocial } from './social'
import { socialEvidence } from './social-evidence'
import { earlyDebate, earlyEngineering, earlyMoney, earlyScience, earlySocial } from './early-labs'
import { k2Depth } from './k2-depth'
import { k2MathMore } from './k2-math-more'
import { k2ScienceMore } from './k2-science-more'
import { k2SocialMore } from './k2-social-more'
import { k2MoneyMore } from './k2-money-more'
import { k2EngineeringMore } from './k2-engineering-more'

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
  /**
   * Generators in output order. The bank only ever takes the first `cap`
   * questions, so a generator after that point is skipped rather than built
   * and thrown away.
   */
  parts: Array<() => Draft[]>
  cap: number
  xp: number
}

// Caps bound how long one lab takes to build. They are not a bank total: every
// capped question a lab builds is published, which is why the size is 22,455
// and not a round target.
const SUBJECT_BUILDS: SubjectBuild[] = [
  // Hand-written K-2 families come first for every lab that has them: a cap is
  // a first-N cut, and the youngest band is the one that used to be starved.
  { id: 'math', parts: [() => k2Depth('math'), k2MathMore, earlyMath, advancedMath, buildMath, mathExtras, mathExtras2], cap: 5942, xp: 60 },
  { id: 'reading', parts: [() => k2Depth('reading'), frequentWordQuestions, earlyReadingExtra, advancedReading, middleReading, buildReading, advancedReadingExtra, middleReadingExtra], cap: 2000, xp: 65 },
  { id: 'science', parts: [() => k2Depth('science'), k2ScienceMore, earlyScience, buildScience, scienceExtras, scienceExtras2], cap: 3666, xp: 65 },
  { id: 'social', parts: [() => k2Depth('social'), socialEvidence, k2SocialMore, earlySocial, buildSocial], cap: 1500, xp: 65 },
  { id: 'health', parts: [() => k2Depth('health'), buildHealth, healthExtras, healthExtras2], cap: 890, xp: 65 },
  { id: 'money', parts: [() => k2Depth('money'), k2MoneyMore, earlyMoney, buildMoney, moneyExtras, moneyExtras2], cap: 2646, xp: 75 },
  { id: 'cyber', parts: [seniorCyberEvidence, buildCyber, earlyCyberExtra, middleCyberExtra, advancedCyberExtra], cap: 748, xp: 85 },
  { id: 'ai', parts: [() => seniorFuture('ai'), buildAi], cap: 744, xp: 75 },
  { id: 'engineering', parts: [() => k2Depth('engineering'), () => seniorFuture('engineering'), k2EngineeringMore, earlyEngineering, buildEngineering, engineeringExtras, engineeringExtras2], cap: 1378, xp: 70 },
  { id: 'trades', parts: [() => seniorFuture('trades'), buildTrades, tradesExtras], cap: 990, xp: 70 },
  { id: 'debate', parts: [earlyDebate, seniorDebateEvidence, buildDebate, debateExtras, earlyDebateExtra, middleDebateExtra, upperDebateExtra, advancedDebateExtra], cap: 1054, xp: 70 },
  { id: 'construction', parts: [() => seniorFuture('construction'), constructionExtras, constructionExtras2], cap: 1040, xp: 75 },
  { id: 'logistics', parts: [() => seniorFuture('logistics'), logisticsExtras, logisticsExtras2], cap: 940, xp: 75 },
  { id: 'music', parts: [() => k2Depth('music'), buildMusic], cap: 900, xp: 60 },
]

export const TARGET_TOTAL = BANK_SIZE

// Shared so the thousands of prompt comparisons do not each allocate one.
const WHITESPACE = /\s+/g
// Only written copy needs collapsing: a run of whitespace, leading or trailing
// whitespace, or a non-space whitespace character.
const NEEDS_TIDY = /\s{2}|^\s|\s$|[^\S ]/
function normalize(text: string): string {
  const lower = text.toLowerCase()
  if (!NEEDS_TIDY.test(lower)) return lower
  return lower.replace(WHITESPACE, ' ').trim()
}

/** The prompt key each prepared question was de-duplicated by. */
const promptKeys = new WeakMap<BankQuestion, string>()

/** One draft stream per lab, generated only as far as `prepare` reads. */
function* draftsOf(parts: Array<() => Draft[]>): Generator<Draft> {
  for (const part of parts) yield* part()
}

// Arithmetic that no band can use: "1 + 13" breaks the K-2 rule that
// arithmetic stays inside 10, yet teaches nothing in 3-5 either. Ranking would
// promote it, so it is dropped at the door rather than shipped as grade-4 work.
// Multi-digit sums (120 + 235) are untouched: those are real 3-5 content.
const SMALL_SUM = /^\s*What is (\d{1,2})\s*([+−-])\s*(\d{1,2})\?\s*$/
function unplaceable(item: Draft, subject: SubjectId): boolean {
  if (subject !== 'math') return false
  const match = SMALL_SUM.exec(item.prompt)
  if (!match) return false
  return Math.max(Number(match[1]), Number(match[3])) <= 20
}

function prepare(subject: SubjectId, drafts: Iterable<Draft>, cap: number, xp: number): BankQuestion[] {
  const seen = new Set<string>()
  const out: BankQuestion[] = []
  for (const item of drafts) {
    if (out.length >= cap) break
    if (unplaceable(item, subject)) continue
    const key = normalize(item.prompt)
    if (seen.has(key)) continue
    if (!item.answer || item.distractors.length < 3) continue
    const options = shuffleWith([item.answer, item.distractors[0], item.distractors[1], item.distractors[2]], `${subject}:${item.key}`)
    // Variants like "fox1999" and "Fox1999" are the same choice to a reader;
    // a four-option question must offer four genuinely different options.
    let unique = true
    const distinct: string[] = []
    for (const option of options) {
      // Capitalization exercises deliberately distinguish e.g. "My" and
      // "my". Other families still reject case-only duplicates.
      const choice = item.key.startsWith('cap:') ? option.replace(WHITESPACE, ' ').trim() : normalize(option)
      if (distinct.includes(choice)) {
        unique = false
        break
      }
      distinct.push(choice)
    }
    if (!unique) continue
    seen.add(key)
    const question: BankQuestion = {
      id: `${subject}-${hashSeed(item.key + item.prompt).toString(36)}`,
      subject,
      prompt: item.prompt,
      options,
      answer: item.answer,
      explanation: teachingExplanation(subject, item),
      xp,
      band: item.band,
      family: item.key.split(':')[0],
    }
    promptKeys.set(question, key)
    out.push(question)
  }
  return out
}

// Nothing below runs at import: a page that never asks a question never pays
// for the bank. The pools are built once, the first time one is needed, and a
// lab's band map is built for that lab alone.
let poolsCache: Record<SubjectId, BankQuestion[]> | null = null

// One lab at a time. A first mission opens one lab; building the other
// thirteen generators (and then the whole assembled bank) before it could
// draw a single card was the whole first-question delay.
const labPools = new Map<SubjectId, BankQuestion[]>()

function labPool(subject: SubjectId): BankQuestion[] {
  const cached = labPools.get(subject)
  if (cached) return cached
  const build = SUBJECT_BUILDS.find((entry) => entry.id === subject)
  const pool = build ? prepare(build.id, draftsOf(build.parts), build.cap, build.xp) : []
  labPools.set(subject, pool)
  return pool
}

/**
 * One lab's full pool, built on demand. The curriculum map and the audits read
 * counts from here instead of assembling the whole bank to count them.
 */
export function labQuestions(subject: SubjectId): readonly BankQuestion[] {
  return labPool(subject)
}

function pools(): Record<SubjectId, BankQuestion[]> {
  if (!poolsCache) {
    poolsCache = Object.fromEntries(SUBJECT_IDS.map((id) => [id, labPool(id)])) as Record<SubjectId, BankQuestion[]>
  }
  return poolsCache
}

/** Round-robin across subjects so no single subject swallows the bank. */
function assemble(): BankQuestion[] {
  const cursors = Object.fromEntries(SUBJECT_IDS.map((id) => [id, 0])) as Record<SubjectId, number>
  const out: BankQuestion[] = []
  const seen = new Set<string>()
  let progressed = true
  while (progressed) {
    progressed = false
    for (const subject of SUBJECT_IDS) {
      const pool = pools()[subject]
      let cursor = cursors[subject]
      while (cursor < pool.length) {
        const candidate = pool[cursor]
        cursor += 1
        const key = promptKeys.get(candidate) ?? normalize(candidate.prompt)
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

let bankCache: BankQuestion[] | null = null

/** The assembled bank: built on first use, kept for the rest of the session. */
export function questionBank(): BankQuestion[] {
  if (!bankCache) bankCache = assemble()
  return bankCache
}

/**
 * Behave like the array it used to be, so every reader (filter, find, length,
 * spread, iteration) is unchanged, but the questions only exist once a
 * page actually reads them.
 */
export const QUESTION_BANK: BankQuestion[] = new Proxy([] as BankQuestion[], {
  get(_target, property) {
    const bank = questionBank()
    const value = Reflect.get(bank, property, bank)
    return typeof value === 'function' ? value.bind(bank) : value
  },
  has(_target, property) {
    return Reflect.has(questionBank(), property)
  },
  ownKeys() {
    return Reflect.ownKeys(questionBank())
  },
  getOwnPropertyDescriptor(_target, property) {
    return Reflect.getOwnPropertyDescriptor(questionBank(), property)
  },
})

let countsCache: Record<SubjectId, number> | null = null

function bankCountsOnce(): Record<SubjectId, number> {
  if (!countsCache) {
    const bank = questionBank()
    countsCache = Object.fromEntries(
      SUBJECT_IDS.map((id) => [id, bank.filter((question) => question.subject === id).length]),
    ) as Record<SubjectId, number>
  }
  return countsCache
}

/** Per-lab totals, counted when the worksheet asks rather than at startup. */
export const BANK_COUNTS = new Proxy({} as Record<SubjectId, number>, {
  get(_target, key) {
    return typeof key === 'string' ? Reflect.get(bankCountsOnce(), key) : undefined
  },
  ownKeys() {
    return Reflect.ownKeys(bankCountsOnce())
  },
  getOwnPropertyDescriptor(_target, key) {
    return Reflect.getOwnPropertyDescriptor(bankCountsOnce(), key)
  },
})

/** The headline number is the measured bank size, so it needs no build. */
export { BANK_SIZE } from './target'

/**
 * Draw `count` questions for a subject.
 *
 * `exclude` is absolute: those ids are never dealt (the worksheet ledger uses
 * it). `recent` is a preference: prompts this learner already answered wait
 * until the band has nothing new, then the oldest come back first, so a second
 * mission is fresh without ever leaving the child short of ten cards. Prompts,
 * not ids, because an answer log row carries its own suffix and an older
 * record may hold no question id. Deterministic per seed so a quest is stable
 * while it is open.
 */
/** Numeric science is never early elementary, however small the numbers. */
const SCORE_DIGIT = /\d/
const scoreCache = new WeakMap<BankQuestion, number>()
function scoreOf(question: BankQuestion): number {
  const cached = scoreCache.get(question)
  if (cached !== undefined) return cached
  const base = difficultyScore(question.prompt, question.answer)
  let score = base
  if (question.subject === 'science' && SCORE_DIGIT.test(question.prompt)) score = base + 4
  // Health arithmetic (heart rates, step counts) is not early-elementary either.
  else if (question.subject === 'health' && SCORE_DIGIT.test(question.prompt)) score = base + 2.5
  scoreCache.set(question, score)
  return score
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

/** Labs that do not open until grade 3 or later must not carry a K-2 label. */
const CLOSED_BEFORE_K2 = new Set<SubjectId>(['cyber', 'ai', 'trades', 'construction', 'logistics'])

const bandMaps = new Map<SubjectId, Map<string, QuestionBand>>()

/**
 * Band labels for one lab, ranked and lifted exactly as they always were — but
 * computed when that lab is first opened, not for all fourteen labs at once.
 * A closed lab keeps its questions; none of them may be labeled K-2, because a
 * deep link must never surface grade-6 work to a five-year-old.
 */
function bandMapFor(subject: SubjectId): Map<string, QuestionBand> {
  const cached = bandMaps.get(subject)
  if (cached) return cached
  const pool = labPool(subject)
  const closed = CLOSED_BEFORE_K2.has(subject)
  const out = new Map<string, QuestionBand>()
  for (const question of pool) {
    let band: QuestionBand
    if (question.band) {
      // Hand-set bands are a starting point; the band rules can still raise
      // one (a long K-2 prompt, a numeric science fact).
      band = liftBand(question, question.band)
    } else {
      // Older numeric extension modules do not tag every row. Use the
      // taught skill, never a quota that promotes the last quarter to senior.
      const family = question.family?.replace(/^[xy]-/, '') ?? ''
      let candidate: QuestionBand = '3-5'
      if (subject === 'math') candidate = MATH_FLOOR[family] ?? (['pct', 'mean', 'two'].includes(family) ? '6-8' : '3-5')
      if (subject === 'money' && /interest|tax|discount/.test(family)) candidate = '6-8'
      if (subject === 'science') candidate = /ohm|momentum/.test(family) ? '9-12' : '6-8'
      band = liftBand(question, candidate)
    }
    // A ceiling caps the band a template may reach: state capitals are grade-3
    // work however many of them the bank holds, so ranking must not park them
    // in high school.
    const ceiling = bandCeiling(question)
    if (bandIndex(band) > bandIndex(ceiling)) band = ceiling
    out.set(question.id, closed && band === 'K-2' ? liftBand(question, '3-5') : band)
  }
  bandMaps.set(subject, out)
  return out
}

/** The band of one question, from its own lab's map. */
export function bandOf(question: { id: string; subject: SubjectId }): QuestionBand {
  return bandMapFor(question.subject).get(question.id) ?? '3-5'
}

let idSubject: Map<string, SubjectId> | null = null

/**
 * Id lookups keep the old `QUESTION_BAND[id]` shape. The index is built from
 * the lab pools rather than the assembled bank: a card can be dealt from a
 * lab's pool before the full bank is ever assembled, and it still needs a band.
 */
export const QUESTION_BAND: Record<string, QuestionBand> = new Proxy({} as Record<string, QuestionBand>, {
  get(_target, key) {
    if (typeof key !== 'string') return undefined
    if (!idSubject) {
      idSubject = new Map()
      for (const id of SUBJECT_IDS) {
        for (const question of labPool(id)) idSubject.set(question.id, question.subject)
      }
    }
    const subject = idSubject.get(key)
    return subject ? bandMapFor(subject).get(key) : undefined
  },
  has(_target, key) {
    return typeof key === 'string' && !!idSubject?.get(key)
  },
})

const orderCache = new Map<string, BankQuestion[]>()

/**
 * A lab's pool ordered for one band: the requested band first, then the nearest
 * one. Sorted once per lab and band and reused, because this sort sat on the
 * path of every mission and every session block.
 */
function ordering(subject: SubjectId, band?: QuestionBand): BankQuestion[] {
  const pool = labPool(subject)
  if (!band) return pool
  const key = `${subject}|${band}`
  const cached = orderCache.get(key)
  if (cached) return cached
  const target = bandIndex(band)
  const rows = pool.map((item) => {
    const relative = Math.abs(bandIndex(bandOf(item)) - target)
    const absolute = Math.abs(bandIndex(absoluteBand(scoreOf(item))) - target)
    return { item, distance: absolute * 5 + relative }
  })
  rows.sort((left, right) => left.distance - right.distance)
  const ordered = rows.map((row) => row.item)
  orderCache.set(key, ordered)
  return ordered
}

export function drawQuestions(
  subject: SubjectId,
  count: number,
  seed = Date.now(),
  exclude: string[] = [],
  band?: QuestionBand,
  recent: string[] = [],
  historyIds: readonly string[] = [],
): BankQuestion[] {
  const pool = labPool(subject)
  if (pool.length === 0) return []
  const blocked = new Set(exclude)
  const keyOf = (text: string) => text.toLowerCase().replace(/\s+/g, ' ').trim()
  const answered = new Set(recent.map(keyOf))
  // The list arrives oldest first, so its position is how long ago it was seen.
  const age = new Map<string, number>()
  const byId = new Map(pool.map((item) => [item.id, item]))
  historyIds.forEach((id, index) => {
    const item = byId.get(id)
    if (!item) return
    const key = keyOf(item.prompt)
    answered.add(key); age.set(key, index)
  })
  recent.forEach((prompt, index) => {
    const key = keyOf(prompt)
    age.set(key, historyIds.length + index)
  })

  const ordered = ordering(subject, band)
  const inBand =
    band ? pool.filter((question) => bandMapFor(question.subject).get(question.id) === band) : ordered
  const inBandIds = new Set(inBand.map((item) => item.id))
  const usable = (item: BankQuestion) => !blocked.has(item.id)
  const seenBefore = (item: BankQuestion) => answered.has(keyOf(item.prompt))
  const freshBand = inBand.filter((item) => usable(item) && !seenBefore(item))
  const freshElsewhere = ordered.filter(
    (item) => usable(item) && !seenBefore(item) && !inBandIds.has(item.id),
  )
  // The band is empty of new cards: the answers seen longest ago return first.
  const returning = ordered
    .filter((item) => usable(item) && seenBefore(item))
    .sort(
      (left, right) =>
        (age.get(keyOf(left.prompt)) ?? 0) - (age.get(keyOf(right.prompt)) ?? 0),
    )
  const returningBand = returning.filter((item) => inBandIds.has(item.id))
  const returningElsewhere = returning.filter((item) => !inBandIds.has(item.id))

  const picked: BankQuestion[] = []
  // Never two cards with the same words in one set: a repeated prompt is the
  // thing a family notices first, and a PNG of it cannot be corrected later.
  const prompts = new Set<string>()
  // One question per family while there is room: "3 + 5" and "3 + 7" should
  // not both be in a set.
  const stems = new Set<string>()
  const families = new Map<string, number>()
  const promptKey = (prompt: string) => prompt.toLowerCase().replace(/\s+/g, ' ').trim()
  const stem = (prompt: string) =>
    prompt.toLowerCase().replace(/\d+(?:\.\d+)?/g, '#').replace(/\s+/g, ' ').trim().slice(0, 64)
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
  const take = (item: BankQuestion, capped: boolean) => {
    if (picked.length >= count || picked.includes(item)) return
    const key = promptKey(item.prompt)
    if (prompts.has(key)) return
    const stemKey = stem(item.prompt)
    if (capped && stems.has(stemKey) && picked.length < count) return
    const family = item.family?.replace(/^(?:x|y|adv|mid|adv2|mid2)-/, '') ?? shape(item.prompt)
    const used = families.get(family) ?? 0
    if (capped && used >= 2 && picked.length < count) return
    prompts.add(key)
    stems.add(stemKey)
    families.set(family, used + 1)
    picked.push(item)
  }

  // Reading the lab's own map skips the id-to-subject map; a pool question that
  // never made the bank has no band, exactly as the id lookup said.
  const shuffledBand = shuffleWith(freshBand, `draw:${seed}:${subject}`)
  for (const item of shuffledBand) take(item, true)
  for (const item of shuffledBand) take(item, false)
  // Every card in the band has been answered: the oldest come back before a
  // grade level above, because a wrong band is worse than a familiar card.
  for (const item of returningBand) take(item, false)
  // Only a genuinely short band spills into the nearest other band, and only
  // for a card this learner has not answered yet.
  for (const item of shuffleWith(freshElsewhere, `draw:${seed}:${subject}:wide`)) take(item, false)
  for (const item of returningElsewhere) take(item, false)
  return picked
}

/** A one-shot health check of the built bank; it builds the bank to answer. */
export function bankReport() {
  const bank = questionBank()
  const byId = pools()
  return {
    total: bank.length,
    target: TARGET_TOTAL,
    counts: bankCountsOnce(),
    supply: Object.fromEntries(SUBJECT_IDS.map((id) => [id, byId[id].length])) as Record<SubjectId, number>,
    uniquePrompts: new Set(bank.map((q) => q.prompt)).size,
    uniqueIds: new Set(bank.map((q) => q.id)).size,
    fourOptions: bank.filter((q) => q.options.length === 4).length,
    answerInOptions: bank.filter((q) => q.options.includes(q.answer)).length,
  }
}
