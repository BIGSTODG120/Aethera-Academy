import { beforeEach, describe, expect, test } from 'bun:test'

import {
  CHALLENGE_STORAGE_KEY,
  clearAllChallenges,
  clearChallengeFor,
  readChallengeStore,
  writeChallengeStore,
} from '../src/app/academy/challenge-store'

// The vault clears a removed learner's round and a full reset from here. If
// these helpers stop working, a deleted child leaves a result behind and a full
// reset leaves a round on the device.

const store = new Map<string, string>()

beforeEach(() => {
  store.clear()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    writable: true,
    value: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value)
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
      clear: () => store.clear(),
      key: () => null,
      length: 0,
    } as unknown as Storage,
  })
})

const round = (id: string) => ({ day: '2026-12-10', band: '3-5', ids: ['a', 'b', 'c', 'd', 'e'], entries: [], finishedAt: null })

describe('the challenge store a reset reaches', () => {
  test('a round is written and read back', () => {
    writeChallengeStore({ l1: round('l1') })
    expect(readChallengeStore().l1).toMatchObject({ day: '2026-12-10' })
  })

  test('clearing one learner leaves the other', () => {
    writeChallengeStore({ l1: round('l1'), l2: round('l2') })
    clearChallengeFor('l1')
    expect(readChallengeStore().l1).toBeUndefined()
    expect(readChallengeStore().l2).toBeDefined()
  })

  test('clearing the last learner removes the key, not an empty object', () => {
    writeChallengeStore({ l1: round('l1') })
    clearChallengeFor('l1')
    expect(store.get(CHALLENGE_STORAGE_KEY)).toBeUndefined()
  })

  test('a full clear drops every learner', () => {
    writeChallengeStore({ l1: round('l1'), l2: round('l2') })
    clearAllChallenges()
    expect(readChallengeStore()).toEqual({})
  })

  test('a broken value reads as no round instead of throwing', () => {
    store.set(CHALLENGE_STORAGE_KEY, '{not json')
    expect(readChallengeStore()).toEqual({})
  })
})
