// Deliberate release operation: count the distinct lab prompts independently
// of the published constant. Build/tests then require the checked-in size to
// match. No rows are added or discarded to make a headline number true.
import { writeFileSync } from 'node:fs'
import { labQuestions, SUBJECT_IDS } from '../src/app/academy/bank'
const prompts = new Set(SUBJECT_IDS.flatMap((id) => labQuestions(id).map((item) => item.prompt.toLowerCase().replace(/\s+/g, ' ').trim())))
writeFileSync('src/app/academy/bank/target.ts', `// Measured distinct prompts across the fourteen lab pools.\n// Run bun run scripts/update-bank-size.ts after intentional content changes.\n// Tests independently rebuild the pools and reject a stale count.\nexport const BANK_SIZE = ${prompts.size.toLocaleString('en-US').replaceAll(',', '_')}\n`)
console.log(`Measured bank size: ${prompts.size}`)
