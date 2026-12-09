import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'

import { eagerGraph } from '../scripts/import-graph.mjs'

// The Services demo once called buildQuest, so opening /services fetched the
// whole 390 kB bank before the page could paint. The page now reads the sample
// table, and this walks the same eager imports the build guard walks: if a
// static import puts the bank back under Services or the demo, this fails
// before the page gets slow again.

const root = join(import.meta.dir, '..')
const bank = join(root, 'src/app/academy/bank/index.ts')

function reaches(file: string, target: string) {
  const { edges } = eagerGraph(file)
  return edges.some((edge: { to: string }) => edge.to === target)
}

describe('the Services page does not fetch the bank to show a demo', () => {
  test('the demo component does not reach the bank', () => {
    expect(reaches(join(root, 'src/app/components/TryQuestion.tsx'), bank)).toBe(false)
  })

  test('the Services page does not reach the bank', () => {
    expect(reaches(join(root, 'src/app/pages/Services.tsx'), bank)).toBe(false)
  })

  test('the walk follows real imports, so it would catch the old demo', () => {
    // quests.ts imports the bank and the demo used to import quests.ts.
    expect(reaches(join(root, 'src/app/academy/quests.ts'), bank)).toBe(true)
  })
})

describe("Home's daily board does not fetch the bank", () => {
  test('the board module does not reach the bank', () => {
    expect(reaches(join(root, 'src/app/academy/today.ts'), bank)).toBe(false)
  })

  test('Home does not reach the bank through the board card', () => {
    expect(reaches(join(root, 'src/app/pages/Home.tsx'), bank)).toBe(false)
  })
})
