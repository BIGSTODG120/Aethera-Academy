// Build-time guard: the entry chunk has a byte ceiling, and if it goes over,
// this names the eager import that dragged the question bank back in.
//
// The bank is ~390 kB and now rides in the page chunks that deal questions.
// Twice it came back into the entry by accident, both times through an import
// that looked harmless: the vault imported `sheets.ts` for `clearSheetLedger`,
// which imported `quests.ts`, which imports the bank. Route splitting does not
// protect against that, because the import is eager and hits every page.
//
// So the budget is the check, and the import graph is the explanation. On
// failure it walks static imports from `src/main.tsx`, stops at dynamic
// imports (a `React.lazy` page is not eager), and prints the chain to
// `academy/bank/index.ts`, marking the edge that leaves a module the shell
// imports directly — the one to cut.
//
// Importing `bank/core` for a shuffle or `bank/target` for the published size
// is fine and is not reported: only `academy/bank/index.ts` assembles the
// 20,000 questions and their generators.
//
// Run: node scripts/check-entry-budget.mjs (part of `bun run build`)

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))

/**
 * 400 KiB. The entry was 350,210 bytes when this guard landed, and the bank it
 * guards is ~390 kB on its own, so a bank that comes back fails by a wide
 * margin. Raising this is a deliberate choice, not a way past a red build.
 */
const BUDGET_BYTES = 400 * 1024

/** The module that assembles the bank; every generator hangs off it. */
const BANK_MODULE = 'src/app/academy/bank/index.ts'

/** Modules the first screen renders, so their direct imports are the shell's. */
const SHELL_ROOT_FILES = [
  'src/main.tsx',
  'src/app/App.tsx',
  'src/app/components/Shell.tsx',
  'src/app/pages/Home.tsx',
]

const posix = (file) => relative(root, file).split(sep).join('/')
const bytes = (value) => value.toLocaleString('en-US')

function stop(lines) {
  console.error(lines.join('\n'))
  process.exitCode = 1
  return
}

// ---------------------------------------------------------------- entry chunk

const assetsDir = join(root, 'dist', 'client', 'assets')
if (!existsSync(assetsDir)) {
  stop([`entry budget: no ${posix(assetsDir)} — run \`bun run build\` first.`])
}

const entries = readdirSync(assetsDir).filter((name) => /^index-.*\.js$/.test(name))
if (entries.length !== 1) {
  // With two entry chunks the ceiling protects nothing in particular, and the
  // deploy job's hash check would be comparing an arbitrary one.
  stop([
    `entry budget: expected exactly one dist/client/assets/index-*.js, found ${entries.length}`,
    `  ${entries.join('\n  ') || '(none)'}`,
  ])
}

const entryFile = join(assetsDir, entries[0])
const entryBytes = statSync(entryFile).size

// ------------------------------------------------------------- import graph

const TYPE_ONLY =
  /(?:^|[;\s])(?:import|export)\s+type\s[^'"]*?from\s*['"][^'"]+['"]/g
const DYNAMIC_IMPORT = /import\s*\(/g
const FROM_CLAUSE = /(?:^|[;\s])(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]/g
const SIDE_EFFECT_IMPORT = /(?:^|[;\s])import\s*['"]([^'"]+)['"]/g
const EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.css']

/** Static (eager) specifiers only: type imports and `import()` are skipped. */
function staticImportsOf(file) {
  const source = readFileSync(file, 'utf8')
    // Comments out first, so a commented-out import cannot fake a chain. A
    // whole-line match is enough and cannot cut a `//` inside a string.
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(TYPE_ONLY, '')
    // Neutralise `import('...')` before the quote patterns look for it.
    .replace(DYNAMIC_IMPORT, '__lazy(')

  const found = new Set()
  for (const pattern of [FROM_CLAUSE, SIDE_EFFECT_IMPORT]) {
    pattern.lastIndex = 0
    let match
    while ((match = pattern.exec(source))) found.add(match[1])
  }
  return [...found]
}

function resolveModule(fromFile, specifier) {
  // Bare specifiers are packages, which cannot reach the app's own modules.
  if (!specifier.startsWith('.') && !isAbsolute(specifier)) return null
  const base = isAbsolute(specifier) ? specifier : join(dirname(fromFile), specifier)
  const candidates = [
    base,
    ...EXTENSIONS.map((extension) => base + extension),
    ...EXTENSIONS.map((extension) => join(base, `index${extension}`)),
  ]
  for (const candidate of candidates) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate
  }
  return null
}

function eagerGraph(start, limit = 4000) {
  const parent = new Map([[start, null]])
  const queue = [start]
  const edges = []
  while (queue.length && parent.size < limit) {
    const file = queue.shift()
    for (const specifier of staticImportsOf(file)) {
      const target = resolveModule(file, specifier)
      if (!target) continue
      edges.push({ from: file, specifier, to: target })
      if (parent.has(target)) continue
      parent.set(target, { from: file, specifier })
      queue.push(target)
    }
  }
  return { parent, edges }
}

function chainTo(parent, target) {
  const chain = []
  let cursor = target
  const seen = new Set()
  while (parent.get(cursor)) {
    if (seen.has(cursor)) return chain
    seen.add(cursor)
    const edge = parent.get(cursor)
    chain.unshift({ from: edge.from, specifier: edge.specifier, to: cursor })
    cursor = edge.from
  }
  return chain
}

const html = readFileSync(join(root, 'index.html'), 'utf8')
const entrySpecifier = /<script[^>]*type="module"[^>]*src="([^"]+)"/.exec(html)?.[1]
if (!entrySpecifier) {
  stop(['entry budget: index.html has no <script type="module" src="…"> entry.'])
}
const entrySource = join(root, entrySpecifier.replace(/^\//, ''))
if (!existsSync(entrySource)) {
  stop([`entry budget: the entry script ${entrySpecifier} does not exist.`])
}

const bankFile = join(root, BANK_MODULE)
if (!existsSync(bankFile)) {
  // Fail rather than pass: a moved bank would quietly disable the explanation.
  stop([`entry budget: ${BANK_MODULE} is missing; update BANK_MODULE in this guard.`])
}

const { parent, edges } = eagerGraph(entrySource)
const bankChains = edges
  .filter((edge) => edge.to === bankFile)
  .map((edge) => ({ importer: edge.from, chain: chainTo(parent, edge.from) }))

// A static import from a shell module lands on a module the shell renders, so
// the heaviest fixable edge is the last chain module in that set.
const shellTargets = new Set()
for (const name of SHELL_ROOT_FILES) {
  const file = join(root, name)
  if (!existsSync(file)) continue
  for (const specifier of staticImportsOf(file)) {
    const target = resolveModule(file, specifier)
    if (target) shellTargets.add(target)
  }
}

function describe(chain, importer) {
  const lines = []
  for (const edge of chain) {
    lines.push(`  ${posix(edge.from)} -> ${edge.specifier} -> ${posix(edge.to)}`)
  }
  lines.push(`  ${posix(importer)} -> ./bank -> ${posix(bankFile)}`)

  // The deepest module a shell module imports directly is still home's own
  // dependency; the import to cut is the one *it* makes towards the bank.
  let cut = chain.length - 1
  for (let index = chain.length - 1; index >= 0; index -= 1) {
    if (shellTargets.has(chain[index].to)) {
      cut = Math.min(index + 1, chain.length - 1)
      break
    }
  }
  const culprit = chain[cut]
  if (!culprit) return { lines, culprit: null }
  lines[cut] = `  ${posix(culprit.from)} -> ${culprit.specifier} -> ${posix(culprit.to)}   <- the import to cut`
  return { lines, culprit }
}

// ------------------------------------------------------------------- verdict

console.log(
  `entry budget: ${bytes(entryBytes)} bytes (${Math.round(entryBytes / 1024)} KiB), ` +
    `budget ${bytes(BUDGET_BYTES)} bytes (${BUDGET_BYTES / 1024} KiB)`,
)

if (entryBytes <= BUDGET_BYTES) {
  if (bankChains.length) {
    // Cannot happen today — the bank alone is over the ceiling — but say so
    // instead of printing a green line that hides it.
    console.log(`entry budget: ok, but ${BANK_MODULE} is reachable from the entry:`)
    for (const { importer, chain } of bankChains.slice(0, 3)) {
      for (const line of describe(chain, importer).lines) console.log(line)
    }
  } else {
    console.log(`entry budget: ok — ${BANK_MODULE} is not reachable from the entry`)
  }
  process.exit(0)
}

const over = entryBytes - BUDGET_BYTES
const report = [
  '',
  `FAIL entry budget: ${bytes(entryBytes)} bytes is ${bytes(over)} over the ${bytes(BUDGET_BYTES)}-byte budget.`,
  '',
]

if (bankChains.length === 0) {
  report.push(
    `The question bank is not reachable from the entry (${parent.size} eager modules checked),`,
    'so the weight came from somewhere else. Look at what this change added to modules',
    'Home already loads, or raise BUDGET_BYTES in scripts/check-entry-budget.mjs on purpose.',
  )
  stop(report)
}

report.push(
  bankChains.length === 1
    ? `The question bank is in the entry again. One eager import reaches it:`
    : `The question bank is in the entry again. ${bankChains.length} eager imports reach it:`,
  '',
)
for (const { importer, chain } of bankChains.slice(0, 5)) {
  const { lines } = describe(chain, importer)
  report.push(...(lines.length ? lines : [`  ${posix(importer)} -> ./bank -> ${posix(bankFile)}`]), '')
}
if (bankChains.length > 5) report.push(`  … and ${bankChains.length - 5} more`, '')

const culprit = describe(bankChains[0].chain, bankChains[0].importer).culprit
report.push(
  culprit
    ? `\`${posix(culprit.from)}\` importing \`${culprit.specifier}\` is what puts the bank back:`
    : 'The chain above is what puts the bank back:',
  'that module builds questions, and the shell needs it on every page load.',
  '',
  'The bank belongs to the page chunk that deals the cards. Keep the import inside a',
  'page that `src/app/App.tsx` loads with `React.lazy`, or split out the one small',
  'thing the eager module actually needs — that is what `academy/sheet-ledger.ts` is',
  'for. A lazy page importing `academy/bank` is fine and is not reported here.',
)
stop(report)
