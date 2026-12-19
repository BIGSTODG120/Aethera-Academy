import { describe, expect, test } from 'bun:test'

import type { SubjectId } from '../src/app/academy/curriculum'
import { GRADE_BANDS, labsForGrade } from '../src/app/academy/curriculum'
import { learnerFromRecord } from '../src/app/academy/store'
import { EMPTY_TODAY, planToday, todayRows } from '../src/app/academy/today'

const DAY = '2026-12-09'
const START = new Date(2026, 11, 9, 0, 0, 0, 0).getTime()
const HOUR = 3_600_000

/** An answer `days` days before the start of the test day. */
const answer = (subject: SubjectId, correct: boolean, days = 1) => ({
  subject,
  correct,
  at: START - days * 24 * HOUR + HOUR,
})

const today = (subject: SubjectId, correct: boolean) => ({ subject, correct, at: START + HOUR })

const plan = (answers: ReturnType<typeof answer>[], reviewCount = 0) =>
  planToday({ day: DAY, dayStart: START, band: '9-12', answers, reviewCount })

const labs = labsForGrade('9-12').map((subject) => subject.id)

describe('today’s board is chosen from the record', () => {
  test('the same input always gives the same board', () => {
    const answers = [answer('math', true, 2), answer('math', false, 2), answer('math', true, 1), answer('reading', true, 1)]
    expect(plan(answers)).toEqual(plan(answers))
  })

  test('the weakest practiced lab gets the mission', () => {
    const answers = [
      ...Array.from({ length: 10 }, (_, index) => answer('math', index < 5, 1)),
      ...Array.from({ length: 10 }, (_, index) => answer('reading', index < 9, 1)),
      ...Array.from({ length: 5 }, () => answer('science', true, 1)),
    ]
    expect(plan(answers).focus).toBe('math')
  })

  test('a new learner gets a mission and a lab that was never opened', () => {
    const board = plan([])
    expect(board.focus).toBe('math')
    expect(board.stale).toBe('reading')
    expect(board.staleReason).toBe('never')
    expect(board.reviewNeed).toBe(0)
  })

  test('a lab left alone for more than a week is the single-question task', () => {
    const busy = labs
      .filter((id) => id !== 'music')
      .flatMap((id) => Array.from({ length: 5 }, () => answer(id, true, 1)))
    const music = Array.from({ length: 3 }, () => answer('music', true, 10))
    const board = plan([...busy, ...music])
    expect(board.focus).toBe('math')
    expect(board.stale).toBe('music')
    expect(board.staleReason).toBe('week')
  })

  test('when every lab was opened this week, the quietest lab is still the second task', () => {
    const recent = labs.flatMap((id) => Array.from({ length: 3 }, () => answer(id, true, 2)))
    const board = plan(recent)
    expect(board.focus).toBe('math')
    expect(board.stale).toBe('reading')
    expect(board.staleReason).toBe('least')
  })

  test('the second task names the lab with the fewest answers this week', () => {
    const recent = labs.flatMap((id) =>
      Array.from({ length: id === 'music' ? 1 : 3 }, () => answer(id, id !== 'music', 2)),
    )
    const board = plan(recent)
    expect(board.focus).toBe('math')
    expect(board.stale).toBe('music')
    expect(board.staleReason).toBe('least')
  })

  test('the second task is never the mission lab', () => {
    const recent = labs.flatMap((id) => Array.from({ length: 3 }, () => answer(id, true, 2)))
    const board = plan(recent)
    expect(board.stale).not.toBe(board.focus)
  })

  test('every band keeps two small things when every lab was used this week', () => {
    for (const band of GRADE_BANDS) {
      const ids = labsForGrade(band.id).map((subject) => subject.id)
      const recent = ids.flatMap((id) => Array.from({ length: 3 }, () => answer(id, true, 2)))
      const board = planToday({ day: DAY, dayStart: START, band: band.id, answers: recent, reviewCount: 0 })
      const rows = todayRows(board, DAY, START, [], [])
      expect(rows.length).toBeGreaterThanOrEqual(2)
    }
  })

  test('the board only names labs the grade band opens', () => {
    const board = planToday({ day: DAY, dayStart: START, band: 'K-2', answers: [], reviewCount: 0 })
    const open = labsForGrade('K-2').map((subject) => subject.id)
    expect(open).toContain(board.focus as SubjectId)
    expect(open).toContain(board.stale as SubjectId)
    expect(open).not.toContain('cyber')
  })

  test('the queue asks for two cards, one card, or none', () => {
    expect(plan([], 5).reviewNeed).toBe(2)
    expect(plan([], 1).reviewNeed).toBe(1)
    expect(plan([], 0).reviewNeed).toBe(0)
  })
})

describe('today’s rows read the record, not a guess', () => {
  const state = { ...EMPTY_TODAY, day: DAY, focus: 'math' as SubjectId, stale: 'reading' as SubjectId, staleReason: 'week' as const }

  test('a review row counts the cards cleared today and stops at its need', () => {
    const half = todayRows({ ...state, reviewNeed: 2, cleared: 1 }, DAY, START, [], [])
    expect(half[0]).toMatchObject({ id: 'review', count: 1, need: 2, done: false })
    const full = todayRows({ ...state, reviewNeed: 2, cleared: 5 }, DAY, START, [], [])
    expect(full[0]).toMatchObject({ id: 'review', count: 2, need: 2, done: true })
  })

  test('no review row on a day that asks for none', () => {
    const rows = todayRows({ ...state, reviewNeed: 0 }, DAY, START, [], [])
    expect(rows.map((row) => row.id)).toEqual(['mission', 'stale'])
  })

  test('the mission ticks only for a session finished today', () => {
    const yesterday = todayRows(state, DAY, START, [], [{ subject: 'math', at: START - 1 }])
    expect(yesterday[0]).toMatchObject({ id: 'mission', done: false, count: 0 })
    const done = todayRows(state, DAY, START, [], [{ subject: 'math', at: START }])
    expect(done[0]).toMatchObject({ id: 'mission', done: true, count: 1 })
  })

  test('the quiet-lab row says what was counted, and never claims a week away', () => {
    const rows = todayRows(
      { ...EMPTY_TODAY, day: DAY, focus: 'math', stale: 'music', staleReason: 'least' },
      DAY,
      START,
      [],
      [],
    )
    expect(rows[1]).toMatchObject({
      id: 'stale',
      title: 'One right answer in Music',
      detail: 'One of your quietest labs this week.',
    })
    expect(rows[1].detail).not.toContain('not opened')
  })

  test('the single-question task ticks only for a right answer today', () => {
    expect(todayRows(state, DAY, START, [today('reading', false)], [])[1]).toMatchObject({ done: false })
    expect(todayRows(state, DAY, START, [today('reading', true)], [])[1]).toMatchObject({ done: true })
    expect(todayRows(state, DAY, START, [answer('reading', true, 1)], [])[1]).toMatchObject({ done: false })
  })

  test('rows are empty until today’s board has been chosen', () => {
    expect(todayRows(EMPTY_TODAY, DAY, START, [], [])).toEqual([])
    expect(todayRows({ ...state, day: '2026-12-08' }, DAY, START, [], [])).toEqual([])
  })

  test('a started or completed quiet-lab task no longer claims the lab was never opened', () => {
    const never = { ...state, staleReason: 'never' as const }
    const started = todayRows(never, DAY, START, [today('reading', false)], [])[1]
    expect(started.done).toBe(false)
    expect(started.detail).toBe('You have started today. Try for one right answer.')
    const completed = todayRows(never, DAY, START, [today('reading', true)], [])[1]
    expect(completed.done).toBe(true)
    expect(completed.detail).toBe('One right answer today. This small step is done.')
    expect(todayRows(never, DAY, START, [answer('reading', true, 1)], [])[1].detail).toBe('You have not opened this lab yet.')
  })

  test('the rows keep one order and one id each', () => {
    const rows = todayRows({ ...state, reviewNeed: 2 }, DAY, START, [], [])
    expect(rows.map((row) => row.id)).toEqual(['review', 'mission', 'stale'])
    expect(new Set(rows.map((row) => row.id)).size).toBe(rows.length)
    expect(rows.every((row) => row.to.startsWith('/'))).toBe(true)
  })
})

describe('the board travels with the record', () => {
  test('an exported record restores today’s board unchanged', () => {
    const quest = { day: DAY, focus: 'math' as SubjectId, stale: 'reading' as SubjectId, staleReason: 'week' as const, reviewNeed: 2, cleared: 1 }
    const back = learnerFromRecord({
      version: 5,
      id: 'l1',
      profile: { explorer: 'Sam', ageBand: '9-12', stateCode: 'US', createdAt: 1 },
      quest,
    })
    expect(back?.quest).toEqual(quest)
  })

  test('a record with no board loads with an empty one', () => {
    const back = learnerFromRecord({
      version: 5,
      id: 'l1',
      profile: { explorer: 'Sam', ageBand: '9-12', stateCode: 'US', createdAt: 1 },
    })
    expect(back?.quest).toEqual(EMPTY_TODAY)
  })
})
