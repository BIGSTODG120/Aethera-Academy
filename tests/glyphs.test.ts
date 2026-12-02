import { describe, expect, test } from 'bun:test'

import { GLYPHS, GLYPH_LIST, GLYPH_SETS, NUMBER_LIST } from '../src/app/academy/glyphs'

function expectStrokedPath(path: string) {
  expect(path.startsWith('M')).toBe(true)
  expect(path).not.toContain('NaN')
  const numbers = (path.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)
  expect(numbers.length).toBeGreaterThan(1)
  for (const value of numbers) {
    expect(Number.isFinite(value)).toBe(true)
    // Control points may sit slightly outside 0-100; nothing may run far.
    expect(value).toBeGreaterThanOrEqual(0)
    expect(value).toBeLessThanOrEqual(100)
  }
}

describe('tracing glyphs', () => {
  test('every capital, lowercase letter and digit is present once', () => {
    expect(GLYPH_LIST.length).toBe(62)
    expect(new Set(GLYPH_LIST).size).toBe(62)
    expect(GLYPH_SETS.map((set) => set.chars.length)).toEqual([26, 26, 10, 91])
    for (const char of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789') {
      expect(GLYPHS[char]).toBeDefined()
    }
  })

  test('every path is a stroked move-to path that stays inside the box', () => {
    for (const char of GLYPH_LIST) {
      const glyph = GLYPHS[char]
      expect(glyph.paths.length).toBeGreaterThan(0)
      for (const path of glyph.paths) expectStrokedPath(path)
    }
  })

  test('every number from 10 to 100 is a composed vector model', () => {
    expect(NUMBER_LIST.length).toBe(91)
    expect(NUMBER_LIST[0]).toBe('10')
    expect(NUMBER_LIST[NUMBER_LIST.length - 1]).toBe('100')
    for (const char of NUMBER_LIST) {
      const glyph = GLYPHS[char]
      expect(glyph).toBeDefined()
      expect(glyph.starts?.length).toBe(char.length)
      expect(glyph.paths.length).toBeGreaterThanOrEqual(char.length)
      expect(glyph.start).toEqual(glyph.starts![0])
      for (const path of glyph.paths) expectStrokedPath(path)
    }
  })

  test('the start dot sits on the first move of its first stroke', () => {
    for (const char of GLYPH_LIST) {
      const glyph = GLYPHS[char]
      const match = glyph.paths[0].match(/^M(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/)
      expect(match).not.toBeNull()
      const x = Number(match![1])
      const y = Number(match![2])
      expect(Math.abs(glyph.start.x - x)).toBeLessThanOrEqual(0.01)
      expect(Math.abs(glyph.start.y - y)).toBeLessThanOrEqual(0.01)
    }
  })
})
