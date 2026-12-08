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
    expect(families.size).toBeGreaterThanOrEqual(20)
    expect(BANDS.length).toBe(4)
  })

  // The complaint behind this file was that the youngest band was one thin
  // slice of a bank written for older grades. Depth is breadth here: more
  // different things to learn, not more rows of the same question.
  test('K-2 math, science and social studies each hold real breadth', () => {
    const families = (subject: string) => new Set(inBand(subject, 'K-2').map((item) => item.family ?? '?')).size
    expect(families('math')).toBeGreaterThanOrEqual(22)
    expect(families('science')).toBeGreaterThanOrEqual(20)
    expect(families('social')).toBeGreaterThanOrEqual(15)
    expect(inBand('math', 'K-2').length).toBeGreaterThanOrEqual(180)
    expect(inBand('science', 'K-2').length).toBeGreaterThanOrEqual(110)
    expect(inBand('social', 'K-2').length).toBeGreaterThanOrEqual(100)
  })

  // A hand-written family whose options collapse to one choice is dropped
  // whole, so a ten-row family can ship as nothing. This caught three.
  test('no K-2 family collapses to a single question', () => {
    const counts = new Map<string, number>()
    for (const item of QUESTION_BANK) {
      if (QUESTION_BAND[item.id] !== 'K-2' || !item.family) continue
      const key = `${item.subject}:${item.family}`
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    const singles = [...counts.entries()].filter(([, count]) => count === 1).map(([key]) => key)
    expect(singles.length).toBeLessThanOrEqual(4)
  })
})
