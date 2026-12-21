// Math: arithmetic, place value, fractions, decimals, percentages, geometry,
// rates, averages, simple interest and order of operations.

import { numeric, numericUsd, usd, type Draft } from './core'

const RANGE = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)

export function buildMath(): Draft[] {
  const out: Draft[] = []

  // Multiplication tables.
  for (const a of RANGE(2, 10)) {
    for (const b of RANGE(2, 15)) {
      const answer = a * b
      out.push(
        numeric(`mul:${a}x${b}`, `What is ${a} × ${b}?`, answer, [a, b, -a, 10], `${a} groups of ${b} make ${answer}.`),
      )
    }
  }

  // Three-digit addition.
  for (const a of [120, 235, 340, 455, 560]) {
    for (const b of [135, 240, 355, 460, 575, 680, 795]) {
      const answer = a + b
      out.push(
        numeric(
          `add:${a}+${b}`,
          `What is ${a} + ${b}?`,
          answer,
          [10, -10, 100, -100],
          `Line up the place values: ${a} + ${b} = ${answer}.`,
        ),
      )
    }
  }

  // Subtraction.
  for (const a of [420, 535, 640, 755, 860, 975, 312, 208]) {
    for (const b of [125, 240, 355, 460]) {
      if (b > a) continue
      const answer = a - b
      out.push(
        numeric(
          `sub:${a}-${b}`,
          `What is ${a} − ${b}?`,
          answer,
          [10, -10, 100, -100],
          `${a} − ${b} = ${answer}. Check by adding: ${answer} + ${b} = ${a}.`,
        ),
      )
    }
  }

  // Percentages of a number.
  for (const percent of [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80]) {
    for (const whole of [20, 40, 50, 60, 80, 100, 120, 140, 160, 180, 200, 240, 250, 300, 360, 400, 500, 600]) {
      if ((percent * whole) % 100 !== 0) continue
      const answer = (percent * whole) / 100
      out.push(
        numeric(
          `pct:${percent}%of${whole}`,
          `What is ${percent}% of ${whole}?`,
          answer,
          [10, -5, 20, -10],
          `${percent}% means ${percent}/100. ${percent}/100 × ${whole} = ${answer}.`,
        ),
      )
    }
  }

  // Fraction of a whole.
  for (const [num, den] of [
    [1, 2],
    [1, 3],
    [2, 3],
    [1, 4],
    [3, 4],
    [1, 5],
    [1, 6],
    [5, 6],
  ]) {
    for (const whole of [12, 18, 24, 30, 36, 42, 48, 54, 60, 72, 84, 90, 108, 120, 144, 180]) {
      if ((whole * num) % den !== 0) continue
      const answer = (whole * num) / den
      out.push(
        numeric(
          `frac:${num}/${den}of${whole}`,
          `What is ${num}/${den} of ${whole}?`,
          answer,
          [den, -num, whole / den, -whole / num],
          `Split ${whole} into ${den} equal parts of ${whole / den}, then take ${num}: ${answer}.`,
        ),
      )
    }
  }

  // Area of a rectangle.
  for (const width of RANGE(3, 22)) {
    for (const height of RANGE(4, 26)) {
      const answer = width * height
      out.push(
        numeric(
          `area:${width}x${height}`,
          `A rectangle is ${width} cm wide and ${height} cm tall. What is its area?`,
          answer,
          [width + height, -width, height, width],
          `Area = width × height = ${width} × ${height} = ${answer} cm².`,
        ),
      )
    }
  }

  // Perimeter of a rectangle.
  for (const width of RANGE(3, 22)) {
    for (const height of RANGE(4, 26)) {
      const answer = 2 * (width + height)
      out.push(
        numeric(
          `perim:${width}x${height}`,
          `A rectangle is ${width} m by ${height} m. What is its perimeter?`,
          answer,
          [width + height, width * height, 2 * height, -2],
          `Perimeter = 2 × (width + height) = 2 × ${width + height} = ${answer} m.`,
        ),
      )
    }
  }

  // Unit rate.
  for (const price of RANGE(2, 7)) {
    for (const items of [3, 4, 5, 6, 7, 8]) {
      const total = price * items
      out.push(
        numeric(
          `unit:${items}for${total}`,
          `${items} notebooks cost $${total}. What does 1 notebook cost?`,
          price,
          [1, -1, items, 2],
          `Divide the total by the count: $${total} ÷ ${items} = $${price} each.`,
        ),
      )
    }
  }

  // Averages.
  for (const base of [10, 20, 30, 40, 50, 60]) {
    for (const step of [1, 2, 3, 4]) {
      for (const low of [1, 3, 5]) {
        const values = [base, base + step, base + step + low]
        const answer = Math.round((values[0] + values[1] + values[2]) / 3)
        if ((values[0] + values[1] + values[2]) % 3 !== 0) continue
        out.push(
          numeric(
            `avg:${values.join(',')}`,
            `What is the average of ${values.join(', ')}?`,
            answer,
            [1, -1, step, 2],
            `Add them: ${values.reduce((a, b) => a + b, 0)}. Divide by 3: ${answer}.`,
          ),
        )
      }
    }
  }

  // Simple interest.
  for (const principal of [100, 200, 250, 400, 500, 600, 800, 1000, 1200, 1500]) {
    for (const rate of [4, 5, 6, 8, 10]) {
      for (const years of [1, 2, 3, 4, 5]) {
        const interest = (principal * rate * years) / 100
        out.push(
          numeric(
            `int:${principal}@${rate}/${years}`,
            `What is the simple interest on $${principal} at ${rate}% per year for ${years} year${years > 1 ? 's' : ''}?`,
            interest,
            [principal, rate, 10, -5],
            `Interest = principal × rate × time = $${principal} × ${rate / 100} × ${years} = $${interest}.`,
          ),
        )
      }
    }
  }

  // Discounts.
  for (const price of [20, 30, 40, 50, 60, 80, 100, 120, 150, 200]) {
    for (const off of [10, 15, 20, 25, 30, 40, 50]) {
      if ((price * off) % 100 !== 0) continue
      const answer = (price * off) / 100
      out.push(
        numeric(
          `disc:${price}@${off}`,
          `A $${price} jacket is ${off}% off. How much do you save?`,
          answer,
          [10, -5, 5, price],
          `${off}% of $${price} = $${answer} saved. You pay $${price - answer}.`,
        ),
      )
    }
  }

  // Speed.
  for (const distance of [60, 90, 120, 150, 180, 210, 240, 270, 300, 360, 420, 480]) {
    for (const time of [2, 3, 4, 5, 6, 7, 8, 10]) {
      const answer = distance / time
      out.push(
        numeric(
          `speed:${distance}/${time}`,
          `A train travels ${distance} km in ${time} hours. What is the average speed? Round to two decimal places.`,
          answer,
          [10, -10, time, distance / 10],
          `Average speed = distance ÷ time = ${distance} ÷ ${time} ≈ ${Math.round(answer * 100) / 100} km/h, rounded to two decimal places.`,
        ),
      )
    }
  }

  // Rounding to the nearest ten and hundred.
  for (const value of [37, 42, 68, 73, 86, 94, 118, 124, 137, 149, 163, 176, 208, 219, 234, 247, 356, 372, 489, 512]) {
    const answer = Math.round(value / 10) * 10
    out.push(
      numeric(`round10:${value}`, `Round ${value} to the nearest ten.`, answer, [10, -10, 100], `${value} is closer to ${answer} than to ${answer + (value > answer ? 10 : -10)}.`),
    )
    const hundred = Math.round(value / 100) * 100
    out.push(
      numeric(`round100:${value}`, `Round ${value} to the nearest hundred.`, hundred, [100, -100, 10], `${value} rounds to ${hundred}.`),
    )
  }

  // Order of operations.
  for (const a of RANGE(2, 10)) {
    for (const b of RANGE(2, 10)) {
      const answer = a + b * 3
      out.push(
        numeric(
          `order:${a}+${b}*3`,
          `What is ${a} + ${b} × 3?`,
          answer,
          [3, -3, a + b, -a],
          `Multiply first: ${b} × 3 = ${b * 3}. Then add ${a}: ${answer}.`,
        ),
      )
    }
  }

  // Decimal addition.
  for (const a of [0.5, 1.25, 2.4, 3.75, 4.6, 5.05, 6.8, 7.15]) {
    for (const b of [0.5, 1.1, 2.25, 3.3, 4.75, 5.2, 0.25, 6.05]) {
      const answer = Math.round((a + b) * 100) / 100
      out.push(
        numeric(
          `dec:${a}+${b}`,
          `What is ${a} + ${b}?`,
          answer,
          [0.1, -0.1, 1, -1],
          `Line up the decimal points: ${a} + ${b} = ${answer}.`,
        ),
      )
    }
  }

  // Same-denominator fraction addition.
  for (const den of [3, 4, 5, 6, 7, 8, 9]) {
    for (const a of RANGE(1, den - 1)) {
      for (const b of RANGE(1, den - a)) {
        const answer = `${a + b}/${den}`
        if (a + b >= den) continue
        out.push({
          key: `fradd:${a}/${den}+${b}/${den}`,
          prompt: `What is ${a}/${den} + ${b}/${den}?`,
          answer,
          distractors: [`${a + b}/${den + den}`, `${a + b + 1}/${den}`, `${Math.max(1, a + b - 1)}/${den}`],
          explanation: `The denominators match, so add the numerators: ${a} + ${b} = ${a + b}. The answer is ${answer}.`,
        })
      }
    }
  }

  // Place value.
  for (const value of [3456, 4082, 5129, 6074, 7238, 8391, 9450, 1267, 2318, 3560]) {
    const digits = String(value).split('').map(Number)
    const hundreds = digits[1]
    out.push(
      numeric(
        `place:${value}`,
        `In the number ${value}, which digit is in the hundreds place?`,
        hundreds,
        [1, -1, 2, 9],
        `${value} has ${digits[0]} thousands, ${digits[1]} hundreds, ${digits[2]} tens and ${digits[3]} ones.`,
      ),
    )
  }

  // Comparing fractions.
  for (const [a, b, c, d] of [
    [1, 2, 2, 3],
    [3, 4, 2, 3],
    [1, 3, 1, 4],
    [5, 8, 3, 4],
    [2, 5, 1, 3],
    [7, 10, 2, 3],
  ]) {
    const left = a / b
    const right = c / d
    const answer = left > right ? `${a}/${b}` : left < right ? `${c}/${d}` : 'They are equal'
    out.push({
      key: `cmp:${a}/${b}:${c}/${d}`,
      prompt: `Which is larger: ${a}/${b} or ${c}/${d}?`,
      answer,
      distractors:
        answer === `${a}/${b}`
          ? [`${c}/${d}`, 'They are equal', 'Neither can be compared']
          : [`${a}/${b}`, 'They are equal', 'Neither can be compared'],
      explanation: `Convert to decimals: ${a}/${b} ≈ ${left.toFixed(2)} and ${c}/${d} ≈ ${right.toFixed(2)}.`,
    })
  }

  // Prime or composite.
  for (const value of [11, 12, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31, 33, 35, 37, 39, 41, 43, 45, 47]) {
    const isPrime = !Array.from({ length: value - 2 }, (_, i) => i + 2).some((n) => value % n === 0)
    out.push({
      key: `prime:${value}`,
      prompt: `Is ${value} prime or composite?`,
      answer: isPrime ? 'Prime' : 'Composite',
      distractors: isPrime ? ['Composite', 'Neither', 'Both'] : ['Prime', 'Neither', 'Both'],
      explanation: isPrime
        ? `${value} has exactly two factors: 1 and ${value}.`
        : `${value} has more than two factors, so it is composite.`,
    })
  }

  // Even and odd.
  for (const value of RANGE(101, 130)) {
    out.push({
      key: `parity:${value}`,
      prompt: `Is ${value} even or odd?`,
      answer: value % 2 === 0 ? 'Even' : 'Odd',
      distractors: value % 2 === 0 ? ['Odd', 'Neither', 'Both'] : ['Even', 'Neither', 'Both'],
      explanation: `A number is even when it ends in 0, 2, 4, 6 or 8. ${value} ends in ${value % 10}.`,
    })
  }

  // Two-digit multiplication.
  for (const a of RANGE(11, 18)) {
    for (const b of RANGE(11, 18)) {
      const answer = a * b
      out.push(
        numeric(`mul2:${a}x${b}`, `What is ${a} × ${b}?`, answer, [a, b, -a, 100], `${a} × ${b} = ${answer}.`),
      )
    }
  }

  // Division with whole-number answers.
  for (const divisor of RANGE(2, 20)) {
    for (const quotient of RANGE(2, 20)) {
      const dividend = divisor * quotient
      out.push(
        numeric(
          `div:${dividend}/${divisor}`,
          `What is ${dividend} ÷ ${divisor}?`,
          quotient,
          [1, -1, divisor, 2],
          `${divisor} × ${quotient} = ${dividend}, so ${dividend} ÷ ${divisor} = ${quotient}.`,
        ),
      )
    }
  }

  // Squares.
  for (const n of RANGE(2, 40)) {
    out.push(numeric(`sq:${n}`, `What is ${n}²?`, n * n, [n, -n, 2 * n, 10], `${n}² means ${n} × ${n} = ${n * n}.`))
  }

  // Volume of a box.
  for (const length of [2, 3, 4, 5, 6, 7, 8]) {
    for (const width of [2, 3, 4, 5, 6, 7]) {
      for (const height of [2, 3, 4, 5, 6, 7]) {
        const answer = length * width * height
        if (answer > 600) continue
        out.push(
          numeric(
            `vol:${length}x${width}x${height}`,
            `A box is ${length} cm long, ${width} cm wide and ${height} cm tall. What is its volume?`,
            answer,
            [length + width + height, -length, width, 10],
            `Volume = length × width × height = ${length} × ${width} × ${height} = ${answer} cm³.`,
          ),
        )
      }
    }
  }

  // Triangle area.
  for (const base of [4, 6, 8, 10, 12, 14, 16, 20]) {
    for (const height of [3, 5, 7, 9]) {
      const answer = (base * height) / 2
      out.push(
        numeric(
          `tri:${base}x${height}`,
          `A triangle has a base of ${base} cm and a height of ${height} cm. What is its area?`,
          answer,
          [base * height, -base, base, 5],
          `Area = ½ × base × height = ½ × ${base} × ${height} = ${answer} cm².`,
        ),
      )
    }
  }

  // Time conversion.
  for (const minutes of [30, 45, 60, 75, 90, 105, 120, 135, 150, 180, 210, 240]) {
    out.push(
      numeric(
        `min:${minutes}`,
        `How many hours is ${minutes} minutes?`,
        Math.round((minutes / 60) * 100) / 100,
        [1, -0.5, 10, 0.25],
        `There are 60 minutes in an hour, so ${minutes} ÷ 60 = ${Math.round((minutes / 60) * 100) / 100} hours.`,
      ),
    )
  }

  // Money totals.
  for (const a of [1.25, 2.5, 3.75, 4.2, 5.1, 6.4, 7.85, 8.3]) {
    for (const b of [0.75, 1.5, 2.25, 3.1]) {
      const answer = Math.round((a + b) * 100) / 100
      out.push(
        numericUsd(
          `money:${a}+${b}`,
          `You buy a snack for ${usd(a)} and a drink for ${usd(b)}. What is the total?`,
          answer,
          [0.1, -0.1, 1, -0.5],
          `Add carefully: ${usd(a)} + ${usd(b)} = ${usd(answer)}.`,
        ),
      )
    }
  }

  // Multi-step multiplication word problems.
  for (const boxes of [3, 4, 5, 6, 7, 8]) {
    for (const perBox of [6, 8, 9, 12, 15, 18, 20]) {
      const total = boxes * perBox
      out.push(
        numeric(
          `multi:${boxes}x${perBox}`,
          `A store has ${boxes} boxes with ${perBox} pencils in each box. How many pencils are there?`,
          total,
          [boxes + perBox, -perBox, 10, boxes],
          `${boxes} boxes × ${perBox} pencils = ${total} pencils.`,
        ),
      )
    }
  }

  // Number patterns.
  for (const start of [1, 2, 3, 5, 7, 10, 12, 15]) {
    for (const step of [2, 3, 4, 5, 6, 7, 8, 9, 11, 12]) {
      const values = [start, start + step, start + step * 2, start + step * 3]
      out.push(
        numeric(
          `pattern:${start}+${step}`,
          `What number comes next: ${values.join(', ')}, ___?`,
          start + step * 4,
          [step, -step, 2 * step, 1],
          `Each number grows by ${step}. ${values[3]} + ${step} = ${start + step * 4}.`,
        ),
      )
    }
  }

  // Ratios.
  for (const a of [1, 2, 3, 4, 5]) {
    for (const b of [2, 3, 4, 5, 6]) {
      if (a === b) continue
      const multiplier = a + b
      out.push(
        numeric(
          `ratio:${a}:${b}x${multiplier}`,
          `The ratio of cats to dogs is ${a} to ${b}. If there are ${a * multiplier} cats, how many dogs are there?`,
          b * multiplier,
          [multiplier, -multiplier, a * multiplier, 2],
          `Each part is ${multiplier}. ${b} parts × ${multiplier} = ${b * multiplier} dogs.`,
        ),
      )
    }
  }

  return out.map((q) => ({
    ...q,
    band: /^(pct|int|disc|speed|sq|tri|ratio):/.test(q.key) ? '6-8' : '3-5',
  }))
}
