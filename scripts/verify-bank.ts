// Verifies the generated question bank: exact size, no duplicate prompts,
// no duplicate ids, four options each, answer always present.
//
// The size is the published number the pages print (BANK_SIZE = 22,455, every
// distinct prompt the fourteen labs build), not a target the bank fills to.
// tests/quests.test.ts recomputes that number from the pools.
//
// Comparing the total with the constant alone is not enough: BANK_SIZE used to
// be a 20,000 cap, and a bank cut to it still matched. So every question a lab
// can deal is looked up in the bank here, which is the failure a learner saw
// (a mission dealt a question the bank did not hold).
import { readFileSync } from 'node:fs'

import { QUESTION_BANK, SUBJECT_IDS, bankReport, labQuestions } from '../src/app/academy/bank/index'

const report = bankReport()
const failures: string[] = []

if (report.total !== report.target) failures.push(`total is ${report.total}, expected ${report.target}`)

// The key is the prompt, not the id: 75 prompts are written in two labs, and
// the bank keeps one copy, so the other copy's id is absent by design while the
// text a learner sees is there.
const key = (text: string) => text.toLowerCase().replace(/\s+/g, ' ').trim()
const bankPrompts = new Set(QUESTION_BANK.map((question) => key(question.prompt)))
const poolPrompts = new Set<string>()
let poolTotal = 0
let missing = 0
for (const subject of SUBJECT_IDS) {
  const pool = labQuestions(subject)
  poolTotal += pool.length
  for (const question of pool) poolPrompts.add(key(question.prompt))
  const absent = pool.filter((question) => !bankPrompts.has(key(question.prompt)))
  missing += absent.length
  if (absent.length > 0) {
    failures.push(`${absent.length} ${subject} questions are missing from the bank, e.g. ${absent[0].prompt.slice(0, 60)}`)
  }
}
if (poolPrompts.size !== report.total) {
  failures.push(`pools hold ${poolPrompts.size} distinct prompts but the bank holds ${report.total}`)
}
if (report.uniquePrompts !== report.total) failures.push(`duplicate prompts: ${report.total - report.uniquePrompts}`)
if (report.uniqueIds !== report.total) failures.push(`duplicate ids: ${report.total - report.uniqueIds}`)
if (report.fourOptions !== report.total) failures.push(`${report.total - report.fourOptions} questions without four options`)
if (report.answerInOptions !== report.total) failures.push(`${report.total - report.answerInOptions} questions missing their answer`)

// The browser tab, the search snippet and the PWA install card are the first
// place a family meets the published count, and neither file is built from
// BANK_SIZE: index.html and the manifest are hand-written. Both printed 22,026
// long after the bank grew to 22,455, so the gate reads them too.
const printed = report.target.toLocaleString('en-US')
for (const { file, expected } of [
  { file: 'index.html', expected: 2 },
  { file: 'public/manifest.webmanifest', expected: 1 },
  // The product README presents the total once, in its opening facts.
  { file: 'README.md', expected: 1 },
]) {
  const text = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
  const seen = text.split(printed).length - 1
  if (seen < expected) failures.push(`${file} prints ${printed} ${seen} time(s), expected ${expected}`)
}

// The infographic and the link card are pictures of the same numbers, so they
// carry tokens that their render scripts fill from BANK_SIZE. A typed number in
// either file would land in a published picture and stay there after the bank
// moved. scripts/check-social.py also stamps each PNG with what it was drawn
// with, so a picture that was never re-rendered fails the build.
for (const file of ['docs/infographic.html', 'docs/social-card.html']) {
  const text = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
  if (!text.includes('{{QUESTIONS}}')) failures.push(`${file} does not carry the {{QUESTIONS}} token`)
  if (text.includes(printed)) failures.push(`${file} types ${printed}; use the {{QUESTIONS}} token`)
}

console.log('total          ', report.total)
console.log('published      ', report.target)
console.log('unique prompts ', report.uniquePrompts)
console.log('unique ids     ', report.uniqueIds)
console.log('four options   ', report.fourOptions)
console.log('answer present ', report.answerInOptions)
console.log('by subject     ', report.counts)
console.log('pool questions ', poolTotal)
console.log('distinct pools ', poolPrompts.size)
console.log('missing        ', missing)

const sample = QUESTION_BANK.filter((_, index) => index % 1500 === 0).slice(0, 8)
for (const question of sample) {
  console.log(`\n[${question.subject}] ${question.prompt}`)
  console.log(`  ${question.options.join(' | ')}`)
  console.log(`  answer: ${question.answer}`)
}

if (failures.length > 0) {
  console.error('\nFAILED:\n' + failures.join('\n'))
  process.exit(1)
}
console.log('\nBANK OK')
