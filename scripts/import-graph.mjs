// The static import walk behind the entry-budget guard and the chunk tests.
//
// Comments and type-only imports are stripped, `import()` is neutralised (a
// `React.lazy` page is not eager), and a bare specifier is a package, so it is
// not followed. Kept apart from the guard so a test can ask the build's own
// question about another module: does this page reach the bank without a lazy
// boundary?

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, sep } from 'node:path'

const TYPE_ONLY =
  /(?:^|[;\s])(?:import|export)\s+type\s[^'"]*?from\s*['"][^'"]+['"]/g
const DYNAMIC_IMPORT = /import\s*\(/g
const FROM_CLAUSE = /(?:^|[;\s])(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]/g
const SIDE_EFFECT_IMPORT = /(?:^|[;\s])import\s*['"]([^'"]+)['"]/g
const EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.css']

export const posixPath = (root, file) => relative(root, file).split(sep).join('/')

/** Static (eager) specifiers only: type imports and `import()` are skipped. */
export function staticImportsOf(file) {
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

export function resolveModule(fromFile, specifier) {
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

export function eagerGraph(start, limit = 4000) {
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

export function chainTo(parent, target) {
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
