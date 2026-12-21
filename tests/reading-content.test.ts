import { expect, test } from 'bun:test'
import { labQuestions, bandOf } from '../src/app/academy/bank'
import { buildReading } from '../src/app/academy/bank/reading'
import { frequentDeck, FREQUENT_WORDS, frequentWordQuestions } from '../src/app/academy/high-frequency'
import { numeric, numericUsd } from '../src/app/academy/bank/core'

test('all twenty commonly confused-word examples have independently reviewed keys', () => {
  const cases: [string, string][] = [
    ['They parked the car over', 'there'], ['Is this', 'your'], ['The dog wagged', 'its'],
    ['I want', 'to'], ['She is taller', 'than'], ['Please ___ the invitation', 'accept'],
    ['Rain can', 'affect'], ['Press the', 'brake'], ['crossed the road', 'deer'],
    ['Can you ___ the bell', 'hear'], ['one ___ of cake', 'piece'], ['Please ___ your name', 'write'],
    ['We swam in', 'sea'], ['The students raised', 'their'], ['I do not know', 'whether'],
    ['jacket is this', 'whose'], ['The room was very', 'quiet'], ['He ___ the ball', 'passed'],
    ['The school ___ gave a speech', 'principal'], ['writing paper', 'stationery'],
  ]
  const pool = labQuestions('reading').filter((item) => item.family === 'homo')
  expect(pool).toHaveLength(20)
  for (const [clue, correct] of cases) {
    const item = pool.find((row) => row.prompt.includes(clue))!
    expect(item, clue).toBeDefined(); expect(item.answer).toBe(correct)
    expect(item.options).toContain(correct)
    if (correct === 'their') expect(item.options).not.toContain('those')
  }
})

test('the reported one-word antonym and rhyme prompts now state the task', () => {
  const pool = labQuestions('reading')
  expect(pool.some((item) => item.prompt === 'old' || item.prompt === 'log')).toBe(false)
  expect(pool.find((item) => item.prompt === 'Which word means the opposite of “old”?')?.answer).toBe('new')
  expect(pool.find((item) => item.prompt === 'Which word rhymes with “log”?')?.answer).toBe('dog')
  for (const item of pool.filter((row) => row.family === 'sv')) {
    expect(item.prompt).toContain('present-tense')
    expect(item.options.some((option) => /(?:sed|ed)$/.test(option))).toBe(false)
  }
})

test('spelling and capitalization variations are not silently discarded as identical questions', () => {
  const pool = labQuestions('reading')
  expect(pool.filter((item) => item.family === 'spell')).toHaveLength(20)
  expect(pool.filter((item) => item.family === 'cap')).toHaveLength(12)
  expect(pool.filter((item) => item.family === 'use')).toHaveLength(0)
  for (const item of pool.filter((row) => row.family === 'cap')) {
    expect(item.answer[0]).toBe(item.answer[0].toUpperCase())
    expect(new Set(item.options).size).toBe(4)
  }
})

test('alternate standard plurals and semantically equivalent antonyms cannot be marked wrong', () => {
  const pool = labQuestions('reading')
  for (const [word, alternate] of [['medium', 'mediums'], ['curriculum', 'curriculums'], ['appendix', 'appendixes']]) {
    const row = pool.find((item) => item.family === 'plural' && item.prompt.includes(`“${word}”`))
    expect(row?.options).not.toContain(alternate)
    expect(row && bandOf(row)).toBe('6-8')
  }
  for (const row of pool.filter((item) => item.family?.endsWith('-ant') || item.family === 'ant')) {
    if (row.answer === 'timid') expect(row.options).not.toContain('cowardly')
    expect(row.prompt).not.toMatch(/opposite of “(?:atlas|tone|rhetoric|connotation)”/)
  }
})

test('the new common-word practice has complete sentences and three rotating support sets', () => {
  expect(FREQUENT_WORDS).toHaveLength(72)
  expect(new Set(FREQUENT_WORDS.map((item) => item.word)).size).toBe(72)
  const drafts = frequentWordQuestions()
  for (const item of FREQUENT_WORDS) {
    expect(item.sentence.match(/___/g)).toHaveLength(1)
    expect(new Set([item.word, ...item.wrong]).size).toBe(4)
    expect(item.wrong).not.toContain('cum')
    expect(item.note.length).toBeGreaterThan(12)
    const row = drafts.find((entry) => entry.answer === item.word)!
    expect(row.explanation[0]).toBe(row.explanation[0].toUpperCase())
    expect(row.band).toBe(item.level === 'extending' ? '3-5' : 'K-2')
  }
  for (const level of ['starting', 'building', 'extending'] as const) {
    const first = frequentDeck(level, 1); const seen = first.map((item) => item.word)
    const second = frequentDeck(level, 2, seen)
    expect(second).toHaveLength(8); expect(second.every((item) => !seen.includes(item.word))).toBe(true)
  }
})

test('numeric helpers reject non-finite inputs instead of looping and state monetary rounding', () => {
  expect(() => numeric('invalid', 'Test', Infinity, [1,2,3], 'Test')).toThrow(RangeError)
  expect(() => numeric('invalid', 'Test', 2, [NaN], 'Test')).toThrow(RangeError)
  expect(numericUsd('cent', 'Share $1 among 3 people.', 1 / 3, [1,2,3], 'Divide equally.').prompt).toContain('nearest cent')
})

test('the draft generator no longer invents noun opposites or describes blanks as word use', () => {
  const rows = buildReading()
  for (const word of ['atlas', 'compass', 'diary', 'fossil', 'source', 'method', 'idea', 'opinion']) expect(rows.some((item) => item.key === `ant:${word}`)).toBe(false)
  expect(rows.some((item) => item.key.startsWith('use:'))).toBe(false)
})
