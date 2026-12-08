// Band rules live here so the bank and the audit script cannot disagree about
// what a band means. `violationFor` answers "what is wrong with this question
// in this band"; `liftBand` raises a question until its band is defensible.
//
// The rules are deliberately concrete. A kindergartner should never meet
// "18 − 6": K-2 arithmetic stays inside 10, while counting, comparing and
// pattern questions may still use numbers up to 20.

import { QUESTION_BANDS, type QuestionBand } from './difficulty'
import type { BankQuestion } from './core'

const ADVANCED_CONTENT =
  /(interest|compound|probability|density|velocity|momentum|resistance|pythagor|ohm|acceleration|pressure|hypotenuse|quadratic|slope|equation|exponent|logarithm|ratio|proportion|percentage|percent|tax|discount|invoice|revenue|profit|margin|freight|lead time|customs|inspection|blueprint|concrete|load bearing|voltage|circuit|kinetic|potential energy|joules?|watts?|newtons?)/i

const UPPER_BAND_ONLY = /(logarithm|derivative|integral|trigonometric|quadratic formula|compound interest|momentum|ohm'?s law)/i

const TRIVIAL_HIGH = /^\s*(what is|solve|calculate)\s*:?\s*\d{1,2}\s*([+−\-])\s*\d{1,2}\s*\??\s*$/i

// Terms that make a prompt middle-school work even when its numbers are small.
// A K-2 question may name a map, a coin or a magnet; it may not ask a child to
// reason with torque, tariffs or a formula.
const K2_TERMS: Partial<Record<BankQuestion['subject'], RegExp>> = {
  science:
    /newton|joule|watt|volt|ohm|amp(?:ere)?s?\b|density|velocity|momentum|molecule|atom|photosynthesis|ecosystem|organism|formula|equation|circuit|frequency|wavelength/i,
  social:
    /capital|postal|abbreviation|amendment|constitution|latitude|longitude|tariff|import|export|federal|legislat|senator|congress|econom/i,
  debate: /argument|evidence|negotiat|persuad|rebuttal|counterargument|claim|rhetoric|steelman|fallacy/i,
  engineering: /gear|torque|ratio|circuit|voltage|beam|joist|stud|concrete|rebar|tolerance|load-bearing|fabricat|pulley system/i,
  money: /interest|compound|percent|invoice|revenue|profit|margin|salary|wage|invest|loan|credit|debit|insurance|mortgage|tax/i,
}

const FIGURATIVE = /(metaphor|simile|idiom|figurative|infer|theme|author'?s purpose|tone of|passage|paragraph)/i
const TIER2_DEFINITION = /what does\s*[“"']\w+[“"']?\s*mean/i

const ARITHMETIC = /\d\s*[+\-−×x*÷/]\s*\d/
const MEASUREMENT =
  /\b(km|km\/h|m\/s|mph|kg|mg|ml|liters?|litres?|celsius|fahrenheit|°c|newtons?|joules?|watts?|volts?|amps?|ohms?)\b/i

const MULTIPLY_DIVIDE = /[×*÷]|\bx\b/i
const POWERS = /[²³^]|squared|cubed|square root/i
const FRACTIONS = /[¼½¾]|\d\s*\/\s*\d/
const DECIMALS = /\d\.\d/
const ABOVE_EARLY = /perimeter|area|volume|prime|average|mean|median|round|ratio|speed|rate|interest/i

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

export function numbersIn(text: string): number[] {
  return (text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number)
}

function expression(prompt: string): { a: number; op: string; b: number; result: number } | null {
  const match = prompt.match(/(-?\d+(?:\.\d+)?)\s*([+−\-×x*÷/])\s*(-?\d+(?:\.\d+)?)/)
  if (!match) return null
  const a = Number(match[1])
  const op = match[2]
  const b = Number(match[3])
  const result =
    op === '+' ? a + b : op === '−' || op === '-' ? a - b : op === '×' || op === 'x' || op === '*' ? a * b : b === 0 ? NaN : a / b
  return { a, op, b, result }
}

export function violationFor(question: BankQuestion, band: QuestionBand): string | null {
  const prompt = question.prompt
  const text = prompt.toLowerCase()
  const subject = question.subject
  const words = countWords(prompt)
  const numbers = numbersIn(prompt)
  const biggest = numbers.length ? Math.max(...numbers) : 0

  // ------------------------------------------------------------------ K-2
  if (band === 'K-2') {
    if (subject === 'math') {
      if (MULTIPLY_DIVIDE.test(prompt)) return 'K-2 math must not use multiplication or division symbols'
      if (/%|percent/.test(text)) return 'K-2 math must not use percent'
      if (POWERS.test(prompt)) return 'K-2 math must not use powers or roots'
      if (FRACTIONS.test(prompt)) return 'K-2 math must not use fractions or ratios'
      if (DECIMALS.test(prompt)) return 'K-2 math must not use decimals'
      if (ABOVE_EARLY.test(text)) return 'K-2 math must not use a topic above early elementary'
      if (words > 14) return 'K-2 prompt is too long (over 14 words)'

      const sum = expression(prompt)
      if (sum) {
        if (sum.a > 10 || sum.b > 10) return 'K-2 arithmetic must stay within 10'
        if (sum.result > 10 || sum.result < 0) return 'K-2 arithmetic must stay within 10'
        return null
      }
      // Counting and comparing may use teen numbers; arithmetic may not.
      if (biggest > 20) return `K-2 math numbers must stay within 20 (found ${biggest})`
      return null
    }

    if (subject === 'reading') {
      if (TIER2_DEFINITION.test(prompt)) return 'K-2 reading must not ask for a tier-2 definition'
      if (FIGURATIVE.test(text)) return 'K-2 reading must not use figurative-language terms'
      if (words > 18) return 'K-2 reading prompt is too long (over 18 words)'
      return null
    }

    if (subject === 'science' || subject === 'health') {
      if (ARITHMETIC.test(prompt)) return 'K-2 science and health must not pose arithmetic'
      if (MEASUREMENT.test(prompt)) return 'K-2 science and health must not use measurement units'
      if (biggest > 20) return 'K-2 science and health numbers must stay small'
    }

    const advanced = K2_TERMS[subject]
    if (advanced && advanced.test(prompt)) return `K-2 ${subject} uses a term above early elementary`

    // Every other lab: no formulas, no grouped arithmetic, no "how many"
    // story problems. Coin questions are the one place small numbers belong.
    if (subject !== 'health' && subject !== 'music') {
      if (words > 16) return 'K-2 prompt is too long (over 16 words)'
      if (/[=×÷%]/.test(prompt)) return 'K-2 content must not use arithmetic symbols'
      if (subject !== 'money' && /\bper\b|\beach\b|\brows? of\b|\bgroups? of\b/i.test(prompt))
        return 'K-2 content must not pose grouped arithmetic'
      if (
        subject !== 'money' &&
        /\d/.test(prompt) &&
        /\bhow (many|much)\b|\bcost|\btotal\b|\bleft\b|\baltogether\b/i.test(prompt)
      )
        return 'K-2 content must not pose arithmetic'
      if (subject === 'money' && /[×÷%]|\btimes\b|\bcompound\b/i.test(prompt)) return 'K-2 money must not multiply or divide'
      if (subject === 'money' && biggest > 25) return 'K-2 money stays at or below 25 cents'
    }

    if (ADVANCED_CONTENT.test(text)) return 'K-2 content uses a term above early elementary'
    return null
  }

  // ------------------------------------------------------------------ 3-5
  if (band === '3-5') {
    if (/[²³^]|square root|logarithm|quadratic|compound interest|pythagor|momentum/i.test(prompt))
      return '3-5 content uses a concept reserved for higher grades'
    if (subject === 'math' && /%|percent/.test(text)) return '3-5 math must not use percent'
    if (subject === 'math' && biggest > 10_000) return '3-5 math numbers are out of range'
    return null
  }

  // ------------------------------------------------------------------ 6-8
  if (band === '6-8') {
    if (UPPER_BAND_ONLY.test(prompt)) return '6-8 content uses a concept reserved for high school'
    return null
  }

  // ----------------------------------------------------------------- 9-12
  if (subject === 'math' && TRIVIAL_HIGH.test(prompt)) return '9-12 math must not be single-digit arithmetic'
  return null
}

// A band can be too old for a template. Ranking alone cannot fix this: with
// hundreds of state-capital items in the bank, the same question shape still
// sorts into 9-12 and high school gets grade-3 trivia. A ceiling is the highest
// band a template may reach.
interface Ceiling {
  match: RegExp
  ceiling: QuestionBand
  subjects?: BankQuestion['subject'][]
}

const CEILINGS: Ceiling[] = [
  { match: /\bcapital of\b|state capital|postal abbreviation/i, ceiling: '3-5', subjects: ['social'] },
  { match: /how many (beats|breaths)\b/i, ceiling: '6-8', subjects: ['health'] },
  { match: /\bwater\b/i, ceiling: '6-8', subjects: ['health'] },
  { match: /\bsleep\b/i, ceiling: '6-8', subjects: ['health'] },
  { match: /\b(travels|covers|runs|drives|walks)\b.*\b(cm|m|km)\b.*\b(second|minute|hour)/i, ceiling: '6-8', subjects: ['science'] },
  { match: /^what sound does a \w+ make/i, ceiling: 'K-2', subjects: ['science'] },
]

export function bandCeiling(question: BankQuestion): QuestionBand {
  for (const row of CEILINGS) {
    if (row.subjects && !row.subjects.includes(question.subject)) continue
    if (row.match.test(question.prompt)) return row.ceiling
  }
  return '9-12'
}

/**
 * Raise a question until its band is defensible. Questions are never lowered:
 * a question that is fine for K-2 may also be fine higher up, and lowering it
 * would put hard content in front of a younger child.
 */
export function liftBand(question: BankQuestion, start: QuestionBand): QuestionBand {
  let index = QUESTION_BANDS.indexOf(start)
  if (index < 0) index = 1
  while (index < QUESTION_BANDS.length - 1) {
    const band = QUESTION_BANDS[index]
    if (!violationFor(question, band)) break
    index += 1
  }
  return QUESTION_BANDS[index]
}
