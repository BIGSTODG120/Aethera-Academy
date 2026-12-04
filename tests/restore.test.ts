import { describe, expect, test } from 'bun:test'

import { learnerFromRecord } from '../src/app/academy/store'

// The shape the parent corner's JSON button writes: the active learner's
// fields plus the device settings, and no id.
const record = (patch: Record<string, unknown> = {}) => ({
  version: 5,
  profile: { explorer: 'Maya', ageBand: '6-8', stateCode: 'US', createdAt: 1 },
  xp: 480,
  streak: 6,
  longestStreak: 9,
  lastDay: '2026-12-04',
  sessions: 4,
  sessionLog: [{ at: 1, seconds: 900, subject: 'math', score: 8, total: 10 }],
  answers: [{ id: 'a1', subject: 'math', standard: 'x', prompt: 'p', correct: true, xp: 10, at: 1 }],
  review: [{ id: 'q1', subject: 'reading', at: 2 }],
  unlocked: [],
  equipped: null,
  avatar: null,
  nameStyle: null,
  traces: [],
  artworks: [],
  built: [],
  buildNotes: {},
  pin: '2026',
  dailyGoal: 12,
  sound: false,
  volume: 0.5,
  voice: { autoRead: false, narrator: 'kip', rate: 1, voiceURI: null },
  music: { on: false, track: 'harbor', volume: 0.4 },
  tokens: 0,
  tokensEarned: 480,
  ...patch,
})

describe('an exported record can be loaded back in', () => {
  test('the work comes back: name, XP, answers, queue and quests', () => {
    const learner = learnerFromRecord(record())
    expect(learner).not.toBeNull()
    expect(learner?.profile.explorer).toBe('Maya')
    expect(learner?.profile.ageBand).toBe('6-8')
    expect(learner?.xp).toBe(480)
    expect(learner?.streak).toBe(6)
    expect(learner?.answers.length).toBe(1)
    expect(learner?.review[0].id).toBe('q1')
    expect(learner?.sessionLog.length).toBe(1)
    expect(learner?.id).toMatch(/^learner-/)
  })

  test('a file that is not an Aethera record is refused, not half-read', () => {
    expect(learnerFromRecord(null)).toBeNull()
    expect(learnerFromRecord('a string')).toBeNull()
    expect(learnerFromRecord([])).toBeNull()
    expect(learnerFromRecord({})).toBeNull()
    expect(learnerFromRecord(record({ version: 4 }))).toBeNull()
    expect(learnerFromRecord(record({ profile: null }))).toBeNull()
    expect(learnerFromRecord(record({ profile: { explorer: '   ' } }))).toBeNull()
    expect(learnerFromRecord(record({ profile: { explorer: 7 } }))).toBeNull()
  })

  test('a hand-edited file cannot put a NaN or an unknown lab on the report', () => {
    const learner = learnerFromRecord(
      record({
        answers: [
          { id: 'ok', subject: 'math', standard: 'x', prompt: 'p', correct: true, xp: 10, at: 1 },
          { id: 'no-time', subject: 'math', standard: 'x', prompt: 'p', correct: true, xp: 10 },
          { id: 'nan-time', subject: 'math', standard: 'x', prompt: 'p', correct: true, xp: 10, at: Number.NaN },
          { id: 'gone-lab', subject: 'astrology', standard: 'x', prompt: 'p', correct: true, xp: 10, at: 2 },
        ],
        review: [{ id: 'q1', subject: 'astrology', at: 1 }],
        unlocked: ['not-a-reward'],
        streak: Number.NaN,
      }),
    )
    expect(learner?.answers.map((answer) => answer.id)).toEqual(['ok'])
    expect(learner?.review.length).toBe(0)
    expect(learner?.unlocked.length).toBe(0)
    expect(learner?.xp).toBe(480)
  })
})
