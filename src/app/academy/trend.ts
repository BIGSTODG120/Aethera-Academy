/**
 * The last four weeks of answers, for the parent report.
 *
 * Weeks start on Monday at 00:00 local time, because a family reads the report
 * on their own clock and a UTC week would move the boundary under them. Every
 * number is counted from the answer log; nothing is projected or estimated.
 *
 * The arithmetic goes through the local calendar date, not a fixed 86,400,000
 * ms, so a week with a clock change is still one week and Sunday stays in the
 * week it belongs to.
 */

/** One Monday-to-Sunday week: how many answers, and how many were right. */
export interface TrendWeek {
  /** Monday, 00:00 local time, in milliseconds. */
  start: number
  /** The next Monday, 00:00 local, in milliseconds. Exclusive. */
  end: number
  answers: number
  correct: number
}

/** The Monday 00:00 that starts the week `now` falls in. */
export function startOfWeek(now: number): number {
  const date = new Date(now)
  // getDay() is 0 for Sunday; shift it so Monday is the first day.
  const back = (date.getDay() + 6) % 7
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - back).getTime()
}

/** The same local time, `days` days later, by calendar date. */
function addDays(at: number, days: number): number {
  const date = new Date(at)
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days).getTime()
}

/**
 * Four weeks, oldest first, the current week last. An answer outside the four
 * weeks is not counted, and an answer with an unusable timestamp is skipped
 * instead of landing in the wrong week.
 */
export function weeklyTrend(
  answers: readonly { at: number; correct: boolean }[],
  now: number = Date.now(),
): TrendWeek[] {
  const thisWeek = startOfWeek(now)
  const weeks: TrendWeek[] = []
  for (let back = 3; back >= 0; back -= 1) {
    const start = addDays(thisWeek, -7 * back)
    weeks.push({ start, end: addDays(start, 7), answers: 0, correct: 0 })
  }

  for (const answer of answers) {
    if (!Number.isFinite(answer.at)) continue
    for (const week of weeks) {
      if (answer.at >= week.start && answer.at < week.end) {
        week.answers += 1
        if (answer.correct) week.correct += 1
        break
      }
    }
  }

  return weeks
}
