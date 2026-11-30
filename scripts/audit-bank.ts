// Bank audit: uniqueness, option integrity, answer distribution, readability
// and raw supply per subject. Run with `bun run audit:bank`.

import { BANK_COUNTS, QUESTION_BANK, SUPPLY_COUNTS, TARGET_TOTAL } from '../src/app/academy/bank'
import type { Draft, SubjectId } from '../src/app/academy/bank/core'
import { buildDebate } from '../src/app/academy/bank/debate'
import { buildEngineering } from '../src/app/academy/bank/engineering'
import { buildAi, buildCyber, buildMoney } from '../src/app/academy/bank/future'
import { buildHealth } from '../src/app/academy/bank/health'
import { buildMath } from '../src/app/academy/bank/math'
import { buildReading } from '../src/app/academy/bank/reading'
import { buildScience } from '../src/app/academy/bank/science'
import { buildSocial } from '../src/app/academy/bank/social'
import { buildTrades } from '../src/app/academy/bank/trades'
import {
  constructionExtras,
  debateExtras,
  engineeringExtras,
  healthExtras,
  logisticsExtras,
  mathExtras,
  moneyExtras,
  scienceExtras,
  tradesExtras,
} from '../src/app/academy/bank/extras'
import {
  constructionExtras2,
  engineeringExtras2,
  healthExtras2,
  logisticsExtras2,
  mathExtras2,
  moneyExtras2,
  scienceExtras2,
} from '../src/app/academy/bank/extras2'

// Matches bank/index.ts so supply numbers describe the real bank.
const BUILDERS: Record<string, () => Draft[]> = {
  math: () => [...buildMath(), ...mathExtras(), ...mathExtras2()],
  reading: buildReading,
  science: () => [...buildScience(), ...scienceExtras(), ...scienceExtras2()],
  social: buildSocial,
  health: () => [...buildHealth(), ...healthExtras(), ...healthExtras2()],
  money: () => [...buildMoney(), ...moneyExtras(), ...moneyExtras2()],
  cyber: buildCyber,
  ai: buildAi,
  engineering: () => [...buildEngineering(), ...engineeringExtras(), ...engineeringExtras2()],
  trades: () => [...buildTrades(), ...tradesExtras()],
  debate: () => [...buildDebate(), ...debateExtras()],
  construction: () => [...constructionExtras(), ...constructionExtras2()],
  logistics: () => [...logisticsExtras(), ...logisticsExtras2()],
}

const findings: string[] = []
const note = (message: string) => findings.push(message)
const norm = (text: string) => text.toLowerCase().replace(/\s+/g, ' ').trim()

console.log('--- Aethera bank audit ---')
console.log(`assembled: ${QUESTION_BANK.length} / target ${TARGET_TOTAL}`)
if (QUESTION_BANK.length !== TARGET_TOTAL) note(`assembled total is ${QUESTION_BANK.length}, expected ${TARGET_TOTAL}`)

// 1. ids and prompts unique across the whole bank.
const ids = new Set<string>()
const prompts = new Map<string, string>()
for (const question of QUESTION_BANK) {
  if (ids.has(question.id)) note(`duplicate id: ${question.id}`)
  ids.add(question.id)
  const key = norm(question.prompt)
  if (prompts.has(key) && prompts.get(key) !== question.answer) {
    note(`same prompt, different answers: ${question.prompt}`)
  }
  prompts.set(key, question.answer)
}
if (prompts.size !== QUESTION_BANK.length) note(`duplicate prompts: ${QUESTION_BANK.length - prompts.size}`)
if (ids.size !== QUESTION_BANK.length) note(`duplicate ids: ${QUESTION_BANK.length - ids.size}`)

// 2. option integrity.
const positions = [0, 0, 0, 0]
for (const question of QUESTION_BANK) {
  if (question.options.length !== 4) note(`not four options: ${question.id}`)
  if (new Set(question.options).size !== question.options.length) note(`duplicate option inside: ${question.prompt}`)
  const answerIndex = question.options.indexOf(question.answer)
  if (answerIndex < 0) note(`answer missing from options: ${question.prompt}`)
  else positions[answerIndex] += 1
  if (!question.explanation || question.explanation.length < 12) note(`thin explanation: ${question.prompt}`)
  if (question.prompt.length > 220) note(`long prompt (${question.prompt.length}): ${question.prompt.slice(0, 60)}…`)
}

const totalAnswers = positions.reduce((sum, value) => sum + value, 0)
const spread = positions.map((value) => Math.round((value / totalAnswers) * 1000) / 10)
console.log(`answer position spread: ${spread.join(' / ')} %`)
for (const share of spread) if (share < 18 || share > 32) note(`answer position skew: ${share}%`)

// 3. supply, uncapped, per subject.
console.log('\nsubject     in bank   supply   cap headroom')
let supplyTotal = 0
for (const [subject, build] of Object.entries(BUILDERS)) {
  const drafts = build()
  const unique = new Set(drafts.map((draft) => norm(draft.prompt)))
  supplyTotal += unique.size
  console.log(
    `${subject.padEnd(11)} ${String(BANK_COUNTS[subject as SubjectId] ?? 0).padStart(7)} ${String(unique.size).padStart(8)} ${String(SUPPLY_COUNTS[subject as SubjectId] ?? 0).padStart(9)}`,
  )
}
console.log(`supply total: ${supplyTotal}`)
if (supplyTotal < TARGET_TOTAL) note(`supply ${supplyTotal} is below target ${TARGET_TOTAL}`)

// 4. age readability heuristic: very short stems are fine, but flag one-word ones.
for (const question of QUESTION_BANK) {
  if (question.prompt.length < 8) note(`very short prompt: ${question.prompt}`)
  if (/\d+\.\d{5,}/.test(question.prompt)) note(`float artifact in prompt: ${question.prompt}`)
  if (/\d+\.\d{5,}/.test(question.explanation)) note(`float artifact in explanation: ${question.explanation}`)
}

console.log('\n--- findings ---')
if (findings.length === 0) {
  console.log('none')
} else {
  const counts = new Map<string, number>()
  for (const item of findings) {
    const key = item.split(':')[0]
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  for (const [key, count] of counts) console.log(`${count} × ${key}`)
  console.log('\nexamples:')
  for (const item of findings.slice(0, 12)) console.log(`- ${item}`)
}

if (findings.some((item) => /duplicate|missing|expected|below/.test(item))) {
  console.error('\nAUDIT FAILED')
  process.exit(1)
}
console.log('\nAUDIT OK')
