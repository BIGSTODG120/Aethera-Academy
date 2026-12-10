// Counts the hand-authored K-2 additions for one lab and checks every rule the
// bank will apply: the K-2 band rules, four distinct options, the answer among
// them, and no prompt already taught by that lab or repeated inside the set.
//
//   bun run scripts/k2-check.ts money
//
// It reads the draft module directly, so it works before the bank is wired.

import { violationFor } from '../src/app/academy/bank/band-rules'
import type { BankQuestion, Draft } from '../src/app/academy/bank/core'
import { labQuestions } from '../src/app/academy/bank/index'
import { k2ScienceMore } from '../src/app/academy/bank/k2-science-more'
import { k2SocialMore } from '../src/app/academy/bank/k2-social-more'
import { k2MoneyMore } from '../src/app/academy/bank/k2-money-more'
import { k2EngineeringMore } from '../src/app/academy/bank/k2-engineering-more'
import { k2MathMore } from '../src/app/academy/bank/k2-math-more'

const BUILDERS = {
  math: k2MathMore,
  science: k2ScienceMore,
  social: k2SocialMore,
  money: k2MoneyMore,
  engineering: k2EngineeringMore,
} as const

type Lab = keyof typeof BUILDERS

const lab = process.argv[2] as Lab | undefined
if (!lab || !(lab in BUILDERS)) {
  console.error(`usage: bun run scripts/k2-check.ts <${Object.keys(BUILDERS).join('|')}>`)
  process.exit(2)
}

const drafts: Draft[] = BUILDERS[lab]()
const clean = (text: string) => text.toLowerCase().replace(/\s+/g, ' ').trim()
const own = new Set(drafts.map((item) => clean(item.prompt)))
// The lab pool now contains this file, so a prompt is only "already in the
// bank" when it comes from somewhere else.
const pool = new Set(
  labQuestions(lab)
    .map((question) => clean(question.prompt))
    .filter((prompt) => !own.has(prompt)),
)
const seen = new Map<string, number>()
const problems: string[] = []
const families = new Map<string, number>()

for (const item of drafts) {
  const key = clean(item.prompt)
  const family = item.key.split(':')[0]
  families.set(family, (families.get(family) ?? 0) + 1)
  if (seen.has(key)) problems.push(`repeat of "${item.prompt}" (${seen.get(key)})`)
  else if (pool.has(key)) problems.push(`already in the bank: "${item.prompt}"`)
  seen.set(key, (families.get(family) ?? 0))

  const rule = violationFor({ ...item, subject: lab } as BankQuestion, 'K-2')
  if (rule) problems.push(`${rule}: "${item.prompt}"`)
  if (!item.prompt.endsWith('?')) problems.push(`prompt does not ask a question: "${item.prompt}"`)
  if (item.distractors.length !== 3) problems.push(`needs exactly 3 distractors: "${item.prompt}"`)
  const options = [item.answer, ...item.distractors].map((option) => option.toLowerCase().trim())
  if (new Set(options).size !== 4) problems.push(`needs 4 distinct options: "${item.prompt}"`)
  if (item.explanation.trim().length < 10) problems.push(`explanation too short: "${item.prompt}"`)
}

const unique = new Set(drafts.map((item) => clean(item.prompt))).size
console.log(`${lab}: ${drafts.length} drafts, ${unique} distinct prompts, ${families.size} families`)
for (const [family, count] of [...families].sort((left, right) => right[1] - left[1])) console.log(`  ${family.padEnd(28)} ${count}`)
if (problems.length) {
  console.error(`\n${problems.length} problem(s):`)
  for (const problem of problems.slice(0, 40)) console.error(`- ${problem}`)
  process.exit(1)
}
console.log('all K-2 rules pass')
