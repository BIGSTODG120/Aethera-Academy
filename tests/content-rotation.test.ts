import { describe, expect, test } from 'bun:test'
import { bandOf, drawQuestions, labQuestions, SUBJECT_IDS } from '../src/app/academy/bank'
import { labsForGrade } from '../src/app/academy/curriculum'
import { learnerFromRecord, recordFileFor } from '../src/app/academy/store'
import { rememberQuestion, seenPrompts, validQuestionHistory } from '../src/app/academy/rotation'

describe('a complete-bank rotation ledger', () => {
  test('new missions remain fresh after the detailed 600-answer history rolls over', () => {
    const pool = labQuestions('math').filter((item) => bandOf(item) === '3-5')
    const recorded = pool.slice(0, 750)
    const recent = recorded.slice(-600).map((item) => item.prompt)
    const history = recorded.map((item) => item.id)
    const deck = drawQuestions('math', 10, 91, [], '3-5', recent, history)
    expect(deck).toHaveLength(10)
    expect(deck.every((item) => !history.includes(item.id))).toBe(true)
  })
  test('all open labs support ten fresh turns or consume their whole finite band before repeating', () => {
    for (const band of ['K-2', '3-5', '6-8', '9-12'] as const) {
      for (const lab of labsForGrade(band)) {
        const size = labQuestions(lab.id).filter((item) => bandOf(item) === band).length
        const history: string[] = []
        for (let turn = 0; turn < Math.min(10, Math.floor(size / 10)); turn++) {
          const deck = drawQuestions(lab.id, 10, 810 + turn, [], band, [], history)
          expect(deck).toHaveLength(10)
          expect(deck.every((item) => bandOf(item) === band && !history.includes(item.id))).toBe(true)
          history.push(...deck.map((item) => item.id))
        }
      }
    }
  })
  test('a returning card moves to the back of the queue and a restore preserves it', () => {
    let history = ['math-aa', 'reading-bb', 'math-cc']
    history = rememberQuestion(history, 'math-aa')
    expect(history).toEqual(['reading-bb', 'math-cc', 'math-aa'])
    const learner = learnerFromRecord({ version: 5, profile: { explorer: 'QA', ageBand: '3-5', stateCode: 'US' }, questionHistory: history })!
    expect(learner.questionHistory).toEqual(history)
    expect(learnerFromRecord(recordFileFor(learner))?.questionHistory).toEqual(history)
    expect(validQuestionHistory([null, {}, 'bad value', ...history, 'math-aa'])).toEqual(history)
    expect(seenPrompts([{ id:'a',subject:'math',prompt:'Old?',at:1 },{id:'b',subject:'math',prompt:'Other?',at:2},{id:'c',subject:'math',prompt:'Old?',at:3}])).toEqual(['other?', 'old?'])
  })
  test('fresh cards use several source families when the band offers several', () => {
    for (const id of SUBJECT_IDS) {
      const available = new Set(labQuestions(id).filter((item) => bandOf(item) === '3-5').map((item) => item.family))
      if (available.size < 5) continue
      const deck = drawQuestions(id, 10, 812, [], '3-5')
      expect(new Set(deck.map((item) => item.family)).size).toBeGreaterThanOrEqual(5)
    }
  })
})
