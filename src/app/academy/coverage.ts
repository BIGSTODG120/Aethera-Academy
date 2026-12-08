// What each grade band actually holds, per lab.
//
// Every count here is read from the built bank: a question's band comes from
// its own lab's ranking and the band rules, and its skill is its own family, so
// the curriculum map cannot promise coverage the bank does not have. Nothing is
// typed in by hand and nothing is sampled.

import { bandOf, labQuestions, type SubjectId } from './bank'
import { QUESTION_BANDS, type QuestionBand } from './bank/difficulty'
import { skillKey, skillLabel } from './skills'

export interface SkillCoverage {
  key: string
  label: string
  count: number
}

export interface BandCoverage {
  band: QuestionBand
  count: number
  skills: SkillCoverage[]
}

const cache = new Map<SubjectId, BandCoverage[]>()

function build(subject: SubjectId): BandCoverage[] {
  const tallies = new Map<QuestionBand, Map<string, number>>()
  for (const band of QUESTION_BANDS) tallies.set(band, new Map())

  for (const question of labQuestions(subject)) {
    const tally = tallies.get(bandOf(question))
    if (!tally) continue
    // Generator variants of one skill ("interest" and "x-interest") count as
    // one row, the same way the rest of the app names a skill.
    const key = skillKey(question.family ?? 'mixed')
    tally.set(key, (tally.get(key) ?? 0) + 1)
  }

  return QUESTION_BANDS.map((band) => {
    const tally = tallies.get(band) ?? new Map<string, number>()
    const skills = [...tally.entries()]
      .map(([key, count]) => ({ key, label: skillLabel(subject, key), count }))
      .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label))
    return { band, count: skills.reduce((sum, row) => sum + row.count, 0), skills }
  })
}

/** One lab's coverage for all four bands, built once per session. */
export function coverageFor(subject: SubjectId): BandCoverage[] {
  const cached = cache.get(subject)
  if (cached) return cached
  const built = build(subject)
  cache.set(subject, built)
  return built
}

/** One lab in one band. */
export function bandCoverage(subject: SubjectId, band: QuestionBand): BandCoverage {
  return coverageFor(subject).find((row) => row.band === band) ?? { band, count: 0, skills: [] }
}
