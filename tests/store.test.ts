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
