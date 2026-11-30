import { describe, expect, test } from 'bun:test'

import { computeRank } from '../src/app/academy/curriculum'
import { REWARDS, TOKENS_PER_LEVEL, tokensAvailable, tokensEarned, tokensSpent } from '../src/app/academy/rewards'

describe('field kit economy', () => {
  test('tokens accrue at one per level and never go negative', () => {
    expect(tokensEarned(0)).toBe(0)
    expect(tokensEarned(TOKENS_PER_LEVEL - 1)).toBe(0)
    expect(tokensEarned(TOKENS_PER_LEVEL)).toBe(1)
    expect(tokensEarned(TOKENS_PER_LEVEL * 4 + 90)).toBe(4)
    expect(tokensAvailable(100, [])).toBe(0)
  })

  test('spending tokens never reduces lifetime XP or the rank', () => {
    const xp = 1200
    const rankBefore = computeRank(xp)
    const owned = ['frame-lime', 'badge-spark']
    expect(tokensSpent(owned)).toBe(2)
    expect(tokensAvailable(xp, owned)).toBe(tokensEarned(xp) - 2)
    expect(computeRank(xp).title).toBe(rankBefore.title)
    expect(computeRank(xp).xp).toBe(xp)
  })

  test('every reward has a positive cost and a unique id', () => {
    const ids = new Set(REWARDS.map((reward) => reward.id))
    expect(ids.size).toBe(REWARDS.length)
    for (const reward of REWARDS) expect(reward.cost).toBeGreaterThan(0)
  })
})
