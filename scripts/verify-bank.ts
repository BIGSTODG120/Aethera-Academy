// Verifies the generated question bank: exact size, no duplicate prompts,
// no duplicate ids, four options each, answer always present.
//
// The size is the published number the pages print (BANK_SIZE = 22,026, every
// distinct prompt the fourteen labs build), not a target the bank fills to.
// tests/quests.test.ts recomputes that number from the pools.
import { QUESTION_BANK, bankReport } from '../src/app/academy/bank/index'

const report = bankReport()
const failures: string[] = []

if (report.total !== report.target) failures.push(`total is ${report.total}, expected ${report.target}`)
if (report.uniquePrompts !== report.total) failures.push(`duplicate prompts: ${report.total - report.uniquePrompts}`)
if (report.uniqueIds !== report.total) failures.push(`duplicate ids: ${report.total - report.uniqueIds}`)
if (report.fourOptions !== report.total) failures.push(`${report.total - report.fourOptions} questions without four options`)
if (report.answerInOptions !== report.total) failures.push(`${report.total - report.answerInOptions} questions missing their answer`)

console.log('total          ', report.total)
console.log('published      ', report.target)
console.log('unique prompts ', report.uniquePrompts)
console.log('unique ids     ', report.uniqueIds)
console.log('four options   ', report.fourOptions)
console.log('answer present ', report.answerInOptions)
console.log('by subject     ', report.counts)
console.log('supply         ', report.supply)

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
