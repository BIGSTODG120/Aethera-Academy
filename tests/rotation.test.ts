// Rotation: a new mission deals questions this learner has not answered, and a
// band that runs out reuses the oldest answers instead of repeating the newest.
//
// The failure this guards against was seen in a parent report: the same ten
// questions came back on the next turn, and some questions appeared twice in
// the record on one day.

import { describe, expect, test } from 'bun:test'

import { QUESTION_BAND, labQuestions, type SubjectId } from '../src/app/academy/bank'
import { buildQuest, buildReviewQuest, buildRotatingQuest } from '../src/app/academy/quests'
import { seenIds, seenPrompts, type SeenAnswer } from '../src/app/academy/rotation'
import { getStandard } from '../src/app/academy/standards'

const US = getStandard('US')
const key = (text: string) => text.toLowerCase().replace(/\s+/g, ' ').trim()

function logged(deck: { id: string; subject: string; prompt: string }[], from = 1): SeenAnswer[] {
  return deck.map((question, index) => ({
    // A real answer row has its own id suffix, as the store writes it.
    id: `${question.id}-${(index + 11).toString(36)}${(index + 7).toString(36)}`,
    questionId: question.id,
    subject: question.subject,
    prompt: question.prompt,
    at: from + index,
  }))
}

describe('a rotating mission', () => {
  test('a second turn shares no question with the first', () => {
    const failures: string[] = []
    for (const band of ['K-2', '3-5'] as const) {
      for (const lab of ['math', 'reading', 'science'] as SubjectId[]) {
        const first = buildRotatingQuest(lab, US, band, [], 10)
        const second = buildRotatingQuest(lab, US, band, logged(first), 10)
        const firstPrompts = new Set(first.map((question) => key(question.prompt)))
        const repeated = second.filter((question) => firstPrompts.has(key(question.prompt)))
        if (first.length !== 10) failures.push(`${band} ${lab}: first turn dealt ${first.length}`)
        if (second.length !== 10) failures.push(`${band} ${lab}: second turn dealt ${second.length}`)
        if (repeated.length) failures.push(`${band} ${lab}: repeated ${repeated[0].prompt}`)
      }
    }
    expect(failures.slice(0, 8)).toEqual([])
    expect(failures.length).toBe(0)
  })

  test('three turns in a row stay fresh', () => {
    let answers: SeenAnswer[] = []
    const seen = new Set<string>()
    for (let turn = 1; turn <= 3; turn += 1) {
      const deck = buildRotatingQuest('math', US, 'K-2', answers, 10)
      expect(deck.length).toBe(10)
      for (const question of deck) {
        const prompt = key(question.prompt)
        expect(seen.has(prompt)).toBe(false)
        seen.add(prompt)
      }
      answers = [...answers, ...logged(deck, turn * 100)]
    }
  })

  test('one turn never holds the same prompt twice', () => {
    for (const band of ['K-2', '3-5', '6-8'] as const) {
      const deck = buildRotatingQuest('math', US, band, [], 10)
      expect(new Set(deck.map((question) => key(question.prompt))).size).toBe(deck.length)
    }
  })

  test('the band comes first while it still has new questions', () => {
    const deck = buildRotatingQuest('math', US, 'K-2', [], 10)
    for (const question of deck) expect(QUESTION_BAND[question.id]).toBe('K-2')
  })

  test('an exhausted band still deals ten, and the oldest answers come back', () => {
    // Every K-2 math question has been answered, oldest first.
    const band = labQuestions('math').filter((question) => QUESTION_BAND[question.id] === 'K-2')
    const answers: SeenAnswer[] = band.map((question, index) => ({
      id: question.id,
      questionId: question.id,
      subject: 'math',
      prompt: question.prompt,
      at: index + 1,
    }))
    const oldestPrompts = new Set(seenPrompts(answers, 'math').slice(0, 10))
    const deck = buildRotatingQuest('math', US, 'K-2', answers, 10)
    expect(deck.length).toBe(10)
    for (const question of deck) expect(oldestPrompts.has(key(question.prompt))).toBe(true)
  })

  test('a lab with a short pool still fills the turn from the nearest band', () => {
    const deck = buildRotatingQuest('social', US, 'K-2', [], 10)
    expect(deck.length).toBe(10)
    expect(new Set(deck.map((question) => key(question.prompt))).size).toBe(10)
  })

  test('a skill mission rotates too', () => {
    const first = buildQuest('math', US, 10, [], '3-5')
    const second = buildRotatingQuest('math', US, '3-5', logged(first), 10)
    const firstPrompts = new Set(first.map((question) => key(question.prompt)))
    expect(second.filter((question) => firstPrompts.has(key(question.prompt)))).toEqual([])
  })
})

describe('the answer log is the only rotation memory', () => {
  test('seen prompts are the lab s own, oldest first, and capped', () => {
    const answers: SeenAnswer[] = [
      { id: 'b', subject: 'math', prompt: 'B?', at: 20 },
      { id: 'a', subject: 'math', prompt: 'A?', at: 10 },
      { id: 'r', subject: 'reading', prompt: 'R?', at: 15 },
      { id: 'c', subject: 'math', prompt: 'C?', at: 30 },
    ]
    expect(seenPrompts(answers, 'math')).toEqual(['a?', 'b?', 'c?'])
    expect(seenPrompts(answers, 'math', 2)).toEqual(['b?', 'c?'])
    expect(seenPrompts(answers)).toEqual(['a?', 'r?', 'b?', 'c?'])
    // The id list still reads questionId when the record has one.
    expect(seenIds([{ id: 'row-1', questionId: 'math-q', subject: 'math', at: 1 }], 'math')).toEqual(['math-q'])
  })

  test('a record written before questionId existed still rotates', () => {
    // Older rows carry only a unique row id and the prompt the child saw.
    const first = buildRotatingQuest('math', US, 'K-2', [], 10)
    const oldRecord: SeenAnswer[] = first.map((question, index) => ({
      id: `${question.id}-${(index + 3).toString(36)}zz`,
      subject: question.subject,
      prompt: question.prompt,
      at: index + 1,
    }))
    const second = buildRotatingQuest('math', US, 'K-2', oldRecord, 10)
    const firstPrompts = new Set(first.map((question) => key(question.prompt)))
    expect(second.filter((question) => firstPrompts.has(key(question.prompt)))).toEqual([])
  })

  test('a review round shows a prompt once even when two labs hold it', () => {
    let pair: { first: { id: string; subject: SubjectId }; second: { id: string; subject: SubjectId } } | null = null
    const labs: SubjectId[] = ['math', 'money', 'science', 'engineering', 'reading', 'health']
    for (let left = 0; left < labs.length && !pair; left += 1) {
      for (let right = left + 1; right < labs.length && !pair; right += 1) {
        const byPrompt = new Map(labQuestions(labs[left]).map((question) => [key(question.prompt), question.id]))
        const twin = labQuestions(labs[right]).find((question) => byPrompt.has(key(question.prompt)))
        if (twin) {
          pair = {
            first: { id: byPrompt.get(key(twin.prompt)) as string, subject: labs[left] },
            second: { id: twin.id, subject: labs[right] },
          }
        }
      }
    }
    expect(pair).not.toBeNull()
    const found = pair as NonNullable<typeof pair>
    const deck = buildReviewQuest(
      [
        { ...found.second, at: 20 },
        { ...found.first, at: 10 },
      ],
      US,
      10,
    )
    const prompts = deck.map((question) => key(question.prompt))
    expect(new Set(prompts).size).toBe(prompts.length)
  })
})
