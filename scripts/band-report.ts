// Prints how the assembled bank falls across grade bands, per lab, and shows
// sample questions a K-2 and a 9-12 learner would actually see.

import { BAND_COUNTS, drawQuestions, QUESTION_BAND, QUESTION_BANK, SUBJECT_IDS, type SubjectId } from '../src/app/academy/bank'
import { QUESTION_BANDS } from '../src/app/academy/bank/difficulty'

const pad = (value: string | number, width: number) => String(value).padStart(width)

console.log('Questions per band and lab\n')
console.log(['band', ...SUBJECT_IDS].map((id) => pad(id.slice(0, 7), 8)).join(''))
for (const band of QUESTION_BANDS) {
  const row = BAND_COUNTS[band]
  const total = SUBJECT_IDS.reduce((sum, id) => sum + row[id], 0)
  console.log([band, ...SUBJECT_IDS.map((id) => row[id])].map((id) => pad(id, 8)).join('') + pad(total, 8))
}

const totals = QUESTION_BANDS.map((band) => ({
  band,
  count: QUESTION_BANK.filter((q) => QUESTION_BAND[q.id] === band).length,
}))
console.log('\nTotals', totals.map((entry) => `${entry.band}: ${entry.count}`).join(' · '))

for (const subject of ['math', 'reading', 'science', 'health', 'social'] as SubjectId[]) {
  for (const band of ['K-2', '9-12'] as const) {
    console.log(`\n${subject} · ${band}`)
    for (const question of drawQuestions(subject, 4, 11, [], band)) {
      console.log(`  [${QUESTION_BAND[question.id]}] ${question.prompt.replace(/\s+/g, ' ').slice(0, 120)} -> ${question.answer}`)
    }
  }
}
