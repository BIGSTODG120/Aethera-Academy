import { describe, expect, test } from 'bun:test'

import {
  learnerFromRecord,
  matchExisting,
  recordFileFor,
  recordSetFileFor,
  recordsFromFile,
} from '../src/app/academy/store'

const record = (patch: Record<string, unknown> = {}) => ({
  version: 5,
  profile: { explorer: 'Maya', ageBand: '6-8', stateCode: 'US', createdAt: 1 },
  xp: 480,
  streak: 6,
  longestStreak: 9,
  lastDay: '2026-12-04',
  sessions: 4,
  sessionLog: [{ at: 1, seconds: 900, subject: 'math', score: 8, total: 10 }],
  answers: [
    { id: 'a1', subject: 'math', standard: 'x', prompt: 'p', correct: true, xp: 10, at: 1 },
    { id: 'a2', subject: 'reading', standard: 'x', prompt: 'q', correct: false, xp: 0, at: 2 },
  ],
  review: [],
  unlocked: [],
  equipped: null,
  avatar: null,
  nameStyle: null,
  traces: [],
  artworks: [],
  built: [],
  buildNotes: {},
  ...patch,
})

const learner = (patch: Record<string, unknown> = {}) => {
  const parsed = learnerFromRecord(record(patch))
  if (!parsed) throw new Error('the test record must parse')
  return parsed
}

describe('identity matching never merges two children', () => {
  test('the id decides when the record carries one', () => {
    const first = learner({ id: 'learner-first', profile: { explorer: 'Sam', ageBand: '6-8', stateCode: 'US', createdAt: 1 } })
    const second = learner({ id: 'learner-second', profile: { explorer: 'Sam', ageBand: '6-8', stateCode: 'US', createdAt: 2 } })
    const incoming = recordsFromFile(record({ id: 'learner-second' }))
    expect(incoming.length).toBe(1)
    expect(incoming[0].hadId).toBe(true)
    expect(matchExisting(incoming[0], [first, second])?.id).toBe('learner-second')
  })

  test('the same name with a different id is a different child', () => {
    const existing = learner({ id: 'learner-a', profile: { explorer: 'Sam', ageBand: '6-8', stateCode: 'US', createdAt: 1 } })
    const incoming = recordsFromFile(record({ id: 'learner-b', profile: { explorer: 'Sam', ageBand: '3-5', stateCode: 'US', createdAt: 2 } }))
    // No id match means a new learner, even though both are called Sam.
    expect(matchExisting(incoming[0], [existing])).toBeNull()
  })

  test('an older record with no id falls back to the exact name', () => {
    const existing = learner({ id: 'learner-a', profile: { explorer: ' Maya ', ageBand: '6-8', stateCode: 'US', createdAt: 1 } })
    const incoming = recordsFromFile(record())
    expect(incoming[0].hadId).toBe(false)
    expect(matchExisting(incoming[0], [existing])?.id).toBe('learner-a')
    // A different name has nothing to fall back to.
    const other = recordsFromFile(record({ profile: { explorer: 'Nova', ageBand: '6-8', stateCode: 'US', createdAt: 1 } }))
    expect(matchExisting(other[0], [existing])).toBeNull()
  })
})

describe('one file for the whole device', () => {
  test('every learner survives the round trip', () => {
    const learners = [
      learner({ id: 'learner-a', profile: { explorer: 'Maya', ageBand: '6-8', stateCode: 'US', createdAt: 1 }, xp: 480 }),
      learner({ id: 'learner-b', profile: { explorer: 'Sam', ageBand: 'K-2', stateCode: 'US', createdAt: 2 }, xp: 120 }),
      learner({ id: 'learner-c', profile: { explorer: 'Nova', ageBand: '9-12', stateCode: 'US', createdAt: 3 }, xp: 30 }),
    ]
    const file = JSON.parse(JSON.stringify(recordSetFileFor(learners)))
    const back = recordsFromFile(file)
    expect(back.length).toBe(3)
    expect(back.map((entry) => entry.learner.id)).toEqual(['learner-a', 'learner-b', 'learner-c'])
    expect(back.map((entry) => entry.learner.profile.explorer)).toEqual(['Maya', 'Sam', 'Nova'])
    expect(back.map((entry) => entry.learner.xp)).toEqual([480, 120, 30])
    expect(back.every((entry) => entry.learner.answers.length === 2)).toBe(true)
    expect(back.every((entry) => entry.hadId)).toBe(true)
  })

  test('a single record inside the set still loads on its own', () => {
    const single = recordFileFor(learner({ id: 'learner-a' }))
    expect(learnerFromRecord(JSON.parse(JSON.stringify(single)))?.id).toBe('learner-a')
  })

  test('a hostile record inside the set is coerced, not trusted', () => {
    const back = recordsFromFile({
      version: 5,
      kind: 'aethera-record-set',
      records: [
        record({
          id: 'learner-a',
          streak: Number.NaN,
          answers: [{ id: 'gone-lab', subject: 'astrology', standard: 'x', prompt: 'p', correct: true, xp: 10, at: 1 }],
        }),
      ],
    })
    expect(back.length).toBe(1)
    expect(back[0].learner.answers.length).toBe(0)
    expect(back[0].learner.xp).toBe(480)
  })
})

describe('files that are not records are still refused', () => {
  test('garbage, foreign JSON and the wrong version load nothing', () => {
    expect(recordsFromFile(null)).toEqual([])
    expect(recordsFromFile('a string')).toEqual([])
    expect(recordsFromFile([])).toEqual([])
    expect(recordsFromFile({})).toEqual([])
    expect(recordsFromFile(record({ version: 4 }))).toEqual([])
    expect(recordsFromFile({ version: 5, kind: 'aethera-record-set' })).toEqual([])
    expect(recordsFromFile({ version: 5, kind: 'aethera-record-set', records: [null, 7, 'x'] })).toEqual([])
    expect(recordsFromFile(record({ profile: { explorer: '   ' } }))).toEqual([])
    expect(learnerFromRecord(record({ version: 4 }))).toBeNull()
  })
})
