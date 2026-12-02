import { describe, expect, test } from 'bun:test'

import {
  activeWordIndex,
  cleanForSpeech,
  DEFAULT_VOICE,
  narrationTone,
  pickVoice,
  speechChunks,
  spokenOptions,
  spokenQuestion,
  spokenResult,
} from '../src/app/academy/voice'

const QUESTION = {
  prompt: 'What is 3 × 4?',
  options: ['7', '12', '9', '16'],
  answer: '12',
  explanation: 'Three groups of four make 12.',
}

describe('read-aloud text', () => {
  test('symbols are read as words, not glyphs', () => {
    expect(cleanForSpeech('3 × 4 = 12')).toBe('3 times 4 equals 12')
    expect(cleanForSpeech('50% of 8')).toBe('50 percent of 8')
    expect(cleanForSpeech('3/4 of the pie')).toBe('3 over 4 of the pie')
  })

  test('whitespace and stray punctuation are tidied', () => {
    expect(cleanForSpeech('  Read   it\n\ntwice.  ')).toBe('Read it twice.')
    expect(cleanForSpeech('a — b')).toBe('a, b')
  })

  test('options are numbered or lettered to match the screen', () => {
    expect(spokenOptions(QUESTION)).toContain('Number 1: 7')
    expect(spokenOptions(QUESTION)).toContain('Number 4: 16')
    expect(spokenOptions(QUESTION, 'letter')).toContain('Option B: 12')
  })

  test('the spoken question opens with the stem', () => {
    const spoken = spokenQuestion(QUESTION)
    expect(spoken.startsWith('What is 3 times 4?')).toBe(true)
    expect(spoken).toContain('Number 3: 9')
  })

  test('the result names the answer either way', () => {
    expect(spokenResult(QUESTION, true)).toStartWith('Correct. 12.')
    expect(spokenResult(QUESTION, false)).toStartWith('Not quite. The answer is 12.')
    expect(spokenResult(QUESTION, false)).toContain('Three groups of four make 12.')
  })
})

describe('read-along highlight', () => {
  test('an offset marks the word it falls inside', () => {
    const text = 'Read it twice.'
    expect(activeWordIndex(text, 0)).toBe(0)
    expect(activeWordIndex(text, 5)).toBe(1)
    expect(activeWordIndex(text, 8)).toBe(2)
    expect(activeWordIndex(text, 12)).toBe(2)
  })

  test('no offset means no highlight', () => {
    expect(activeWordIndex('Read it twice.', -1)).toBe(-1)
  })

  test('an offset past the text clears the highlight instead of sticking', () => {
    expect(activeWordIndex('Read it twice.', 40)).toBe(-1)
    expect(activeWordIndex('', 0)).toBe(-1)
  })
})

describe('speech chunks', () => {
  test('one line stays one utterance with a zero offset', () => {
    expect(speechChunks('Read it twice.')).toEqual([{ text: 'Read it twice.', start: 0 }])
  })

  test('sentences split, and each keeps its place in the source', () => {
    const source = 'First one. Second one! Third one?'
    const chunks = speechChunks(source)
    expect(chunks.map((chunk) => chunk.text)).toEqual(['First one.', 'Second one!', 'Third one?'])
    for (const chunk of chunks) {
      expect(source.slice(chunk.start, chunk.start + chunk.text.length)).toBe(chunk.text)
    }
  })

  test('a long sentence is cut under the cap without losing a word', () => {
    const source = Array.from({ length: 80 }, (_, index) => `word${index}`).join(' ')
    const chunks = speechChunks(source, 100)
    expect(chunks.length).toBeGreaterThan(1)
    expect(chunks.every((chunk) => chunk.text.length <= 100)).toBe(true)
    expect(chunks.map((chunk) => chunk.text).join(' ')).toBe(source)
  })

  test('empty text speaks nothing', () => {
    expect(speechChunks('   ')).toEqual([])
  })
})

describe('narrator tone', () => {
  test('the youngest band is read more slowly than the oldest', () => {
    expect(narrationTone('kip', 'K-2').rate).toBeLessThan(narrationTone('kip', '9-12').rate)
    expect(narrationTone('kip', 'K-2').rate).toBeLessThan(1)
  })

  test('Sprout is higher and slower than Kip', () => {
    const kip = narrationTone('kip', '3-5')
    const sprout = narrationTone('sprout', '3-5')
    expect(sprout.pitch).toBeGreaterThan(kip.pitch)
    expect(sprout.rate).toBeLessThan(kip.rate)
  })

  test('the pace setting is clamped, so no voice is unusable', () => {
    expect(narrationTone('kip', '3-5', 9).rate).toBeLessThanOrEqual(1.6)
    expect(narrationTone('kip', '3-5', 0).rate).toBeGreaterThanOrEqual(0.5)
  })
})

describe('voice picking', () => {
  const fake = (name: string, lang: string, localService = true, voiceURI = name) =>
    ({ name, lang, localService, voiceURI }) as SpeechSynthesisVoice

  test('an installed choice wins', () => {
    const voices = [fake('Alpha', 'en-US'), fake('Samantha', 'en-US')]
    expect(pickVoice(voices, 'Alpha')?.name).toBe('Alpha')
  })

  test('a missing choice falls back to a preferred English voice', () => {
    const voices = [fake('Deutsch', 'de-DE'), fake('Samantha', 'en-US')]
    expect(pickVoice(voices, 'gone')?.name).toBe('Samantha')
  })

  test('no voices means no crash', () => {
    expect(pickVoice([], null)).toBeNull()
  })

  test('the default preferences are quiet until asked', () => {
    expect(DEFAULT_VOICE.autoRead).toBe(false)
    expect(DEFAULT_VOICE.narrator).toBe('kip')
  })
})
