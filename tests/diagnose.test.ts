import { describe, expect, test } from 'bun:test'

import { QUESTION_BAND, QUESTION_BANK } from '../src/app/academy/bank'
import { distractorHint, hintLadder, mistakeKind } from '../src/app/academy/coach-lines'
import { buildFocusedQuest } from '../src/app/academy/quests'
import { diagnose } from '../src/app/academy/diagnose'
import { skillKey, skillLabel } from '../src/app/academy/skills'
import { getStandard } from '../src/app/academy/standards'

// Diagnosis reads only the local answer log. These tests build logs the way a
// ten-question mission writes them and check the ranking and the links.

const answer = (
  subject: 'math' | 'reading' | 'science' | 'money',
  family: string,
  correct: boolean,
  at = 0,
) => ({ subject, family, correct, at, standard: 'US National Standards · Math' })

describe('diagnose over the local log', () => {
  test('a mission names the exact weak skill and links to a mission for it', () => {
    const log = [
      // Two misses on fractions of a whole, one on adding, the rest right.
      answer('math', 'frac', false, 10),
      answer('math', 'x-frac', false, 11),
      answer('math', 'add', false, 12),
      answer('math', 'mul', true, 13),
      answer('math', 'mul2', true, 14),
      answer('math', 'area', true, 15),
      answer('math', 'perim', true, 16),
      answer('math', 'dec', true, 17),
      answer('math', 'place', true, 18),
      answer('math', 'e-add', true, 19),
    ]
    const result = diagnose(log)

    expect(result.answers).toBe(10)
    expect(result.weakest?.family).toBe('frac')
    expect(result.weakest?.label).toBe('fractions of a whole')
    expect(result.weakest?.attempts).toBe(2)
    expect(result.weakest?.misses).toBe(2)
    expect(result.weakest?.accuracy).toBe(0)
    expect(result.weakest?.href).toBe('/quest/math?focus=frac')
    expect(result.spots.map((spot) => spot.family)).toEqual(['frac', 'add'])

    expect(result.plan[0].to).toBe('/quest/math?focus=frac')
    expect(result.plan[0].cta).toBe('Start the focused mission')
    expect(result.plan.every((step) => step.to && step.title && step.detail)).toBe(true)
    // One screen: never more than three steps.
    expect(result.plan.length).toBeLessThanOrEqual(3)
  })

  test('generator variants teach one skill, not three', () => {
    const result = diagnose([
      answer('money', 'interest', false, 1),
      answer('money', 'x-interest', false, 2),
      answer('money', 'y-interest', true, 3),
    ])
    expect(result.spots.length).toBe(1)
    expect(result.spots[0].family).toBe('interest')
    expect(result.spots[0].attempts).toBe(3)
    expect(result.spots[0].correct).toBe(1)
  })

  test('a correct log is never called weak', () => {
    const result = diagnose([answer('math', 'frac', true, 1), answer('math', 'add', true, 2)])
    expect(result.spots).toEqual([])
    expect(result.weakest).toBeNull()
    expect(result.plan[0].to).toBe('/plan')
  })

  test('an empty log asks for one mission instead of inventing a spot', () => {
    const result = diagnose([], 'K-2')
    expect(result.answers).toBe(0)
    expect(result.weakest).toBeNull()
    expect(result.plan.length).toBe(1)
    expect(result.plan[0].to).toMatch(/^\/quest\//)
  })
})

describe('a focused mission', () => {
  test('deals ten cards from the weak skill inside the learner band', () => {
    // The bug this guards: a shape cap left a one-shape skill with 2 of 10 cards.
    const deck = buildFocusedQuest('math', getStandard('US'), 'frac', 10, '3-5')
    expect(deck.length).toBe(10)
    expect(new Set(deck.map((question) => question.id)).size).toBe(10)
    // A generator variant of the same skill (x-frac) is the same skill, as the
    // diagnose tests above hold. The deck must stay on that one skill, whatever
    // the variant is called. Before the bank held every lab question, these
    // variants were outside the bank, so this passed without ever meeting one.
    expect(deck.every((question) => question.family && skillKey(question.family) === 'frac')).toBe(true)
    expect(deck.every((question) => QUESTION_BAND[question.id] === '3-5')).toBe(true)
  })
})

describe('the three-step ladder', () => {
  const question = {
    prompt: 'What is 3 × 4?',
    answer: '12',
    explanation: '3 groups of 4 make 12. Check by adding 4 three times.',
  }

  test('step 1 names the chosen option and later steps blank the answer', () => {
    const one = hintLadder(question, { step: 1, picked: '7' })
    expect(one).toContain('added')
    expect(one).not.toContain('12')
    expect(one.trim().endsWith('?')).toBe(true)

    const two = hintLadder(question, { step: 2, picked: '7' })
    expect(two).toContain('7')
    expect(two).toContain('____')
    expect(two).not.toContain('12')
    expect(two.trim().endsWith('?')).toBe(true)

    const three = hintLadder(question, { step: 3, picked: '7' })
    expect(three).toContain('____')
    expect(three).not.toContain('12')
    expect(three).not.toMatch(/the answer is/i)
  })

  test('with no logged pick the ladder still opens on the question', () => {
    const one = hintLadder(question, { step: 1 })
    expect(one).toContain('Read it once more')
    expect(one.trim().endsWith('?')).toBe(true)
  })
})

describe('hints read the chosen distractor', () => {
  test('variants collapse to one readable skill name', () => {
    expect(skillKey('x-interest')).toBe('interest')
    expect(skillKey('adv-def')).toBe('def')
    expect(skillKey('k2-coin-sum')).toBe('k2-coin-sum')
    expect(skillLabel('math', 'x-frac')).toBe('fractions of a whole')
    expect(skillLabel('reading', 'adv-def')).toBe('word meanings')
    expect(skillLabel('math', 'unit')).toBe('unit price')
    expect(skillLabel('science', 'unit')).toBe('choosing units')
  })

  test('an added pair in a multiplication question is named as the sum', () => {
    const question = { prompt: 'What is 3 × 4?', answer: '12' }
    expect(mistakeKind(question, '7')).toBe('sum-for-product')
    const line = distractorHint(question, '7')
    expect(line).toContain('7')
    expect(line).toContain('added')
    // The hint asks the next question; it never states the answer.
    expect(line).not.toContain('12')
    expect(line.endsWith('?')).toBe(true)
  })

  test('an off-by-one answer is named as one step away', () => {
    const question = { prompt: 'What is 120 + 135?', answer: '255' }
    expect(mistakeKind(question, '256')).toBe('off-by-one')
    expect(distractorHint(question, '256')).toContain('one step off')
  })

  test('a place-value slip and a reversed subtraction are told apart', () => {
    expect(mistakeKind({ prompt: 'What is 420 − 125?', answer: '295' }, '2950')).toBe('decimal-point')
    expect(mistakeKind({ prompt: 'What is 9 − 4?', answer: '5' }, '4')).toBe('off-by-one')
    expect(mistakeKind({ prompt: 'What is 420 − 125?', answer: '295' }, '125')).not.toBe('off-by-one')
  })

  test('no wrong option in the bank gets a hint that prints the answer', () => {
    // The ladder's whole rule: name the chosen slip, never hand over the answer.
    const failures: string[] = []
    for (const question of QUESTION_BANK) {
      const { answer } = question
      // Only a numeric answer is unambiguous: a word answer ("has") also occurs
      // in ordinary prose, which is not the hint handing it over.
      const numeric = /^-?\$?[\d,]+(?:\.\d+)?$/.test(answer.trim())
      const pattern = numeric
        ? new RegExp(`(?<![\\w.$])${answer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w%.,])`)
        : null
      for (const option of question.options) {
        if (option === answer) continue
        const line = distractorHint(question, option)
        if (!line.includes(option)) failures.push(`does not name ${option}: ${line}`)
        if (!line.trim().endsWith('?')) failures.push(`no question asked: ${line}`)
        if (/the answer is/i.test(line)) failures.push(`states the answer: ${line}`)
        if (pattern && pattern.test(line)) failures.push(`prints the answer: ${line}`)
      }
    }
    expect(failures.slice(0, 5)).toEqual([])
    expect(failures.length).toBe(0)
  })

  test('a word option is quoted back instead of guessed at', () => {
    const question = {
      prompt: 'What does “abundant” mean?',
      answer: 'more than enough',
    }
    expect(mistakeKind(question, 'rare')).toBe('word-choice')
    const line = distractorHint(question, 'rare')
    expect(line).toContain('“rare”')
    expect(line).not.toContain('more than enough')
  })
})


test('a lower grade band retains historic evidence without recommending a closed lab', () => {
  const history = [{ subject: 'ai' as const, family: 'def', correct: false, at: 1 }]
  const result = diagnose(history, 'K-2')
  expect(result.spots).toHaveLength(1)
  expect(result.spots[0].subject).toBe('ai')
  expect(result.plan.length).toBeGreaterThan(0)
  expect(result.plan.every(step => !step.to.includes('/ai') && !step.to.includes('subject=ai'))).toBe(true)
  expect(result.plan[0].to).toBe('/quest/math')
})


test('an old higher-band skill focus never pulls a younger learner out of their band', () => {
 const k2Families = new Set(QUESTION_BANK.filter(q=>q.subject==='math' && QUESTION_BAND[q.id]==='K-2' && q.family).map(q=>skillKey(q.family!)))
 const older = QUESTION_BANK.find(q=>q.subject==='math' && QUESTION_BAND[q.id]==='9-12' && q.family && !k2Families.has(skillKey(q.family)))!
 expect(older).toBeDefined()
 const deck=buildFocusedQuest('math',getStandard('US'),older.family!,10,'K-2')
 expect(deck).toHaveLength(10)
 expect(deck.every(q=>QUESTION_BAND[q.id]==='K-2')).toBe(true)
})
