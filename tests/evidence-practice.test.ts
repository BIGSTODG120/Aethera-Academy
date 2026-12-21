import { expect, test } from 'bun:test'
import { seniorCyberEvidence, seniorDebateEvidence } from '../src/app/academy/bank/evidence-practice'
import { moneyLiteracy } from '../src/app/academy/bank/money-literacy'
import { bandOf, labQuestions } from '../src/app/academy/bank'
const round = (n: number) => Math.round(n * 100) / 100

test('48 senior cyber examples use the stated denominator and recovery assumptions', () => {
  const rows = seniorCyberEvidence()
  expect(rows).toHaveLength(48)
  for (const row of rows) {
    const numbers = [...row.prompt.matchAll(/\d+(?:\.\d+)?/g)].map((match) => Number(match[0]))
    let expected: number
    if (row.key.includes('-alert:')) expected = 100 * numbers[0] / (numbers[0] + numbers[1])
    else if (row.key.includes('-detection:')) expected = 100 * numbers[0] / (numbers[0] + numbers[1])
    else if (row.key.includes('-rpo:')) expected = numbers[0] - numbers[1]
    else if (row.key.includes('-rto:')) expected = numbers[0] + Math.max(numbers[1], numbers[2])
    else if (row.key.includes('-risk:')) expected = numbers[0] * numbers[1] / 100
    else { expected = Math.ceil(numbers[0] / 2) * numbers[1]; expect(row.prompt).toContain('one system at a time') }
    expect(Number(row.answer), row.prompt).toBe(round(expected))
    const item = labQuestions('cyber').find((q) => q.prompt === row.prompt)!
    expect(item).toBeDefined(); expect(bandOf(item)).toBe('9-12')
  }
})
test('54 argument-evaluation examples distinguish rate, baseline, weight and logical necessity', () => {
  const rows = seniorDebateEvidence()
  expect(rows).toHaveLength(54)
  for (const row of rows) {
    const n = [...row.prompt.matchAll(/\d+(?:\.\d+)?/g)].map((match) => Number(match[0]))
    let expected: number | undefined
    if (row.key.includes('-percentage-points:')) expected = 100 * (n[1] - n[0]) / n[0]
    else if (row.key.includes('-weighted-poll:')) expected = 100 * (n[0] + n[2]) / (n[1] + n[3])
    else if (row.key.includes('-denominator:')) expected = 100 * n[0] / n[1]
    else if (row.key.includes('-weighted-choice:')) expected = n[0] * n[1] - n[2]
    else if (row.key.includes('-axis:')) expected = 100 * (n[1] - n[0]) / n[0]
    else expect(row.answer).toBe('No; the stated rule does not make meeting the budget necessary')
    if (expected !== undefined) expect(Number(row.answer), row.prompt).toBe(round(expected))
    const item = labQuestions('debate').find((q) => q.prompt === row.prompt)!
    expect(item).toBeDefined(); expect(bandOf(item)).toBe('9-12')
  }
})
test('40 senior money examples use supplied hypothetical costs without guarantees', () => {
  const rows = moneyLiteracy()
  expect(rows).toHaveLength(40)
  for (const row of rows) {
    const numbers = [...row.prompt.matchAll(/\$([\d,]+(?:\.\d+)?)/g)].map((match) => Number(match[1].replaceAll(',', '')))
    let expected: number | undefined
    if (row.key.includes('-growth:')) expected = numbers[0] * (1.1 ** 2 - 1.2)
    if (row.key.includes('-reserve:')) expected = numbers[0] / 12 + numbers[1] / 3
    if (row.key.includes('-fees:')) expected = 12 * (numbers[2] - numbers[0]) - numbers[1]
    if (row.key.includes('-loan:')) expected = numbers[0] * .08 + numbers[1]
    if (row.key.includes('-cashflow:')) expected = numbers[0] - numbers[1]
    if (expected !== undefined) expect(Number(row.answer.replace(/[$,]/g, '')), row.prompt).toBe(round(expected))
    const item = labQuestions('money').find((q) => q.prompt === row.prompt)!
    expect(item).toBeDefined(); expect(bandOf(item)).toBe('9-12')
  }
})
