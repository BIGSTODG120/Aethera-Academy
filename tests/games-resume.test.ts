import { afterEach, beforeEach, describe, expect, test } from 'bun:test'

import { initialChess } from '../src/app/games/chess'
import { initialCheckers } from '../src/app/games/checkers'
import { createRack, DEFAULT_TABLE } from '../src/app/games/pool'
import {
  GAMES_STORAGE_KEY,
  clearGames,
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
    writeGame('chess', state)
    expect(readGame('chess', savedChess)).toEqual(state)
  })

  test('a checkers position comes back exactly as it was written', () => {
    const state = initialCheckers()
    writeGame('checkers', state)
    expect(readGame('checkers', savedCheckers)).toEqual(state)
  })

  test('the three games share one key without overwriting each other', () => {
    writeGame('chess', initialChess())
    writeGame('checkers', initialCheckers())
    expect(readGame('chess', savedChess)).toEqual(initialChess())
    expect(readGame('checkers', savedCheckers)).toEqual(initialCheckers())
  })

  test('the vault key is never written', () => {
    writeGame('chess', initialChess())
    expect(globalThis.localStorage.getItem('aethera-academy/v5')).toBeNull()
    expect(globalThis.localStorage.getItem(GAMES_STORAGE_KEY)).toContain('chess')
  })

  test('corrupt JSON is ignored instead of thrown', () => {
    globalThis.localStorage.setItem(GAMES_STORAGE_KEY, '{not json')
    expect(readGame('chess', savedChess)).toBeNull()
  })

  test('a save of the wrong shape is ignored', () => {
    globalThis.localStorage.setItem(GAMES_STORAGE_KEY, JSON.stringify({ chess: { board: [] } }))
    expect(readGame('chess', savedChess)).toBeNull()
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

  test('a pool rack round-trips its spots and shot count', () => {
    const balls = createRack(DEFAULT_TABLE)
    writeGame('pool', {
      shots: 3,
      positions: balls.map((ball) => ({ x: ball.x, y: ball.y, pocketed: ball.pocketed })),
    })
    const save = readGame('pool', savedPool)
    expect(save?.shots).toBe(3)
    expect(save?.positions.length).toBe(balls.length)
  })

  test('clearGames drops every saved game', () => {
    writeGame('chess', initialChess())
    clearGames()
    expect(readGame('chess', savedChess)).toBeNull()
  })

  test('a browser that refuses storage loses the save, not the game', () => {
    const denied = () => {
      throw new Error('denied')
    }
    Object.defineProperty(globalThis, 'localStorage', {
      value: { getItem: denied, setItem: denied, removeItem: denied },
      configurable: true,
    })
    expect(() => writeGame('chess', initialChess())).not.toThrow()
    expect(readGame('chess', savedChess)).toBeNull()
    expect(() => clearGames()).not.toThrow()
  })
})
