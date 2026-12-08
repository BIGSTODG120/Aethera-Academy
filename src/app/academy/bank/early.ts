// Early elementary math: counting, sums and differences within 20, doubles,
// tens, comparing, shapes, coins, o'clock time and simple one-step stories.
// Every item is hand-banded K-2 so a five-year-old's quest is actually readable.

import { draft, numeric, type Draft } from './core'

const BAND = 'K-2' as const
const SHAPES: [string, number][] = [
  ['triangle', 3],
  ['square', 4],
  ['rectangle', 4],
  ['pentagon', 5],
  ['hexagon', 6],
  ['octagon', 8],
]

export function earlyMath(): Draft[] {
  const out: Draft[] = []

  // Addition within 10. The band rule is firm: K-2 arithmetic stays inside
  // ten, because the band includes kindergarten. Sums to 20 used to be
  // generated here and then ranked up into 3-5 as "1 + 13", which is neither
  // kindergarten work nor grade-4 work.
  for (let a = 1; a <= 9; a += 1) {
    for (let b = 1; b + a <= 10; b += 1) {
      out.push({
        ...numeric(`e-add:${a}:${b}`, `What is ${a} + ${b}?`, a + b, [1, -1, 2], `${a} + ${b} = ${a + b}. Start at ${a} and count on ${b} more.`),
        band: BAND,
      })
    }
  }

  // Subtraction without going below zero, inside ten.
  for (let a = 2; a <= 10; a += 1) {
    for (let b = 1; b < a; b += 1) {
      out.push({
        ...numeric(`e-sub:${a}:${b}`, `What is ${a} − ${b}?`, a - b, [1, -1, 2], `${a} − ${b} = ${a - b}. Start at ${a} and count back ${b}.`),
        band: BAND,
      })
    }
  }

  // Doubles and tens.
  for (let n = 1; n <= 10; n += 1) {
    out.push({ ...numeric(`e-double:${n}`, `What is double ${n}?`, n * 2, [1, -1, 2], `Double ${n} is ${n} + ${n} = ${n * 2}.`), band: BAND })
  }
  // Tens stay inside the band's number range; "how many tens make 70" is
  // grade-1 place value, not something K-2's own rules allow.
  for (let n = 1; n <= 2; n += 1) {
    out.push({ ...numeric(`e-ten:${n}`, `How many tens make ${n * 10}?`, n, [1, -1, 2], `${n} tens make ${n * 10}.`), band: BAND })
  }

  // Comparing numbers.
  for (let a = 0; a <= 20; a += 4) {
    for (let b = 0; b <= 20; b += 5) {
      if (a === b) continue
      const bigger = Math.max(a, b)
      const smaller = Math.min(a, b)
      // Every wrong option must be smaller than the answer, or the question is
      // ambiguous ("which is larger: 0 or 15" with 16 on the list).
      const wrong = [...new Set([smaller, bigger - 1, bigger - 2, bigger - 3])].filter(
        (value) => value !== bigger && value >= 0,
      )
      out.push({
        ...draft(
          `e-cmp:${a}:${b}`,
          `Which number is larger: ${a} or ${b}?`,
          String(bigger),
          wrong.map(String),
          `${bigger} is larger than ${smaller}.`,
        ),
        band: BAND,
      })
    }
  }

  // Ordinal position.
  const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth']
  ORDINALS.forEach((word, index) => {
    out.push({
      ...draft(
        `e-ord:${word}`,
        `A line has five children. Ana is at the front. Which position is Ana in?`,
        'first',
        ['second', 'third', 'fifth'],
        'The front of the line is first.',
      ),
      band: BAND,
    })
    out.push({
      ...draft(
        `e-ordn:${index}`,
        `Which word means position number ${index + 1}?`,
        word,
        ORDINALS.filter((entry) => entry !== word),
        `Position ${index + 1} is ${word}.`,
      ),
      band: BAND,
    })
  })

  // Shape sides.
  for (const [name, sides] of SHAPES) {
    out.push({
      ...numeric(`e-shape:${name}`, `How many sides does a ${name} have?`, sides, [1, -1, 2], `A ${name} has ${sides} sides.`),
      band: BAND,
    })
  }

  // Coins, US.
  const COINS: [string, number][] = [
    ['penny', 1],
    ['nickel', 5],
    ['dime', 10],
    ['quarter', 25],
  ]
  for (const [name, value] of COINS) {
    out.push({ ...numeric(`e-coin:${name}`, `How many cents is a ${name} worth?`, value, [1, -1, 5], `A ${name} is worth ${value} cents.`), band: BAND })
  }
  for (const [name, value] of COINS) {
    out.push({
      ...draft(
        `e-coinn:${name}`,
        `Which coin is worth ${value} cent${value === 1 ? '' : 's'}?`,
        name,
        COINS.filter(([, other]) => other !== value).map(([other]) => other),
        `The ${name} is worth ${value} cents.`,
      ),
      band: BAND,
    })
  }

  // O'clock time.
  for (let hour = 1; hour <= 12; hour += 1) {
    out.push({
      ...draft(
        `e-time:${hour}`,
        `The clock shows ${hour} o'clock. Where is the long minute hand?`,
        'On the 12',
        ['On the 3', 'On the 6', 'On the 9'],
        'At o’clock the minute hand points to 12.',
      ),
      band: BAND,
    })
  }

  // One-step stories with small numbers.
  for (let start = 2; start <= 10; start += 2) {
    for (let more = 1; more <= 5; more += 1) {
      out.push({
        ...numeric(
          `e-story:${start}:${more}`,
          `Ana has ${start} apples. She gets ${more} more. How many apples does she have now?`,
          start + more,
          [1, -1, 2],
          `${start} + ${more} = ${start + more} apples.`,
        ),
        band: BAND,
      })
    }
  }

  // Even and odd within 20.
  for (let n = 1; n <= 20; n += 1) {
    out.push({
      ...draft(`e-parity:${n}`, `Is ${n} even or odd?`, n % 2 === 0 ? 'Even' : 'Odd', ['Even', 'Odd'], `${n} is ${n % 2 === 0 ? 'even' : 'odd'}.`),
      band: BAND,
    })
  }

  return out
}
