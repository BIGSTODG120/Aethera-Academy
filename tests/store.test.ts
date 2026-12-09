import { describe, expect, test } from 'bun:test'

import { readVault } from '../src/app/academy/store'

// A fake storage, so the migrations run without a browser and without leaving
// anything on disk.
const storage = (entries: Record<string, string>) => (key: string) => entries[key] ?? null

const learner = (explorer: string, xp: number) => ({
  id: `learner-${explorer.toLowerCase()}`,
  profile: { explorer, ageBand: '3-5', stateCode: 'US', createdAt: 1 },
  xp,
})

const vaultWith = (patch: Record<string, unknown>) =>
  readVault(
    storage({
      'aethera-academy/v5': JSON.stringify({ version: 5, learners: [learner('Ada', 12)], activeId: 'learner-ada', ...patch }),
    }),
  )

describe('a stored vault is never trusted blindly', () => {
  test('an answer without a real timestamp or a known lab is dropped', () => {
    const vault = vaultWith({
      learners: [
        {
          ...learner('Ada', 12),
          answers: [
            { id: 'a', subject: 'math', standard: 'x', prompt: 'p', correct: true, xp: 5, at: 1 },
            { id: 'b', subject: 'math', standard: 'x', prompt: 'p', correct: true, xp: 5 },
            { id: 'c', subject: 'not-a-lab', standard: 'x', prompt: 'p', correct: true, xp: 5, at: 2 },
          ],
        },
      ],
    })
    expect(vault.learners[0].answers.length).toBe(1)
    expect(vault.learners[0].answers[0].id).toBe('a')
  })

  test('a session log without seconds or a known lab is dropped', () => {
    const vault = vaultWith({
      learners: [
        {
          ...learner('Ada', 12),
          sessionLog: [
            { at: 1, seconds: 600, subject: 'reading', score: 3, total: 10 },
            { at: 2, subject: 'reading', score: 3, total: 10 },
            { at: 3, seconds: 600, subject: 'gone', score: 3, total: 10 },
          ],
        },
      ],
    })
    expect(vault.learners[0].sessionLog.length).toBe(1)
    expect(vault.learners[0].sessionLog[0].seconds).toBe(600)
  })

  test('a vault written before the review queue loads with an empty one', () => {
    expect(vaultWith({}).learners[0].review).toEqual([])
  })

  test('a review entry without a known lab or a real timestamp is dropped', () => {
    const vault = vaultWith({
      learners: [
        {
          ...learner('Ada', 12),
          review: [
            { id: 'q1', subject: 'math', at: 1 },
            { id: 'q2', subject: 'gone', at: 2 },
            { id: 'q3', subject: 'math' },
          ],
        },
      ],
    })
    expect(vault.learners[0].review.map((item) => item.id)).toEqual(['q1'])
  })

  test('a PIN that is not four digits falls back to the default', () => {
    expect(vaultWith({ pin: 'abcd' }).pin).toBe('2026')
    expect(vaultWith({ pin: '12' }).pin).toBe('2026')
    expect(vaultWith({ pin: '4321' }).pin).toBe('4321')
  })

  test('the daily goal stays inside the range the parent form offers', () => {
    expect(vaultWith({ dailyGoal: 0 }).dailyGoal).toBe(5)
    expect(vaultWith({ dailyGoal: 900 }).dailyGoal).toBe(50)
    expect(vaultWith({ dailyGoal: 20 }).dailyGoal).toBe(20)
  })

  test('a stored pace snaps to one of the three the picker offers', () => {
    // 1.1 sits exactly between two paces and snaps up, so the result is stable.
    expect(vaultWith({ voice: { rate: 1.1 } }).voice.rate).toBe(1.2)
    expect(vaultWith({ voice: { rate: 0.75 } }).voice.rate).toBe(0.8)
    expect(vaultWith({ voice: { rate: 1.19 } }).voice.rate).toBe(1.2)
  })
})

describe('vault migrations', () => {
  test('a v5 vault is read as it is', () => {
    const vault = readVault(
      storage({
        'aethera-academy/v5': JSON.stringify({
          version: 5,
          learners: [learner('Ada', 12)],
          activeId: 'learner-ada',
          pin: '1234',
          dailyGoal: 20,
        }),
      }),
    )
    expect(vault.learners.length).toBe(1)
    expect(vault.learners[0].xp).toBe(12)
    expect(vault.activeId).toBe('learner-ada')
    expect(vault.pin).toBe('1234')
    expect(vault.dailyGoal).toBe(20)
  })

  test('an empty v5 vault stays empty instead of resurrecting an old key', () => {
    const vault = readVault(
      storage({
        'aethera-academy/v5': JSON.stringify({ version: 5, learners: [], activeId: null }),
        'aethera-academy/v4': JSON.stringify({ learners: [learner('Ada', 340)], activeId: 'learner-ada' }),
      }),
    )
    expect(vault.learners).toEqual([])
  })

  test('a v4 learner list migrates instead of being wiped', () => {
    const vault = readVault(
      storage({
        'aethera-academy/v4': JSON.stringify({
          version: 4,
          learners: [learner('Ada', 340)],
          activeId: 'learner-ada',
          pin: '4321',
          dailyGoal: 15,
        }),
      }),
    )
    expect(vault.learners.length).toBe(1)
    expect(vault.learners[0].profile.explorer).toBe('Ada')
    expect(vault.learners[0].xp).toBe(340)
    expect(vault.activeId).toBe('learner-ada')
    expect(vault.pin).toBe('4321')
    expect(vault.dailyGoal).toBe(15)
  })

  test('a v3 single-learner vault migrates with its PIN and goal', () => {
    const vault = readVault(
      storage({
        'aethera-academy/v3': JSON.stringify({
          ...learner('Sam', 60),
          pin: '2026',
          dailyGoal: 10,
        }),
      }),
    )
    expect(vault.learners.length).toBe(1)
    expect(vault.learners[0].profile.explorer).toBe('Sam')
    expect(vault.pin).toBe('2026')
  })

  test('a corrupt v5 falls back to the older key rather than booting empty', () => {
    const vault = readVault(
      storage({
        'aethera-academy/v5': '{"learners": [',
        'aethera-academy/v4': JSON.stringify({ learners: [learner('Ada', 7)], activeId: 'learner-ada' }),
      }),
    )
    expect(vault.learners.length).toBe(1)
    expect(vault.learners[0].xp).toBe(7)
  })

  test('nothing stored boots empty and does not throw', () => {
    expect(readVault(storage({})).learners).toEqual([])
  })
})

describe("today's board is stored safely", () => {
  test('a vault written before the board loads with an empty one', () => {
    expect(vaultWith({}).learners[0].quest).toEqual({
      day: '',
      focus: null,
      stale: null,
      staleReason: null,
      reviewNeed: 0,
      cleared: 0,
    })
  })

  test('a board with no real day is dropped instead of shown as today', () => {
    const quest = vaultWith({
      learners: [
        {
          ...learner('Ada', 12),
          quest: { day: '09/12/2026', focus: 'math', stale: 'reading', staleReason: 'week', reviewNeed: 2, cleared: 4 },
        },
      ],
    }).learners[0].quest
    expect(quest.day).toBe('')
    expect(quest.reviewNeed).toBe(0)
    expect(quest.cleared).toBe(0)
    expect(quest.focus).toBeNull()
  })

  test('a board whose second task is the quietest lab keeps its reason', () => {
    const quest = vaultWith({
      learners: [
        {
          ...learner('Ada', 12),
          quest: { day: '2026-12-09', focus: 'math', stale: 'music', staleReason: 'least', reviewNeed: 0, cleared: 0 },
        },
      ],
    }).learners[0].quest
    expect(quest).toEqual({
      day: '2026-12-09',
      focus: 'math',
      stale: 'music',
      staleReason: 'least',
      reviewNeed: 0,
      cleared: 0,
    })
  })

  test('an unknown lab and a wild count are clamped, not trusted', () => {
    const quest = vaultWith({
      learners: [
        {
          ...learner('Ada', 12),
          quest: { day: '2026-12-09', focus: 'astrology', stale: 'reading', staleReason: 'soon', reviewNeed: 9, cleared: 900 },
        },
      ],
    }).learners[0].quest
    expect(quest.focus).toBeNull()
    expect(quest.stale).toBe('reading')
    expect(quest.staleReason).toBeNull()
    expect(quest.reviewNeed).toBe(0)
    expect(quest.cleared).toBe(200)
  })
})
