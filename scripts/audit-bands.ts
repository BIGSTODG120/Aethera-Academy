// Full-bank grade-band audit. This walks every question in the
// bank and checks the band it was assigned against the shared band rules in
// src/app/academy/bank/band-rules.ts — the same rules that lift a question out
// of a band it does not belong in, so the audit and the bank cannot drift.
//
// It does not sample: an offender the random draw would miss is still found.
//
// Run: bun run audit:bands
// Writes docs/band-audit.md (local report, never deployed).

import { mkdirSync, writeFileSync } from 'node:fs'

import { QUESTION_BAND, QUESTION_BANK, SUBJECT_IDS, labQuestions } from '../src/app/academy/bank'
import { violationFor } from '../src/app/academy/bank/band-rules'
import type { QuestionBand } from '../src/app/academy/bank/difficulty'
import { SUBJECTS, subjectOpensFor } from '../src/app/academy/curriculum'

interface Violation {
  id: string
  subject: string
  band: QuestionBand
  prompt: string
  rule: string
}

const BANDS: QuestionBand[] = ['K-2', '3-5', '6-8', '9-12']
const MIN_POOL = 40

const violations: Violation[] = []
const bandCounts = new Map<string, Map<QuestionBand, number>>()

for (const subject of SUBJECTS) {
  const perBand = new Map<QuestionBand, number>()
  for (const band of BANDS) perBand.set(band, 0)
  for (const question of QUESTION_BANK) {
    if (question.subject !== subject.id) continue
    const band = QUESTION_BAND[question.id]
    if (!band) continue
    perBand.set(band, (perBand.get(band) ?? 0) + 1)
    // Only bands a lab actually opens for can put a question in front of a child.
    if (!subjectOpensFor(subject, band)) continue
    const rule = violationFor(question, band)
    if (rule) violations.push({ id: question.id, subject: subject.id, band, prompt: question.prompt, rule })
  }
  bandCounts.set(subject.id, perBand)
}

const byRule = new Map<string, Violation[]>()
for (const violation of violations) {
  const key = `${violation.band} · ${violation.rule}`
  byRule.set(key, [...(byRule.get(key) ?? []), violation])
}

// The complaint this audit exists for: one template wearing four band labels.
// A family in three or more bands means a child is handed the same question
// shape at nine that they saw at six.
const familyBands = new Map<string, Set<QuestionBand>>()
for (const question of QUESTION_BANK) {
  const band = QUESTION_BAND[question.id]
  if (!band || !question.family) continue
  const key = `${question.subject} · ${question.family}`
  familyBands.set(key, (familyBands.get(key) ?? new Set()).add(band))
}
const sharedFamilies = [...familyBands.entries()]
  .filter(([, bands]) => bands.size >= 3)
  .map(([key, bands]) => ({ key, bands: [...bands] }))
  .sort((a, b) => b.bands.length - a.bands.length)


const k2 = violations.filter((violation) => violation.band === 'K-2')

// A lab that opens for a band but has almost nothing in it starves a mission.
const thinPools: string[] = []
for (const subject of SUBJECTS) {
  const counts = bandCounts.get(subject.id)!
  for (const band of BANDS) {
    if (!subjectOpensFor(subject, band)) continue
    const count = counts.get(band) ?? 0
    if (count < MIN_POOL) thinPools.push(`${subject.id} ${band}: ${count} (needs ${MIN_POOL})`)
  }
}

console.log(`questions scanned: ${QUESTION_BANK.length.toLocaleString()}`)
console.log(`labs: ${SUBJECTS.length}`)
console.log(`violations: ${violations.length}`)
console.log(`K-2 violations: ${k2.length}`)
console.log(`thin pools: ${thinPools.length}`)
console.log('')

console.log('band pools (subject: K-2 / 3-5 / 6-8 / 9-12)')
for (const subject of SUBJECTS) {
  const counts = bandCounts.get(subject.id)!
  console.log(`  ${subject.id.padEnd(13)} ${BANDS.map((band) => String(counts.get(band) ?? 0).padStart(5)).join(' / ')}`)
}
console.log('')

console.log(`travels in 3+ bands: ${sharedFamilies.length}`)
for (const entry of sharedFamilies.slice(0, 20)) console.log(`  ${entry.key} -> ${entry.bands.join(', ')}`)
console.log('')

if (violations.length) {
  console.log('violations by rule')
  for (const [rule, items] of [...byRule.entries()].sort((a, b) => b[1].length - a[1].length)) {
    console.log(`  ${String(items.length).padStart(5)}  ${rule}`)
  }
  console.log('')
  const LIMIT = 40
  console.log(`K-2 offenders (first ${Math.min(LIMIT, k2.length)} of ${k2.length})`)
  for (const violation of k2.slice(0, LIMIT)) {
    console.log(`  [${violation.subject}] ${violation.prompt}`)
    console.log(`      -> ${violation.rule}`)
  }
  const other = violations.filter((violation) => violation.band !== 'K-2')
  if (other.length) {
    console.log('')
    console.log(`higher-band offenders (first ${Math.min(LIMIT, other.length)} of ${other.length})`)
    for (const violation of other.slice(0, LIMIT)) {
      console.log(`  [${violation.subject} · ${violation.band}] ${violation.prompt}`)
      console.log(`      -> ${violation.rule}`)
    }
  }
} else {
  console.log('no violations: every question sits in a band its rules allow')
}
console.log('')
if (thinPools.length) {
  console.log('thin pools')
  for (const entry of thinPools) console.log(`  ${entry}`)
} else {
  console.log(`no thin pools: every open band has at least ${MIN_POOL} questions per lab`)
}

// Local report. Nothing here is deployed.
mkdirSync('docs', { recursive: true })
const lines: string[] = []
lines.push('# Grade-band audit')
lines.push('')
lines.push(`Generated: ${new Date().toISOString()}`)
lines.push('')
lines.push(`- Questions scanned: ${QUESTION_BANK.length.toLocaleString()}`)
lines.push(`- Labs: ${SUBJECTS.length}`)
lines.push(`- Violations: ${violations.length}`)
lines.push(`- K-2 violations: ${k2.length}`)
lines.push(`- Thin pools: ${thinPools.length}`)
lines.push('')
lines.push('## Band pools')
lines.push('')
const pools = SUBJECT_IDS.reduce((sum, id) => sum + labQuestions(id).length, 0)
lines.push(`Counts are of all ${QUESTION_BANK.length.toLocaleString()} questions in the bank, which is now every distinct prompt the labs build. The curriculum map counts each lab’s own pool (${pools.toLocaleString()} in all); the bank drops only a prompt that another lab already teaches (${(pools - QUESTION_BANK.length).toLocaleString()} of them), so no question is lost to a size cap.`)
lines.push('')
lines.push('| Lab | K-2 | 3-5 | 6-8 | 9-12 |')
lines.push('|---|---|---|---|---|')
for (const subject of SUBJECTS) {
  const counts = bandCounts.get(subject.id)!
  lines.push(`| ${subject.name} | ${BANDS.map((band) => counts.get(band) ?? 0).join(' | ')} |`)
}
lines.push('')
lines.push(`- Families spread over 3+ bands: ${sharedFamilies.length}`)
lines.push('')
lines.push('## Families spread over three or more bands')
lines.push('')
if (sharedFamilies.length === 0) {
  lines.push('None. No template is wearing three band labels.')
} else {
  for (const entry of sharedFamilies) lines.push(`- ${entry.key} → ${entry.bands.join(', ')}`)
}
lines.push('')
if (thinPools.length) {
  lines.push('## Thin pools')
  lines.push('')
  for (const entry of thinPools) lines.push(`- ${entry}`)
  lines.push('')
}
if (violations.length) {
  lines.push('## Violations by rule')
  lines.push('')
  for (const [rule, items] of [...byRule.entries()].sort((a, b) => b[1].length - a[1].length)) {
    lines.push(`### ${rule} (${items.length})`)
    lines.push('')
    for (const item of items.slice(0, 40)) lines.push(`- [${item.subject} · ${item.band}] ${item.prompt}`)
    if (items.length > 40) lines.push(`- …and ${items.length - 40} more`)
    lines.push('')
  }
} else {
  lines.push('## Result')
  lines.push('')
  lines.push(`No rule violations. ${thinPools.length ? 'Thin pools remain listed above.' : 'Every open band has at least 40 practice questions.'} These automated bounds do not certify pedagogical suitability or complete standards coverage.`)
  lines.push('')
}
writeFileSync('docs/band-audit.md', `${lines.join('\n').trimEnd()}\n`)
console.log('')
console.log('report written: docs/band-audit.md')

// A K-2 violation is a release blocker; a template in four bands is the same
// defect one level up, so it fails the same way.
process.exit(violations.length > 0 || thinPools.length > 0 || sharedFamilies.some((entry) => entry.bands.length === 4) ? 1 : 0)
