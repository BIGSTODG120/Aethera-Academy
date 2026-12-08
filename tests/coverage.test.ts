import { describe, expect, test } from 'bun:test'

import { labQuestions } from '../src/app/academy/bank'
import { QUESTION_BANDS } from '../src/app/academy/bank/difficulty'
import { coverageFor } from '../src/app/academy/coverage'
import { COVERAGE_TABLE } from '../src/app/academy/coverage-table'
import { labsForGrade, SUBJECTS, type GradeBandId } from '../src/app/academy/curriculum'

// The curriculum map promises that what it shows is what the bank holds. These
// tests are that promise: the map is measured against the pools, not trusted.

describe('curriculum map', () => {
  // The map paints from a table generated at build time, so it can be fast
  // without being a guess. This is the gate: if the bank moves and the table is
  // not regenerated, the numbers on the page would be wrong, and this fails.
  test('the table the map reads is the bank the missions draw on', () => {
    for (const subject of SUBJECTS) {
      expect(COVERAGE_TABLE[subject.id]).toEqual(coverageFor(subject.id))
    }
  })

  test('every band total is exactly the sum of its skills', () => {
    for (const subject of SUBJECTS) {
      for (const row of coverageFor(subject.id)) {
        const sum = row.skills.reduce((total, skill) => total + skill.count, 0)
        expect({ lab: subject.id, band: row.band, sum }).toEqual({ lab: subject.id, band: row.band, sum: row.count })
      }
    }
  })

  test('the four bands account for every question in the lab', () => {
    for (const subject of SUBJECTS) {
      const mapped = coverageFor(subject.id).reduce((sum, row) => sum + row.count, 0)
      expect({ lab: subject.id, mapped }).toEqual({ lab: subject.id, mapped: labQuestions(subject.id).length })
    }
  })

  test('a lab the map offers in a band has at least a mission of questions there', () => {
    const thin: string[] = []
    for (const band of QUESTION_BANDS) {
      for (const lab of labsForGrade(band as GradeBandId)) {
        const row = coverageFor(lab.id).find((entry) => entry.band === band)
        if (!row || row.count < 40) thin.push(`${lab.id} ${band}: ${row?.count ?? 0}`)
        if (!row || row.skills.length === 0) thin.push(`${lab.id} ${band}: no skills named`)
      }
    }
    expect(thin).toEqual([])
  })

  test('K-2 names the skills it teaches instead of one bucket', () => {
    const k2 = (id: string) => coverageFor(id as never).find((row) => row.band === 'K-2')!
    expect(k2('math').skills.length).toBeGreaterThanOrEqual(20)
    expect(k2('science').skills.length).toBeGreaterThanOrEqual(18)
    expect(k2('social').skills.length).toBeGreaterThanOrEqual(14)
    // Every named skill must carry its own questions, or the map is a promise
    // with no bank behind it.
    for (const row of coverageFor('math')) {
      for (const skill of row.skills) expect(skill.count).toBeGreaterThan(0)
    }
  })
})
