import { describe, expect, test } from 'bun:test'

import { QUESTION_BAND, QUESTION_BANK } from '../src/app/academy/bank'
import { getStandard } from '../src/app/academy/standards'
import { buildQuest } from '../src/app/academy/curriculum'

const US = getStandard('US')

describe('grade-band alignment', () => {
  test('K-2 math never contains percentages, interest or exponents', () => {
    const questions = buildQuest('math', US, 10, [], 'K-2')
    expect(questions.length).toBe(10)
    for (const question of questions) {
      expect(QUESTION_BAND[question.id]).toBe('K-2')
      expect(question.prompt).not.toMatch(/%|interest|²|\^|\bsquared\b/i)
    }
  })

  test('9-12 math is real high-school content, not repeated small sums', () => {
    const questions = buildQuest('math', US, 10, [], '9-12')
    for (const question of questions) {
      expect(QUESTION_BAND[question.id]).toBe('9-12')
      expect(question.prompt).not.toMatch(/^What is \d \+ \d\?$/)
    }
  })

  test('K-2 reading avoids tier-2 vocabulary definitions', () => {
    for (const question of buildQuest('reading', US, 10, [], 'K-2')) {
      expect(question.prompt).not.toMatch(/What does “\w+” mean\?/)
    }
  })

  test('every question carries a valid band', () => {
    const valid = new Set(['K-2', '3-5', '6-8', '9-12'])
    for (const question of QUESTION_BANK) {
      expect(valid.has(QUESTION_BAND[question.id])).toBe(true)
    }
  })
})
