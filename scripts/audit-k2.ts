// Every K-2 question in every lab pool, checked the way the bank checks it —
// and then a dealt mission from each lab, checked the way a child meets it.
//
// The band audit walks the assembled bank. This walks the
// fourteen pools a mission actually draws from, so a question that has a band
// but never made the assembled bank is still held to the K-2 rules. It also
// fails if a K-2 mission spills into 3-5 while its own pool is deep enough to
// stay inside the band, which is the failure a label-only fix would hide.
//
// Run: bun run audit:k2

import { bandOf, drawQuestions, labQuestions } from '../src/app/academy/bank'
import { violationFor } from '../src/app/academy/bank/band-rules'
import { coverageFor } from '../src/app/academy/coverage'
import { labsForGrade, SUBJECTS } from '../src/app/academy/curriculum'
import { skillKey } from '../src/app/academy/skills'

// A mission is ten questions; forty gives it room without spilling.
const MIN_K2 = 40
const DEALT = 20

const failures: string[] = []
const open = new Set(labsForGrade('K-2').map((lab) => lab.id))
const rows: { lab: string; items: number; skills: number; dealt: number }[] = []

for (const lab of SUBJECTS) {
  const pool = labQuestions(lab.id)
  const k2 = pool.filter((question) => bandOf(question) === 'K-2')

  // A lab that opens no earlier than grade 3 must carry no K-2 question at all.
  if (!open.has(lab.id) && k2.length > 0) {
    failures.push(`${lab.id}: ${k2.length} K-2 questions in a lab that opens after K-2`)
  }
  if (!open.has(lab.id)) continue

  if (k2.length < MIN_K2) failures.push(`${lab.id}: only ${k2.length} K-2 questions (needs ${MIN_K2})`)

  for (const question of k2) {
    const rule = violationFor(question, 'K-2')
    if (rule) failures.push(`${lab.id} ${question.id}: ${rule} — ${question.prompt}`)
    if (question.options.length !== 4) {
      failures.push(`${lab.id} ${question.id}: ${question.options.length} options — ${question.prompt}`)
    }
    if (!question.options.includes(question.answer)) {
      failures.push(`${lab.id} ${question.id}: answer missing from options — ${question.prompt}`)
    }
    // Case is the skill being tested in capitalization exercises. Exact
    // duplicates still fail there; case-only duplicates fail in other families.
    if (new Set(question.options.map((option) => question.family === 'cap' ? option : option.toLowerCase())).size !== question.options.length) {
      failures.push(`${lab.id} ${question.id}: duplicate options — ${question.prompt}`)
    }
    if (!question.explanation.trim()) failures.push(`${lab.id} ${question.id}: no explanation — ${question.prompt}`)
  }

  // The map must not hide a skill the pool teaches, or promise one it does not.
  const map = coverageFor(lab.id).find((row) => row.band === 'K-2')
  const mapped = new Set((map?.skills ?? []).map((skill) => skill.key))
  const taught = new Set(k2.map((question) => skillKey(question.family ?? 'mixed')))
  for (const key of taught) if (!mapped.has(key)) failures.push(`${lab.id}: skill “${key}” is in the pool but not the map`)
  for (const key of mapped) if (!taught.has(key)) failures.push(`${lab.id}: map names “${key}” with no questions`)

  const dealt = drawQuestions(lab.id, DEALT, 20_261_208, [], 'K-2')
  const spilled = dealt.filter((question) => bandOf(question) !== 'K-2')
  if (spilled.length > 0) {
    failures.push(
      `${lab.id}: ${spilled.length} of ${dealt.length} dealt K-2 questions left the band — e.g. ${spilled[0]?.prompt}`,
    )
  }

  rows.push({ lab: lab.id, items: k2.length, skills: taught.size, dealt: dealt.length })
}

console.log('lab            K-2 items  skills  dealt')
for (const row of rows) {
  console.log(`  ${row.lab.padEnd(13)} ${String(row.items).padStart(5)}  ${String(row.skills).padStart(6)}  ${String(row.dealt).padStart(5)}`)
}
const total = rows.reduce((sum, row) => sum + row.items, 0)
console.log(`\nK-2 questions across ${rows.length} labs: ${total.toLocaleString()}`)
console.log(`K-2 skill rows across ${rows.length} labs: ${rows.reduce((sum, row) => sum + row.skills, 0).toLocaleString()}`)

if (failures.length) {
  console.error(`\nFAILED (${failures.length}):`)
  for (const failure of failures.slice(0, 40)) console.error(`  ${failure}`)
  process.exit(1)
}
console.log('\nK-2 AUDIT OK: every K-2 question fits the band, the map matches the pools, and no mission spills')
