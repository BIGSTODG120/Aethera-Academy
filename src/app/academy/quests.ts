// Quest assembly: dealing a mission, a focused mission and a review round out
// of the question bank. It lives apart from `curriculum.ts` so a page that only
// needs the subjects, ranks and band names (Home, the shell) does not pull the
// whole bank into the bundle it loads.

import { drawQuestions, labQuestions, QUESTION_BAND, QUESTION_BANK } from './bank'
import type { BankQuestion } from './bank/core'
import { shuffleWith } from './bank/core'
import { bandIndex } from './bank/difficulty'
import {
  QUEST_LENGTH,
  SUBJECTS,
  subjectById,
  type GradeBandId,
  type Question,
  type StandardRef,
  type Subject,
  type SubjectId,
} from './curriculum'
import { skillKey } from './skills'

function labelFor(subject: Subject, standard: StandardRef): string {
  // Show the framework this lab is mapped to. No invented standard codes: a
  // label is a map, not a fake citation.
  return `${standard.framework} · ${subject.label}`
}

export function buildQuest(
  subjectId: SubjectId,
  standard: StandardRef,
  count = QUEST_LENGTH,
  exclude: string[] = [],
  band?: GradeBandId,
): Question[] {
  const subject = subjectById(subjectId) ?? SUBJECTS[0]
  const label = labelFor(subject, standard)
  return drawQuestions(subjectId, count, Date.now(), exclude, band).map((question) => ({ ...question, standardLabel: label }))
}

/**
 * A mission dealt from one skill family, in the learner's band first, then
 * topped up from the rest of the lab when that family is short. The
 * trouble-spot links use this, so "practice this" really is a mission on it.
 */
export function buildFocusedQuest(
  subjectId: SubjectId,
  standard: StandardRef,
  family: string,
  count = QUEST_LENGTH,
  band?: GradeBandId,
): Question[] {
  const subject = subjectById(subjectId) ?? SUBJECTS[0]
  const label = labelFor(subject, standard)
  const wanted = skillKey(family)
  const pool = QUESTION_BANK.filter(
    (question) => question.subject === subjectId && question.family && skillKey(question.family) === wanted,
  )
  if (!pool.length) return buildQuest(subjectId, standard, count, [], band)

  // Shuffle inside each group, never across them: the learner's band stays
  // first, and a short pool reaches only as far as the nearest band.
  const target = band ? bandIndex(band) : null
  const inBand = target === null ? [] : pool.filter((question) => QUESTION_BAND[question.id] === band)
  const rest = target === null ? pool : pool.filter((question) => !inBand.includes(question))
  const seed = `focus:${subjectId}:${wanted}:${Date.now()}`
  const ordered = [...shuffleWith(inBand, `${seed}:band`)]
  const rows = new Map<number, BankQuestion[]>()
  for (const item of rest) {
    const distance = target === null ? 0 : Math.abs(bandIndex(QUESTION_BAND[item.id] ?? '3-5') - target)
    rows.set(distance, [...(rows.get(distance) ?? []), item])
  }
  for (const distance of [...rows.keys()].sort((a, b) => a - b)) {
    ordered.push(...shuffleWith(rows.get(distance) ?? [], `${seed}:${distance}`))
  }

  // The mission is on this skill, so every card may share its shape: variety
  // comes from the numbers. Duplicate prompts are the only thing skipped.
  const deck: BankQuestion[] = []
  const prompts = new Set<string>()
  for (const item of ordered) {
    if (deck.length >= count) break
    const key = item.prompt.toLowerCase()
    if (prompts.has(key)) continue
    prompts.add(key)
    deck.push(item)
  }
  if (deck.length < count) {
    deck.push(...drawQuestions(subjectId, count - deck.length, Date.now(), deck.map((item) => item.id), band))
  }
  return deck.map((question) => ({ ...question, standardLabel: label }))
}

/**
 * A review round dealt from the misses themselves: up to `count` cards, mixed
 * across the labs they came from and newest first inside each lab. Each card
 * keeps its own lab's label, and a miss whose id no longer exists in the bank
 * is skipped rather than replaced — a review never shows a question nobody
 * missed.
 */
export function buildReviewQuest(
  misses: { id: string; subject: SubjectId; at: number }[],
  standard: StandardRef,
  count = QUEST_LENGTH,
): Question[] {
  const newest = [...misses].sort((a, b) => b.at - a.at)
  const wanted = new Set(newest.map((entry) => entry.id))
  // A miss lives in its own lab's pool, so read the pool. The assembled bank
  // keeps one copy of a prompt two labs both teach, and reading only the bank
  // dropped the other lab's miss from the review round without a word.
  const found = new Map<string, BankQuestion>()
  for (const subject of new Set(newest.map((entry) => entry.subject))) {
    for (const question of labQuestions(subject)) {
      if (wanted.has(question.id)) found.set(question.id, question)
    }
  }

  const groups = new Map<SubjectId, Question[]>()
  const seen = new Set<string>()
  for (const miss of newest) {
    const question = found.get(miss.id)
    if (!question || seen.has(question.id)) continue
    seen.add(question.id)
    const lab = subjectById(question.subject) ?? SUBJECTS[0]
    const group = groups.get(question.subject) ?? []
    group.push({ ...question, standardLabel: labelFor(lab, standard) })
    groups.set(question.subject, group)
  }

  // Round-robin across labs, so a queue that is mostly math still opens with
  // the other labs the learner missed rather than ten math cards in a row.
  const deck: Question[] = []
  for (let round = 0; deck.length < count; round += 1) {
    let took = false
    for (const cards of groups.values()) {
      const card = cards[round]
      if (!card) continue
      deck.push(card)
      took = true
      if (deck.length >= count) break
    }
    if (!took) break
  }
  return deck
}
