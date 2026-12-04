// Worksheet ledger: keeps every printed sheet distinct. Question ids are
// remembered per lab and excluded from the next draw, so a question cannot
// appear on two sheets until the whole lab has been used once. Word-builder
// sheets carry the same promise for their word lists.

import { shuffleWith } from './bank/core'
import { buildQuest, type GradeBandId, type Question, type SubjectId } from './curriculum'
import { BUILD_WORDS } from './words'

const STORAGE_KEY = 'aethera-academy/sheets/v1'

export const QUESTIONS_PER_SHEET = 10
export const WORDS_PER_SHEET = 8
export const TRACE_ROWS = 7
export const TRACE_SPAN = 19

export interface SheetLedger {
  version: 1
  used: Partial<Record<SubjectId, string[]>>
  words: string[]
  tracing: number
  sheets: number
}

const EMPTY_LEDGER: SheetLedger = { version: 1, used: {}, words: [], tracing: 0, sheets: 0 }

export function loadSheetLedger(): SheetLedger {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...EMPTY_LEDGER }
    const parsed = JSON.parse(raw) as Partial<SheetLedger>
    // Every entry has to be a string: a hand-edited list is passed on to
    // buildQuest as the ids to exclude, which only tolerates strings.
    const used: Partial<Record<SubjectId, string[]>> = {}
    if (parsed.used && typeof parsed.used === 'object' && !Array.isArray(parsed.used)) {
      for (const [subject, ids] of Object.entries(parsed.used)) {
        if (Array.isArray(ids)) used[subject as SubjectId] = ids.filter((id): id is string => typeof id === 'string')
      }
    }
    return {
      version: 1,
      used,
      words: Array.isArray(parsed.words) ? parsed.words.filter((word): word is string => typeof word === 'string') : [],
      tracing: typeof parsed.tracing === 'number' && Number.isFinite(parsed.tracing) ? Math.max(0, Math.floor(parsed.tracing)) : 0,
      sheets: typeof parsed.sheets === 'number' && Number.isFinite(parsed.sheets) ? Math.max(0, Math.floor(parsed.sheets)) : 0,
    }
  } catch {
    return { ...EMPTY_LEDGER }
  }
}

export function saveSheetLedger(ledger: SheetLedger) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ledger))
  } catch {
    // A full or blocked store must never stop a worksheet printing.
  }
}

/** A full reset drops the printed-sheet ledger with the learner's work. */
export function clearSheetLedger() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to clear.
  }
}

function fitsOnePage(question: Question) {
  return question.prompt.length <= 132 && question.options.every((option) => option.length <= 30)
}

export interface SheetWord {
  word: string
  clue: string
  letters: string[]
}

export interface SheetSet {
  questions: Question[]
  words: SheetWord[]
  traceStart: number
  ledger: SheetLedger
  /** True when the lab's pool was exhausted and a fresh cycle began. */
  cycleReset: boolean
  usedBefore: number
}

export function buildSheet(
  ledger: SheetLedger,
  subjectId: SubjectId,
  standard: Parameters<typeof buildQuest>[1],
  band?: GradeBandId,
): SheetSet {
  const already = ledger.used[subjectId] ?? []
  let cycleReset = false
  let drawn = buildQuest(subjectId, standard, 200, already, band)
  let picks = drawn.filter(fitsOnePage).slice(0, QUESTIONS_PER_SHEET)

  // Every question in this lab has already been printed once: start again.
  if (picks.length < QUESTIONS_PER_SHEET) {
    cycleReset = true
    drawn = buildQuest(subjectId, standard, 200, [], band)
    picks = drawn.filter(fitsOnePage).slice(0, QUESTIONS_PER_SHEET)
    if (picks.length < QUESTIONS_PER_SHEET) picks = drawn.slice(0, QUESTIONS_PER_SHEET)
  }

  const next: SheetLedger = {
    ...ledger,
    used: {
      ...ledger.used,
      [subjectId]: [...(cycleReset ? [] : already), ...picks.map((question) => question.id)],
    },
    sheets: ledger.sheets + 1,
  }

  // Word sets: prefer words this device has never printed.
  let pool = BUILD_WORDS.filter((entry) => !ledger.words.includes(entry.word))
  if (pool.length < WORDS_PER_SHEET) {
    next.words = []
    pool = BUILD_WORDS
  }
  const pickedWords = shuffleWith(pool, `sheet-words:${subjectId}:${next.sheets}`).slice(0, WORDS_PER_SHEET)
  next.words = [...next.words, ...pickedWords.map((entry) => entry.word)]

  const traceStart = next.tracing % TRACE_SPAN
  next.tracing += 1

  return {
    questions: picks,
    words: pickedWords.map((entry) => ({
      ...entry,
      letters: shuffleWith(entry.word.split(''), `sheet-tiles:${entry.word}:${next.sheets}`),
    })),
    traceStart,
    ledger: next,
    cycleReset,
    usedBefore: already.length,
  }
}
