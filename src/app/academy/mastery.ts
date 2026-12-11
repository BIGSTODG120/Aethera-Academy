// Skill mastery and a review schedule, computed from the answer log already on
// this device. No extra vault field: the log is the record, so an older vault
// loads with the same numbers it would have had, and a hand-edited log cannot
// leave a stale score behind.
//
// The numbers are a practice score, not a grade, a test result or a standard.
// Nothing here is sent anywhere.

import type { SubjectId } from './curriculum'
import { skillKey, skillLabel } from './skills'

const DAY = 86_400_000

/**
 * Days until the next review, in the order a right answer moves along them.
 * A miss goes back to the first rung (tomorrow) and the next right answer moves
 * one rung up from there.
 */
export const LADDER_DAYS = [1, 3, 7, 16, 35] as const

/** The part of a logged answer mastery needs. */
export interface MasteryInput {
  subject: SubjectId
  /** Bank family, e.g. "frac". Answers logged before it existed are skipped. */
  family?: string
  correct: boolean
  at?: number
}

export interface SkillMastery {
  subject: SubjectId
  /** Merged skill key, also the `focus` value a mission link uses. */
  family: string
  label: string
  /** 0–100 practice score on this device. */
  mastery: number
  attempts: number
  correct: number
  misses: number
  lastAt: number
  /** Midnight of the day this skill is next worth reviewing; null if never logged. */
  dueAt: number | null
  /** 0–4 index into LADDER_DAYS, -1 before the first right answer. */
  step: number
  /** True when dueAt is at or before `now`. */
  due: boolean
  /** A ten-question mission dealt from this skill. */
  href: string
}

/** Local midnight for a timestamp, so a due date is a day, not a run time. */
export function startOfDay(at: number): number {
  const day = new Date(at)
  day.setHours(0, 0, 0, 0)
  return day.getTime()
}

/** A local calendar day key, used to allow one rung a day. */
function dayKey(at: number): string {
  const day = new Date(at)
  return `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`
}

function clampMastery(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(100, Math.round(value)))
}

interface Row {
  subject: SubjectId
  family: string
  mastery: number
  attempts: number
  correct: number
  misses: number
  lastAt: number
  dueAt: number | null
  step: number
  /** The day the ladder last moved, so two right answers in one day move it once. */
  advancedOn: string | null
}

/**
 * Every skill in the log with its practice score and next review day.
 * Ordered weakest first, then most practiced, then by name, so the list is the
 * same on every render.
 */
export function masteryFor(answers: readonly MasteryInput[], now = Date.now()): SkillMastery[] {
  const rows = new Map<string, Row>()

  // Old answers first: the score and the ladder are a history, not a total.
  const ordered = answers
    .map((answer, index) => ({ answer, index }))
    .sort((a, b) => (Number.isFinite(a.answer.at) ? (a.answer.at as number) : 0) - (Number.isFinite(b.answer.at) ? (b.answer.at as number) : 0) || a.index - b.index)

  for (const { answer } of ordered) {
    if (!answer.family) continue
    const family = skillKey(answer.family)
    if (!family) continue
    const key = `${answer.subject}:${family}`
    let row = rows.get(key)
    if (!row) {
      row = {
        subject: answer.subject,
        family,
        mastery: 0,
        attempts: 0,
        correct: 0,
        misses: 0,
        lastAt: 0,
        dueAt: null,
        step: -1,
        advancedOn: null,
      }
      rows.set(key, row)
    }

    // A missing timestamp still counts as an attempt, but it gets no rung on
    // the ladder: dating it from 1970 would show the skill as decades overdue.
    const at = answer.at
    const timed = Number.isFinite(at)
    row.attempts += 1
    if (timed) row.lastAt = Math.max(row.lastAt, at as number)

    if (answer.correct === true) {
      row.correct += 1
      row.mastery = clampMastery(row.mastery + 8)
      if (!timed) continue
      const today = dayKey(at as number)
      if (row.advancedOn !== today) {
        row.step = Math.min(row.step + 1, LADDER_DAYS.length - 1)
        row.dueAt = startOfDay(at as number) + LADDER_DAYS[row.step] * DAY
        row.advancedOn = today
      }
    } else {
      row.misses += 1
      row.mastery = clampMastery(row.mastery - 12)
      if (!timed) continue
      // Back to the bottom rung: worth another look tomorrow.
      row.step = 0
      row.dueAt = startOfDay(at as number) + DAY
      row.advancedOn = null
    }
  }

  return [...rows.values()]
    .map((row) => {
      const dueAt = row.dueAt
      return {
        ...row,
        label: skillLabel(row.subject, row.family),
        mastery: clampMastery(row.mastery),
        dueAt,
        due: dueAt !== null && dueAt <= now,
        href: `/quest/${row.subject}?focus=${encodeURIComponent(row.family)}`,
      } satisfies SkillMastery
    })
    .sort((a, b) => a.mastery - b.mastery || b.attempts - a.attempts || a.label.localeCompare(b.label))
}

/** The skills worth reviewing now, oldest due day first. */
export function dueSkills(answers: readonly MasteryInput[], now = Date.now()): SkillMastery[] {
  return masteryFor(answers, now)
    .filter((skill) => skill.dueAt !== null && skill.dueAt <= now)
    .sort((a, b) => (a.dueAt as number) - (b.dueAt as number) || a.label.localeCompare(b.label))
}

/** Plain words for the practice score. Never a grade, never a level. */
export function masteryLabel(value: number): string {
  const score = clampMastery(value)
  if (score >= 80) return 'strong on this device'
  if (score >= 50) return 'steady'
  if (score >= 20) return 'practicing'
  return 'just starting'
}

/** "due now", "due tomorrow", "due in 7 days", or a date once it is close. */
export function dueLabel(dueAt: number | null, now = Date.now()): string {
  if (dueAt === null) return 'not scheduled yet'
  if (dueAt <= now) return 'due now'
  const days = Math.round((startOfDay(dueAt) - startOfDay(now)) / DAY)
  if (days <= 1) return 'due tomorrow'
  if (days <= 35) return `due in ${days} days`
  return `due ${new Date(dueAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
}
