// Complete inspectable snapshot, plus a deterministic 100-per-lab browser
// sample. An export or structural pass does not certify semantic correctness.
import { mkdirSync, writeFileSync } from 'node:fs'
import { bandOf, labQuestions, questionBank, SUBJECT_IDS } from '../src/app/academy/bank'
import { shuffleWith } from '../src/app/academy/bank/core'
import { QUESTION_BANDS } from '../src/app/academy/bank/difficulty'

const dir = 'artifacts/content-audit'
mkdirSync(dir, { recursive: true })
const bank = questionBank()
const rows = bank.map((question) => ({ ...question, band: bandOf(question) }))
const structural: string[] = []
const conflicts: string[] = []
const prompts = new Map<string, string>()
const equivalentDuplicates: string[] = []
// Reviewed cross-lab wording equivalences, not an automatic semantic oracle.
const equivalentTerms = new Map([
  ['a chef', 'a cook'], ['two', '2'],
  ['a plan for saving and spending money', 'a plan for income and spending'],
  ['a fee paid for the use of money', 'money paid for borrowing money or earned on savings'],
  ['a general rise in prices', 'a general rise in prices over time'],
])
const answerKey = (value: string) => {
  const text = value.toLowerCase().trim()
  if (/^\$?[\d,]+(?:\.\d+)?(?: cents)?$/.test(text)) return String(Number(text.replace(/[$,]| cents/g, '')))
  return equivalentTerms.get(text) ?? text
}
for (const subject of SUBJECT_IDS) {
  for (const item of labQuestions(subject)) {
    const key = item.prompt.toLowerCase().replace(/\s+/g, ' ').trim()
    const previous = prompts.get(key)
    if (previous !== undefined && previous.toLowerCase() !== item.answer.toLowerCase()) {
      const message = `${subject}: ${item.prompt} -> ${previous} / ${item.answer}`
      if (answerKey(previous) === answerKey(item.answer)) equivalentDuplicates.push(message)
      else conflicts.push(message)
    }
    prompts.set(key, item.answer)
  }
}
for (const row of rows) {
  if (row.options.length !== 4 || !row.options.includes(row.answer) || new Set(row.options).size !== 4) structural.push(`${row.id}: invalid options`)
  if (row.prompt.trim().split(/\s+/).length < 3 && !/[=+−×÷]/.test(row.prompt)) structural.push(`${row.id}: missing question directions: ${row.prompt}`)
  if (!row.explanation.trim()) structural.push(`${row.id}: missing explanation`)
}
const samples = SUBJECT_IDS.flatMap((subject) => {
  const selected = new Map<string, typeof rows[number]>()
  const pool = rows.filter((item) => item.subject === subject)
  const buckets = QUESTION_BANDS.flatMap((band) => {
    const inBand = pool.filter((item) => item.band === band)
    const families = [...new Set(inBand.map((item) => item.family))]
    return families.map((family) => shuffleWith(inBand.filter((item) => item.family === family), `content-audit:${subject}:${band}:${family}`))
  })
  for (let index = 0; selected.size < 100 && index < pool.length; index++) {
    for (const bucket of buckets) {
      const item = bucket[index]
      if (item && selected.size < 100) selected.set(item.id, item)
    }
  }
  if (selected.size !== 100) structural.push(`${subject}: sample has ${selected.size} rows, expected 100`)
  return [...selected.values()]
})
const summary = {
  scope: 'Whole-bank structural scan and inspectable snapshot; semantic checks are separately documented by family and independent tests.',
  uniqueQuestions: rows.length, labPoolRows: SUBJECT_IDS.reduce((sum, id) => sum + labQuestions(id).length, 0),
  sampleQuestions: samples.length, structural, conflictingKeys: conflicts,
  reviewedEquivalentDuplicateRows: equivalentDuplicates,
  labs: SUBJECT_IDS.map((subject) => ({ subject, uniqueQuestions: rows.filter((row) => row.subject === subject).length,
    sample: samples.filter((row) => row.subject === subject).length,
    bands: QUESTION_BANDS.map((band) => ({ band, count: labQuestions(subject).filter((row) => bandOf(row) === band).length })),
    families: [...new Set(labQuestions(subject).map((row) => row.family))].sort(),
  })),
}
writeFileSync(`${dir}/complete-bank.json`, JSON.stringify({ count: rows.length, questions: rows }, null, 2))
writeFileSync(`${dir}/preview-sample.json`, JSON.stringify(samples, null, 2))
writeFileSync(`${dir}/summary.json`, JSON.stringify(summary, null, 2))
console.log(JSON.stringify({ unique: rows.length, sample: samples.length, structural: structural.length, conflicts: conflicts.length }))
if (structural.length || conflicts.length) { console.error([...structural, ...conflicts].slice(0, 12)); process.exit(1) }
