// The numbers the drawn pages print, read from the app's own source.
//
// docs/infographic.html and docs/social-card.html carry tokens, not typed
// numbers. The scripts that render them run this file and fill the tokens, so a
// change to the bank moves every picture on the next render instead of leaving
// a false number behind. Written as JSON so Python can read it without a parser.
import { BANK_SIZE } from '../src/app/academy/bank/target'
import { SUBJECTS } from '../src/app/academy/curriculum'
import { PROJECT_COUNT } from '../src/app/academy/projects'

console.log(
  JSON.stringify({
    questions: BANK_SIZE,
    labs: SUBJECTS.length,
    projects: PROJECT_COUNT,
    accounts: 0,
  }),
)
