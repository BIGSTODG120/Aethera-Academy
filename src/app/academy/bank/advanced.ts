// High-school math: linear equations, slope, function notation, exponent laws,
// systems, quadratics, probability, statistics, scientific notation and
// compound growth. Hand-banded 9-12 so the top band is real algebra instead of
// the hardest slice of middle-school arithmetic.

import { draft, numeric, type Draft } from './core'

const BAND = '9-12' as const
const clean = (value: number) => Math.round(value * 100) / 100
const fraction = (numerator: number, denominator: number) => {
  const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b))
  const g = gcd(numerator, denominator) || 1
  const n = numerator / g
  const d = denominator / g
  return d === 1 ? String(n) : `${n}/${d}`
}

export function advancedMath(): Draft[] {
  const out: Draft[] = []

  // Linear equations: ax + b = c with an integer solution.
  for (let a = 2; a <= 9; a += 1) {
    for (let x = 1; x <= 12; x += 1) {
      for (const b of [3, 7, 12]) {
        const c = a * x + b
        out.push({
          ...numeric(`a-lin:${a}:${x}:${b}`, `Solve for x: ${a}x + ${b} = ${c}`, x, [1, -1, 2], `Subtract ${b}, then divide by ${a}: x = ${x}.`),
          band: BAND,
        })
      }
    }
  }

  // Slope between two points.
  for (let x1 = 0; x1 <= 6; x1 += 1) {
    for (let x2 = x1 + 1; x2 <= x1 + 5; x2 += 1) {
      for (const m of [1, 2, 3, -1, -2]) {
        const y1 = 2 * x1 + 1
        const y2 = y1 + m * (x2 - x1)
        out.push({
          ...numeric(
            `a-slope:${x1}:${x2}:${m}`,
            `What is the slope of the line through (${x1}, ${y1}) and (${x2}, ${y2})?`,
            m,
            [1, -1, 2],
            `Slope = (${y2} − ${y1}) / (${x2} − ${x1}) = ${m}.`,
          ),
          band: BAND,
        })
      }
    }
  }

  // Function notation with f(x) = ax + b.
  for (let a = 2; a <= 6; a += 1) {
    for (let b = -4; b <= 4; b += 2) {
      for (const x of [-2, -1, 0, 2, 3, 5]) {
        const value = a * x + b
        out.push({
          ...numeric(`a-fn:${a}:${b}:${x}`, `If f(x) = ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}, what is f(${x})?`, value, [1, -1, 2], `f(${x}) = ${a}(${x}) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${value}.`),
          band: BAND,
        })
      }
    }
  }

  // Exponent laws.
  for (let base = 2; base <= 6; base += 1) {
    for (let m = 2; m <= 5; m += 1) {
      for (let n = 1; n < m; n += 1) {
        out.push({
          ...numeric(`a-exp:${base}:${m}:${n}`, `Simplify: ${base}^${m} × ${base}^${n}`, Math.pow(base, m + n), [1, -1, 2], `Add the exponents: ${base}^${m + n}.`),
          band: BAND,
        })
        out.push({
          ...numeric(`a-expq:${base}:${m}:${n}`, `Simplify: ${base}^${m} ÷ ${base}^${n}`, Math.pow(base, m - n), [1, -1, 2], `Subtract the exponents: ${base}^${m - n}.`),
          band: BAND,
        })
      }
    }
  }

  // Systems of two equations with small integer solutions.
  for (let x = 1; x <= 6; x += 1) {
    for (let y = 1; y <= 6; y += 1) {
      const sum = x + y
      const diff = x - y
      out.push({
        ...numeric(`a-sys:${x}:${y}`, `Solve the system: x + y = ${sum} and x − y = ${diff}. What is x?`, x, [1, -1, 2], `Adding the equations gives 2x = ${sum + diff}, so x = ${x}.`),
        band: BAND,
      })
    }
  }

  // Simple factorable quadratics: (x + p)(x + q) = 0, ask for the larger root.
  for (let p = 1; p <= 6; p += 1) {
    for (let q = 1; q <= 6; q += 1) {
      const b = p + q
      const c = p * q
      out.push({
        ...numeric(`a-quad:${p}:${q}`, `Solve x² + ${b}x + ${c} = 0. What is the larger solution?`, Math.max(-p, -q), [1, -1, 2], `Factor: (x + ${p})(x + ${q}) = 0, so x = ${-p} or ${-q}.`),
        band: BAND,
      })
    }
  }

  // Probability from a bag.
  for (let red = 1; red <= 5; red += 1) {
    for (let blue = 1; blue <= 5; blue += 1) {
      const total = red + blue
      out.push({
        ...draft(
          `a-prob:${red}:${blue}`,
          `A bag holds ${red} red and ${blue} blue marbles. What is the probability of drawing red?`,
          fraction(red, total),
          [fraction(blue, total), fraction(red, total + 1), fraction(1, total)],
          `There are ${red} red out of ${total} marbles, so the probability is ${fraction(red, total)}.`,
        ),
        band: BAND,
      })
    }
  }

  // Mean and median of five numbers.
  for (let start = 2; start <= 10; start += 2) {
    const values = [start, start + 2, start + 4, start + 6, start + 8]
    const mean = values.reduce((sum, value) => sum + value, 0) / 5
    out.push({
      ...numeric(`a-mean:${start}`, `What is the mean of ${values.join(', ')}?`, mean, [1, -1, 2], `The total is ${values.reduce((sum, value) => sum + value, 0)}, and 5 values give a mean of ${mean}.`),
      band: BAND,
    })
    out.push({
      ...numeric(`a-median:${start}`, `What is the median of ${[start + 8, start, start + 4, start + 2, start + 6].join(', ')}?`, start + 4, [1, -1, 2], `Ordered, the middle value is ${start + 4}.`),
      band: BAND,
    })
  }

  // Scientific notation.
  for (let mantissa = 1; mantissa <= 9; mantissa += 1) {
    for (const power of [2, 3, 4, 5]) {
      const value = mantissa * Math.pow(10, power)
      out.push({
        ...draft(
          `a-sci:${mantissa}:${power}`,
          `Write ${value.toLocaleString('en-US')} in scientific notation.`,
          `${mantissa} × 10^${power}`,
          [`${mantissa} × 10^${power - 1}`, `${mantissa} × 10^${power + 1}`, `${mantissa + 1} × 10^${power}`],
          `${value.toLocaleString('en-US')} = ${mantissa} × 10^${power}.`,
        ),
        band: BAND,
      })
    }
  }

  // Percent change.
  for (const original of [40, 50, 80, 120, 200]) {
    for (const pct of [10, 20, 25, 50]) {
      const change = clean((original * pct) / 100)
      out.push({
        ...numeric(`a-pctchg:${original}:${pct}`, `A price rises from $${original} to $${original + change}. What is the percent increase?`, pct, [1, -1, 5], `The increase is $${change}, which is ${pct}% of $${original}.`),
        band: BAND,
      })
    }
  }

  // Compound growth, one year at a time (integer results).
  for (const principal of [100, 200, 400, 500]) {
    for (const rate of [10, 20, 25, 50]) {
      const after = clean(principal * (1 + rate / 100) * (1 + rate / 100))
      out.push({
        ...numeric(`a-comp:${principal}:${rate}`, `$${principal} grows ${rate}% a year for 2 years. What is the balance?`, after, [1, -1, rate], `${principal} × ${1 + rate / 100}² = ${after}.`),
        band: BAND,
      })
    }
  }

  // These are useful middle-school skills too; being in this module does not
  // make an elementary mean or one-variable equation high-school material.
  return out.map((q) => ({
    ...q,
    band: /^(a-lin|a-slope|a-exp|a-expq|a-prob|a-mean|a-median|a-sci|a-pctchg):/.test(q.key) ? '6-8' : BAND,
  }))
}
