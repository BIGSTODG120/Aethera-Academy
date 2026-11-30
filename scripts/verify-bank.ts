// Verifies the generated question bank: exact size, no duplicate prompts,
// no duplicate ids, four options each, answer always present.
import { QUESTION_BANK, bankReport } from '../src/app/academy/bank/index'

const report = bankReport()
const failures: string[] = []

if (report.total !== 20_000) failures.push(`total is ${report.total}, expected 20000`)
if (report.uniquePrompts !== report.total) failures.push(`duplicate prompts: ${report.total - report.uniquePrompts}`)
if (report.uniqueIds !== report.total) failures.push(`duplicate ids: ${report.total - report.uniqueIds}`)
if (report.fourOptions !== report.total) failures.push(`${report.total - report.fourOptions} questions without four options`)
if (report.answerInOptions !== report.total) failures.push(`${report.total - report.answerInOptions} questions missing their answer`)

console.log('total          ', report.total)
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
