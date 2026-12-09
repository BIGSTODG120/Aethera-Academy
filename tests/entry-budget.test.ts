import { afterAll, describe, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// The guard explains a regression by walking the eager import graph. This test
// runs the real guard over a copy of the app's real entry graph, so the chain it
// names is the chain the app has, not a hand-built model of it that drifts.
// If a module on that chain is renamed, or stops importing the next one, these
// tests fail and say to update the expectation.

const repo = join(import.meta.dir, '..')
const guardPath = join(repo, 'scripts', 'check-entry-budget.mjs')
const BUDGET_BYTES = 400 * 1024

const scratch = mkdtempSync(join(tmpdir(), 'aethera-entry-budget-'))
afterAll(() => rmSync(scratch, { recursive: true, force: true }))

let fixtures = 0

/** A copy of src and index.html, a fake chunk of the given size, and one guard run. */
function runGuard(options: { entryBytes: number; eagerImport?: string }) {
  const root = join(scratch, `fixture-${(fixtures += 1)}`)
  cpSync(join(repo, 'src'), join(root, 'src'), { recursive: true })
  cpSync(join(repo, 'index.html'), join(root, 'index.html'))
  mkdirSync(join(root, 'scripts'), { recursive: true })
  cpSync(guardPath, join(root, 'scripts', 'check-entry-budget.mjs'))
  // The guard walks imports with this module, so the copy needs it too.
  cpSync(join(repo, 'scripts', 'import-graph.mjs'), join(root, 'scripts', 'import-graph.mjs'))

  if (options.eagerImport) {
    // Appended, so the file's own layout does not matter: ES imports hoist.
    // This is the shape of the regression the guard exists for — the vault
    // importing sheets just to clear a key.
    appendFileSync(join(root, 'src', 'app', 'academy', 'store.tsx'), `\nimport '${options.eagerImport}'\n`)
  }

  const assets = join(root, 'dist', 'client', 'assets')
  mkdirSync(assets, { recursive: true })
  writeFileSync(join(assets, 'index-fixture.js'), Buffer.alloc(options.entryBytes, 32))

  const result = spawnSync('node', [join(root, 'scripts', 'check-entry-budget.mjs')], { encoding: 'utf8' })
  return { status: result.status, output: `${result.stdout ?? ''}${result.stderr ?? ''}` }
}

const cutLine = (output: string) => output.split('\n').find((line) => line.includes('<- the import to cut')) ?? ''

describe('the entry budget guard explains a bank that came back', () => {
  test('an over-budget entry that reaches the bank fails and names the import to cut', () => {
    const { status, output } = runGuard({ entryBytes: BUDGET_BYTES + 400, eagerImport: './sheets' })

    expect(status).toBe(1)
    expect(output).toContain('FAIL entry budget: 410,000 bytes is 400 over the 409,600-byte budget.')

    // The chain is drawn from the entry down to the module that builds the bank.
    expect(output).toContain('src/main.tsx -> ./app/App -> src/app/App.tsx')
    expect(output).toContain('src/app/App.tsx -> ./academy/store -> src/app/academy/store.tsx')
    expect(output).toContain('src/app/academy/quests.ts -> ./bank -> src/app/academy/bank/index.ts')

    // The marker must sit on the edge the shell can actually cut, not on a lazy
    // page's own dependency and not on the last hop into ./bank.
    const marked = cutLine(output)
    expect(marked).toContain('src/app/academy/store.tsx -> ./sheets -> src/app/academy/sheets.ts')
    expect(marked.trimEnd().endsWith('<- the import to cut')).toBe(true)
    expect(output).toContain('`src/app/academy/store.tsx` importing `./sheets` is what puts the bank back:')
  })

  test('the same entry under the budget passes and says the bank is out', () => {
    const { status, output } = runGuard({ entryBytes: BUDGET_BYTES - 40 * 1024 })

    expect(status).toBe(0)
    expect(output).toContain('entry budget: ok — src/app/academy/bank/index.ts is not reachable from the entry')
  })
})
