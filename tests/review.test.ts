import { describe, expect, test } from 'bun:test'

import { QUESTION_BANK } from '../src/app/academy/bank'
import { buildReviewQuest, QUEST_LENGTH } from '../src/app/academy/curriculum'
import { REVIEW_LIMIT, withMiss, withoutMiss, type ReviewItem } from '../src/app/academy/store'

const STANDARD = { code: 'TST', name: 'Test framework', framework: 'Test' }

const bank = () => QUESTION_BANK as typeof QUESTION_BANK
const firstOf = (subject: string, skip = 0) =>
  bank()
    .filter((question) => question.subject === subject)
    .at(-1 - skip)!

const miss = (subject: 'math' | 'reading' | 'science', at: number, skip = 0): ReviewItem => {
  const question = firstOf(subject, skip)
  return { id: question.id, subject, prompt: question.prompt, at }
}

describe('the cross-lab review deck', () => {
  test('it mixes the labs the misses came from instead of draining one lab first', () => {
    const deck = buildReviewQuest(
      [miss('math', 30), miss('math', 29, 1), miss('math', 28, 2), miss('reading', 27), miss('science', 26)],
      STANDARD,
    )
    expect(deck.length).toBe(5)
    // Newest miss is math, so math leads; the next two cards come from the
    // other labs before math is dealt again.
    expect(deck.slice(0, 3).map((card) => card.subject)).toEqual(['math', 'reading', 'science'])
    expect(deck.slice(3).map((card) => card.subject)).toEqual(['math', 'math'])
  })

  test('each card keeps the label of the lab it came from', () => {
    const deck = buildReviewQuest([miss('math', 2), miss('reading', 1)], STANDARD)
    expect(deck.find((card) => card.subject === 'math')?.standardLabel).toBe('Test · Math')
    expect(deck.find((card) => card.subject === 'reading')?.standardLabel).toBe('Test · ELA')
  })

  test('one card per question even when the queue holds it twice', () => {
    const math = miss('math', 2)
    const deck = buildReviewQuest([math, { ...math, at: 5 }], STANDARD)
    expect(deck.length).toBe(1)
  })

  test('a miss whose question is gone from the bank is skipped, not replaced', () => {
    const deck = buildReviewQuest([{ id: 'gone-forever', subject: 'math', prompt: 'x', at: 9 }, miss('science', 1)], STANDARD)
    expect(deck.length).toBe(1)
    expect(deck[0].subject).toBe('science')
  })

  test('a long queue still deals one round of cards', () => {
    const misses = Array.from({ length: QUEST_LENGTH + 8 }, (_, i) => miss('math', 100 - i, i))
    expect(buildReviewQuest(misses, STANDARD).length).toBe(QUEST_LENGTH)
  })
})

describe('the queue itself', () => {
  const question = (id: string) => ({ id, subject: 'math' as const, prompt: `Question ${id}` })

  test('a miss is added once and a second miss moves it to the newest end', () => {
    const first = withMiss([], question('a'), 1)
    const second = withMiss(first, question('b'), 2)
    const again = withMiss(second, question('a'), 3)
    expect(again.map((item) => item.id)).toEqual(['b', 'a'])
    expect(again[1].at).toBe(3)
  })

  test('a right answer clears the question from the queue', () => {
    const queue = withMiss(withMiss([], question('a')), question('b'))
    expect(withoutMiss(queue, 'a').map((item) => item.id)).toEqual(['b'])
    expect(withoutMiss(queue, 'not-there')).toHaveLength(2)
  })

  test('the queue keeps its newest entries and stays bounded', () => {
    let queue: ReviewItem[] = []
    for (let i = 0; i < REVIEW_LIMIT + 5; i += 1) queue = withMiss(queue, question(`q${i}`), i)
    expect(queue.length).toBe(REVIEW_LIMIT)
    expect(queue[0].id).toBe('q5')
    expect(queue.at(-1)?.id).toBe(`q${REVIEW_LIMIT + 4}`)
  })
})
