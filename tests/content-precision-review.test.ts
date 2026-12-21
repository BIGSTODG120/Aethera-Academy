import { expect, test } from 'bun:test'
import { numeric, numericUsd, tidyText } from '../src/app/academy/bank/core'
import { questionBank, bandOf } from '../src/app/academy/bank'
import { seniorFuture } from '../src/app/academy/bank/future-senior'
import type { SubjectId } from '../src/app/academy/bank/core'

test('meaningful input precision is preserved while float noise is removed', () => {
  expect(tidyText('Coefficient 0.012 and length 0.0005.')).toBe('Coefficient 0.012 and length 0.0005.')
  expect(tidyText('Length 0.30000000000000004 m.')).toBe('Length 0.3 m.')
  const q=numeric('review:input','A rail expands 0.012 mm per meter per degree. It is 2 m long and warms by 50 degrees. What is its expansion in mm?',1.2,[1,-1,2],'2 × 0.012 × 50 = 1.2 mm.')
  expect(q.prompt).toContain('0.012')
  expect(q.answer).toBe('1.2')
})

test('rounded currency answers state the requested precision', () => {
  const q=numericUsd('review:currency','Three friends split a $1 cost equally. How much does each pay?',1/3,[1,-.1,.1],'1 ÷ 3 dollars each before rounding.')
  expect(q.answer).toBe('$0.33')
  expect(q.prompt).toMatch(/round|nearest|decimal places|cent/i)
})

test('an incidental round-trip word is not a rounding instruction', () => {
  const q=numeric('review:roundtrip','A round trip covers 1 km in 3 hours. What is its average speed in km/h?',1/3,[1,-.1,.1],'1 ÷ 3 km/h.')
  expect(q.prompt).toMatch(/two decimal places|nearest hundredth/i)
})

test('all 200 senior questions are published in the correct subject and band', () => {
  const published=questionBank()
  for(const subject of ['ai','engineering','trades','construction','logistics'] as SubjectId[]) {
    const rows=seniorFuture(subject)
    expect(rows).toHaveLength(40)
    for(const row of rows) {
      const matches=published.filter(q=>q.subject===subject && q.prompt===row.prompt)
      expect(matches).toHaveLength(1)
      expect(matches[0].answer).toBe(row.answer)
      expect(bandOf(matches[0])).toBe('9-12')
    }
  }
})

test('published question options contain no non-finite numeric values', () => {
  for(const row of questionBank()) for(const text of [row.prompt,row.answer,row.explanation,...row.options]) {
    expect(text).not.toMatch(/\b(?:NaN|Infinity)\b/)
  }
})
