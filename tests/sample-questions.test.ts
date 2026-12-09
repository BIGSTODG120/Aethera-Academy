import { describe, expect, test } from 'bun:test'

import { labQuestions, QUESTION_BAND } from '../src/app/academy/bank'
import { QUESTION_BANDS } from '../src/app/academy/bank/difficulty'
import { SAMPLE_QUESTIONS } from '../src/app/academy/sample-questions'
import { buildSamples, SAMPLES_PER_BAND } from '../src/app/academy/samples'

describe('the Services demo plays real bank questions', () => {
  test('each band has its sample count, with no repeated id or prompt', () => {
    for (const band of QUESTION_BANDS) {
      const list = SAMPLE_QUESTIONS[band]
      expect(list.length).toBe(SAMPLES_PER_BAND)
      expect(new Set(list.map((question) => question.id)).size).toBe(SAMPLES_PER_BAND)
      expect(new Set(list.map((question) => question.prompt)).size).toBe(SAMPLES_PER_BAND)
    }
  })

  test('each sample is a real pool question with that id, word for word', () => {
    // The lab pool is what a mission draws from, and the demo draws from it too.
    const byId = new Map(labQuestions('math').map((question) => [question.id, question]))
    for (const band of QUESTION_BANDS) {
      for (const sample of SAMPLE_QUESTIONS[band]) {
        const origin = byId.get(sample.id)
        expect(origin).toBeDefined()
        if (!origin) continue
        expect(origin.prompt).toBe(sample.prompt)
        expect(origin.options).toEqual(sample.options)
        expect(origin.answer).toBe(sample.answer)
        expect(origin.explanation).toBe(sample.explanation)
        expect(sample.options).toContain(sample.answer)
        expect(sample.options.length).toBeGreaterThanOrEqual(2)
        // A band's demo must not deal another band's question.
        expect(QUESTION_BAND[sample.id]).toBe(band)
      }
    }
  })

  test('the committed table matches a rebuild, so it cannot go stale', () => {
    expect(SAMPLE_QUESTIONS).toEqual(buildSamples())
  })
})
