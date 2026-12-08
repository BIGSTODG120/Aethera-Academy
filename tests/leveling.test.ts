import { describe, expect, test } from 'bun:test'

import { QUESTION_BAND, QUESTION_BANK } from '../src/app/academy/bank'
import type { QuestionBand } from '../src/app/academy/bank/difficulty'

// The complaint this file guards: "20,000 questions, but every band is the same
// bank with bigger numbers." These tests fail if a template starts wearing too
// many band labels, or if elementary work drifts up into a higher band.

const BANDS: QuestionBand[] = ['K-2', '3-5', '6-8', '9-12']

const inBand = (subject: string, band: QuestionBand) =>
  QUESTION_BANK.filter((item) => item.subject === subject && QUESTION_BAND[item.id] === band)

describe('leveling', () => {
  test('3-5 math is not single-digit arithmetic wearing a bigger label', () => {
    const trivial = inBand('math', '3-5').filter((item) => /^What is \d{1,2} [+−-] \d{1,2}\?$/.test(item.prompt))
    expect(trivial.map((item) => item.prompt)).toEqual([])
  })

  test('9-12 social studies is not state-capital trivia', () => {
    const trivia = inBand('social', '9-12').filter((item) => /capital of|postal abbreviation/i.test(item.prompt))
    expect(trivia.map((item) => item.prompt)).toEqual([])
  })

  test('no template family spans all four bands', () => {
    const families = new Map<string, Set<QuestionBand>>()
    for (const item of QUESTION_BANK) {
      if (!item.family) continue
      const band = QUESTION_BAND[item.id]
      if (!band) continue
      const key = `${item.subject} · ${item.family}`
      families.set(key, (families.get(key) ?? new Set()).add(band))
    }
    const everywhere = [...families.entries()].filter(([, bands]) => bands.size === 4).map(([key]) => key)
    expect(everywhere).toEqual([])
  })

  test('everything above three bands is reported, not hidden', () => {
    const families = new Map<string, Set<QuestionBand>>()
    for (const item of QUESTION_BANK) {
      if (!item.family) continue
      const band = QUESTION_BAND[item.id]
      if (!band) continue
      const key = `${item.subject} · ${item.family}`
      families.set(key, (families.get(key) ?? new Set()).add(band))
    }
    // A ceiling on this debt: it may shrink, never grow silently.
    const spread = [...families.entries()].filter(([, bands]) => bands.size >= 3)
    expect(spread.length).toBeLessThanOrEqual(12)
  })

  test('K-2 math has enough distinct families to teach, not just drill', () => {
    const families = new Set(inBand('math', 'K-2').map((item) => item.family ?? '?'))
    expect(families.size).toBeGreaterThanOrEqual(10)
    expect(BANDS.length).toBe(4)
  })
})
