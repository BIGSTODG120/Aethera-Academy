// The 20-minute block: four parts with fixed caps, a weakest-lab warm up, a
// daily rotation for the making block, and a tiny progress object so a reload
// resumes the same block instead of restarting the child's day.

import { labsForGrade, subjectById, subjectOpensFor, SUBJECTS, type GradeBandId, type SubjectId } from './curriculum'

export type SessionBlockId = 'warm' | 'mission' | 'make' | 'close'

export interface SessionBlock {
  id: SessionBlockId
  label: string
  seconds: number
  purpose: string
  instruction: string
}

/** Three, ten, four and three: twenty minutes exactly. */
export const SESSION_BLOCKS: SessionBlock[] = [
  {
    id: 'warm',
    label: 'Warm up',
    seconds: 180,
    purpose: 'Wake up the lab you find hardest',
    instruction: 'Five quick questions from your weakest lab. No timer pressure inside the block.',
  },
  {
    id: 'mission',
    label: 'Mission',
    seconds: 600,
    purpose: 'Ten questions, one standard',
    instruction: 'A full mission with the reason shown after every answer.',
  },
  {
    id: 'make',
    label: 'Make',
    seconds: 240,
    purpose: 'Trace, paint or play a rhythm',
    instruction: 'Four minutes making something with your hands, then come back.',
  },
  {
    id: 'close',
    label: 'Close',
    seconds: 180,
    purpose: 'One line for the record',
    instruction: 'Pick how the block felt and take a sheet to print if you want one.',
  },
]

export const SESSION_TOTAL_SECONDS = SESSION_BLOCKS.reduce((sum, block) => sum + block.seconds, 0)

export type SessionFeel = 'easy' | 'ok' | 'hard'

export type MakeStation = 'trace' | 'art' | 'music'

export interface SessionProgress {
  /** Index into SESSION_BLOCKS. */
  blockIndex: number
  /** Epoch ms when the current block started, adjusted on every pause. */
  blockStartedAt: number | null
  /** Time left when paused, so a reload keeps the frozen clock. */
  remainingMs: number | null
  /** Block ids finished in this session, in order. */
  completed: string[]
  /** Seconds actually spent in each finished block. */
  blockSeconds: Record<string, number>
  missionScore: number
  missionTotal: number
  /** The option already chosen on the current card, so a reload cannot re-award XP. */
  picked: string | null
  /** The dealt deck for this question block, so a reload keeps the same cards. */
  deckBlock: string | null
  deckIds: string[]
  questionIndex: number
  blockScore: number
  /** Lab chosen for the warm up and mission, kept across a reload. */
  subject: SubjectId | null
  feel: SessionFeel | null
}

export const SESSION_KEY = 'aethera-academy/session'
/** v1 held one block; v2 files each learner's block under their own id. */
const SESSION_VERSION = 2

export function emptyProgress(now = Date.now()): SessionProgress {
  return {
    blockIndex: 0,
    blockStartedAt: now,
    remainingMs: null,
    completed: [],
    blockSeconds: {},
    missionScore: 0,
    missionTotal: 0,
    picked: null,
    deckBlock: null,
    deckIds: [],
    questionIndex: 0,
    blockScore: 0,
    subject: null,
    feel: null,
  }
}

function isFeel(value: unknown): value is SessionFeel {
  return value === 'easy' || value === 'ok' || value === 'hard'
}

function finite(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

/**
 * One stored block, cleaned of anything a corrupt or hand-edited value could
 * carry: sizes are clamped, NaN is rejected, and the deck index can never point
 * past the cards that were dealt.
 */
function sanitize(value: unknown): SessionProgress | null {
  if (!value || typeof value !== 'object') return null
  const parsed = value as Partial<SessionProgress>
  const blockIndex = finite(parsed.blockIndex, -1)
  if (blockIndex < 0 || blockIndex >= SESSION_BLOCKS.length) return null
  const startedAt = finite(parsed.blockStartedAt, Number.NaN)
  const remaining = finite(parsed.remainingMs, Number.NaN)
  const deckIds = Array.isArray(parsed.deckIds) ? parsed.deckIds.filter((id): id is string => typeof id === 'string') : []
  const blockSeconds = Object.fromEntries(
    Object.entries(parsed.blockSeconds && typeof parsed.blockSeconds === 'object' ? parsed.blockSeconds : {})
      .filter(([, seconds]) => typeof seconds === 'number' && Number.isFinite(seconds))
      .map(([id, seconds]) => [id, Math.max(0, seconds as number)]),
  )
  return {
    blockIndex,
    blockStartedAt: Number.isFinite(startedAt) ? startedAt : null,
    remainingMs: Number.isFinite(remaining) ? Math.max(0, remaining) : null,
    completed: Array.isArray(parsed.completed) ? parsed.completed.filter((id): id is string => typeof id === 'string') : [],
    blockSeconds,
    missionScore: Math.max(0, finite(parsed.missionScore, 0)),
    missionTotal: Math.max(0, finite(parsed.missionTotal, 0)),
    picked: typeof parsed.picked === 'string' ? parsed.picked : null,
    deckBlock: typeof parsed.deckBlock === 'string' ? parsed.deckBlock : null,
    deckIds,
    questionIndex: Math.min(Math.max(0, Math.floor(finite(parsed.questionIndex, 0))), Math.max(0, deckIds.length - 1)),
    blockScore: Math.max(0, finite(parsed.blockScore, 0)),
    // A stored session for a lab this build no longer has would render an
    // empty mission block, so an unknown lab is treated as no session.
    subject: SUBJECTS.some((subject) => subject.id === parsed.subject)
      ? (parsed.subject as SubjectId)
      : null,
    feel: isFeel(parsed.feel) ? parsed.feel : null,
  }
}

/** Every learner's saved block, under one key. */
function readBy(): Record<string, unknown> {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as { by?: unknown }
    return parsed && typeof parsed.by === 'object' && parsed.by ? (parsed.by as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

/**
 * The block is filed under the learner who is working, like a saved game, so
 * switching child cannot hand one child's paused block — its deck, its score,
 * its chosen answer — to the next one.
 */
export function loadSession(learnerId: string | null | undefined): SessionProgress | null {
  if (!learnerId) return null
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Record<string, unknown>
    if (!parsed || typeof parsed !== 'object') return null
    // A store written before blocks were filed by learner held one block and no
    // learner id; it belongs to whoever opens the block next.
    const value = 'by' in parsed ? (parsed.by as Record<string, unknown> | undefined)?.[learnerId] : parsed
    return sanitize(value)
  } catch {
    return null
  }
}

export function saveSession(learnerId: string | null | undefined, progress: SessionProgress): void {
  if (!learnerId) return
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ version: SESSION_VERSION, by: { ...readBy(), [learnerId]: progress } }))
  } catch {
    // A full or blocked storage must never stop a session.
  }
}

/** With no id, every saved block goes (a full reset); with one, only theirs. */
export function clearSession(learnerId?: string | null): void {
  try {
    if (!learnerId) {
      localStorage.removeItem(SESSION_KEY)
      return
    }
    const by = readBy()
    delete by[learnerId]
    localStorage.setItem(SESSION_KEY, JSON.stringify({ version: SESSION_VERSION, by }))
  } catch {
    // Nothing to clear.
  }
}

/**
 * Where a resumed block should claim it started, given how much time was left
 * when it was paused. Kept here so the timer maths can be tested without a DOM.
 */
export function resumeStartedAt(now: number, blockSeconds: number, remainingMs: number): number {
  const left = Math.min(Math.max(0, remainingMs), Math.max(0, blockSeconds * 1000))
  return now - (blockSeconds * 1000 - left)
}

/**
 * The lab with the highest error rate, needing at least three answers so one
 * unlucky question does not define the warm up. Falls back to the first lab
 * that opens for the learner's grade band.
 */
export function weakestLab(answers: { subject: SubjectId; correct: boolean }[], band: GradeBandId): SubjectId {
  const tally = new Map<SubjectId, { answered: number; wrong: number }>()
  for (const answer of answers) {
    // A lab that does not open for this band must not come back as a whole
    // block's work: Plan lets the band change, and the route gate would refuse
    // the lab the warm up had already picked.
    const subject = subjectById(answer.subject)
    if (!subject || !subjectOpensFor(subject, band)) continue
    const entry = tally.get(answer.subject) ?? { answered: 0, wrong: 0 }
    entry.answered += 1
    if (!answer.correct) entry.wrong += 1
    tally.set(answer.subject, entry)
  }
  let best: { subject: SubjectId; rate: number; answered: number } | null = null
  for (const [subject, entry] of tally) {
    if (entry.answered < 3) continue
    const rate = entry.wrong / entry.answered
    if (!best || rate > best.rate || (rate === best.rate && entry.answered > best.answered)) {
      best = { subject, rate, answered: entry.answered }
    }
  }
  return best?.subject ?? labsForGrade(band)[0]?.id ?? 'math'
}

/** Rotate the making block by day so it does not land on the same studio twice. */
export function makeRotation(day: string): MakeStation {
  const stations: MakeStation[] = ['trace', 'art', 'music']
  let hash = 0
  for (let index = 0; index < day.length; index += 1) hash = (hash * 31 + day.charCodeAt(index)) % 9973
  return stations[hash % stations.length]
}

export function blockById(id: SessionBlockId): SessionBlock {
  return SESSION_BLOCKS.find((block) => block.id === id) ?? SESSION_BLOCKS[0]
}
