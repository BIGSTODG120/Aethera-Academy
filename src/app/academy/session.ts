// The 20-minute block: four parts with fixed caps, a weakest-lab warm up, a
// daily rotation for the making block, and a tiny progress object so a reload
// resumes the same block instead of restarting the child's day.

import { labsForGrade, SUBJECTS, type GradeBandId, type SubjectId } from './curriculum'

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

export function loadSession(): SessionProgress | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<SessionProgress>
    if (typeof parsed.blockIndex !== 'number' || parsed.blockIndex < 0 || parsed.blockIndex >= SESSION_BLOCKS.length) return null
    return {
      blockIndex: parsed.blockIndex,
      blockStartedAt: typeof parsed.blockStartedAt === 'number' ? parsed.blockStartedAt : null,
      remainingMs: typeof parsed.remainingMs === 'number' ? Math.max(0, parsed.remainingMs) : null,
      completed: Array.isArray(parsed.completed) ? parsed.completed.filter((id): id is string => typeof id === 'string') : [],
      blockSeconds:
        parsed.blockSeconds && typeof parsed.blockSeconds === 'object'
          ? Object.fromEntries(Object.entries(parsed.blockSeconds).filter(([, value]) => typeof value === 'number'))
          : {},
      missionScore: typeof parsed.missionScore === 'number' ? parsed.missionScore : 0,
      missionTotal: typeof parsed.missionTotal === 'number' ? parsed.missionTotal : 0,
      picked: typeof parsed.picked === 'string' ? parsed.picked : null,
      deckBlock: typeof parsed.deckBlock === 'string' ? parsed.deckBlock : null,
      deckIds: Array.isArray(parsed.deckIds) ? parsed.deckIds.filter((id): id is string => typeof id === 'string') : [],
      questionIndex: typeof parsed.questionIndex === 'number' ? Math.max(0, parsed.questionIndex) : 0,
      blockScore: typeof parsed.blockScore === 'number' ? Math.max(0, parsed.blockScore) : 0,
      // A stored session for a lab this build no longer has would render an
      // empty mission block, so an unknown lab is treated as no session.
      subject: SUBJECTS.some((subject) => subject.id === parsed.subject)
        ? (parsed.subject as SubjectId)
        : null,
      feel: isFeel(parsed.feel) ? parsed.feel : null,
    }
  } catch {
    return null
  }
}

export function saveSession(progress: SessionProgress): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(progress))
  } catch {
    // A full or blocked storage must never stop a session.
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY)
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
