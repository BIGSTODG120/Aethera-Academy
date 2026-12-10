import { describe, expect, test } from 'bun:test'

import { filterByQuery, matchesQuery, tokens } from '../src/app/academy/search'

const ROWS = [
  { id: 'ga', text: 'GA Georgia Georgia Academic Standards' },
  { id: 'math', text: 'Math Arithmetic, fractions, geometry, rates and data. Number sense' },
  { id: 'reading', text: 'Reading & Language Vocabulary, grammar and comprehension. Literacy' },
]

describe('services search', () => {
  test('matches a state code', () => {
    expect(filterByQuery('GA', ROWS, (row) => row.text).map((row) => row.id)).toEqual(['ga'])
  })

  test('matches a lab name', () => {
    expect(filterByQuery('reading', ROWS, (row) => row.text).map((row) => row.id)).toEqual(['reading'])
  })

  test('is case-insensitive', () => {
    expect(matchesQuery('gEoRgIa', ROWS[0].text)).toBe(true)
    expect(matchesQuery('MATH', ROWS[1].text)).toBe(true)
  })

  test('ignores extra and leading spaces, and every word must match', () => {
    expect(tokens('   math    data  ')).toEqual(['math', 'data'])
    expect(matchesQuery('   math    data  ', ROWS[1].text)).toBe(true)
    expect(matchesQuery('math reading', ROWS[1].text)).toBe(false)
  })

  test('an empty query returns every row', () => {
    expect(filterByQuery('', ROWS, (row) => row.text)).toHaveLength(3)
    expect(filterByQuery('   ', ROWS, (row) => row.text)).toHaveLength(3)
    expect(matchesQuery('', 'anything')).toBe(true)
  })

  test('a nonsense query returns nothing', () => {
    expect(filterByQuery('zzzz', ROWS, (row) => row.text)).toEqual([])
  })

  test('does not mutate the rows or the text it reads', () => {
    const copy = ROWS.map((row) => ({ ...row }))
    const result = filterByQuery('math', ROWS, (row) => row.text)
    expect(result).not.toBe(ROWS)
    expect(ROWS).toEqual(copy)
  })
})
