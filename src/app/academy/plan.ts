// A twelve-week scope and sequence for a grade band. It is a plan, not a lock:
// every week points at two labs that fit the band, a mission count and a check
// a parent can actually see finished.

import { CORE_SUBJECTS, FUTURE_SUBJECTS, type GradeBandId, type Subject } from './curriculum'

export interface PlanWeek {
  week: number
  phase: 'Explore' | 'Build' | 'Prove'
  core: Subject
  second: Subject
  missions: number
  check: string
}

const gradeRange = (subject: Subject): [number, number] => {
  const [low, high] = subject.grades.split('-').map((part) => (part === 'K' ? 0 : Number(part)))
  return [low, high]
}

export function bandRange(band: GradeBandId): [number, number] {
  const [low, high] = band.split('-').map((part) => (part === 'K' ? 0 : Number(part)))
  return [low, high]
}

export function labsForBand(band: GradeBandId): Subject[] {
  const [low, high] = bandRange(band)
  return [...CORE_SUBJECTS, ...FUTURE_SUBJECTS].filter((subject) => {
    const [start, end] = gradeRange(subject)
    return start <= high && end >= low
  })
}

export function buildGradePlan(band: GradeBandId): PlanWeek[] {
  const [low, high] = bandRange(band)
  const inBand = (subject: Subject) => {
    const [start, end] = gradeRange(subject)
    return start <= high && end >= low
  }
  const core = CORE_SUBJECTS.filter(inBand)
  const future = FUTURE_SUBJECTS.filter(inBand)
  const fallbackCore = core.length ? core : CORE_SUBJECTS
  const fallbackSecond = future.length ? future : fallbackCore

  return Array.from({ length: 12 }, (_, index) => {
    const week = index + 1
    const phase: PlanWeek['phase'] = week <= 4 ? 'Explore' : week <= 8 ? 'Build' : 'Prove'
    const first = fallbackCore[index % fallbackCore.length]
    const candidate = fallbackSecond[(index + 2) % fallbackSecond.length]
    // The check sentence has to describe the pair the card actually shows, so
    // resolve the replacement first and build the sentence from that.
    const second = candidate.id === first.id ? fallbackCore[(index + 1) % fallbackCore.length] : candidate
    const missions = phase === 'Explore' ? 2 : phase === 'Build' ? 3 : 4
    return {
      week,
      phase,
      core: first,
      second,
      missions,
      check: `${missions} missions in ${first.short}${second.id === first.id ? '' : ` and ${second.short}`} at 70% or better`,
    }
  })
}

