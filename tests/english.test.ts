// US spelling for every word a family can read.
//
// The app is written for US families, and one British spelling in a prompt, a
// project or a page is a wrong word on screen. The patterns live in
// scripts/british-spellings.json so the page walk in check-english.py tests the
// same list, and a word added here covers both gates.
//
// Deliberate misspellings in a spelling exercise are answer options, not text,
// so only prompts, explanations, answers and written content are scanned.

import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'bun:test'

import { QUESTION_BANK } from '../src/app/academy/bank'
import { GRADE_BANDS, SUBJECTS } from '../src/app/academy/curriculum'
import { BUILD_PROJECTS } from '../src/app/academy/projects'
import { REWARDS } from '../src/app/academy/rewards'
import { BUILD_WORDS } from '../src/app/academy/words'

const patterns = JSON.parse(
  readFileSync(new URL('../scripts/british-spellings.json', import.meta.url), 'utf8'),
) as string[]
const BAD = new RegExp(`\\b(?:${patterns.join('|')})\\b`, 'i')

/** Every string inside a value, so a new project field is scanned for free. */
function strings(value: unknown, found: string[] = []): string[] {
  if (typeof value === 'string') found.push(value)
  else if (Array.isArray(value)) for (const item of value) strings(item, found)
  else if (value && typeof value === 'object') for (const item of Object.values(value)) strings(item, found)
  return found
}

function hits(entries: { where: string; text: string }[]): string[] {
  return entries
    .filter((entry) => BAD.test(entry.text))
    .slice(0, 10)
    .map((entry) => `${entry.where}: ${entry.text.slice(0, 90)}`)
}

describe('US spelling', () => {
  test('the pattern list holds British words, not US ones', () => {
    // A guard on the guard: "practice" or "meters" in the list would fail every
    // page, and a list emptied by accident would pass everything.
    for (const us of ['practice', 'color', 'behavior', 'center', 'meter', 'liter', 'organize', 'specialist', 'specialists']) {
      expect(BAD.test(us)).toBe(false)
    }
    for (const uk of ['practise', 'colour', 'behaviour', 'centre', 'metre', 'litre', 'organise']) {
      expect(BAD.test(uk)).toBe(true)
    }
    expect(patterns.length).toBeGreaterThan(80)
  })

  test('no British spelling in any question', () => {
    const found = hits(
      QUESTION_BANK.flatMap((question) => [
        // In this one family the quoted error is the object of correction;
        // continue checking the actual answer and explanatory copy below.
        { where: `${question.subject} prompt`, text: question.family === 'spell' ? question.prompt.replace(/“[^”]+”/g, 'the example') : question.prompt },
        { where: `${question.subject} answer`, text: question.answer },
        { where: `${question.subject} explanation`, text: question.explanation },
      ]),
    )
    expect(found).toEqual([])
  })

  test('no British spelling in a household project', () => {
    const found = hits(
      BUILD_PROJECTS.flatMap((project) =>
        strings(project).map((text) => ({ where: `project ${project.id}`, text })),
      ),
    )
    expect(found).toEqual([])
  })

  test('no British spelling in the word builder, the labs or the rewards', () => {
    const found = hits([
      ...BUILD_WORDS.map((entry) => ({ where: `word ${entry.word}`, text: `${entry.word} ${entry.clue}` })),
      ...SUBJECTS.map((subject) => ({ where: `lab ${subject.id}`, text: strings(subject).join(' ') })),
      ...GRADE_BANDS.map((band) => ({ where: `band ${band.id}`, text: `${band.label} ${band.note}` })),
      ...REWARDS.flatMap((reward) => strings(reward).map((text) => ({ where: `reward ${reward.id}`, text }))),
    ])
    expect(found).toEqual([])
  })
})
