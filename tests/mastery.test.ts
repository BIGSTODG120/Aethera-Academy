import { describe, expect, test } from 'bun:test'

import { LADDER_DAYS, dueLabel, dueSkills, masteryFor, masteryLabel, startOfDay } from '../src/app/academy/mastery'

// Mastery and the review ladder are computed from the local answer log alone.
// These tests write logs the way a mission does: one answer per question, with
// the bank family and the time it was answered.

const DAY = 86_400_000
/** Noon on 1 December 2026, local time, so a day boundary is never ambiguous. */
const DAY_0 = new Date(2026, 11, 1, 12).getTime()
const day = (n: number) => DAY_0 + n * DAY
const midnight = (n: number) => startOfDay(day(n))

const a = (family: string, correct: boolean, at: number, subject: 'math' | 'reading' | 'money' = 'math') => ({
  subject,
  family,
  correct,
  at,
})

describe('skill mastery from the local log', () => {
  test('an empty log has no skill to score', () => {
    expect(masteryFor([])).toEqual([])
    expect(dueSkills([])).toEqual([])
  })

  test('an answer with no usable timestamp is not placed on the ladder', () => {
    const log = [a('frac', true, day(0)), { subject: 'math' as const, family: 'frac', correct: false, at: Number.NaN }]
    const [row] = masteryFor(log)
    // It still counts as an attempt, but only the real answer sets the rung, so
    // the due day is tomorrow rather than a date in 1970.
    expect(row.attempts).toBe(2)
    expect(row.misses).toBe(1)
    expect(row.dueAt).toBe(midnight(0) + LADDER_DAYS[0] * DAY)
  })

  test('a right answer adds 8 and never passes 100', () => {
    const five = masteryFor(Array.from({ length: 5 }, (_, i) => a('frac', true, day(i))))
    expect(five.length).toBe(1)
    expect(five[0].mastery).toBe(40)
    expect(five[0].correct).toBe(5)
    expect(five[0].attempts).toBe(5)

    const many = masteryFor(Array.from({ length: 13 }, (_, i) => a('frac', true, day(i))))
    expect(many[0].mastery).toBe(100)
  })

  test('a miss takes 12 off and stops at zero', () => {
    const log = [a('add', true, day(0)), a('add', true, day(1)), a('add', true, day(2)), ...Array.from({ length: 3 }, (_, i) => a('add', false, day(3 + i)))]
    const [row] = masteryFor(log)
    expect(row.correct).toBe(3)
    expect(row.misses).toBe(3)
    expect(row.mastery).toBe(0)
  })

  test('right answers move the review day 1, 3, 7, 16, 35 and then stop', () => {
    const days = [0, 2, 5, 11, 26]
    const log = days.map((d) => a('frac', true, day(d)))
    const rows = masteryFor(log, day(26))
    // The last right answer wins the due day: 35 days after day 26.
    expect(rows[0].dueAt).toBe(midnight(26) + 35 * DAY)

    // Each rung on its own, so a skipped interval cannot hide.
    const rungs = [1, 3, 7, 16, 35]
    for (let i = 0; i < days.length; i += 1) {
      const [row] = masteryFor(log.slice(0, i + 1), day(days[i]))
      expect(row.dueAt).toBe(midnight(days[i]) + rungs[i] * DAY)
      expect(row.step).toBe(i)
    }

    // A sixth right answer keeps the top rung instead of running past it.
    const sixth = masteryFor([...log, a('frac', true, day(70))], day(70))
    expect(sixth[0].step).toBe(LADDER_DAYS.length - 1)
    expect(sixth[0].dueAt).toBe(midnight(70) + 35 * DAY)
  })

  test('a miss sends the skill back to the bottom rung, due tomorrow', () => {
    const right = masteryFor([a('frac', true, day(0))], day(0))
    expect(right[0].dueAt).toBe(midnight(0) + DAY)
    expect(right[0].step).toBe(0)

    const missed = masteryFor([a('frac', true, day(0)), a('frac', false, day(3))], day(3))
    expect(missed[0].step).toBe(0)
    expect(missed[0].dueAt).toBe(midnight(3) + DAY)
    // A miss today is not due today: it comes back tomorrow.
    expect(missed[0].due).toBe(false)

    const recovered = masteryFor([a('frac', true, day(0)), a('frac', false, day(3)), a('frac', true, day(10))], day(10))
    expect(recovered[0].step).toBe(1)
    expect(recovered[0].dueAt).toBe(midnight(10) + 3 * DAY)
  })

  test('two right answers in one day move the ladder once', () => {
    const rows = masteryFor([a('frac', true, day(0)), a('frac', true, day(0) + 60_000)], day(0))
    expect(rows[0].mastery).toBe(16)
    expect(rows[0].attempts).toBe(2)
    expect(rows[0].step).toBe(0)
    expect(rows[0].dueAt).toBe(midnight(0) + DAY)
  })

  test('dueSkills returns only due skills, oldest due day first', () => {
    const log = [
      a('frac', true, day(0)),
      a('add', true, day(1), 'math') as ReturnType<typeof a>,
      { ...a('def', true, day(2)), subject: 'reading' as const, family: 'def' },
    ]
    // frac is due on day 1, add (a different skill) on day 2, def on day 3.
    const atDay2 = dueSkills(log, midnight(2) + 1)
    expect(atDay2.map((skill) => skill.family)).toEqual(['frac', 'add'])
    const atDay3 = dueSkills(log, midnight(3) + 1)
    expect(atDay3.map((skill) => skill.family)).toEqual(['frac', 'add', 'def'])
    expect(atDay3[0].dueAt).toBeLessThan(atDay3[2].dueAt as number)
  })

  test('one right answer is never called mastered', () => {
    const [row] = masteryFor([a('frac', true, day(0))], day(0))
    expect(row.mastery).toBe(8)
    expect(row.attempts).toBe(1)
    expect(masteryLabel(row.mastery)).toBe('just starting')
    expect(row.dueAt).not.toBeNull()
  })

  test('generator variants of one skill share a row', () => {
    const rows = masteryFor([a('frac', false, day(0)), a('x-frac', true, day(1))], day(1))
    expect(rows.length).toBe(1)
    expect(rows[0].family).toBe('frac')
    expect(rows[0].attempts).toBe(2)
    expect(rows[0].correct).toBe(1)
  })

  test('a corrupt log still gives an integer score from 0 to 100', () => {
    const log = [
      { subject: 'math' as const, family: 'frac', correct: true, at: Number.NaN },
      ...Array.from({ length: 40 }, () => ({ subject: 'math' as const, family: 'frac', correct: true, at: 0 })),
      ...Array.from({ length: 80 }, () => ({ subject: 'math' as const, family: 'frac', correct: false, at: 0 })),
      { subject: 'math' as const, family: '', correct: true, at: 0 },
      { subject: 'math' as const, correct: true, at: 0 },
    ]
    const rows = masteryFor(log, day(0))
    expect(rows.length).toBe(1)
    const [row] = rows
    expect(Number.isInteger(row.mastery)).toBe(true)
    expect(row.mastery).toBeGreaterThanOrEqual(0)
    expect(row.mastery).toBeLessThanOrEqual(100)
    // The answers with no family are skipped, not counted as "mixed".
    expect(row.attempts).toBe(121)
  })

  test('the same log gives the same score and due day in any order', () => {
    const log = [a('frac', true, day(3)), a('add', false, day(1)), a('frac', true, day(0)), a('area', true, day(2))]
    const first = masteryFor(log, day(3))
    const second = masteryFor([...log].reverse(), day(3))
    expect(second).toEqual(first)
    expect(new Set(first.map((row) => row.family)).size).toBe(3)
  })

  test('the words stay honest', () => {
    expect(masteryLabel(0)).toBe('just starting')
    expect(masteryLabel(19.6)).toBe('practicing')
    expect(masteryLabel(40)).toBe('practicing')
    expect(masteryLabel(50)).toBe('steady')
    expect(masteryLabel(100)).toBe('strong on this device')
    expect(masteryLabel(Number.NaN)).toBe('just starting')
  })

  test('the due label reads as a day, not a clock', () => {
    expect(dueLabel(null, day(0))).toBe('not scheduled yet')
    expect(dueLabel(midnight(0), day(0))).toBe('due now')
    expect(dueLabel(midnight(1), day(0))).toBe('due tomorrow')
    expect(dueLabel(midnight(5), day(0))).toBe('due in 5 days')
  })
})
