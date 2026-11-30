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

export function difficultyScore(prompt: string, answer: string): number {
  const text = prompt.toLowerCase()
  const numbers = (prompt.match(/\d+(?:\.\d+)?/g) ?? []).map(Number)
  const biggest = numbers.length ? Math.max(...numbers) : 0
  let score = 0

  // Number size: two-digit arithmetic is not a K-2 question.
  if (biggest > 9) score += 1
  if (biggest > 99) score += 1.5
  if (biggest > 999) score += 1.5
  if (biggest > 9999) score += 1.5

  if (/[×x*]/.test(prompt) && biggest >= 10) score += 1.5 + (String(Math.trunc(biggest)).length - 2) * 0.5
  if (/÷/.test(prompt)) score += 1.5 + (String(Math.trunc(biggest)).length - 2) * 0.5
  if (/\d\s*\/\s*\d|[¼½¾]/.test(prompt)) score += 2
  if (/\d\.\d/.test(prompt)) score += 2
  if (/%|\bpercent(age)?\b/.test(text)) score += 2.5
  if (/[²³]|\^|\bsquared\b|\bcubed\b|square root/.test(text)) score += 2.5

  if (/km\/h|m\/s\b|per hour|per second|how far|how much work|\bnewtons?\b/.test(text)) score += 2.5
  if (/\b(perimeter|area)\b/.test(text)) score += 2.5
  if (/\bvolume\b/.test(text)) score += 3
  if (ADVANCED.test(text)) score += 3.5

  if (/\b(then|after that|altogether|remaining|left over|each|per|in total|how many more|altogether)\b/.test(text)) score += 1
  if (prompt.length > 90) score += 1
  if (prompt.length > 160) score += 1.5
  if (prompt.length > 260) score += 1
  if (answer.length > 12) score += 0.5
  if (/[a-z]/i.test(answer) && answer.length > 20) score += 1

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

/** Rank a whole lab and cut it into four equal difficulty slices. */
export function assignBands<T>(items: T[], scoreOf: (item: T) => number): Map<T, QuestionBand> {
  const ranked = [...items].sort((a, b) => scoreOf(a) - scoreOf(b))
  const out = new Map<T, QuestionBand>()
  ranked.forEach((item, index) => {
    const share = index / Math.max(1, ranked.length)
    const band: QuestionBand = share < 0.25 ? 'K-2' : share < 0.5 ? '3-5' : share < 0.75 ? '6-8' : '9-12'
    out.set(item, band)
  })
  return out
}
