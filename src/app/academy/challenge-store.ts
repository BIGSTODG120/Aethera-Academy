// Raw storage for the household challenge, apart from challenge.ts on purpose.
//
// The vault clears a removed learner's round and a full reset, and the vault
// sits in the entry chunk. Importing challenge.ts from there would pull the
// whole question bank into every first load, so the key and the two clear
// helpers live in this file with no imports at all.

/** The challenge's own key, apart from the vault and the game room. */
export const CHALLENGE_STORAGE_KEY = 'aethera-academy/challenge/v1'

type Saved = Record<string, unknown>

export function readChallengeStore(): Saved {
  try {
    const raw = localStorage.getItem(CHALLENGE_STORAGE_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Saved) : {}
  } catch {
    return {}
  }
}

export function writeChallengeStore(all: Saved): void {
  try {
    localStorage.setItem(CHALLENGE_STORAGE_KEY, JSON.stringify(all))
  } catch {
    // A browser that refuses storage only means today's result is not kept.
  }
}

/** Drops every saved round, for a full reset. */
export function clearAllChallenges(): void {
  try {
    localStorage.removeItem(CHALLENGE_STORAGE_KEY)
  } catch {
    // Nothing was stored, so there is nothing to drop.
  }
}

/** Drops one learner's round, so a removed learner leaves no result behind. */
export function clearChallengeFor(learnerId: string): void {
  try {
    const all = readChallengeStore()
    if (!(learnerId in all)) return
    delete all[learnerId]
    if (Object.keys(all).length === 0) localStorage.removeItem(CHALLENGE_STORAGE_KEY)
    else writeChallengeStore(all)
  } catch {
    // A save that cannot be read cannot be left behind either.
  }
}
