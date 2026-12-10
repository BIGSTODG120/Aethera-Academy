import { describe, expect, test } from 'bun:test'

import { startOfWeek, weeklyTrend } from '../src/app/academy/trend'

// A Wednesday, so the current week has days on both sides of `now`.
const NOW = new Date(2026, 11, 9, 12, 0, 0, 0).getTime()
const DAY = 86_400_000

/** An answer `daysBack` days before `now`, at noon. */
const answer = (correct: boolean, daysBack: number) => ({
  correct,
  at: new Date(2026, 11, 9, 12, 0, 0, 0).getTime() - daysBack * DAY,
})

const bucket = (weeks: ReturnType<typeof weeklyTrend>, index: number) => weeks[index]

describe('the last four weeks of answers', () => {
  test('an empty log gives four weeks of zero', () => {
    const weeks = weeklyTrend([], NOW)
    expect(weeks).toHaveLength(4)
    for (const week of weeks) {
      expect(week.answers).toBe(0)
      expect(week.correct).toBe(0)
    }
    expect(weeks[3].start).toBe(startOfWeek(NOW))
  })

  test('the four weeks are Monday to Monday, oldest first, with no gaps', () => {
    const weeks = weeklyTrend([], NOW)
    for (let index = 1; index < weeks.length; index += 1) {
      expect(weeks[index].start).toBe(weeks[index - 1].end)
    }
    for (const week of weeks) {
      expect(new Date(week.start).getDay()).toBe(1)
      expect(new Date(week.start).getHours()).toBe(0)
    }
  })

  test('an answer lands in the week it was given', () => {
    // 2026-11-18 is a Wednesday in the week of Monday 16 November.
    const weeks = weeklyTrend([answer(true, 21)], NOW)
    expect(weeks.map((week) => week.answers)).toEqual([1, 0, 0, 0])
  })

  test('Sunday night and the next Monday morning are different weeks', () => {
    const sunday = { correct: true, at: new Date(2026, 11, 6, 23, 59, 0, 0).getTime() }
    const monday = { correct: true, at: new Date(2026, 11, 7, 0, 0, 0, 0).getTime() }
    const weeks = weeklyTrend([sunday, monday], NOW)
    expect(weeks[2].answers).toBe(1)
    expect(weeks[3].answers).toBe(1)
  })

  test('the correct count counts only right answers', () => {
    // 1 and 2 days back are this week; 9 days back is the week of 30 November.
    const weeks = weeklyTrend([answer(true, 1), answer(false, 1), answer(false, 2), answer(true, 9)], NOW)
    expect(weeks[3].answers).toBe(3)
    expect(weeks[3].correct).toBe(1)
    expect(weeks[2].answers).toBe(1)
    expect(weeks[2].correct).toBe(1)
  })

  test('the newest bucket is the current week', () => {
    const weeks = weeklyTrend([], NOW)
    const start = new Date(weeks[3].start)
    const today = new Date(NOW)
    expect(start.getDay()).toBe(1)
    expect(start.getTime()).toBeLessThanOrEqual(NOW)
    expect(weeks[3].end).toBeGreaterThan(NOW)
    expect(today.getTime() - start.getTime()).toBeLessThan(7 * DAY)
  })

  test('an answer older than four weeks is left out', () => {
    const justInside = { correct: true, at: new Date(2026, 10, 16, 0, 0, 0, 0).getTime() }
    const justOutside = { correct: true, at: justInside.at - 1 }
    const weeks = weeklyTrend([justInside, justOutside], NOW)
    expect(weeks.reduce((sum, week) => sum + week.answers, 0)).toBe(1)
    expect(weeks[0].answers).toBe(1)
  })

  test('answers in any order give the same result', () => {
    const log = [answer(true, 30), answer(false, 1), answer(true, 9), answer(false, 20)]
    const forward = weeklyTrend(log, NOW)
    const backward = weeklyTrend([...log].reverse(), NOW)
    expect(forward).toEqual(backward)
  })

  test('an answer with no usable time is skipped, not counted', () => {
    const weeks = weeklyTrend(
      [
        { correct: true, at: Number.NaN },
        { correct: true, at: -1 },
        answer(true, 0),
      ],
      NOW,
    )
    expect(weeks.reduce((sum, week) => sum + week.answers, 0)).toBe(1)
  })

  test('the answer log is not changed', () => {
    const log = Object.freeze([Object.freeze(answer(true, 1)), Object.freeze(answer(false, 8))])
    const before = JSON.stringify(log)
    weeklyTrend(log, NOW)
    expect(JSON.stringify(log)).toBe(before)
  })

  test('a Sunday now belongs to the week that started the Monday before', () => {
    const sunday = new Date(2026, 11, 13, 18, 0, 0, 0).getTime()
    expect(startOfWeek(sunday)).toBe(new Date(2026, 11, 7, 0, 0, 0, 0).getTime())
  })
})
