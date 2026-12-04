import { afterEach, beforeEach, describe, expect, test } from 'bun:test'

import { initialChess } from '../src/app/games/chess'
import { initialCheckers } from '../src/app/games/checkers'
import { createRack, DEFAULT_TABLE, TABLE_W } from '../src/app/games/pool'
import {
  GAMES_STORAGE_KEY,
  clearGames,
  clearLearnerGames,
  readGame,
  savedCheckers,
  savedChess,
  savedPool,
  writeGame,
} from '../src/app/games/resume'

// A fake storage, so the save helpers run without a browser and without
// leaving anything on disk.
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

describe('the game room keeps a game without touching the vault', () => {
  test('a chess position comes back exactly as it was written', () => {
    const state = initialChess()
    writeGame('l1', 'chess', state)
    expect(readGame('l1', 'chess', savedChess)).toEqual(state)
  })

  test('a checkers position comes back exactly as it was written', () => {
    const state = initialCheckers()
    writeGame('l1', 'checkers', state)
    expect(readGame('l1', 'checkers', savedCheckers)).toEqual(state)
  })

  test('the three games share one key without overwriting each other', () => {
    writeGame('l1', 'chess', initialChess())
    writeGame('l1', 'checkers', initialCheckers())
    expect(readGame('l1', 'chess', savedChess)).toEqual(initialChess())
    expect(readGame('l1', 'checkers', savedCheckers)).toEqual(initialCheckers())
  })

  test('two learners on one device each get their own board', () => {
    writeGame('l1', 'chess', initialChess())
    writeGame('l2', 'chess', { ...initialChess(), turn: 'b' })
    expect(readGame('l1', 'chess', savedChess)?.turn).toBe('w')
    expect(readGame('l2', 'chess', savedChess)?.turn).toBe('b')
    expect(readGame('l3', 'chess', savedChess)).toBeNull()
  })

  test('saving one learner leaves the other learner games in place', () => {
    writeGame('l1', 'chess', initialChess())
    writeGame('l2', 'checkers', initialCheckers())
    writeGame('l1', 'checkers', initialCheckers())
    expect(readGame('l2', 'checkers', savedCheckers)).toEqual(initialCheckers())
    expect(readGame('l2', 'chess', savedChess)).toBeNull()
  })

  test('a removed learner leaves no board behind', () => {
    writeGame('l1', 'chess', initialChess())
    writeGame('l2', 'chess', initialChess())
    clearLearnerGames('l1')
    expect(readGame('l1', 'chess', savedChess)).toBeNull()
    expect(readGame('l2', 'chess', savedChess)).toEqual(initialChess())
    clearLearnerGames('l2')
    expect(globalThis.localStorage.getItem(GAMES_STORAGE_KEY)).toBeNull()
  })

  test('with no active learner nothing is written or read', () => {
    writeGame(null, 'chess', initialChess())
    expect(globalThis.localStorage.getItem(GAMES_STORAGE_KEY)).toBeNull()
    expect(readGame(null, 'chess', savedChess)).toBeNull()
  })

  test('the vault key is never written', () => {
    writeGame('l1', 'chess', initialChess())
    expect(globalThis.localStorage.getItem('aethera-academy/v5')).toBeNull()
    expect(globalThis.localStorage.getItem(GAMES_STORAGE_KEY)).toContain('"l1"')
  })

  test('corrupt JSON is ignored instead of thrown', () => {
    globalThis.localStorage.setItem(GAMES_STORAGE_KEY, '{not json')
    expect(readGame('l1', 'chess', savedChess)).toBeNull()
  })

  test('a save of the wrong shape is ignored', () => {
    globalThis.localStorage.setItem(GAMES_STORAGE_KEY, JSON.stringify({ l1: { chess: { board: [] } } }))
    expect(readGame('l1', 'chess', savedChess)).toBeNull()
  })

  test('a chess board without both kings is not a game this app made', () => {
    const state = initialChess()
    const white = state.board.findIndex((piece) => piece?.type === 'k' && piece.color === 'w')
    state.board[white] = null
    expect(savedChess(state)).toBe(false)
  })

  test('a rack missing a ball is rejected', () => {
    const positions = createRack(DEFAULT_TABLE)
      .slice(1)
      .map((ball) => ({ x: ball.x, y: ball.y, pocketed: false }))
    expect(savedPool({ shots: 0, positions })).toBe(false)
  })

  test('a ball outside the table is not a rack this app made', () => {
    const balls = createRack(DEFAULT_TABLE)
    const positions = balls.map((ball) => ({ x: ball.x, y: ball.y, pocketed: ball.pocketed }))
    positions[1] = { ...positions[1], x: TABLE_W + 100 }
    expect(savedPool({ shots: 0, positions })).toBe(false)
  })

  test('a pool rack round-trips its spots and shot count', () => {
    const balls = createRack(DEFAULT_TABLE)
    writeGame('l1', 'pool', {
      shots: 3,
      positions: balls.map((ball) => ({ x: ball.x, y: ball.y, pocketed: ball.pocketed })),
    })
    const save = readGame('l1', 'pool', savedPool)
    expect(save?.shots).toBe(3)
    expect(save?.positions.length).toBe(balls.length)
  })

  test('clearGames drops every saved game', () => {
    writeGame('l1', 'chess', initialChess())
    writeGame('l2', 'chess', initialChess())
    clearGames()
    expect(readGame('l1', 'chess', savedChess)).toBeNull()
    expect(readGame('l2', 'chess', savedChess)).toBeNull()
  })

  test('a browser that refuses storage loses the save, not the game', () => {
    const denied = () => {
      throw new Error('denied')
    }
    Object.defineProperty(globalThis, 'localStorage', {
      value: { getItem: denied, setItem: denied, removeItem: denied },
      configurable: true,
    })
    expect(() => writeGame('l1', 'chess', initialChess())).not.toThrow()
    expect(readGame('l1', 'chess', savedChess)).toBeNull()
    expect(() => clearGames()).not.toThrow()
    expect(() => clearLearnerGames('l1')).not.toThrow()
  })
})
