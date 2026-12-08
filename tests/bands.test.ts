import { describe, expect, test } from 'bun:test'

import { QUESTION_BAND, QUESTION_BANK } from '../src/app/academy/bank'
import { liftBand, violationFor } from '../src/app/academy/bank/band-rules'
import type { BankQuestion } from '../src/app/academy/bank'
import type { QuestionBand } from '../src/app/academy/bank/difficulty'
import { getStandard } from '../src/app/academy/standards'
import { SUBJECTS, subjectOpensFor } from '../src/app/academy/curriculum'
import { buildQuest } from '../src/app/academy/quests'

const US = getStandard('US')
const BANDS: QuestionBand[] = ['K-2', '3-5', '6-8', '9-12']
const MIN_POOL = 40

const question = (prompt: string, subject: BankQuestion['subject'] = 'math'): BankQuestion => ({
  id: `test-${prompt}`,
  subject,
  prompt,
  options: ['1', '2', '3', '4'],
  answer: '1',
  explanation: '',
  xp: 10,
  family: 'test',
})

describe('grade-band alignment', () => {
  test('K-2 math never contains percentages, interest or exponents', () => {
    const questions = buildQuest('math', US, 10, [], 'K-2')
    expect(questions.length).toBe(10)
    for (const item of questions) {
      expect(QUESTION_BAND[item.id]).toBe('K-2')
      expect(item.prompt).not.toMatch(/%|interest|²|\^|\bsquared\b/i)
    }
  })

  test('9-12 math is real high-school content, not repeated small sums', () => {
    const questions = buildQuest('math', US, 10, [], '9-12')
    for (const item of questions) {
      expect(QUESTION_BAND[item.id]).toBe('9-12')
      expect(item.prompt).not.toMatch(/^What is \d \+ \d\?$/)
    }
  })

  test('K-2 reading avoids tier-2 vocabulary definitions', () => {
    for (const item of buildQuest('reading', US, 10, [], 'K-2')) {
      expect(item.prompt).not.toMatch(/What does “\w+” mean\?/)
    }
  })

  test('every question carries a valid band', () => {
    const valid = new Set(BANDS)
    for (const item of QUESTION_BANK) {
      expect(valid.has(QUESTION_BAND[item.id])).toBe(true)
    }
  })

  // The two tests below are the gate: they walk the whole bank, not a sample.
  test('no question violates the rules of the band it sits in', () => {
    const offenders: string[] = []
    for (const item of QUESTION_BANK) {
      const band = QUESTION_BAND[item.id]
      const subject = SUBJECTS.find((entry) => entry.id === item.subject)
      if (!subject || !band || !subjectOpensFor(subject, band)) continue
      const rule = violationFor(item, band)
      if (rule) offenders.push(`${item.subject} · ${band} · ${rule} · ${item.prompt}`)
    }
    expect(offenders.slice(0, 10)).toEqual([])
    expect(offenders.length).toBe(0)
  })

  test('every band a lab opens for has at least 40 questions', () => {
    const thin: string[] = []
    for (const subject of SUBJECTS) {
      for (const band of BANDS) {
        if (!subjectOpensFor(subject, band)) continue
        const count = QUESTION_BANK.filter((item) => item.subject === subject.id && QUESTION_BAND[item.id] === band).length
        if (count < MIN_POOL) thin.push(`${subject.id} ${band}: ${count}`)
      }
    }
    expect(thin).toEqual([])
  })

  // The three labs whose upper bands used to run dry. The 40-question gate
  // above keeps the bank safe; this one keeps a mission from repeating itself.
  test('reading, cyber and debate hold at least 200 questions in every band they open for', () => {
    const rich = new Set(['reading', 'cyber', 'debate'])
    const thin: string[] = []
    for (const subject of SUBJECTS) {
      if (!rich.has(subject.id)) continue
      for (const band of BANDS) {
        if (!subjectOpensFor(subject, band)) continue
        const count = QUESTION_BANK.filter((item) => item.subject === subject.id && QUESTION_BAND[item.id] === band).length
        if (count < 200) thin.push(`${subject.id} ${band}: ${count}`)
      }
    }
    expect(thin).toEqual([])
  })

  test('a kindergarten question is never two-digit subtraction', () => {
    // The specific failure reported: 18 − 6 does not belong to K-2.
    expect(violationFor(question('What is 18 − 6?'), 'K-2')).not.toBeNull()
    expect(liftBand(question('What is 18 − 6?'), 'K-2')).toBe('3-5')
    // Within-10 facts are still kindergarten work.
    expect(violationFor(question('What is 9 − 4?'), 'K-2')).toBeNull()
    expect(liftBand(question('What is 9 − 4?'), 'K-2')).toBe('K-2')
    // K-2 arithmetic never exceeds ten, even when the band is hand-set.
    for (const item of QUESTION_BANK) {
      if (item.subject !== 'math' || QUESTION_BAND[item.id] !== 'K-2') continue
      const match = item.prompt.match(/(\d+)\s*([+−\-])\s*(\d+)/)
      if (!match) continue
      expect(Number(match[1])).toBeLessThanOrEqual(10)
      expect(Number(match[3])).toBeLessThanOrEqual(10)
    }
  })
})
