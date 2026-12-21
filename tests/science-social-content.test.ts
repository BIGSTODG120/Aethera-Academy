import { expect, test } from 'bun:test'
import { buildScience } from '../src/app/academy/bank/science'
import { buildSocial } from '../src/app/academy/bank/social'
import { earlyScience, earlySocial } from '../src/app/academy/bank/early-labs'
import { k2ScienceMore } from '../src/app/academy/bank/k2-science-more'
import { k2SocialMore } from '../src/app/academy/bank/k2-social-more'
import { socialEvidence } from '../src/app/academy/bank/social-evidence'

// These oracles are intentionally independent of the generator's answer values.
// They check formulas and curated facts, not just whether an answer is an option.
const science = buildScience()
const social = buildSocial()
const round = (n: number) => Math.round(n * 100) / 100

test('independently recalculate every parameterized core science family', () => {
  let checked = 0
  for (const q of science) {
    const [family, data, extra] = q.key.split(':')
    const [a, b] = (data ?? '').split(/[x/]/).map(Number)
    let expected: number | undefined
    switch (family) {
      case 'spd': case 'den': case 'plant': case 'power': case 'press': case 'acc': case 'time': expected = a / b; break
      case 'dist': case 'force': case 'work': case 'ohm': case 'heart': case 'mom': case 'wave': case 'cal': expected = a * b; break
      case 'c2f': expected = a * 1.8 + 32; break
      case 'f2c': expected = Math.round((a - 32) / 1.8); expect(q.prompt).toContain('nearest whole degree'); break
      case 'conv': {
        const factor: Record<string, number> = { meters: 100, kilometers: 1000, kilograms: 1000, liters: 1000, hours: 60, minutes: 60 }
        expected = Number(extra) * factor[data]; break
      }
      case 'avg4': { const values = data.split(',').map(Number); expected = values.reduce((x, y) => x + y, 0) / values.length; break }
      case 'kg': expected = a * 2.2; break
      case 'moon': expected = a * 29.5; break
      case 'pop': expected = a * 2 ** b; break
      case 'conc': expected = a * 100 / b; expect(q.prompt).toContain('mL of solution'); break
      case 'tempdiff': case 'disp': expected = Number(extra) - a; break
      case 'avgspeed': expected = (a + Number(extra)) / 2; expect(q.prompt).toContain('same time'); break
      case 'circ': expected = 6.28 * a; break
    }
    if (expected === undefined) continue
    expect(Number(q.answer), q.key).toBe(round(expected))
    checked++
  }
  expect(checked).toBeGreaterThan(1000)
})

// Reference set is kept outside source data; a changed generator cannot change
// the expected capital or abbreviation in this test automatically.
const capitals = `Alabama|AL|Montgomery
Alaska|AK|Juneau
Arizona|AZ|Phoenix
Arkansas|AR|Little Rock
California|CA|Sacramento
Colorado|CO|Denver
Connecticut|CT|Hartford
Delaware|DE|Dover
Florida|FL|Tallahassee
Georgia|GA|Atlanta
Hawaii|HI|Honolulu
Idaho|ID|Boise
Illinois|IL|Springfield
Indiana|IN|Indianapolis
Iowa|IA|Des Moines
Kansas|KS|Topeka
Kentucky|KY|Frankfort
Louisiana|LA|Baton Rouge
Maine|ME|Augusta
Maryland|MD|Annapolis
Massachusetts|MA|Boston
Michigan|MI|Lansing
Minnesota|MN|Saint Paul
Mississippi|MS|Jackson
Missouri|MO|Jefferson City
Montana|MT|Helena
Nebraska|NE|Lincoln
Nevada|NV|Carson City
New Hampshire|NH|Concord
New Jersey|NJ|Trenton
New Mexico|NM|Santa Fe
New York|NY|Albany
North Carolina|NC|Raleigh
North Dakota|ND|Bismarck
Ohio|OH|Columbus
Oklahoma|OK|Oklahoma City
Oregon|OR|Salem
Pennsylvania|PA|Harrisburg
Rhode Island|RI|Providence
South Carolina|SC|Columbia
South Dakota|SD|Pierre
Tennessee|TN|Nashville
Texas|TX|Austin
Utah|UT|Salt Lake City
Vermont|VT|Montpelier
Virginia|VA|Richmond
Washington|WA|Olympia
West Virginia|WV|Charleston
Wisconsin|WI|Madison
Wyoming|WY|Cheyenne`.split('\n').map((r) => r.split('|'))

test('150 state geography facts match independent reference values', () => {
  expect(capitals).toHaveLength(50)
  for (const [state, code, capital] of capitals) {
    const cap = social.find((q) => q.key === `cap:${code}`)!
    expect(cap.prompt).toBe(`What is the capital of ${state}?`)
    expect(cap.answer).toBe(capital)
    expect(social.find((q) => q.key === `state:${code}`)!.answer).toBe(state)
    expect(social.find((q) => q.key === `abbr:${code}`)!.answer).toBe(code)
  }
})

test('language questions do not confuse official language with most-spoken language', () => {
  const alternatives: Record<string, string[]> = {
    Canada: ['French'], Kenya: ['English'], India: ['English'], Pakistan: ['English'],
    Belgium: ['French', 'German'], Switzerland: ['French', 'Italian'],
    Singapore: ['Mandarin', 'Malay'], Fiji: ['English', 'Hindi'], Philippines: ['English'],
  }
  const questions = social.filter((q) => q.key.startsWith('clang:'))
  expect(questions.length).toBeGreaterThan(50)
  for (const q of questions) {
    expect(q.prompt).toContain('official or de facto official language')
    for (const valid of alternatives[q.key.slice(6)] ?? []) expect(q.distractors).not.toContain(valid)
    expect(q.explanation).not.toContain('main language')
  }
})

test('history and geography precision regressions', () => {
  const cases: [RegExp, string][] = [
    [/ancient republic made Julius Caesar/, 'Rome'], [/developed a form of direct democracy/, 'Ancient Athens'],
    [/administrative capital of South Africa/, 'Pretoria'], [/federal city of Switzerland/, 'Bern'],
    [/world region contains most of Turkey/, 'Asia'], [/capital of which federal district/, 'District of Columbia'],
    [/Emancipation Proclamation/, 'An order declaring enslaved people free in designated areas in rebellion'],
  ]
  for (const [pattern, answer] of cases) expect(social.find((q) => pattern.test(q.prompt))?.answer).toBe(answer)
  const cities = social.filter((q) => q.key.startsWith('city:') && q.prompt.includes('Portland'))
  expect(new Set(cities.map((q) => q.prompt)).size).toBe(2)
  expect(social.some((q) => /most widely spoken/.test(q.prompt))).toBe(false)
  expect(social.find((q) => q.key === 'ccur:Zimbabwe')?.answer).toBe('Zimbabwe Gold (ZiG)')
  expect(social.find((q) => q.key === 'ccur:Zimbabwe')?.prompt).toContain('April 2024')
  for (const key of ['ccap:Indonesia', 'rcountry:Jakarta']) expect(social.find((q) => q.key === key)?.prompt).toContain('2020')
  expect(social.find((q) => q.key === 'ccap:Israel')?.prompt).toContain('Knesset')
  expect(social.find((q) => q.key === 'rcountry:Jerusalem')?.prompt).toContain('Knesset')
  expect(social.find((q) => q.key === 'ccap:Tanzania')?.answer).toBe('Dodoma')
  expect(social.find((q) => q.key === 'ccon:Egypt')?.prompt).toContain('most of Egypt')
})

test('early science and social studies independent factual spot checks', () => {
  const early = [...earlyScience(), ...k2ScienceMore(), ...earlySocial(), ...k2SocialMore()]
  const cases: [string, string][] = [
    ['What sound does a cow make?', 'Moo'], ['What sound does a dog make?', 'Woof'],
    ['What sound does a cat make?', 'Meow'], ['What sound does a duck make?', 'Quack'],
    ['What is a baby cow called?', 'A calf'], ['What is a baby sheep called?', 'A lamb'],
    ['What is a baby cat called?', 'A kitten'], ['What is a baby dog called?', 'A puppy'],
    ['Which season comes after winter?', 'Spring'], ['Which season comes after spring?', 'Summer'],
    ['Which season comes before winter?', 'Fall'], ['What do we use to hear sounds?', 'Our ears'],
    ['Which animal has a long trunk?', 'An elephant'], ['Which animal has a very long neck?', 'A giraffe'],
    ['Which one is rough?', 'Sandpaper'], ['Which one is soft?', 'Cotton'],
    ['Which object usually floats in water?', 'A cork'], ['Which object usually sinks in water?', 'A solid steel coin'],
    ['Which object can float on a pond?', 'A dry leaf'], ['What does a young green plant need to keep growing?', 'Water and light'],
    ['What do you call your mother’s mother?', 'Grandmother'], ['What do you call your father’s father?', 'Grandfather'],
    ['What do you call your mother’s sister?', 'Aunt'], ['What do you call your father’s brother?', 'Uncle'],
    ['What is land with water all around it?', 'An island'], ['What is a large area with many trees?', 'A forest'],
    ['What helps you know what the shapes on a map mean?', 'The key'], ['Which object is a round model of the whole world?', 'A globe'],
    ['Long ago, people made cloth by hand. What makes most cloth now?', 'Machines in a factory'],
    ['Who flies a plane?', 'A pilot'],
  ]
  for (const [prompt, answer] of cases) expect(early.find((q) => q.prompt === prompt)?.answer, prompt).toBe(answer)
  for (const q of early.filter((q) => q.key.startsWith('k2-float:'))) {
    expect(q.distractors).not.toContain(q.answer)
    expect(q.explanation).not.toContain('lightest')
  }
})

test('social evidence tasks have intentional bands and independently checked data answers', () => {
  const evidence = socialEvidence()
  expect(evidence).toHaveLength(70)
  expect(evidence.filter((q) => q.band === '9-12')).toHaveLength(40)
  for (const band of ['K-2', '3-5', '6-8', '9-12']) expect(evidence.filter((q) => q.band === band).length).toBeGreaterThanOrEqual(10)
  expect(new Set(evidence.map((q) => q.prompt)).size).toBe(70)
  const oracle: Record<string, string> = {
    'weighted-data': '42%', 'map-distance': '15 miles', 'community-table': 'The park',
    'population-table': 'Town A', 'migration-table': '15 more families',
    'relative-percentage': '10 percentage points', 'comparative-advantage': 'Region B',
    'index-comparison': 'County A', 'denominator-change': 'The rate increased',
    'timeline': 'The Constitution was signed',
  }
  for (const [key, expected] of Object.entries(oracle)) expect(evidence.find((q) => q.key.endsWith(`:${key}`))?.answer).toBe(expected)
  for (const q of social.filter((q) => /^(cap|state|abbr|nick):/.test(q.key))) expect(q.band).toBe('3-5')
  for (const q of science.filter((q) => /^(ohm|mom):/.test(q.key))) expect(q.band).toBe('9-12')
  for (const q of science.filter((q) => /^(force|den|chem|sci):/.test(q.key))) expect(q.band).toBe('6-8')
})
