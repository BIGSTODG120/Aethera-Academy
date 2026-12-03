// The curriculum layer on top of the question bank: subjects, ranks, age
// bands and quest assembly.

import { BANK_SIZE, drawQuestions, QUESTION_BAND, QUESTION_BANK, type BankQuestion, type SubjectId } from './bank'
import { shuffleWith } from './bank/core'
import { bandIndex, type QuestionBand } from './bank/difficulty'
import { skillKey } from './skills'

export { BANK_SIZE }
export type { QuestionBand }

export type { SubjectId }

export interface Subject {
  id: SubjectId
  name: string
  short: string
  blurb: string
  skill: string
  accent: 'lime' | 'blue' | 'clay' | 'berry' | 'ink'
  /** K-12 grade span this lab's bank actually covers. */
  grades: string
  group: 'core' | 'future'
  label: string
}

export const SUBJECTS: Subject[] = [
  {
    id: 'math',
    name: 'Math',
    short: 'Math',
    blurb: 'Arithmetic, fractions, geometry, rates and data.',
    skill: 'Number sense',
    accent: 'blue',
    group: 'core',
    label: 'Math',
    grades: 'K-12',
  },
  {
    id: 'reading',
    name: 'Reading & Language',
    short: 'Reading',
    blurb: 'Vocabulary, grammar, figurative language and comprehension.',
    skill: 'Literacy',
    accent: 'clay',
    group: 'core',
    label: 'ELA',
    grades: 'K-12',
  },
  {
    id: 'science',
    name: 'Science',
    short: 'Science',
    blurb: 'Motion, matter, earth, life systems and the scientific method.',
    skill: 'Scientific thinking',
    accent: 'lime',
    group: 'core',
    label: 'Science',
    grades: 'K-12',
  },
  {
    id: 'social',
    name: 'Social Studies',
    short: 'Social',
    blurb: 'Geography, civics, economics, history and world cultures.',
    skill: 'Civics & geography',
    accent: 'ink',
    group: 'core',
    label: 'Social studies',
    grades: 'K-12',
  },
  {
    id: 'health',
    name: 'Health & Body',
    short: 'Health',
    blurb: 'Sleep, food, movement, first aid and staying well.',
    skill: 'Health literacy',
    accent: 'clay',
    group: 'core',
    label: 'Health',
    grades: 'K-12',
  },
  {
    id: 'money',
    name: 'Money & Ownership',
    short: 'Money',
    blurb: 'Compounding, budgets, pricing and building something you own.',
    skill: 'Financial compounding',
    accent: 'lime',
    group: 'future',
    label: 'Financial literacy',
    grades: 'K-12',
  },
  {
    id: 'cyber',
    name: 'Cyber Defense',
    short: 'Cyber',
    blurb: 'Spot the trick, close the hole, defend what is yours.',
    skill: 'Ethical cyber defense',
    accent: 'blue',
    group: 'future',
    label: 'Cyber safety',
    grades: '4-12',
  },
  {
    id: 'ai',
    name: 'AI Logic',
    short: 'AI',
    blurb: 'How machines learn, where they fail, and how to stay in charge.',
    skill: 'AI literacy',
    accent: 'clay',
    group: 'future',
    label: 'AI literacy',
    grades: '5-12',
  },
  {
    id: 'debate',
    name: 'Communication & Debate',
    short: 'Debate',
    blurb: 'Claims, evidence, listening, negotiation and speaking up for yourself.',
    skill: 'Persuasion & listening',
    accent: 'blue',
    group: 'core',
    label: 'Communication',
    grades: 'K-12',
  },
  {
    id: 'music',
    name: 'Music',
    short: 'Music',
    blurb: 'Beat, rhythm, pitch and the instruments that make them.',
    skill: 'Rhythm and listening',
    accent: 'berry',
    group: 'core',
    label: 'Music',
    grades: 'K-12',
  },
  {
    id: 'engineering',
    name: 'Engineering & Making',
    short: 'Engineering',
    blurb: 'Gears, circuits, materials and turning ideas into tested builds.',
    skill: 'Design & build',
    accent: 'ink',
    group: 'future',
    label: 'Engineering',
    grades: 'K-12',
  },
  {
    id: 'trades',
    name: 'Trades & Repair',
    short: 'Trades',
    blurb: 'Tools, materials, wiring, measuring and fixing real things by hand.',
    skill: 'Skilled trades',
    accent: 'clay',
    group: 'future',
    label: 'Trades',
    grades: '6-12',
  },
  {
    id: 'construction',
    name: 'Construction & Site',
    short: 'Build',
    blurb: 'Concrete, framing, drawings, inspections and building something that stands.',
    skill: 'Construction',
    accent: 'clay',
    group: 'future',
    label: 'Construction',
    grades: '6-12',
  },
  {
    id: 'logistics',
    name: 'Logistics & Trade',
    short: 'Freight',
    blurb: 'Pallets, routes, lead times and how goods actually reach a door.',
    skill: 'Supply chain',
    accent: 'blue',
    group: 'future',
    label: 'Logistics',
    grades: '6-12',
  },
]

export function subjectById(id: string | undefined): Subject | undefined {
  return SUBJECTS.find((subject) => subject.id === id)
}

export const CORE_SUBJECTS = SUBJECTS.filter((subject) => subject.group === 'core')
export const FUTURE_SUBJECTS = SUBJECTS.filter((subject) => subject.group === 'future')

export type GradeBandId = 'K-2' | '3-5' | '6-8' | '9-12'
/** Kept as an alias so older imports keep compiling; the app speaks in grades. */
export type AgeBandId = GradeBandId

export const GRADE_BANDS: { id: GradeBandId; label: string; note: string }[] = [
  { id: 'K-2', label: 'K–2', note: 'Early grades' },
  { id: '3-5', label: '3–5', note: 'Upper elementary' },
  { id: '6-8', label: '6–8', note: 'Middle grades' },
  { id: '9-12', label: '9–12', note: 'High school' },
]

export const AGE_BANDS = GRADE_BANDS

export function gradeBandById(id: GradeBandId) {
  return GRADE_BANDS.find((band) => band.id === id) ?? GRADE_BANDS[1]
}

export const ageBandById = gradeBandById

export interface Rank {
  threshold: number
  title: string
  note: string
}

/** Sixty steps: fast enough to feel movement in the first week, long enough for a school career. */
const RANK_TITLES: [string, string][] = [
  ['Spark Scout', 'Curious about how things work.'],
  ['Pattern Finder', 'Sees the rule behind the example.'],
  ['Number Ranger', 'Comfortable with any number on the page.'],
  ['Word Scout', 'Reads the question twice before answering.'],
  ['Fact Finder', 'Checks the detail instead of guessing.'],
  ['Lab Hand', 'Knows where everything lives in the lab.'],
  ['Code Tinkerer', 'Takes things apart and rebuilds them.'],
  ['Circuit Kid', 'Follows a current from source to switch.'],
  ['Signal Scout', 'Spots the pattern in the noise.'],
  ['Data Dabbler', 'Reads a table before reading a paragraph.'],
  ['Map Reader', 'Finds the place before the story.'],
  ['Story Builder', 'Gives an answer a beginning and an end.'],
  ['Matter Minder', 'Knows what things are made of.'],
  ['Body Basics', 'Understands sleep, food and movement.'],
  ['Money Minder', 'Knows where the money went.'],
  ['Budget Scout', 'Plans the week before spending it.'],
  ['Trade Apprentice', 'Learns the tool before the trade.'],
  ['Tool Hand', 'Uses the right tool for the job.'],
  ['Build Hand', 'Measures twice, cuts once.'],
  ['Site Helper', 'Keeps the site safe and tidy.'],
  ['Route Runner', 'Finds the shortest honest path.'],
  ['Freight Spotter', 'Reads a label and knows what it means.'],
  ['Cyber Cadet', 'Locks the door before leaving.'],
  ['Password Keeper', 'Builds a passphrase worth keeping.'],
  ['Phish Spotter', 'Recognizes a trick before clicking.'],
  ['Logic Learner', 'Separates a pattern from a coincidence.'],
  ['Model Watcher', 'Notices when a machine is confident and wrong.'],
  ['Bias Spotter', 'Asks who is missing from the data.'],
  ['Lab Ranger', 'Moves between labs without losing the thread.'],
  ['Field Notes', 'Writes down the method, not just the answer.'],
  ['Design Drafter', 'Draws it before building it.'],
  ['Gear Turner', 'Thinks in ratios and rotations.'],
  ['Bridge Tester', 'Tests the weak point on purpose.'],
  ['Circuit Maker', 'Builds a circuit that survives a bump.'],
  ['Cyber Ranger', 'Defends systems and spots the trick.'],
  ['Threat Hunter', 'Finds the hole before someone else does.'],
  ['Capital Builder', 'Makes money work instead of waiting.'],
  ['Market Reader', 'Sees supply and demand in a price.'],
  ['Contract Reader', 'Reads the small print out loud.'],
  ['Debate Captain', 'Argues the other side first.'],
  ['Evidence Lead', 'Brings the proof, not the volume.'],
  ['Site Foreman', 'Runs a crew without raising a voice.'],
  ['Crew Lead', 'Assigns the task and checks the finish.'],
  ['Field Engineer', 'Turns a drawing into something that stands.'],
  ['Systems Thinker', 'Sees how one change moves the rest.'],
  ['Process Designer', 'Designs the steps other people repeat.'],
  ['Safety Lead', 'Stops the job when it is not safe.'],
  ['Quality Lead', 'Checks the work against the spec.'],
  ['Site Lead', 'Runs the plan and checks the work.'],
  ['Project Lead', 'Holds the budget, the crew and the date.'],
  ['Systems Architect', 'Designs rules other people follow.'],
  ['Platform Thinker', 'Builds the thing others build on.'],
  ['Research Lead', 'Turns a hunch into a testable question.'],
  ['Curriculum Voice', 'Explains a hard idea without flattening it.'],
  ['Academy Fellow', 'Teaches what they just learned.'],
  ['Academy Steward', 'Keeps the standard when nobody is watching.'],
  ['Academy Keeper', 'Protects the work and the people in it.'],
  ['Academy Laureate', 'Has the record to prove the method.'],
  ['Aethera Architect', 'Draws the next version of the map.'],
  ['Aethera Sovereign', 'Owns the whole map.'],
]

export const RANKS: Rank[] = RANK_TITLES.map(([title, note], index) => ({
  title,
  note,
  threshold: index <= 10 ? index * 150 : Math.round(1500 + Math.pow(index - 10, 1.8) * 53.4),
}))

export interface RankState {
  index: number
  title: string
  note: string
  level: number
  xp: number
  next: Rank | null
  progress: number
  toNext: number
}

export function computeRank(xp: number): RankState {
  const safe = Math.max(0, Math.floor(xp))
  let index = 0
  RANKS.forEach((rank, i) => {
    if (safe >= rank.threshold) index = i
  })
  const rank = RANKS[index]
  const next = RANKS[index + 1] ?? null
  const span = next ? next.threshold - rank.threshold : 1
  return {
    index,
    title: rank.title,
    note: rank.note,
    level: Math.floor(safe / 250) + 1,
    xp: safe,
    next,
    toNext: next ? Math.max(0, next.threshold - safe) : 0,
    progress: next ? Math.min(1, (safe - rank.threshold) / span) : 1,
  }
}

export interface StandardRef {
  code: string
  name: string
  framework: string
}

export interface Question extends BankQuestion {
  standardLabel: string
}

function labelFor(subject: Subject, standard: StandardRef): string {
  // Show the framework this lab is mapped to. No invented standard codes: a
  // label is a map, not a fake citation.
  return `${standard.framework} · ${subject.label}`
}

export const QUEST_LENGTH = 10

/** The grade band in which a lab first makes sense. */
export function subjectStartGrade(subject: Subject): string {
  return subject.grades.split('-')[0]
}

export function subjectOpensAt(subject: Subject): GradeBandId {
  const start = subject.grades.split('-')[0]
  const value = start === 'K' ? 0 : Number(start)
  if (value <= 2) return 'K-2'
  if (value <= 5) return '3-5'
  if (value <= 8) return '6-8'
  return '9-12'
}

export function subjectOpensFor(subject: Subject, band: GradeBandId): boolean {
  return GRADE_BANDS.findIndex((item) => item.id === band) >= GRADE_BANDS.findIndex((item) => item.id === subjectOpensAt(subject))
}

export function labsForGrade(band: GradeBandId): Subject[] {
  return SUBJECTS.filter((subject) => subjectOpensFor(subject, band))
}

export function buildQuest(
  subjectId: SubjectId,
  standard: StandardRef,
  count = QUEST_LENGTH,
  exclude: string[] = [],
  band?: GradeBandId,
): Question[] {
  const subject = subjectById(subjectId) ?? SUBJECTS[0]
  const label = labelFor(subject, standard)
  return drawQuestions(subjectId, count, Date.now(), exclude, band).map((question) => ({ ...question, standardLabel: label }))
}

/**
 * A mission dealt from one skill family, in the learner's band first, then
 * topped up from the rest of the lab when that family is short. The
 * trouble-spot links use this, so "practice this" really is a mission on it.
 */
export function buildFocusedQuest(
  subjectId: SubjectId,
  standard: StandardRef,
  family: string,
  count = QUEST_LENGTH,
  band?: GradeBandId,
): Question[] {
  const subject = subjectById(subjectId) ?? SUBJECTS[0]
  const label = labelFor(subject, standard)
  const wanted = skillKey(family)
  const pool = QUESTION_BANK.filter(
    (question) => question.subject === subjectId && question.family && skillKey(question.family) === wanted,
  )
  if (!pool.length) return buildQuest(subjectId, standard, count, [], band)

  // Shuffle inside each group, never across them: the learner's band stays
  // first, and a short pool reaches only as far as the nearest band.
  const target = band ? bandIndex(band) : null
  const inBand = target === null ? [] : pool.filter((question) => QUESTION_BAND[question.id] === band)
  const rest = target === null ? pool : pool.filter((question) => !inBand.includes(question))
  const seed = `focus:${subjectId}:${wanted}:${Date.now()}`
  const ordered = [...shuffleWith(inBand, `${seed}:band`)]
  const rows = new Map<number, BankQuestion[]>()
  for (const item of rest) {
    const distance = target === null ? 0 : Math.abs(bandIndex(QUESTION_BAND[item.id] ?? '3-5') - target)
    rows.set(distance, [...(rows.get(distance) ?? []), item])
  }
  for (const distance of [...rows.keys()].sort((a, b) => a - b)) {
    ordered.push(...shuffleWith(rows.get(distance) ?? [], `${seed}:${distance}`))
  }

  // The mission is on this skill, so every card may share its shape: variety
  // comes from the numbers. Duplicate prompts are the only thing skipped.
  const deck: BankQuestion[] = []
  const prompts = new Set<string>()
  for (const item of ordered) {
    if (deck.length >= count) break
    const key = item.prompt.toLowerCase()
    if (prompts.has(key)) continue
    prompts.add(key)
    deck.push(item)
  }
  if (deck.length < count) {
    deck.push(...drawQuestions(subjectId, count - deck.length, Date.now(), deck.map((item) => item.id), band))
  }
  return deck.map((question) => ({ ...question, standardLabel: label }))
}


/** One missed question as the vault stores it; only the id and time matter here. */
export interface ReviewMiss {
  id: string
  subject: SubjectId
  at: number
}

/**
 * A review round dealt from the misses themselves: up to `count` cards, mixed
 * across the labs they came from and newest first inside each lab. Each card
 * keeps its own lab's label, and a miss whose id no longer exists in the bank
 * is skipped rather than replaced — a review never shows a question nobody
 * missed.
 */
export function buildReviewQuest(misses: ReviewMiss[], standard: StandardRef, count = QUEST_LENGTH): Question[] {
  const newest = [...misses].sort((a, b) => b.at - a.at)
  const wanted = new Set(newest.map((entry) => entry.id))
  const found = new Map<string, BankQuestion>()
  for (const question of QUESTION_BANK) {
    if (!wanted.has(question.id)) continue
    found.set(question.id, question)
    if (found.size === wanted.size) break
  }

  const groups = new Map<SubjectId, Question[]>()
  for (const miss of newest) {
    const question = found.get(miss.id)
    if (!question) continue
    const group = groups.get(question.subject) ?? []
    // One card per question, even if the vault somehow holds it twice.
    if (group.some((card) => card.id === question.id)) continue
    const lab = subjectById(question.subject) ?? SUBJECTS[0]
    group.push({ ...question, standardLabel: labelFor(lab, standard) })
    groups.set(question.subject, group)
  }

  // Round-robin across labs, so a queue that is mostly math still opens with
  // the other labs the learner missed rather than ten math cards in a row.
  const deck: Question[] = []
  const queues = [...groups.values()]
  let added = true
  while (deck.length < count && added) {
    added = false
    for (const queue of queues) {
      if (deck.length >= count) break
      const next = queue.shift()
      if (!next) continue
      deck.push(next)
      added = true
    }
  }
  return deck
}
