// Today's Three: the small daily board on Home. It is a plan for the day, not
// a score, and it is chosen from what is already on this device.
//
// The day's tasks are fixed when the day starts and kept until local midnight,
// so a child who is halfway through one does not see it change under them. The
// module is pure: same input, same board. Nothing here reads the question bank
// and nothing leaves the device.

import { labsForGrade, subjectById, type GradeBandId, type SubjectId } from './curriculum'

export type TodayTaskId = 'review' | 'mission' | 'stale'

/** The part of an answer the board reads. */
export interface TodayAnswer {
  subject: SubjectId
  correct: boolean
  at: number
}

/** The part of a session log entry the board reads. */
export interface TodaySession {
  subject: SubjectId
  at: number
}

/**
 * The board as the vault stores it. `reviewNeed` and `cleared` are kept here
 * rather than derived, so a tick cannot vanish when the queue empties.
 */
export interface TodayState {
  day: string
  focus: SubjectId | null
  stale: SubjectId | null
  staleReason: 'never' | 'week' | null
  /** How many review cards this day asks for: 0, 1 or 2. */
  reviewNeed: number
  /** Review cards cleared today. */
  cleared: number
}

/** The store's name for the same shape; kept as an alias so both read well. */
export type QuestState = TodayState

export const EMPTY_TODAY: TodayState = {
  day: '',
  focus: null,
  stale: null,
  staleReason: null,
  reviewNeed: 0,
  cleared: 0,
}

export interface TodayRow {
  id: TodayTaskId
  title: string
  detail: string
  to: string
  count: number
  need: number
  done: boolean
}

const WEEK = 7 * 86_400_000
/** A lab needs this many answers before its accuracy is worth ranking. */
const MIN_EVIDENCE = 3

/** Local midnight for a moment in time. */
export function startOfDay(now = Date.now()): number {
  const date = new Date(now)
  date.setHours(0, 0, 0, 0)
  return date.getTime()
}

interface LabStat {
  attempts: number
  correct: number
  lastAt: number
}

/**
 * Choose the day's tasks. The weakest practised lab gets the mission; the lab
 * left alone longest (never opened, or not opened for a week) gets the single
 * question. A lab that is already the mission target is never both.
 */
export function planToday(input: {
  day: string
  dayStart: number
  band: GradeBandId
  answers: readonly TodayAnswer[]
  reviewCount: number
}): TodayState {
  const labs = labsForGrade(input.band).map((subject) => subject.id)
  const stats = new Map<SubjectId, LabStat>()
  for (const id of labs) stats.set(id, { attempts: 0, correct: 0, lastAt: 0 })
  for (const answer of input.answers) {
    const stat = stats.get(answer.subject)
    if (!stat) continue
    stat.attempts += 1
    if (answer.correct) stat.correct += 1
    stat.lastAt = Math.max(stat.lastAt, answer.at)
  }

  const accuracy = (stat: LabStat) => stat.correct / Math.max(1, stat.attempts)
  const order = (a: SubjectId, b: SubjectId) => labs.indexOf(a) - labs.indexOf(b)

  // Weakest lab with enough evidence; then the least practised; then the first
  // lab the band opens, so a new learner always has a mission.
  const practised = labs.filter((id) => (stats.get(id) as LabStat).attempts >= MIN_EVIDENCE)
  practised.sort((a, b) => {
    const left = stats.get(a) as LabStat
    const right = stats.get(b) as LabStat
    return accuracy(left) - accuracy(right) || right.attempts - left.attempts || order(a, b)
  })
  const leastUsed = [...labs].sort((a, b) => {
    const left = stats.get(a) as LabStat
    const right = stats.get(b) as LabStat
    return left.attempts - right.attempts || order(a, b)
  })
  const focus = practised[0] ?? leastUsed[0] ?? null

  const staleCutoff = input.dayStart - WEEK
  const stale = labs
    .filter((id) => id !== focus)
    .filter((id) => {
      const stat = stats.get(id) as LabStat
      return stat.lastAt === 0 || stat.lastAt < staleCutoff
    })
    .sort((a, b) => (stats.get(a) as LabStat).lastAt - (stats.get(b) as LabStat).lastAt || order(a, b))[0]

  const staleStat = stale ? (stats.get(stale) as LabStat) : null
  return {
    day: input.day,
    focus,
    stale: stale ?? null,
    staleReason: stale ? (staleStat && staleStat.lastAt === 0 ? 'never' : 'week') : null,
    reviewNeed: Math.min(2, Math.max(0, Math.round(input.reviewCount))),
    cleared: 0,
  }
}

/**
 * Turn the stored board into the rows Home draws. Empty until the day's board
 * has been chosen, so Home never shows yesterday's ticks as today's.
 */
export function todayRows(
  state: TodayState,
  day: string,
  dayStart: number,
  answers: readonly TodayAnswer[],
  sessions: readonly TodaySession[],
): TodayRow[] {
  if (!state.day || state.day !== day) return []
  const rows: TodayRow[] = []

  if (state.reviewNeed > 0) {
    const count = Math.min(state.cleared, state.reviewNeed)
    rows.push({
      id: 'review',
      title: state.reviewNeed === 1 ? 'Clear one review card' : 'Clear two review cards',
      detail: 'Wrong answers from every lab wait in the review queue.',
      to: '/review',
      count,
      need: state.reviewNeed,
      done: state.cleared >= state.reviewNeed,
    })
  }

  if (state.focus) {
    const name = subjectById(state.focus)?.name ?? state.focus
    const done = sessions.some((session) => session.subject === state.focus && session.at >= dayStart)
    rows.push({
      id: 'mission',
      title: `One mission in ${name}`,
      detail: done ? 'Finished. That is the big one done.' : 'Ten questions, then the results screen.',
      to: `/quest/${state.focus}`,
      count: done ? 1 : 0,
      need: 1,
      done,
    })
  }

  if (state.stale) {
    const name = subjectById(state.stale)?.name ?? state.stale
    const done = answers.some((answer) => answer.subject === state.stale && answer.correct && answer.at >= dayStart)
    rows.push({
      id: 'stale',
      title: `One right answer in ${name}`,
      detail: state.staleReason === 'never' ? 'You have not opened this lab yet.' : 'You have not opened this lab in a week.',
      to: `/quest/${state.stale}`,
      count: done ? 1 : 0,
      need: 1,
      done,
    })
  }

  return rows
}
