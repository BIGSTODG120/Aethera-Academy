import { beforeEach, describe, expect, test } from 'bun:test'

import {
  SESSION_KEY,
  type SessionProgress,
  clearSession,
  emptyProgress,
  loadSession,
  resumeStartedAt,
  saveSession,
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
    saveSession(pausedMission)
    expect(loadSession()).toEqual(pausedMission)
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
    saveSession({ ...pausedMission, picked: null })
    expect(loadSession()?.picked).toBeNull()
    saveSession({ ...pausedMission, picked: 'C' })
    expect(loadSession()?.picked).toBe('C')
  })

  test('a corrupt or out-of-range session is ignored, not resumed', () => {
    memory.set(SESSION_KEY, '{not json')
    expect(loadSession()).toBeNull()
    memory.set(SESSION_KEY, JSON.stringify({ blockIndex: 99 }))
    expect(loadSession()).toBeNull()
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
    const loaded = loadSession()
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

  test('clearing the session leaves nothing to resume', () => {
    saveSession(pausedMission)
    clearSession()
    expect(loadSession()).toBeNull()
    expect(localStorage.getItem(SESSION_KEY)).toBeNull()
  })
})
