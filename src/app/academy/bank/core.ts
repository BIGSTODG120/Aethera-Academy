// Question-bank core: deterministic ids, seeded option shuffling and the
// helpers every subject generator shares. Determinism matters — the same
// Every banked question must exist on every device and every reload.

export type SubjectId =
  | 'math'
  | 'reading'
  | 'science'
  | 'social'
  | 'health'
  | 'money'
  | 'cyber'
  | 'ai'
  | 'engineering'
  | 'trades'
  | 'debate'
  | 'construction'
  | 'logistics'
  | 'music'

export interface Draft {
  /** Unique within a subject: template + parameters. */
  key: string
  prompt: string
  answer: string
  distractors: string[]
  explanation: string
  /** Hand-set grade band. Omit to let difficulty ranking decide. */
  band?: 'K-2' | '3-5' | '6-8' | '9-12'
}

export interface BankQuestion {
  id: string
  subject: SubjectId
  prompt: string
  options: string[]
  answer: string
  explanation: string
  xp: number
  /** Hand-set grade band, when the generator knows its own level. */
  band?: 'K-2' | '3-5' | '6-8' | '9-12'
  /** Template family, e.g. "add" in "add:3:4". */
  family?: string
}

export function hashSeed(text: string): number {
  let hash = 2166136261
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffleWith<T>(items: T[], seed: string): T[] {
  const out = items.slice()
  const random = mulberry32(hashSeed(seed))
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    const swap = out[i]
    out[i] = out[j]
    out[j] = swap
  }
  return out
}

// Generators hand the same module-level pools to thousands of drafts, so the
// de-duplicated copy is kept per pool array rather than rebuilt each time.
const uniquePools = new WeakMap<string[], string[]>()
function uniquePool(pool: string[]): string[] {
  const cached = uniquePools.get(pool)
  if (cached) return cached
  // A Set keeps first-seen order, which is the order the picks rely on.
  const unique = new Set<string>()
  for (const value of pool) {
    if (value.trim().length === 0) continue
    unique.add(value)
  }
  const list = [...unique]
  uniquePools.set(pool, list)
  return list
}

export function pickDistractors(key: string, answer: string, pool: string[], count = 3): string[] {
  const random = mulberry32(hashSeed(key))
  const candidates = uniquePool(pool).filter((value) => value !== answer)
  const chosen: string[] = []
  while (chosen.length < count && candidates.length > 0) {
    const index = Math.floor(random() * candidates.length)
    const [value] = candidates.splice(index, 1)
    if (!chosen.includes(value)) chosen.push(value)
  }
  return chosen
}

export function draft(key: string, prompt: string, answer: string, pool: string[], explanation: string): Draft {
  return { key, prompt, answer, distractors: pickDistractors(key, answer, pool), explanation }
}

const MONEY = new Intl.NumberFormat('en-US')
const CENTS = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
// Money questions reuse a small set of amounts; Intl formatting is costly.
const moneyText = new Map<number, string>()
export const fmt = (value: number) => {
  const rounded = Math.round(value * 100) / 100
  const cached = moneyText.get(rounded)
  if (cached !== undefined) return cached
  // An amount with cents keeps both places: $2.50, not $2.5. Whole dollars stay
  // short, so $25 does not become $25.00 on every money question in the bank.
  const text = Number.isInteger(rounded) ? MONEY.format(rounded) : CENTS.format(rounded)
  moneyText.set(rounded, text)
  return text
}
export const usd = (value: number) => `$${fmt(value)}`

/** Rounds to two decimals so a division never leaks 16 digits. */
export function tidyNumber(value: number): number {
  return Math.round(value * 100) / 100
}

/** Rewrites long decimal runs inside generated copy, e.g. 8.571428571 -> 8.57. */
const LONG_DECIMAL = /-?\d+\.\d{3,}/g
export function tidyText(text: string): string {
  // The pattern needs a decimal point, so most copy needs no scan at all.
  if (!text.includes('.')) return text
  return text.replace(LONG_DECIMAL, (match) => {
    const value = Number(match)
    const rounded = tidyNumber(value)
    // Remove floating-point noise, never alter a meaningful input such as
    // 0.012 while still calculating the key with the unrounded coefficient.
    return Math.abs(value - rounded) < 1e-9 ? String(rounded) : match
  })
}

/** Numeric question with wrong answers built from offsets. */
export function numeric(
  key: string,
  prompt: string,
  answer: number,
  offsets: number[],
  explanation: string,
): Draft {
  if (!Number.isFinite(answer) || offsets.some((offset) => !Number.isFinite(offset))) {
    throw new RangeError(`Non-finite numeric question: ${key}`)
  }
  const unrounded = answer
  answer = tidyNumber(answer)
  prompt = tidyText(prompt)
  explanation = tidyText(explanation)
  if (Math.abs(unrounded - answer) > 1e-9 && !/\bround(?:ed|ing)?\s+(?:to|your|the|off)\b|\bnearest\b|\bdecimal places\b/i.test(prompt)) {
    prompt += ' Round to two decimal places.'
    explanation += ` Rounded to two decimal places, the answer is ${answer}.`
  }
  // At most four short strings: a plain array beats a Set here.
  const seen = [String(answer)]
  const distractors: string[] = []
  for (const offset of offsets) {
    const value = Math.max(0, Math.round(answer + offset))
    const text = String(value)
    if (!seen.includes(text)) {
      seen.push(text)
      distractors.push(text)
    }
    if (distractors.length === 3) break
  }
  let bump = 3
  while (distractors.length < 3) {
    const text = String(Math.round(answer) + bump * 7)
    if (!seen.includes(text)) {
      seen.push(text)
      distractors.push(text)
    }
    bump += 1
  }
  return { key, prompt, answer: String(answer), distractors, explanation }
}

/** Numeric question whose answers are formatted currency. */
export function numericUsd(key: string, prompt: string, answer: number, offsets: number[], explanation: string): Draft {
  const unrounded = answer
  answer = tidyNumber(answer)
  const base = numeric(key, prompt, unrounded, offsets, explanation)
  base.prompt = base.prompt.replace('Round to two decimal places.', 'Round to the nearest cent.')
  const seen = new Set<string>([usd(answer)])
  const distractors: string[] = []
  for (const offset of offsets) {
    const text = usd(Math.max(0, answer + offset))
    if (!seen.has(text)) {
      seen.add(text)
      distractors.push(text)
    }
    if (distractors.length === 3) break
  }
  return { ...base, answer: usd(answer), distractors }
}
