// Worksheet building: a set of questions a lab has not printed yet, the word
// set, and the next trace row. The ledger it reads and writes lives in
// `sheet-ledger.ts`; this module is the only part that needs the bank.

import { shuffleWith } from './bank/core'
import type { GradeBandId, Question, SubjectId } from './curriculum'
import { buildQuest } from './quests'
import { QUESTIONS_PER_SHEET, TRACE_SPAN, WORDS_PER_SHEET, type SheetLedger } from './sheet-ledger'
import { BUILD_WORDS } from './words'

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
