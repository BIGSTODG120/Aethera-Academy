// The Household Challenge: five questions, the same five for every learner on
// this device at the same grade band and date. No server, no account, no
// timer. It keeps its own key beside the vault, like the game room does, so a
// reset of work is a reset of work and the challenge never writes XP, answers,
// a session or a streak.

import { QUESTION_BAND, QUESTION_BANK, type BankQuestion, type SubjectId } from './bank'
import {
  CHALLENGE_STORAGE_KEY,
  clearAllChallenges,
  clearChallengeFor,
  readChallengeStore,
  writeChallengeStore,
} from './challenge-store'
import { shuffleWith } from './bank/core'
import {
  GRADE_BANDS,
  labsForGrade,
  subjectById,
  type GradeBandId,
  type Question,
  type StandardRef,
} from './curriculum'

/** The round is five questions: one try each, nothing timed. */
export const CHALLENGE_LENGTH = 5

// The key and the two clear helpers live in challenge-store.ts, which the vault
// can import without dragging the bank into the entry chunk.
export { CHALLENGE_STORAGE_KEY }
/** Both names are kept so the page and the tests keep their words. */
export const clearChallenges = clearAllChallenges
export const clearLearnerChallenge = clearChallengeFor

const BAND_IDS = new Set<string>(GRADE_BANDS.map((band) => band.id))

/** The date as the device reads it, so a challenge turns over at local midnight. */
export function dayKey(now: Date | number = new Date()): string {
  const date = typeof now === 'number' ? new Date(now) : now
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** A band this app knows, or null for anything else. */
export function coerceBand(value: unknown): GradeBandId | null {
  return typeof value === 'string' && BAND_IDS.has(value) ? (value as GradeBandId) : null
}

function poolForBand(band: GradeBandId): BankQuestion[] {
  const open = new Set<SubjectId>(labsForGrade(band).map((subject) => subject.id))
  return QUESTION_BANK.filter((question) => open.has(question.subject) && QUESTION_BAND[question.id] === band)
}

/**
 * The same five ids for one date and band, on this build. One question per lab
 * first, so the round mixes subjects instead of dealing five math cards; the
 * rest of the pool tops the set up when a band opens fewer than five labs.
 */
export function challengeIds(day: string, band: GradeBandId): string[] {
  const ordered = shuffleWith(poolForBand(band), `challenge:${day}:${band}`)
  const picked: BankQuestion[] = []
  const labs = new Set<SubjectId>()
  for (const question of ordered) {
    if (picked.length >= CHALLENGE_LENGTH) break
    if (labs.has(question.subject)) continue
    labs.add(question.subject)
    picked.push(question)
  }
  for (const question of ordered) {
    if (picked.length >= CHALLENGE_LENGTH) break
    if (!picked.includes(question)) picked.push(question)
  }
  return picked.map((question) => question.id)
}

/** The five questions themselves, labelled with this learner's framework. */
export function challengeDeck(day: string, band: GradeBandId, standard: StandardRef): Question[] {
  const byId = new Map(QUESTION_BANK.map((question) => [question.id, question]))
  return challengeIds(day, band).flatMap((id) => {
    const question = byId.get(id)
    if (!question) return []
    const subject = subjectById(question.subject)
    return [{ ...question, standardLabel: subject ? `${standard.framework} · ${subject.label}` : standard.framework }]
  })
}

/** One pick, kept with the answer it met, so the score survives a bank change. */
export interface ChallengeEntry {
  id: string
  pick: string
  answer: string
}

export interface SavedChallenge {
  day: string
  band: GradeBandId
  ids: string[]
  entries: ChallengeEntry[]
  /** When the fifth answer landed; null while the round is open. */
  finishedAt: number | null
}

/** The score is the picks that met their answer, and a round is only five. */
export function scoreOf(entries: readonly ChallengeEntry[]): number {
  const seen = new Set<string>()
  let score = 0
  for (const entry of entries) {
    if (seen.has(entry.id)) continue
    seen.add(entry.id)
    if (entry.pick === entry.answer) score += 1
  }
  return Math.min(CHALLENGE_LENGTH, score)
}

export function isFinished(challenge: SavedChallenge | null): boolean {
  return !!challenge && challenge.finishedAt !== null && challenge.entries.length >= CHALLENGE_LENGTH
}

function idIsInBand(id: string, band: GradeBandId): boolean {
  return QUESTION_BAND[id] === band
}

/** A stored round this build can still deal, or null for anything else. */
function coerceSaved(value: unknown): SavedChallenge | null {
  if (!value || typeof value !== 'object') return null
  const record = value as Partial<SavedChallenge>
  if (typeof record.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(record.day)) return null
  const band = coerceBand(record.band)
  if (!band) return null
  if (!Array.isArray(record.ids) || record.ids.length !== CHALLENGE_LENGTH) return null
  if (!record.ids.every((id): id is string => typeof id === 'string')) return null
  const ids = new Set(record.ids)
  if (ids.size !== CHALLENGE_LENGTH) return null
  // A question this build no longer deals cannot be scored: the round is void.
  if (![...ids].every((id) => idIsInBand(id, band))) return null

  const entries: ChallengeEntry[] = []
  const seen = new Set<string>()
  if (record.entries !== undefined) {
    if (!Array.isArray(record.entries)) return null
    for (const raw of record.entries) {
      if (!raw || typeof raw !== 'object') return null
      const entry = raw as Partial<ChallengeEntry>
      if (typeof entry.id !== 'string' || !ids.has(entry.id)) return null
      if (typeof entry.pick !== 'string' || typeof entry.answer !== 'string') return null
      if (seen.has(entry.id)) return null
      seen.add(entry.id)
      entries.push({ id: entry.id, pick: entry.pick, answer: entry.answer })
    }
  }
  if (entries.length > CHALLENGE_LENGTH) return null

  const finishedAt =
    record.finishedAt === null || record.finishedAt === undefined
      ? null
      : typeof record.finishedAt === 'number' && Number.isFinite(record.finishedAt) && record.finishedAt > 0
        ? record.finishedAt
        : null
  if (record.finishedAt !== null && record.finishedAt !== undefined && finishedAt === null) return null
  // A round marked finished with fewer than five answers is not a result.
  if (finishedAt !== null && entries.length < CHALLENGE_LENGTH) return null

  return { day: record.day, band, ids: [...record.ids], entries, finishedAt }
}

/** Today's round for one learner, or null when it is another day or band. */
export function readChallenge(
  learnerId: string | null,
  day: string,
  band: GradeBandId,
): SavedChallenge | null {
  if (!learnerId) return null
  const saved = coerceSaved(readChallengeStore()[learnerId])
  if (!saved || saved.day !== day || saved.band !== band) return null
  return saved
}

export function writeChallenge(learnerId: string | null, challenge: SavedChallenge): void {
  if (!learnerId) return
  const all = readChallengeStore()
  all[learnerId] = challenge
  writeChallengeStore(all)
}

/**
 * Open today's round, or hand back the one already open or finished. A
 * finished round is never reset, so nobody can take it twice for a score.
 */
export function startChallenge(
  learnerId: string | null,
  day: string,
  band: GradeBandId,
): SavedChallenge | null {
  if (!learnerId) return null
  const existing = readChallenge(learnerId, day, band)
  if (existing) return existing
  const ids = challengeIds(day, band)
  if (ids.length !== CHALLENGE_LENGTH) return null
  const challenge: SavedChallenge = { day, band, ids, entries: [], finishedAt: null }
  writeChallenge(learnerId, challenge)
  return challenge
}

/** Add one pick. A row already answered is not counted twice. */
export function withPick(
  challenge: SavedChallenge,
  entry: ChallengeEntry,
  now: number = Date.now(),
): SavedChallenge {
  if (challenge.finishedAt !== null) return challenge
  if (challenge.entries.some((row) => row.id === entry.id)) return challenge
  if (!challenge.ids.includes(entry.id)) return challenge
  const entries = [...challenge.entries, { ...entry }]
  return {
    ...challenge,
    entries,
    finishedAt: entries.length >= CHALLENGE_LENGTH ? now : null,
  }
}

