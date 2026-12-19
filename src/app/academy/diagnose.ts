// Diagnosis from the local answer log. No server, no model: every weak spot and
// every plan step is computed from the answers already stored on this device.
//
// A "standard" here is the lab's framework label (recorded with each answer)
// plus the question's own skill family, which is the finest grain the bank
// carries. No per-question standard code is invented.

import { labsForGrade, subjectById, SUBJECTS, type GradeBandId, type SubjectId } from './curriculum'
import { skillKey, skillLabel } from './skills'

/** The part of an answer log entry diagnosis needs. */
export interface DiagnoseInput {
  subject: SubjectId
  /** Framework label saved with the answer, e.g. "US National Standards · Math". */
  standard?: string
  /** Bank family, e.g. "frac". Missing on answers logged before this field existed. */
  family?: string
  correct: boolean
  at?: number
}

export interface SkillSpot {
  subject: SubjectId
  subjectName: string
  /** Merged skill key, also the `focus` value the mission link uses. */
  family: string
  label: string
  /** The standard label recorded with the answers in this spot. */
  standard: string
  attempts: number
  correct: number
  misses: number
  /** Whole-number percentage, 0 when nothing was answered. */
  accuracy: number
  lastAt: number
  /** A ten-question mission dealt from this skill only. */
  href: string
}

export interface PlanStep {
  title: string
  detail: string
  to: string
  cta: string
}

export interface Diagnosis {
  /** Tagged answers the diagnosis could read. */
  answers: number
  /** Weakest first; only skills with at least one wrong answer. */
  spots: SkillSpot[]
  weakest: SkillSpot | null
  /** At most three steps, so the whole plan fits one screen. */
  plan: PlanStep[]
}

const missionFor = (subject: string, family: string) => `/quest/${subject}?focus=${encodeURIComponent(family)}`

/**
 * Rank the weakest skills in a learner's answer log. A spot with two misses
 * outranks a spot with one, and a spot with no evidence is never called weak.
 */
export function diagnose(answers: readonly DiagnoseInput[], band: GradeBandId = '3-5'): Diagnosis {
  const groups = new Map<string, SkillSpot>()
  let tagged = 0

  for (const answer of answers) {
    if (!answer.family) continue
    const family = skillKey(answer.family)
    if (!family) continue
    tagged += 1
    const subject = subjectById(answer.subject)
    const key = `${answer.subject}:${family}`
    const spot =
      groups.get(key) ??
      ({
        subject: answer.subject,
        subjectName: subject?.name ?? answer.subject,
        family,
        label: skillLabel(answer.subject, answer.family),
        standard: answer.standard ?? '',
        attempts: 0,
        correct: 0,
        misses: 0,
        accuracy: 0,
        lastAt: 0,
        href: missionFor(answer.subject, family),
      } satisfies SkillSpot)

    spot.attempts += 1
    if (answer.correct) spot.correct += 1
    else spot.misses += 1
    if (answer.standard) spot.standard = answer.standard
    spot.lastAt = Math.max(spot.lastAt, answer.at ?? 0)
    groups.set(key, spot)
  }

  const spots = [...groups.values()]
    .map((spot) => ({ ...spot, accuracy: Math.round((spot.correct / Math.max(1, spot.attempts)) * 100) }))
    .filter((spot) => spot.misses > 0)
    .sort(
      (a, b) =>
        a.accuracy - b.accuracy ||
        b.misses - a.misses ||
        b.attempts - a.attempts ||
        b.lastAt - a.lastAt,
    )

  // Historical evidence stays visible, but a changed grade band must not
  // recommend labs that the learner can no longer open.
  const openSubjects = new Set(labsForGrade(band).map((subject) => subject.id))
  const currentTagged = answers.filter((answer) => answer.family && skillKey(answer.family) && openSubjects.has(answer.subject)).length
  const plan = buildPlan(spots.filter((spot) => openSubjects.has(spot.subject)), currentTagged, band)

  return { answers: tagged, spots, weakest: spots[0] ?? null, plan }
}

function buildPlan(spots: SkillSpot[], tagged: number, band: GradeBandId): PlanStep[] {
  if (!tagged) {
    const lab = labsForGrade(band)[0] ?? SUBJECTS[0]
    return [
      {
        title: `Run one ten-question mission in ${lab.name}`,
        detail: 'Ten answers are enough log to name the first weak skill. Nothing leaves this device.',
        to: `/quest/${lab.id}`,
        cta: 'Start a mission',
      },
    ]
  }

  if (!spots.length) {
    return [
      {
        title: 'No weak spot in the log yet',
        detail: `${tagged} ${tagged === 1 ? 'answer has' : 'answers have'} no misses behind them. Move up a band or open a lab you have not tried.`,
        to: '/plan',
        cta: 'Open the grade plan',
      },
    ]
  }

  const plan: PlanStep[] = spots.slice(0, 2).map((spot, index) => ({
    title: index === 0 ? `Ten questions on ${spot.label}` : `Then ${spot.label}`,
    detail: `${spot.subjectName} · ${spot.correct}/${spot.attempts} correct so far. The mission starts with this skill.`,
    to: spot.href,
    cta: index === 0 ? 'Start the focused mission' : 'Queue the next one',
  }))

  const third = spots[2]
  if (third) {
    plan.push({
      title: `Finish with ${third.label}`,
      detail: `${third.subjectName} · ${third.correct}/${third.attempts} correct so far.`,
      to: third.href,
      cta: 'Practice this one',
    })
  } else {
    const first = spots[0]
    plan.push({
      title: `Walk the hint ladder on ${first.label}`,
      detail: 'Kip reads your last wrong option, names that mistake, and asks the next question instead of giving the answer.',
      to: `/coach?subject=${first.subject}`,
      cta: 'Open Kip Coach',
    })
  }

  return plan
}
