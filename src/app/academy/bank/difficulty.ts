// Grade bands for individual questions. Templates are not hand-tagged, so each
// question gets a difficulty score from its own text: number size, operations,
// fractions and decimals, multi-step wording, advanced vocabulary and passage
// length. Inside each lab the questions are then ranked by that score and cut
// into four equal slices, so every lab supplies every band and the easiest
// slice really is the easiest content the lab has.

export type QuestionBand = 'K-2' | '3-5' | '6-8' | '9-12'

export const QUESTION_BANDS: QuestionBand[] = ['K-2', '3-5', '6-8', '9-12']

export function bandIndex(band: QuestionBand): number {
  return QUESTION_BANDS.indexOf(band)
}

const ADVANCED = /(interest|compound|probability|density|velocity|momentum|resistance|pythagor|ohm|acceleration|pressure|hypotenuse|quadratic|slope|equation|function|exponent|logarithm|ratio|proportion|percentage|tax|discount|invoice|revenue|profit margin|freight|lead time|customs|inspection|blueprint|concrete|load bearing|average speed|\baverage\b|\bmean\b|\bmedian\b|\bspeed\b|\bforce\b|joules?|watts?|newtons?|voltage|circuit|kinetic|potential energy)/

// Hoisted out of the scoring call: this runs on tens of thousands of
// questions, and a literal inside the function is a fresh RegExp each call.
// None of these carry state (no /g), so sharing them is safe.
const NUMBERS = /\d+(?:\.\d+)?/g
const TIMES = /[×x*]/
const DIVIDES = /÷/
const FRACTION = /\d\s*\/\s*\d|[¼½¾]/
const DECIMAL = /\d\.\d/
const PERCENT = /%|\bpercent(age)?\b/
const POWER = /[²³]|\^|\bsquared\b|\bcubed\b|square root/
const RATE = /km\/h|m\/s\b|per hour|per second|how far|how much work|\bnewtons?\b/
const GEOMETRY = /\b(perimeter|area)\b/
const VOLUME = /\bvolume\b/
const MULTI_STEP = /\b(then|after that|altogether|remaining|left over|each|per|in total|how many more|altogether)\b/
const LETTERS = /[a-z]/i

export function difficultyScore(prompt: string, answer: string): number {
  const text = prompt.toLowerCase()
  let biggest = 0
  for (const match of prompt.match(NUMBERS) ?? []) {
    const value = Number(match)
    if (value > biggest) biggest = value
  }
  let score = 0

  // Number size: two-digit arithmetic is not a K-2 question.
  if (biggest > 9) score += 1
  if (biggest > 99) score += 1.5
  if (biggest > 999) score += 1.5
  if (biggest > 9999) score += 1.5

  if (TIMES.test(prompt) && biggest >= 10) score += 1.5 + (String(Math.trunc(biggest)).length - 2) * 0.5
  if (DIVIDES.test(prompt)) score += 1.5 + (String(Math.trunc(biggest)).length - 2) * 0.5
  if (FRACTION.test(prompt)) score += 2
  if (DECIMAL.test(prompt)) score += 2
  if (PERCENT.test(text)) score += 2.5
  if (POWER.test(text)) score += 2.5

  if (RATE.test(text)) score += 2.5
  if (GEOMETRY.test(text)) score += 2.5
  if (VOLUME.test(text)) score += 3
  if (ADVANCED.test(text)) score += 3.5

  if (MULTI_STEP.test(text)) score += 1
  if (prompt.length > 90) score += 1
  if (prompt.length > 160) score += 1.5
  if (prompt.length > 260) score += 1
  if (answer.length > 12) score += 0.5
  if (LETTERS.test(answer) && answer.length > 20) score += 1

  return score
}

/** A content-based band, used alongside the per-lab ranking so a young
 * learner is never handed the easiest slice of a genuinely hard topic. */
export function absoluteBand(score: number): QuestionBand {
  if (score < 1.5) return 'K-2'
  if (score < 3.5) return '3-5'
  if (score < 6) return '6-8'
  return '9-12'
}

/**
 * Rank a whole lab and cut it into four equal difficulty slices. Scores are
 * taken once per item, then sorted: scoring inside the comparator ran the
 * whole difficulty regex battery on every comparison.
 */
export function assignBands<T>(items: T[], scoreOf: (item: T) => number): Map<T, QuestionBand> {
  const ranked = items.map((item) => ({ item, score: scoreOf(item) }))
  // Stable, like the array sort this replaced: equal scores keep their order.
  ranked.sort((left, right) => left.score - right.score)
  const out = new Map<T, QuestionBand>()
  for (let index = 0; index < ranked.length; index += 1) {
    const share = index / Math.max(1, ranked.length)
    const band: QuestionBand = share < 0.25 ? 'K-2' : share < 0.5 ? '3-5' : share < 0.75 ? '6-8' : '9-12'
    out.set(ranked[index].item, band)
  }
  return out
}
