import { describe, expect, test } from 'bun:test'

import {
  BANK_SIZE,
  QUESTION_BAND,
  QUESTION_BANK,
  SUBJECT_IDS,
  drawQuestions,
  labQuestions,
  questionBank,
} from '../src/app/academy/bank'
import type { QuestionBand } from '../src/app/academy/bank/difficulty'
import { GRADE_BANDS, SUBJECTS, labsForGrade, subjectOpensFor, type SubjectId } from '../src/app/academy/curriculum'
import { buildReviewQuest } from '../src/app/academy/quests'
import { getStandard } from '../src/app/academy/standards'

// A headless play-through of every age band: for each lab a child can open at
// that band, deal a full ten-question mission and check every card the way the
// interface does. This is not a browser test; it walks the same data the UI
// renders, across every question in the bank.

const US = getStandard('US')
const BANDS: QuestionBand[] = ['K-2', '3-5', '6-8', '9-12']

const MISSING = /\b(?:undefined|NaN|\[object Object\])\b/

function broken(question: (typeof QUESTION_BANK)[number]): string | null {
  if (!question.prompt.trim()) return 'empty prompt'
  if (!question.explanation.trim()) return 'empty explanation'
  if (!question.answer.trim()) return 'empty answer'
  if (question.options.length !== 4) return `has ${question.options.length} options`
  if (new Set(question.options.map((option) => option.trim().toLowerCase())).size !== 4) return 'duplicate options'
  if (!question.options.includes(question.answer)) return 'answer is not an option'
  if (MISSING.test(`${question.prompt} ${question.answer} ${question.explanation}`)) return 'placeholder text'
  return null
}

describe('the bank itself', () => {
  test('the published size is every distinct prompt the fourteen labs hold', () => {
    // The headline number is a constant, so this is what keeps it honest: it is
    // recomputed from the pools, not trusted.
    const prompts = new Set<string>()
    for (const id of SUBJECT_IDS) {
      for (const question of labQuestions(id)) prompts.add(question.prompt.toLowerCase().replace(/\s+/g, ' ').trim())
    }
    const bank = questionBank()
    expect(BANK_SIZE).toBe(prompts.size)
    expect(bank.length).toBe(BANK_SIZE)
    expect(new Set(bank.map((question) => question.id)).size).toBe(BANK_SIZE)
  })

  test('every question a lab can deal is in the bank, by id or by prompt', () => {
    // A bank that stops before a lab's last question hands out cards it cannot
    // find again. This was the 20,000 cap: 2,096 math questions were dealt but
    // absent from the bank, so review and session restore lost them.
    const bank = questionBank()
    const ids = new Set(bank.map((question) => question.id))
    const prompts = new Set(bank.map((question) => question.prompt.toLowerCase().replace(/\s+/g, ' ').trim()))
    const lost: string[] = []
    for (const id of SUBJECT_IDS) {
      for (const question of labQuestions(id)) {
        const key = question.prompt.toLowerCase().replace(/\s+/g, ' ').trim()
        if (!ids.has(question.id) && !prompts.has(key)) lost.push(`${id}: ${question.prompt}`)
      }
    }
    expect(lost.slice(0, 5)).toEqual([])
    expect(lost.length).toBe(0)
  })

  test('a miss on a prompt the bank keeps once is still reviewable', () => {
    // Money and math both teach simple interest, so the bank keeps one copy.
    // A miss on the other lab's copy must still come back as a review card.
    const bankIds = new Set(QUESTION_BANK.map((question) => question.id))
    let miss: { id: string; subject: SubjectId } | null = null
    for (const id of SUBJECT_IDS) {
      for (const question of labQuestions(id)) {
        if (!bankIds.has(question.id)) {
          miss = { id: question.id, subject: id }
          break
        }
      }
      if (miss) break
    }
    expect(miss).not.toBeNull()
    const deck = buildReviewQuest([{ ...(miss as { id: string; subject: SubjectId }), at: 1 }], US, 10)
    expect(deck.map((card) => card.id)).toContain((miss as { id: string }).id)
  })

  test('the lazy array behaves like the array it replaced', () => {
    expect(QUESTION_BANK.length).toBe(BANK_SIZE)
    expect(QUESTION_BANK.filter((question) => question.subject === 'math').length).toBeGreaterThan(0)
    expect([...QUESTION_BANK].length).toBe(BANK_SIZE)
  })
})

describe('every age band, every lab', () => {
  for (const band of BANDS) {
    test(`${band} deals a complete, in-band mission in every lab it opens`, () => {
      const labs = labsForGrade(band)
      expect(labs.length).toBeGreaterThan(0)
      const failures: string[] = []
      for (const lab of labs) {
        const deck = drawQuestions(lab.id, 10, 20261202, [], band)
        if (deck.length !== 10) failures.push(`${lab.id}: only ${deck.length} questions`)
        if (new Set(deck.map((item) => item.id)).size !== deck.length) failures.push(`${lab.id}: repeated question`)
        for (const question of deck) {
          if (QUESTION_BAND[question.id] !== band) failures.push(`${lab.id}: off-band ${QUESTION_BAND[question.id]} — ${question.prompt}`)
          const problem = broken(question)
          if (problem) failures.push(`${lab.id}: ${problem} — ${question.prompt}`)
        }
      }
      expect(failures.slice(0, 8)).toEqual([])
      expect(failures.length).toBe(0)
    })
  }

  test('kindergarten opens science, social studies, engineering, money and communication', () => {
    const labs = labsForGrade('K-2').map((lab) => lab.id)
    for (const id of ['science', 'social', 'engineering', 'money', 'debate'] as const) {
      expect(labs).toContain(id)
    }
  })

  test('labs that stay closed before grade 3 carry no K-2 label', () => {
    const closed = SUBJECTS.filter((subject) => !subjectOpensFor(subject, 'K-2')).map((subject) => subject.id)
    const leaks = QUESTION_BANK.filter((question) => closed.includes(question.subject) && QUESTION_BAND[question.id] === 'K-2')
    expect(leaks.slice(0, 8).map((question) => `${question.subject}: ${question.prompt}`)).toEqual([])
    expect(leaks.length).toBe(0)
  })

  test('the whole bank is structurally playable', () => {
    const failures = QUESTION_BANK.map((question) => ({ question, problem: broken(question) })).filter(
      (entry) => entry.problem,
    )
    expect(failures.slice(0, 8).map((entry) => `${entry.question.subject}: ${entry.problem} — ${entry.question.prompt}`)).toEqual(
      [],
    )
    expect(failures.length).toBe(0)
  })

  test('no US spelling slips in a prompt or explanation', () => {
    // Misspelled words that exist only as answer options (the spelling lab) are
    // not scanned: they are the exercise, not an error.
    const BAD =
      /practise|colour|behaviour|organis(?:e|ed|ing|ation)|realis(?:e|ed|ing)|centre|programme|defence|licence|towards|whilst|learnt|spelt|favourite|\bgrey\b|recieve|seperate|definately|occured|\bteh\b|\bwich\b|thier|accomodate|neccessary|enviroment|begining|calender|concious|embarass|existance|familar|foriegn|goverment|harrass|independant|maintainance|noticable|occassion|persistant|publically|recomend|refered|succesful|tommorow|untill|wierd|\ba (?:email|apple|hour|idea|answer|example|orange|elephant|umbrella)\b|\ban (?:user|university|european)\b/i
    const hits = QUESTION_BANK.filter((question) => BAD.test(question.prompt) || BAD.test(question.explanation))
    expect(hits.slice(0, 8).map((question) => `${question.subject}: ${question.prompt}`)).toEqual([])
    expect(hits.length).toBe(0)
  })

  test('math answers are arithmetically true', () => {
    for (const question of QUESTION_BANK) {
      if (question.subject !== 'math') continue
      const match = question.prompt.match(/(-?\d+(?:\.\d+)?)\s*([+−\-×x*÷/])\s*(-?\d+(?:\.\d+)?)\s*=\s*\?/)
      if (!match) continue
      const a = Number(match[1])
      const b = Number(match[3])
      const op = match[2]
      const result =
        op === '+' ? a + b : op === '−' || op === '-' ? a - b : op === '×' || op === 'x' || op === '*' ? a * b : b === 0 ? NaN : a / b
      expect(Number(question.answer)).toBeCloseTo(result, 5)
    }
  })

  test('grade bands are ordered from youngest to oldest', () => {
    expect(GRADE_BANDS.map((band) => band.id)).toEqual(BANDS)
  })
})
