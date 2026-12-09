// Builds the questions the Services demo plays.
//
// The demo used to call `buildQuest`, so opening /services fetched `quests.ts`
// and with it the whole ~390 kB question bank before the page could paint: 5.0 s
// to the demo on a 4x-CPU / Fast 3G profile. A demo needs a handful of real
// questions, not the whole bank, so these are drawn once per build from the same
// math pool a mission uses and written to a plain module the page reads
// synchronously. Nothing is typed by hand.
//
// Only scripts/build-samples.ts and tests/sample-questions.test.ts import this
// module. A page that imports it brings the bank back with it.

import { drawQuestions } from './bank'
import type { BankQuestion } from './bank/core'
import { QUESTION_BANDS, type QuestionBand } from './bank/difficulty'

/** Real math questions kept per band. The demo repeats after this many. */
export const SAMPLES_PER_BAND = 36

/** Asked for before duplicate prompts are dropped. */
const DRAW = SAMPLES_PER_BAND * 4

/** Fixed seed, so a rebuild writes the same file. */
const SEED = 20261209

export type DemoQuestion = Pick<BankQuestion, 'id' | 'prompt' | 'options' | 'answer' | 'explanation'>

export function buildSamples(): Record<QuestionBand, DemoQuestion[]> {
  const table = {} as Record<QuestionBand, DemoQuestion[]>

  for (const [index, band] of QUESTION_BANDS.entries()) {
    const seen = new Set<string>()
    const kept: DemoQuestion[] = []
    for (const question of drawQuestions('math', DRAW, SEED + index, [], band)) {
      // One question per prompt: a demo that deals the same sentence twice in a
      // row looks broken.
      if (seen.has(question.prompt)) continue
      seen.add(question.prompt)
      kept.push({
        id: question.id,
        prompt: question.prompt,
        options: question.options,
        answer: question.answer,
        explanation: question.explanation,
      })
      if (kept.length === SAMPLES_PER_BAND) break
    }
    if (kept.length < SAMPLES_PER_BAND) {
      throw new Error(
        `samples: the ${band} math pool gave ${kept.length} distinct questions, need ${SAMPLES_PER_BAND}`,
      )
    }
    table[band] = kept
  }

  return table
}
