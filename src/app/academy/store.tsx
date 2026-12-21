// Local-first progress vault for one or more learners. Nothing leaves the
// device: no account, no network call, no child profile on a server.
//
// v4 stores a list of learners so a family, tutor or co-op can keep several
// children on one device. v3 and v2 vaults migrate into a single learner.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { SUBJECTS, type AgeBandId, type Question, type SubjectId } from './curriculum'
import { coerceMusic, DEFAULT_MUSIC, type MusicPrefs } from './music'
import { EMPTY_TODAY, planToday, startOfDay, type QuestState } from './today'
import { rewardById, REWARDS, tokensAvailable } from './rewards'
import { DEFAULT_VOICE, isNarrator, type VoicePrefs } from './voice'
import { clearSession } from './session'
import { clearSheetLedger } from './sheet-ledger'
import { rememberQuestion, validQuestionHistory } from './rotation'
import { clearGames, clearLearnerGames } from '../games/resume'
import { clearAllChallenges, clearChallengeFor } from './challenge-store'
import {validMelody,type MelodyDraft} from '../lib/melody'

const STORAGE_KEY = 'aethera-academy/v5'
/** v4 kept the same learner list as v5, under its own key. */
const V4_KEY = 'aethera-academy/v4'
/** v3 and v2 stored one learner with the PIN and goal beside it. */
const LEGACY_KEYS = ['aethera-academy/v3', 'aethera-academy/v2']
export const DEFAULT_PIN = '2026'

export interface Profile {
  explorer: string
  ageBand: AgeBandId
  stateCode: string
  createdAt: number
}

export interface AnswerLog {
  /** Unique per answer, so two answers to one question are two log rows. */
  id: string
  /** The bank question that was answered; rotation reads this, not the id. */
  questionId?: string
  subject: SubjectId
  standard: string
  prompt: string
  /** The option the learner chose; absent on typed answers and older vaults. */
  picked?: string
  /** Bank skill family, e.g. "frac"; absent on answers logged before v5.1. */
  family?: string
  correct: boolean
  xp: number
  at: number
}

/** One question waiting in the cross-lab review queue. */
export interface ReviewItem {
  id: string
  subject: SubjectId
  at: number
}

export interface SessionLog {
  at: number
  seconds: number
  subject: SubjectId
  score: number
  total: number
  /** Block breakdown for a 20-minute session; absent on a plain quest. */
  blocks?: { block: string; seconds: number }[]
  /** How the child said the block felt. */
  feel?: 'easy' | 'ok' | 'hard'
}

/** One tracing attempt: which glyph, how close to the model, how many reps. */
export interface TraceLog {
  letter: string
  accuracy: number
  reps: number
  at: number
}

/** A kept artwork. The image is a small WebP data URL, never uploaded. */
export interface Artwork {
  id: string
  title: string
  dataUrl: string
  /** Editable creative snapshot. Older gallery entries have only a raster preview. */
  documentId?: string
  pageId?: string | null
  at: number
}

export interface Learner {
  id: string
  profile: Profile
  xp: number
  streak: number
  longestStreak: number
  lastDay: string | null
  sessions: number
  sessionLog: SessionLog[]
  answers: AnswerLog[]
  /** Compact full-bank rotation memory; included in normal learner backups. */
  questionHistory?: string[]
  /**
   * Every question the learner got wrong and has not since answered right,
   * newest last. One shared queue across all fourteen labs.
   */
  review: ReviewItem[]
  /** Field Kit rewards bought with earned tokens. */
  unlocked: string[]
  /** Reward currently worn on the home page. */
  equipped: string | null
  /** Avatar reward; null draws the default spark. */
  avatar: string | null
  /** Name-style reward; null uses the academy face. */
  nameStyle: string | null
  /** On-screen tracing attempts, newest last. */
  traces: TraceLog[]
  /** Art kept in the local gallery, newest last. */
  artworks: Artwork[]
  /** Optional composed phrase; included in normal v5 backups and resets. */
  melody?: MelodyDraft
  /** Learn & Build projects finished on this device. */
  built: string[]
  /** One line per built project: what the child would change next time. */
  buildNotes: Record<string, string>
  /** Today's three tasks, chosen when the day starts and kept until midnight. */
  quest: QuestState
}

interface Vault {
  version: 5
  learners: Learner[]
  activeId: string | null
  pin: string
  dailyGoal: number
  /** Device-level sound preference: off until a learner turns it on. */
  sound: boolean
  volume: number
  /** Device-level read-aloud choice: voices come from this browser. */
  voice: VoicePrefs
  /** Optional background music: off until a grown-up turns it on. */
  music: MusicPrefs
}

/** The active learner plus the device-wide settings. */
export interface AcademyData extends Omit<Learner, 'id' | 'profile'> {
  /**
   * The active learner's stable id, written into an exported record so a
   * restore can put the history back on the same child instead of matching on
   * a display name two children might share.
   */
  id?: string
  /** Null until a learner exists, so the guard can send a new device to onboarding. */
  profile: Profile | null
  version: 5
  pin: string
  dailyGoal: number
  sound: boolean
  volume: number
  /** Device-level read-aloud choice: voices come from this browser. */
  voice: VoicePrefs
  /** Optional background music: off until a grown-up turns it on. */
  music: MusicPrefs
  /** Spendable tokens, derived from lifetime XP minus Field Kit purchases. */
  tokens: number
  tokensEarned: number
}

export interface NewLearner {
  explorer: string
  ageBand: AgeBandId
  stateCode: string
}

const EMPTY_PROFILE_FIELDS: Omit<Learner, 'id' | 'profile'> = {
  xp: 0,
  streak: 0,
  longestStreak: 0,
  lastDay: null,
  sessions: 0,
  sessionLog: [],
  answers: [],
  questionHistory: [],
  review: [],
  unlocked: [],
  equipped: null,
  avatar: null,
  nameStyle: null,
  traces: [],
  artworks: [],
  melody: undefined,
  built: [],
  buildNotes: {},
  quest: { ...EMPTY_TODAY },
}

/** Ten cards make a round; a longer queue only costs space in the vault. */
export const REVIEW_LIMIT = 120

/**
 * Add a miss to the review queue. One card per question: a question missed
 * twice moves to the newest end instead of appearing twice.
 */
export function withMiss(
  review: ReviewItem[],
  question: { id: string; subject: SubjectId },
  at = Date.now(),
): ReviewItem[] {
  const entry: ReviewItem = { id: question.id, subject: question.subject, at }
  return [...review.filter((item) => item.id !== entry.id), entry].slice(-REVIEW_LIMIT)
}

/** A right answer clears that question from the queue, wherever it was missed. */
export function withoutMiss(review: ReviewItem[], id: string): ReviewItem[] {
  return review.filter((item) => item.id !== id)
}

/** v4 vaults written before grade bands still carry the old age tracks. */
const LEGACY_GRADES: Record<string, AgeBandId> = {
  '4-7': 'K-2',
  '8-10': '3-5',
  '11-13': '6-8',
  '14-18': '9-12',
}

function coerceGrade(value: unknown): AgeBandId {
  const raw = typeof value === 'string' ? value : ''
  if (raw === 'K-2' || raw === '3-5' || raw === '6-8' || raw === '9-12') return raw
  return LEGACY_GRADES[raw] ?? '3-5'
}

const EMPTY_VAULT: Vault = {
  version: 5,
  learners: [],
  activeId: null,
  pin: DEFAULT_PIN,
  dailyGoal: 10,
  sound: false,
  volume: 0.5,
  voice: DEFAULT_VOICE,
  music: DEFAULT_MUSIC,
}

function coerceVoice(raw: unknown): VoicePrefs {
  const value = (raw && typeof raw === 'object' ? raw : {}) as Partial<VoicePrefs>
  // Snap to a pace the parent picker actually offers, so a stored 1.1 cannot
  // render as a blank select with no option chosen.
  const wanted = typeof value.rate === 'number' && Number.isFinite(value.rate) ? value.rate : DEFAULT_VOICE.rate
  const rate = [0.8, 1, 1.2].reduce(
    (best, step) => (Math.abs(step - wanted) < Math.abs(best - wanted) ? step : best),
    1,
  )
  return {
    autoRead: value.autoRead === true,
    narrator: isNarrator(value.narrator) ? value.narrator : DEFAULT_VOICE.narrator,
    rate,
    voiceURI: typeof value.voiceURI === 'string' ? value.voiceURI : null,
  }
}

function newId(): string {
  return `learner-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function makeLearner(input: NewLearner): Learner {
  return {
    id: newId(),
    profile: {
      explorer: input.explorer.trim().slice(0, 24) || 'Explorer',
      ageBand: input.ageBand,
      stateCode: input.stateCode,
      createdAt: Date.now(),
    },
    ...EMPTY_PROFILE_FIELDS,
  }
}

export function dayKey(value: Date | number = new Date()): string {
  const date = typeof value === 'number' ? new Date(value) : value
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function yesterdayKey(): string {
  const date = new Date()
  date.setDate(date.getDate() - 1)
  return dayKey(date)
}

/**
 * The day's board, rolled over at local midnight. The tasks are chosen from the
 * record as it stands before the next answer, so an answer cannot change the
 * task it is counted toward.
 */
function rollQuest(learner: Learner): QuestState {
  // One clock read, so the day key and its midnight cannot disagree when the
  // call lands on the boundary.
  const now = Date.now()
  const today = dayKey(now)
  if (learner.quest.day === today) return learner.quest
  return planToday({
    day: today,
    dayStart: startOfDay(now),
    band: learner.profile.ageBand,
    answers: learner.answers,
    reviewCount: learner.review.length,
  })
}

function coerceQuest(raw: unknown): QuestState {
  const value = (raw && typeof raw === 'object' ? raw : {}) as Partial<QuestState>
  const lab = (id: unknown): SubjectId | null =>
    typeof id === 'string' && SUBJECTS.some((subject) => subject.id === id) ? (id as SubjectId) : null
  const day = typeof value.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.day) ? value.day : ''
  const need = value.reviewNeed === 1 || value.reviewNeed === 2 ? value.reviewNeed : 0
  const cleared =
    typeof value.cleared === 'number' && Number.isFinite(value.cleared)
      ? Math.max(0, Math.min(200, Math.round(value.cleared)))
      : 0
  const reason =
    value.staleReason === 'never' || value.staleReason === 'week' || value.staleReason === 'least'
      ? value.staleReason
      : null
  // A board with no valid day is no board: Home chooses a fresh one.
  if (!day) return { ...EMPTY_TODAY }
  return {
    day,
    focus: lab(value.focus),
    stale: lab(value.stale),
    staleReason: day ? reason : null,
    reviewNeed: day ? need : 0,
    cleared: day ? cleared : 0,
  }
}

function coerceLearner(raw: unknown): Learner | null {
  if (!raw || typeof raw !== 'object') return null
  const value = raw as Partial<Learner> & { profile?: Partial<Profile> }
  if (!value.profile || typeof value.profile.explorer !== 'string') return null
  return {
    id: typeof value.id === 'string' ? value.id : newId(),
    profile: {
      explorer: value.profile.explorer,
      ageBand: coerceGrade(value.profile.ageBand),
      stateCode: value.profile.stateCode ?? 'US',
      createdAt: typeof value.profile.createdAt === 'number' ? value.profile.createdAt : Date.now(),
    },
    xp: typeof value.xp === 'number' ? value.xp : 0,
    streak: typeof value.streak === 'number' ? value.streak : 0,
    longestStreak: typeof value.longestStreak === 'number' ? value.longestStreak : 0,
    lastDay: typeof value.lastDay === 'string' ? value.lastDay : null,
    sessions: typeof value.sessions === 'number' ? value.sessions : 0,
    // A malformed entry must never become a NaN on the progress screen, so an
    // entry without a real timestamp or a known lab is dropped.
    sessionLog: Array.isArray(value.sessionLog)
      ? value.sessionLog.filter((entry): entry is SessionLog => {
          const log = entry as Partial<SessionLog> | null
          return (
            !!log &&
            typeof log === 'object' &&
            typeof log.at === 'number' &&
            Number.isFinite(log.at) &&
            typeof log.seconds === 'number' &&
            Number.isFinite(log.seconds) &&
            typeof log.subject === 'string' &&
            SUBJECTS.some((subject) => subject.id === log.subject)
          )
        })
      : [],
    answers: Array.isArray(value.answers)
      ? value.answers.filter((entry): entry is AnswerLog => {
          const answer = entry as Partial<AnswerLog> | null
          return (
            !!answer &&
            typeof answer === 'object' &&
            typeof answer.at === 'number' &&
            Number.isFinite(answer.at) &&
            typeof answer.subject === 'string' &&
            SUBJECTS.some((subject) => subject.id === answer.subject)
          )
        })
      : [],
    questionHistory: validQuestionHistory(value.questionHistory ?? (Array.isArray(value.answers) ? value.answers.map((answer) => answer?.questionId) : [])),
    review: Array.isArray(value.review)
      ? value.review
          .filter((entry): entry is ReviewItem => {
            const item = entry as Partial<ReviewItem> | null
            return (
              !!item &&
              typeof item === 'object' &&
              typeof item.id === 'string' &&
              typeof item.at === 'number' &&
              Number.isFinite(item.at) &&
              typeof item.subject === 'string' &&
              SUBJECTS.some((subject) => subject.id === item.subject)
            )
          })
          .slice(-REVIEW_LIMIT)
      : [],
    unlocked: Array.isArray(value.unlocked)
      ? value.unlocked.filter((id): id is string => typeof id === 'string' && REWARDS.some((reward) => reward.id === id))
      : [],
    equipped: typeof value.equipped === 'string' && REWARDS.some((reward) => reward.id === value.equipped) ? value.equipped : null,
    avatar: typeof value.avatar === 'string' && REWARDS.some((reward) => reward.id === value.avatar && reward.kind === 'avatar') ? value.avatar : null,
    nameStyle: typeof value.nameStyle === 'string' && REWARDS.some((reward) => reward.id === value.nameStyle && reward.kind === 'type') ? value.nameStyle : null,
    traces: Array.isArray(value.traces)
      ? value.traces.filter((entry): entry is TraceLog => !!entry && typeof entry === 'object' && typeof entry.letter === 'string').slice(-200)
      : [],
    artworks: Array.isArray(value.artworks)
      ? value.artworks.filter((entry): entry is Artwork => !!entry && typeof entry === 'object' && typeof entry.dataUrl === 'string').slice(-6)
      : [],
    melody: validMelody(value.melody)??undefined,
    built: Array.isArray(value.built) ? value.built.filter((id): id is string => typeof id === 'string') : [],
    buildNotes:
      value.buildNotes && typeof value.buildNotes === 'object'
        ? Object.fromEntries(Object.entries(value.buildNotes).filter(([, note]) => typeof note === 'string'))
        : {},
    quest: coerceQuest(value.quest),
  }
}

/** A parsed record plus whether the file itself carried a stable learner id. */
export interface ParsedRecord {
  learner: Learner
  /** False for records saved before ids were written into the file. */
  hadId: boolean
}

function parsedRecord(raw: unknown): ParsedRecord | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const value = raw as { version?: unknown; id?: unknown; profile?: { explorer?: unknown } | null }
  if (value.version !== 5) return null
  if (!value.profile || typeof value.profile.explorer !== 'string' || !value.profile.explorer.trim()) return null
  const learner = coerceLearner(raw)
  if (!learner) return null
  return { learner, hadId: typeof value.id === 'string' && value.id.trim().length > 0 }
}

/**
 * A record saved by the parent corner's JSON button is the active learner's
 * data object rather than a whole vault. Restoring it goes through the same
 * coercion a stored vault gets, so a hand-edited or half-written file cannot
 * put a NaN score, an unknown lab or a reward that does not exist on the
 * report. Anything without the v5 marker and a named child is refused instead
 * of being half-imported.
 */
export function learnerFromRecord(raw: unknown): Learner | null {
  return parsedRecord(raw)?.learner ?? null
}

/** One learner written as a record file, carrying its stable id. */
export function recordFileFor(learner: Learner): Record<string, unknown> {
  return { version: 5, ...learner }
}

/**
 * Every learner on the device in one file. The set is a wrapper around the same
 * single-record objects, so any record pulled out of it still loads through
 * learnerFromRecord on its own.
 */
export function recordSetFileFor(learners: Learner[]): Record<string, unknown> {
  return {
    version: 5,
    kind: 'aethera-record-set',
    exportedAt: new Date().toISOString(),
    records: learners.map(recordFileFor),
  }
}

/**
 * Read either a single record or a whole-device set. A record without an id is
 * remembered as such, because identity matching must not treat the id this
 * build made up for an old file as if the file had named it.
 */
export function recordsFromFile(raw: unknown): ParsedRecord[] {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return []
  const value = raw as { version?: unknown; records?: unknown }
  if (value.version !== 5) return []
  if (Array.isArray(value.records)) {
    return value.records.map(parsedRecord).filter((entry): entry is ParsedRecord => !!entry)
  }
  const single = parsedRecord(raw)
  return single ? [single] : []
}

/**
 * Which learner on this device a record replaces, if any. A record that names
 * an id is that child, full stop: two children called Sam keep their own
 * records because their ids differ. Only an older record with no id falls back
 * to the display name, which is all those files ever carried.
 */
export function matchExisting(record: ParsedRecord, learners: Learner[]): Learner | null {
  if (record.hadId) return learners.find((item) => item.id === record.learner.id) ?? null
  const name = record.learner.profile.explorer.trim().toLowerCase()
  return learners.find((item) => item.profile.explorer.trim().toLowerCase() === name) ?? null
}

/** A parsed learner list plus the settings stored beside it. */
function vaultFrom(learners: Learner[], parsed: Partial<Vault>): Vault {
  return {
    version: 5,
    learners,
    activeId: learners.some((learner) => learner.id === parsed.activeId)
      ? (parsed.activeId as string)
      : (learners[0]?.id ?? null),
    // Four digits, because a PIN the parent cannot type locks the corner for good.
    pin: typeof parsed.pin === 'string' && /^\d{4}$/.test(parsed.pin) ? parsed.pin : DEFAULT_PIN,
    dailyGoal:
      typeof parsed.dailyGoal === 'number' && Number.isFinite(parsed.dailyGoal)
        ? Math.max(5, Math.min(50, Math.round(parsed.dailyGoal)))
        : 10,
    sound: parsed.sound === true,
    volume: typeof parsed.volume === 'number' ? Math.max(0, Math.min(1, parsed.volume)) : 0.5,
    voice: coerceVoice(parsed.voice),
    music: coerceMusic(parsed.music),
  }
}

function learnersFrom(value: unknown): Learner[] {
  return Array.isArray(value) ? (value.map(coerceLearner).filter(Boolean) as Learner[]) : []
}

function migrateMelodies(learners:Learner[],read:(key:string)=>string|null):Learner[] {
 return learners.map(learner=>{if(learner.melody)return learner;try{const melody=validMelody(JSON.parse(read('aethera-melody-v1:'+learner.id)??'null'));return melody?{...learner,melody}:learner}catch{return learner}})
}

/**
 * Read the vault through a reader, so a migration can be tested without a
 * browser. A v5 key wins even when it is empty (that is a learner who deleted
 * everything); v4 is the same learner list under its old key; v3 and v2 hold a
 * single learner. Nothing older is ever thrown away while a newer store is
 * missing, because the mount effect would otherwise write an empty vault over
 * a child's work.
 */
export function readVault(read: (key: string) => string | null): Vault {
  const raw = read(STORAGE_KEY)
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<Vault>
      if (Array.isArray(parsed.learners)) return vaultFrom(migrateMelodies(learnersFrom(parsed.learners),read), parsed)
    } catch {
      // A corrupt vault falls through to the older keys, then boots empty.
    }
  }

  const v4 = read(V4_KEY)
  if (v4) {
    try {
      const parsed = JSON.parse(v4) as Partial<Vault>
      const learners = migrateMelodies(learnersFrom(parsed.learners),read)
      if (learners.length) return vaultFrom(learners, parsed)
    } catch {
      // Try the single-learner keys next.
    }
  }

  for (const key of LEGACY_KEYS) {
    const legacyRaw = read(key)
    if (!legacyRaw) continue
    let legacy: Partial<Learner> & { pin?: string; dailyGoal?: number }
    try {
      legacy = JSON.parse(legacyRaw)
    } catch {
      continue
    }
    const learner = coerceLearner(legacy)
    if (!learner) continue
    return {
      ...vaultFrom([learner], { pin: legacy.pin, dailyGoal: legacy.dailyGoal }),
      voice: DEFAULT_VOICE,
    }
  }

  return { ...EMPTY_VAULT, learners: [] }
}

function load(): Vault {
  // A storage that throws on read (blocked by policy, some private modes) must
  // boot the academy empty rather than fail to render at all.
  try {
    return readVault((key) => localStorage.getItem(key))
  } catch {
    return { ...EMPTY_VAULT, learners: [] }
  }
}

export function persistVault(vault: Vault): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(vault))
    return true
  } catch {
    // Private-mode storage limits should not break a quest, but the shell has
    // to say so: a child's work otherwise vanishes with no message.
    return false
  }
}

/** Older vault keys hold the same child's data, so they are redundant copies. */
function clearLegacyKeys(vault: Vault | null = null) {
  for (const key of [V4_KEY, ...LEGACY_KEYS]) {
    try {
      localStorage.removeItem(key)
    } catch {
      // A blocked store has nothing to remove.
    }
  }
  // Local-only melody drafts are removed only after the complete v5 vault
  // persisted successfully, so migration cannot discard its only saved copy.
  clearLegacyMelodies(vault)
}

/** Delete a migrated draft only when the just-saved vault holds that exact tune.
 * A late write from an older tab can otherwise lose its only saved copy.
 * null is reserved for the explicitly confirmed delete-everything action. */
export function clearLegacyMelodies(vault: Vault | null, storage: Pick<Storage, 'length' | 'key' | 'getItem' | 'removeItem'> = localStorage) {
  try {
    for (let i = storage.length - 1; i >= 0; i--) {
      const key = storage.key(i)
      if (!key?.startsWith('aethera-melody-v1:')) continue
      if (vault !== null) {
        const saved = vault.learners.find(learner => learner.id === key.slice('aethera-melody-v1:'.length))?.melody
        const old = validMelody(JSON.parse(storage.getItem(key) ?? 'null'))
        if (!saved || !old || JSON.stringify(saved) !== JSON.stringify(old)) continue
      }
      storage.removeItem(key)
    }
  } catch {
    // Preserve the source draft when it cannot safely be inspected or removed.
  }
}

function activeLearner(vault: Vault): Learner | null {
  return vault.learners.find((learner) => learner.id === vault.activeId) ?? null
}

function updateActive(vault: Vault, patch: (learner: Learner) => Learner): Vault {
  if (!vault.activeId) return vault
  return {
    ...vault,
    learners: vault.learners.map((learner) => (learner.id === vault.activeId ? patch(learner) : learner)),
  }
}

interface AcademyContextValue {
  data: AcademyData
  learners: Learner[]
  activeId: string | null
  /** True when the browser refused the last write, so new work is at risk. */
  saveFailed: boolean
  saveProfile: (profile: Omit<Profile, 'createdAt'>) => void
  updateProfile: (patch: Partial<Omit<Profile, 'createdAt'>>) => void
  addLearner: (profile: NewLearner) => void
  switchLearner: (id: string) => void
  removeLearner: (id: string) => void
  /** Load an exported record in, replacing the learner the caller matched or adding one. */
  restoreLearner: (learner: Learner, replaceId: string | null) => void
  recordAnswer: (question: Question, correct: boolean, picked?: string) => void
  /** Choose today's board if the stored one is from an earlier day. */
  ensureToday: () => void
  finishSession: (
    subject: SubjectId,
    score: number,
    total: number,
    seconds: number,
    extra?: { blocks?: { block: string; seconds: number }[]; feel?: 'easy' | 'ok' | 'hard' },
  ) => void
  unlockReward: (id: string) => void
  equipReward: (id: string | null) => void
  setPin: (pin: string) => void
  setDailyGoal: (goal: number) => void
  setSound: (on: boolean) => void
  setVolume: (next: number) => void
  setVoice: (patch: Partial<VoicePrefs>) => void
  setMusic: (patch: Partial<MusicPrefs>) => void
  saveTrace: (entry: Omit<TraceLog, 'at'>) => void
  keepArtwork: (art: Omit<Artwork, 'at'>) => void
  removeArtwork: (id: string) => void
  saveMelody: (draft:MelodyDraft) => void
  markBuilt: (id: string, note?: string) => void
  /** Drop the queue, for a miss this build can no longer deal. */
  clearReview: () => void
  resetProgress: () => void
  resetEverything: () => void
}

const AcademyContext = createContext<AcademyContextValue | null>(null)

const EMPTY_DATA: AcademyData = {
  version: 5,
  profile: null,
  ...EMPTY_PROFILE_FIELDS,
  pin: DEFAULT_PIN,
  dailyGoal: 10,
  sound: false,
  volume: 0.5,
  voice: DEFAULT_VOICE,
  music: DEFAULT_MUSIC,
  tokens: 0,
  tokensEarned: 0,
}

export function AcademyProvider({ children }: { children: ReactNode }) {
  const [vault, setVault] = useState<Vault>(load)
  // A refused write leaves the work in memory only, so the shell shows a
  // warning with a record file until a later write succeeds.
  const [saveFailed, setSaveFailed] = useState(false)
  const booted = useRef(false)

  useEffect(() => {
    // An empty vault on the first render means nothing was read, not that the
    // learner deleted everything: writing it now would bury a vault this build
    // failed to migrate. The first real change still persists normally.
    if (!booted.current) {
      booted.current = true
      if (!vault.learners.length) return
    }
    // Once v5 is on disk, the older keys it migrated from are only a second
    // copy of the same data — and would survive "delete everything".
    if (persistVault(vault)) {
      clearLegacyKeys(vault)
      setSaveFailed(false)
    } else {
      setSaveFailed(true)
    }
  }, [vault])

  const saveProfile = useCallback((profile: Omit<Profile, 'createdAt'>) => {
    setVault((prev) => {
      const active = activeLearner(prev)
      if (!active) {
        const learner = makeLearner(profile)
        return { ...prev, learners: [...prev.learners, learner], activeId: learner.id }
      }
      return updateActive(prev, (learner) => ({
        ...learner,
        profile: { ...learner.profile, ...profile, explorer: profile.explorer.trim().slice(0, 24) || learner.profile.explorer },
      }))
    })
  }, [])

  const updateProfile = useCallback((patch: Partial<Omit<Profile, 'createdAt'>>) => {
    setVault((prev) => updateActive(prev, (learner) => ({ ...learner, profile: { ...learner.profile, ...patch } })))
  }, [])

  const addLearner = useCallback((profile: NewLearner) => {
    setVault((prev) => {
      const learner = makeLearner(profile)
      return { ...prev, learners: [...prev.learners, learner], activeId: learner.id }
    })
  }, [])

  const switchLearner = useCallback((id: string) => {
    setVault((prev) => (prev.learners.some((learner) => learner.id === id) ? { ...prev, activeId: id } : prev))
  }, [])

  const removeLearner = useCallback(async (id: string) => {
    try { const { clearCreative } = await import('../creative/storage'); await clearCreative(id) } catch { setSaveFailed(true); window.alert('Studio storage could not be cleared. The learner has not been removed. Retry after closing other academy tabs.'); return }
    // A removed learner's board and paused block are dead weight, so they go
    // with the learner.
    clearLearnerGames(id)
    clearSession(id)
    clearChallengeFor(id)
    try { localStorage.removeItem('aethera-melody-v1:' + id) } catch {}
    setVault((prev) => {
      const learners = prev.learners.filter((learner) => learner.id !== id)
      const activeId = learners.some((learner) => learner.id === prev.activeId) ? prev.activeId : (learners[0]?.id ?? null)
      return { ...prev, learners, activeId }
    })
  }, [])

  const restoreLearner = useCallback((learner: Learner, replaceId: string | null) => {
    // A restored record is a whole new history, so a block paused or a board
    // half-played against the old one must not be resumed on top of it.
    if (replaceId) {
      clearSession(replaceId)
      clearLearnerGames(replaceId)
    }
    setVault((prev) => {
      const target = replaceId && prev.learners.some((item) => item.id === replaceId) ? replaceId : null
      if (target) {
        return {
          ...prev,
          learners: prev.learners.map((item) => (item.id === target ? { ...learner, id: target } : item)),
          activeId: target,
        }
      }
      // The exported file carries no id, so the reader's coercion makes one;
      // a collision is still possible if two tabs restore at once.
      const fresh = prev.learners.some((item) => item.id === learner.id) ? { ...learner, id: newId() } : learner
      return { ...prev, learners: [...prev.learners, fresh], activeId: fresh.id }
    })
  }, [])

  const recordAnswer = useCallback((question: Question, correct: boolean, picked?: string) => {
    setVault((prev) =>
      updateActive(prev, (learner) => {
        const today = dayKey()
        let streak = learner.streak
        if (learner.lastDay !== today) {
          streak = learner.lastDay === yesterdayKey() ? learner.streak + 1 : 1
        }
        const gained = correct ? question.xp : 0
        // The board was chosen before this answer, and a cleared review card
        // is counted here because the queue itself only keeps what is left.
        const wasQueued = learner.review.some((item) => item.id === question.id)
        const rolled = rollQuest(learner)
        const quest = correct && wasQueued ? { ...rolled, cleared: rolled.cleared + 1 } : rolled
        const entry: AnswerLog = {
          id: `${question.id}-${Math.random().toString(36).slice(2, 6)}`,
          questionId: question.id,
          subject: question.subject,
          standard: question.standardLabel,
          prompt: question.prompt,
          // The chosen option is what lets the hint ladder name the mistake.
          ...(picked ? { picked: picked.slice(0, 80) } : {}),
          ...(question.family ? { family: question.family } : {}),
          correct,
          xp: gained,
          at: Date.now(),
        }
        return {
          ...learner,
          xp: learner.xp + gained,
          streak,
          longestStreak: Math.max(learner.longestStreak, streak),
          lastDay: today,
          quest,
          answers: [...learner.answers, entry].slice(-600),
          questionHistory: rememberQuestion(learner.questionHistory ?? learner.answers.map((answer) => answer.questionId).filter((id): id is string => !!id), question.id),
          // Every miss joins the one review queue; a right answer clears it.
          review: correct ? withoutMiss(learner.review, question.id) : withMiss(learner.review, question),
        }
      }),
    )
  }, [])

  const ensureToday = useCallback(() => {
    setVault((prev) => {
      const active = activeLearner(prev)
      // No learner, or today's board is already chosen: return the same vault,
      // so the minute tick cannot rewrite storage or re-render the app.
      if (!active || active.quest.day === dayKey()) return prev
      return updateActive(prev, (learner) => ({ ...learner, quest: rollQuest(learner) }))
    })
  }, [])

  const finishSession = useCallback(
    (
      subject: SubjectId,
      score: number,
      total: number,
      seconds: number,
      extra?: { blocks?: { block: string; seconds: number }[]; feel?: 'easy' | 'ok' | 'hard' },
    ) => {
      // A NaN from a corrupt stored block must never reach the report's score
      // column or its 28-day chart.
      const safeSeconds = Number.isFinite(seconds) ? Math.max(1, Math.round(seconds)) : 1
      const safeScore = Number.isFinite(score) ? Math.max(0, Math.round(score)) : 0
      const safeTotal = Number.isFinite(total) && total > 0 ? Math.round(total) : 0
      setVault((prev) =>
        updateActive(prev, (learner) => ({
          ...learner,
          sessions: learner.sessions + 1,
          sessionLog: [
            ...learner.sessionLog,
            { at: Date.now(), seconds: safeSeconds, subject, score: safeScore, total: safeTotal, ...extra },
          ].slice(-200),
        })),
      )
    },
    [],
  )

  const unlockReward = useCallback((id: string) => {
    const reward = REWARDS.find((item) => item.id === id)
    if (!reward) return
    setVault((prev) =>
      updateActive(prev, (learner) => {
        if (learner.unlocked.includes(id)) return learner
        if (tokensAvailable(learner.xp, learner.unlocked) < reward.cost) return learner
        return {
          ...learner,
          unlocked: [...learner.unlocked, id],
          equipped: reward.kind === 'avatar' || reward.kind === 'type' ? learner.equipped : learner.equipped ?? id,
          avatar: reward.kind === 'avatar' ? id : learner.avatar,
          nameStyle: reward.kind === 'type' ? id : learner.nameStyle,
        }
      }),
    )
  }, [])

  const equipReward = useCallback((id: string | null) => {
    setVault((prev) =>
      updateActive(prev, (learner) => {
        if (id === null) return { ...learner, equipped: null }
        if (!learner.unlocked.includes(id)) return learner
        const reward = rewardById(id)
        if (reward?.kind === 'avatar') return { ...learner, avatar: id }
        if (reward?.kind === 'type') return { ...learner, nameStyle: id }
        return { ...learner, equipped: id }
      }),
    )
  }, [])

  const setPin = useCallback((pin: string) => {
    if (!/^\d{4}$/.test(pin)) return
    setVault((prev) => ({ ...prev, pin }))
  }, [])

  const setDailyGoal = useCallback((goal: number) => {
    const safe = Math.max(5, Math.min(50, Math.round(goal)))
    setVault((prev) => ({ ...prev, dailyGoal: safe }))
  }, [])

  const setSound = useCallback((on: boolean) => {
    setVault((prev) => ({ ...prev, sound: on }))
  }, [])

  const setVolume = useCallback((next: number) => {
    const safe = Math.max(0, Math.min(1, next))
    setVault((prev) => ({ ...prev, volume: safe }))
  }, [])

  const setVoice = useCallback((patch: Partial<VoicePrefs>) => {
    setVault((prev) => ({ ...prev, voice: coerceVoice({ ...prev.voice, ...patch }) }))
  }, [])

  const setMusic = useCallback((patch: Partial<MusicPrefs>) => {
    setVault((prev) => ({ ...prev, music: coerceMusic({ ...prev.music, ...patch }) }))
  }, [])

  const saveTrace = useCallback((entry: Omit<TraceLog, 'at'>) => {
    setVault((prev) =>
      updateActive(prev, (learner) => ({
        ...learner,
        traces: [...learner.traces, { ...entry, at: Date.now() }].slice(-200),
      })),
    )
  }, [])

  const keepArtwork = useCallback((art: Omit<Artwork, 'at'>) => {
    setVault((prev) =>
      updateActive(prev, (learner) => ({
        ...learner,
        // Six kept pieces: the newest replaces the oldest, never the vault limit.
        artworks: [...learner.artworks.filter((item) => item.id !== art.id), { ...art, at: Date.now() }].slice(-6),
      })),
    )
  }, [])

  const removeArtwork = useCallback((id: string) => {
    setVault((prev) => updateActive(prev, (learner) => ({ ...learner, artworks: learner.artworks.filter((item) => item.id !== id) })))
  }, [])

  const saveMelody=useCallback((draft:MelodyDraft)=>{const valid=validMelody(draft);if(!valid)return;setVault(prev=>updateActive(prev,learner=>JSON.stringify(learner.melody)===JSON.stringify(valid)?learner:{...learner,melody:valid}))},[])

  const markBuilt = useCallback((id: string, note?: string) => {
    setVault((prev) =>
      updateActive(prev, (learner) => ({
        ...learner,
        built: learner.built.includes(id) ? learner.built : [...learner.built, id],
        buildNotes: note ? { ...learner.buildNotes, [id]: note.slice(0, 140) } : learner.buildNotes,
      })),
    )
  }, [])

  const clearReview = useCallback(() => {
    setVault((prev) => updateActive(prev, (learner) => (learner.review.length ? { ...learner, review: [] } : learner)))
  }, [])

  const resetProgress = useCallback(async () => {
    try { const { clearCreative } = await import('../creative/storage'); if (vault.activeId) await clearCreative(vault.activeId) } catch { setSaveFailed(true); window.alert('Studio work could not be cleared. Progress has not been reset. Retry after closing other academy tabs.'); return }
    try { if (vault.activeId) localStorage.removeItem('aethera-melody-v1:' + vault.activeId) } catch {}
    // A reset clears work, not what the child already earned in the Field Kit.
    setVault((prev) =>
      updateActive(prev, (learner) => ({
        ...learner,
        ...EMPTY_PROFILE_FIELDS,
        unlocked: learner.unlocked,
        equipped: learner.equipped,
        avatar: learner.avatar,
        nameStyle: learner.nameStyle,
      })),
    )
  }, [vault.activeId])

  const resetEverything = useCallback(async () => {
    try { const { clearCreative } = await import('../creative/storage'); await clearCreative() } catch { setSaveFailed(true); window.alert('Studio storage could not be cleared. The device records have not been deleted. Close other academy tabs and retry.'); return }
    // Deleting every learner should not leave a half-played game, a paused
    // block, a printed-sheet ledger or an old vault behind.
    clearGames()
    clearSession()
    clearAllChallenges()
    clearSheetLedger()
    clearLegacyKeys()
    setVault({ ...EMPTY_VAULT, learners: [] })
  }, [])

  const data = useMemo<AcademyData>(() => {
    const active = activeLearner(vault)
    if (!active)
      return {
        ...EMPTY_DATA,
        pin: vault.pin,
        dailyGoal: vault.dailyGoal,
        sound: vault.sound,
        volume: vault.volume,
        voice: vault.voice,
        music: vault.music,
      }
    return {
      version: 5,
      id: active.id,
      profile: active.profile,
      xp: active.xp,
      streak: active.streak,
      longestStreak: active.longestStreak,
      lastDay: active.lastDay,
      sessions: active.sessions,
      sessionLog: active.sessionLog,
      answers: active.answers,
      questionHistory: active.questionHistory,
      review: active.review,
      unlocked: active.unlocked,
      equipped: active.equipped,
      avatar: active.avatar,
      nameStyle: active.nameStyle,
      traces: active.traces,
      artworks: active.artworks,
      melody: active.melody,
      built: active.built,
      buildNotes: active.buildNotes,
      quest: active.quest,
      pin: vault.pin,
      dailyGoal: vault.dailyGoal,
      sound: vault.sound,
      volume: vault.volume,
      voice: vault.voice,
      music: vault.music,
      tokens: tokensAvailable(active.xp, active.unlocked),
      tokensEarned: tokensAvailable(active.xp, []),
    }
  }, [vault])

  const value = useMemo<AcademyContextValue>(
    () => ({
      data,
      learners: vault.learners,
      activeId: vault.activeId,
      saveFailed,
      saveProfile,
      updateProfile,
      addLearner,
      switchLearner,
      removeLearner,
      restoreLearner,
      recordAnswer,
      ensureToday,
      finishSession,
      unlockReward,
      equipReward,
      setPin,
      setDailyGoal,
      setSound,
      setVolume,
      setVoice,
      setMusic,
      saveTrace,
      keepArtwork,
      removeArtwork,
      saveMelody,
      markBuilt,
      clearReview,
      resetProgress,
      resetEverything,
    }),
    [
      data,
      vault.learners,
      vault.activeId,
      saveFailed,
      saveProfile,
      updateProfile,
      addLearner,
      switchLearner,
      removeLearner,
      restoreLearner,
      recordAnswer,
      ensureToday,
      finishSession,
      unlockReward,
      equipReward,
      setPin,
      setDailyGoal,
      setSound,
      setVolume,
      setVoice,
      setMusic,
      saveTrace,
      keepArtwork,
      removeArtwork,
      saveMelody,
      markBuilt,
      clearReview,
      resetProgress,
      resetEverything,
    ],
  )

  return <AcademyContext.Provider value={value}>{children}</AcademyContext.Provider>
}

export function useAcademy(): AcademyContextValue {
  const value = useContext(AcademyContext)
  if (!value) throw new Error('useAcademy must be used inside AcademyProvider')
  return value
}

export interface SubjectScore {
  answered: number
  correct: number
  accuracy: number
}

const SUBJECT_KEYS: SubjectId[] = [
  'math',
  'reading',
  'science',
  'social',
  'health',
  'money',
  'cyber',
  'ai',
  'engineering',
  'trades',
  'debate',
  'construction',
  'logistics',
  'music',
]

export function scoreBySubject(answers: AnswerLog[]): Record<SubjectId, SubjectScore> {
  const init = (): SubjectScore => ({ answered: 0, correct: 0, accuracy: 0 })
  const out = Object.fromEntries(SUBJECT_KEYS.map((key) => [key, init()])) as Record<SubjectId, SubjectScore>
  for (const answer of answers) {
    const bucket = out[answer.subject]
    if (!bucket) continue
    bucket.answered += 1
    if (answer.correct) bucket.correct += 1
  }
  for (const key of SUBJECT_KEYS) {
    const bucket = out[key]
    bucket.accuracy = bucket.answered ? Math.round((bucket.correct / bucket.answered) * 100) : 0
  }
  return out
}

/** Counts answers per local day over the last `days` days, oldest first. */
export function activityByDay(answers: AnswerLog[], days: number): { date: string; count: number }[] {
  const buckets = new Map<string, number>()
  for (const answer of answers) {
    const key = dayKey(answer.at)
    buckets.set(key, (buckets.get(key) ?? 0) + 1)
  }
  const out: { date: string; count: number }[] = []
  const cursor = new Date()
  cursor.setHours(12, 0, 0, 0)
  cursor.setDate(cursor.getDate() - (days - 1))
  for (let i = 0; i < days; i += 1) {
    const key = dayKey(cursor)
    out.push({ date: key, count: buckets.get(key) ?? 0 })
    cursor.setDate(cursor.getDate() + 1)
  }
  return out
}

/** Rolling window summary for the parent dashboard. */
export function weeklySummary(answers: AnswerLog[], sessions: SessionLog[], days = 7) {
  const cutoff = Date.now() - days * 86_400_000
  const windowAnswers = answers.filter((answer) => answer.at >= cutoff)
  const windowSessions = sessions.filter((session) => session.at >= cutoff)
  const correct = windowAnswers.filter((answer) => answer.correct).length
  const seconds = windowSessions.reduce((sum, session) => sum + session.seconds, 0)
  return {
    answers: windowAnswers.length,
    correct,
    accuracy: windowAnswers.length ? Math.round((correct / windowAnswers.length) * 100) : 0,
    sessions: windowSessions.length,
    minutes: Math.round(seconds / 60),
    activeDays: new Set(windowAnswers.map((answer) => dayKey(answer.at))).size,
  }
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  return `${hours}h ${minutes % 60}m`
}
