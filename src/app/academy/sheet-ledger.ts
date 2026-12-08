// Worksheet ledger: keeps every printed sheet distinct. Question ids are
// remembered per lab and excluded from the next draw, so a question cannot
// appear on two sheets until the whole lab has been used once. Word-builder
// sheets carry the same promise for their word lists.
//
// The storage lives apart from `sheets.ts` because the vault clears this
// ledger on a reset: keeping it here means the store does not import the quest
// builder (and with it the whole question bank) just to forget a key.

import type { SubjectId } from './curriculum'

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
