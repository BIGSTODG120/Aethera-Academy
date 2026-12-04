import { beforeEach, describe, expect, test } from 'bun:test'

import {
  SESSION_KEY,
  type SessionProgress,
  clearSession,
  emptyProgress,
  loadSession,
  resumeStartedAt,
  saveSession,
  weakestLab,
} from '../src/app/academy/session'

// The session module talks to localStorage; give it a clean in-memory one so
// the pause/resume contract can be tested without a browser.
const memory = new Map<string, string>()
const storage = {
  getItem: (key: string) => memory.get(key) ?? null,
  setItem: (key: string, value: string) => {
    memory.set(key, String(value))
  },
  removeItem: (key: string) => {
    memory.delete(key)
  },
  clear: () => memory.clear(),
  key: (index: number) => [...memory.keys()][index] ?? null,
  get length() {
    return memory.size
  },
}
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage })

const pausedMission: SessionProgress = {
  ...emptyProgress(),
  blockIndex: 1,
  blockStartedAt: null,
  remainingMs: 82_910,
  completed: ['warm'],
  blockSeconds: { warm: 98 },
  missionScore: 4,
  missionTotal: 10,
  picked: 'B',
  deckBlock: 'mission',
  deckIds: ['math-one', 'math-two', 'math-three'],
  questionIndex: 1,
  blockScore: 4,
  subject: 'math',
  feel: null,
}

describe('session pause and resume', () => {
  beforeEach(() => {
    memory.clear()
  })

  test('a reload restores the same block, deck, card and frozen clock', () => {
    saveSession('l1', pausedMission)
    expect(loadSession('l1')).toEqual(pausedMission)
  })

  test('the resumed start time keeps exactly the time that was left', () => {
    const now = 1_000_000
    const started = resumeStartedAt(now, 180, 82_910)
    expect(started).toBe(902_910)
    // Three minutes minus the time left is already spent.
    expect(now - started).toBe(97_090)
  })

  test('resume clamps a bad remaining time instead of running past the block', () => {
    expect(resumeStartedAt(1_000_000, 180, 180_000)).toBe(1_000_000)
    expect(resumeStartedAt(1_000_000, 180, -5_000)).toBe(820_000)
    expect(resumeStartedAt(1_000_000, 180, 999_999)).toBe(1_000_000)
  })

  test('the chosen answer is persisted so a reload cannot award XP twice', () => {
    saveSession('l1', { ...pausedMission, picked: null })
    expect(loadSession('l1')?.picked).toBeNull()
    saveSession('l1', { ...pausedMission, picked: 'C' })
    expect(loadSession('l1')?.picked).toBe('C')
  })

  test('a corrupt or out-of-range session is ignored, not resumed', () => {
    memory.set(SESSION_KEY, '{not json')
    expect(loadSession('l1')).toBeNull()
    memory.set(SESSION_KEY, JSON.stringify({ blockIndex: 99 }))
    expect(loadSession('l1')).toBeNull()
  })

  test('bad field types are filtered and counters are clamped', () => {
    memory.set(
      SESSION_KEY,
      JSON.stringify({
        blockIndex: 0,
        blockStartedAt: 'yesterday',
        remainingMs: -20,
        completed: ['warm', 7],
        blockSeconds: { warm: '98', mission: 20 },
        missionScore: '4',
        missionTotal: 10,
        picked: 5,
        deckBlock: 3,
        deckIds: ['a', 4, 'b'],
        questionIndex: -2,
        blockScore: -1,
        subject: 'math',
        feel: 'nope',
      }),
    )
    const loaded = loadSession('l1')
    expect(loaded).not.toBeNull()
    expect(loaded?.blockStartedAt).toBeNull()
    expect(loaded?.remainingMs).toBe(0)
    expect(loaded?.completed).toEqual(['warm'])
    expect(loaded?.blockSeconds).toEqual({ mission: 20 })
    expect(loaded?.missionScore).toBe(0)
    expect(loaded?.picked).toBeNull()
    expect(loaded?.deckBlock).toBeNull()
    expect(loaded?.deckIds).toEqual(['a', 'b'])
    expect(loaded?.questionIndex).toBe(0)
    expect(loaded?.blockScore).toBe(0)
    expect(loaded?.feel).toBeNull()
  })

  test('NaN counters and a deck index past the cards are cleaned on load', () => {
    memory.set(
      SESSION_KEY,
      JSON.stringify({
        blockIndex: 1,
        remainingMs: null,
        deckIds: ['a', 'b'],
        questionIndex: 9,
        missionScore: Number.NaN,
        missionTotal: Number.NaN,
        blockScore: Number.NaN,
      }),
    )
    const loaded = loadSession('l1')
    expect(loaded?.missionScore).toBe(0)
    expect(loaded?.missionTotal).toBe(0)
    expect(loaded?.blockScore).toBe(0)
    expect(loaded?.questionIndex).toBe(1)
  })

  test('each learner gets their own block, so one child cannot resume the other', () => {
    saveSession('l1', pausedMission)
    saveSession('l2', { ...emptyProgress(), blockIndex: 0, blockStartedAt: null, remainingMs: 180_000 })
    expect(loadSession('l1')).toEqual(pausedMission)
    expect(loadSession('l2')?.blockIndex).toBe(0)
    expect(loadSession('l2')?.missionScore).toBe(0)
    // Writing one learner never disturbs the other's saved block.
    expect(loadSession('l1')?.picked).toBe('B')
  })

  test('clearing one learner leaves the other learner alone', () => {
    saveSession('l1', pausedMission)
    saveSession('l2', { ...pausedMission, blockIndex: 2, subject: 'reading' })
    clearSession('l2')
    expect(loadSession('l2')).toBeNull()
    expect(loadSession('l1')).toEqual(pausedMission)
  })

  test('no learner means no saved block, and never a shared one', () => {
    saveSession(null, pausedMission)
    expect(loadSession(null)).toBeNull()
    expect(localStorage.getItem(SESSION_KEY)).toBeNull()
  })

  test('clearing everything leaves nothing to resume', () => {
    saveSession('l1', pausedMission)
    saveSession('l2', pausedMission)
    clearSession()
    expect(loadSession('l1')).toBeNull()
    expect(loadSession('l2')).toBeNull()
    expect(localStorage.getItem(SESSION_KEY)).toBeNull()
  })
})

describe('the warm up lab', () => {
  test('skips a lab the learner band does not open', () => {
    const misses = Array.from({ length: 4 }, () => ({ subject: 'trades' as const, correct: false }))
    // Trades opens in the upper grades; a K-2 block may not be sent there even
    // when it is the weakest subject on the device.
    expect(weakestLab(misses, 'K-2')).not.toBe('trades')
    expect(weakestLab(misses, '9-12')).toBe('trades')
  })

  test('still picks the weakest lab that does open', () => {
    const answers = [
      ...Array.from({ length: 3 }, () => ({ subject: 'math' as const, correct: false })),
      ...Array.from({ length: 3 }, () => ({ subject: 'reading' as const, correct: true })),
    ]
    expect(weakestLab(answers, '3-5')).toBe('math')
  })
})
