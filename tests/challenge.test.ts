import { afterEach, beforeEach, describe, expect, test } from 'bun:test'

import { QUESTION_BAND } from '../src/app/academy/bank'
import {
  CHALLENGE_LENGTH,
  CHALLENGE_STORAGE_KEY,
  challengeIds,
  clearChallenges,
  clearLearnerChallenge,
  dayKey,
  isFinished,
  readChallenge,
  scoreOf,
  startChallenge,
  withPick,
  writeChallenge,
  type SavedChallenge,
} from '../src/app/academy/challenge'

// A fake storage, so the challenge helpers run without a browser and leave
// nothing on disk.
function fakeStorage() {
  const entries = new Map<string, string>()
  return {
    entries,
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => void entries.set(key, value),
    removeItem: (key: string) => void entries.delete(key),
  }
}

const original = globalThis.localStorage

beforeEach(() => {
  Object.defineProperty(globalThis, 'localStorage', { value: fakeStorage(), configurable: true })
})

afterEach(() => {
  Object.defineProperty(globalThis, 'localStorage', { value: original, configurable: true })
})

const DAY = '2026-12-10'
const OTHER_DAY = '2026-12-11'

function finished(band: 'K-2' | '3-5' = '3-5'): SavedChallenge {
  const ids = challengeIds(DAY, band)
  return {
    day: DAY,
    band,
    ids,
    entries: ids.map((id) => ({ id, pick: 'a', answer: 'a' })),
    finishedAt: 1_000,
  }
}

describe('the household challenge is the same five on the same day', () => {
  test('the same date and band give the same five ids, twice', () => {
    const first = challengeIds(DAY, 'K-2')
    const second = challengeIds(DAY, 'K-2')
    expect(second).toEqual(first)
  })

  test('a different date gives a different set', () => {
    const today = challengeIds(DAY, '6-8')
    const tomorrow = challengeIds(OTHER_DAY, '6-8')
    expect(tomorrow).not.toEqual(today)
  })

  test('five ids, no duplicates, each one a real bank question', () => {
    const ids = challengeIds(DAY, '3-5')
    expect(ids).toHaveLength(CHALLENGE_LENGTH)
    expect(new Set(ids).size).toBe(CHALLENGE_LENGTH)
    for (const id of ids) expect(QUESTION_BAND[id]).toBeDefined()
  })

  test("every id's band is the band that asked for it", () => {
    for (const band of ['K-2', '3-5', '6-8', '9-12'] as const) {
      for (const id of challengeIds(DAY, band)) expect(QUESTION_BAND[id]).toBe(band)
    }
  })
})

describe('a challenge is one try per learner per day', () => {
  test('a finished round comes back finished, with its entries unchanged', () => {
    const before = finished()
    writeChallenge('learner-a', before)
    const after = startChallenge('learner-a', DAY, '3-5')
    expect(after).not.toBeNull()
    expect(isFinished(after)).toBe(true)
    expect(after?.entries).toEqual(before.entries)
    expect(after?.finishedAt).toBe(before.finishedAt)
  })

  test('a pick after the fifth answer changes nothing', () => {
    const before = finished()
    const after = withPick(before, { id: before.ids[0], pick: 'b', answer: 'a' }, 2_000)
    expect(after.entries).toEqual(before.entries)
    expect(after.finishedAt).toBe(before.finishedAt)
  })

  test('an open round keeps its answers and finishes on the fifth', () => {
    const opened = startChallenge('learner-a', DAY, '3-5')
    expect(opened).not.toBeNull()
    let round = opened as SavedChallenge
    for (const [index, id] of round.ids.entries()) {
      round = withPick(round, { id, pick: index === 0 ? 'wrong' : 'right', answer: 'right' }, 500 + index)
      // The page saves after every pick, so a reload mid-round keeps the rows.
      writeChallenge('learner-a', round)
    }
    expect(round.entries).toHaveLength(CHALLENGE_LENGTH)
    expect(round.finishedAt).not.toBeNull()
    expect(scoreOf(round.entries)).toBe(4)
    // Written, so a reload sees the same result.
    expect(readChallenge('learner-a', DAY, '3-5')?.finishedAt).toBe(round.finishedAt)
  })

  test('another learner on the same device gets the same five and their own score', () => {
    const first = startChallenge('learner-a', DAY, '3-5') as SavedChallenge
    const second = startChallenge('learner-b', DAY, '3-5') as SavedChallenge
    expect(second.ids).toEqual(first.ids)
    const scored = withPick(second, { id: second.ids[0], pick: 'picked', answer: 'other' }, 10)
    writeChallenge('learner-b', scored)
    expect(readChallenge('learner-a', DAY, '3-5')?.entries).toHaveLength(0)
    expect(readChallenge('learner-b', DAY, '3-5')?.entries).toHaveLength(1)
  })
})

describe('the score is the correct picks, and never more than five', () => {
  test('counts only the picks that match the answer', () => {
    const round = finished()
    expect(scoreOf(round.entries)).toBe(CHALLENGE_LENGTH)
    const misses = round.entries.map((entry, index) => ({ ...entry, pick: index < 3 ? entry.answer : 'miss' }))
    expect(scoreOf(misses)).toBe(3)
  })

  test('a repeated id is counted once, and the total stops at five', () => {
    const round = finished()
    const rows = [...round.entries, round.entries[0], round.entries[1]]
    expect(scoreOf(rows)).toBe(CHALLENGE_LENGTH)
  })

  test('an empty round scores zero', () => {
    expect(scoreOf([])).toBe(0)
  })
})

describe('a stored round its build cannot deal loads as no round', () => {
  const write = (value: unknown) => localStorage.setItem(CHALLENGE_STORAGE_KEY, JSON.stringify({ 'learner-a': value }))

  test('a wrong band', () => {
    write({ ...finished(), band: 'college' })
    expect(readChallenge('learner-a', DAY, '3-5')).toBeNull()
  })

  test('more than five ids', () => {
    const round = finished()
    write({ ...round, ids: [...round.ids, round.ids[0], 'extra'] })
    expect(readChallenge('learner-a', DAY, '3-5')).toBeNull()
  })

  test('an unknown question id', () => {
    const round = finished()
    write({ ...round, ids: [...round.ids.slice(0, 4), 'not-a-question'] })
    expect(readChallenge('learner-a', DAY, '3-5')).toBeNull()
  })

  test('a finished round with fewer than five answers', () => {
    const round = finished()
    write({ ...round, entries: round.entries.slice(0, 2) })
    expect(readChallenge('learner-a', DAY, '3-5')).toBeNull()
  })

  test('a stored score is not trusted: nonsense JSON and a wrong day load as nothing', () => {
    localStorage.setItem(CHALLENGE_STORAGE_KEY, '{not json')
    expect(readChallenge('learner-a', DAY, '3-5')).toBeNull()
    write(finished())
    expect(readChallenge('learner-a', OTHER_DAY, '3-5')).toBeNull()
  })
})

describe('the challenge keeps its own key', () => {
  test('today is read from the device clock', () => {
    expect(dayKey(new Date(2026, 11, 10, 23, 59))).toBe('2026-12-10')
    expect(dayKey(new Date(2026, 0, 1, 0, 0))).toBe('2026-01-01')
  })

  test('a full reset drops every round', () => {
    startChallenge('learner-a', DAY, '3-5')
    clearChallenges()
    expect(localStorage.getItem(CHALLENGE_STORAGE_KEY)).toBeNull()
  })

  test('a removed learner leaves no result behind', () => {
    startChallenge('learner-a', DAY, '3-5')
    startChallenge('learner-b', DAY, '3-5')
    clearLearnerChallenge('learner-a')
    expect(readChallenge('learner-a', DAY, '3-5')).toBeNull()
    expect(readChallenge('learner-b', DAY, '3-5')).not.toBeNull()
  })
})
