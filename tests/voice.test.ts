import { describe, expect, test } from 'bun:test'

import {
  activeWordIndex,
  cleanForSpeech,
  DEFAULT_VOICE,
  isNarrator,
  narrationTone,
  NARRATORS,
  narratorVoices,
  pickVoice,
  speechChunks,
  spokenOptions,
  spokenQuestion,
  spokenResult,
  voiceOptions,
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

  test('every narrator reads at its own pace and pitch', () => {
    const tones = NARRATORS.map((narrator) => {
      const tone = narrationTone(narrator.id, '3-5')
      return `${tone.rate}/${tone.pitch}`
    })
    expect(new Set(tones).size).toBe(NARRATORS.length)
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

  test('four narrators do not share one installed voice', () => {
    const voices = ['Alpha', 'Bravo', 'Charlie', 'Delta'].map((name) => fake(name, 'en-US'))
    const picked = NARRATORS.map((narrator) => pickVoice(voices, null, narrator.id)?.name)
    expect(new Set(picked).size).toBe(NARRATORS.length)
  })

  test('each narrator takes the voice family it is written for', () => {
    const voices = ['Daniel', 'Samantha', 'Karen', 'Fred'].map((name, index) =>
      fake(name, index === 0 ? 'en-GB' : 'en-US'),
    )
    const picked = narratorVoices(voices)
    expect(picked.kip?.name).toBe('Samantha')
    expect(picked.bramble?.name).toBe('Daniel')
    expect(new Set(Object.values(picked).map((voice) => voice?.name)).size).toBe(NARRATORS.length)
  })

  test('the default preferences are quiet until asked', () => {
    expect(DEFAULT_VOICE.autoRead).toBe(false)
    expect(DEFAULT_VOICE.narrator).toBe('kip')
  })

  test('a stored narrator is only trusted when this build knows it', () => {
    expect(isNarrator('bramble')).toBe(true)
    expect(isNarrator('sprout')).toBe(true)
    expect(isNarrator('nope')).toBe(false)
    expect(isNarrator(null)).toBe(false)
  })
})

describe('the voice list a grown-up picks from', () => {
  const voice = (name: string, lang: string, local = true) =>
    ({ name, lang, localService: local, voiceURI: name, default: false }) as SpeechSynthesisVoice

  test('natural voices come first, then English, then any other language', () => {
    const options = voiceOptions([
      voice('Microsoft David', 'en-US'),
      voice('Google español', 'es-ES'),
      voice('Ava (Premium)', 'en-US'),
      voice('Microsoft Hazel', 'en-GB'),
    ])
    expect(options.map((option) => option.uri)).toEqual([
      'Ava (Premium)',
      'Microsoft David',
      'Microsoft Hazel',
      'Google español',
    ])
  })

  test('each entry says its language and whether it needs the network', () => {
    const [option] = voiceOptions([voice('Sonia Online (Natural)', 'en-GB', false)])
    expect(option.natural).toBe(true)
    expect(option.local).toBe(false)
    expect(option.label).toBe('Sonia Online (Natural) · en-GB · natural · online')
  })

  test('no installed voices is an empty list, not a crash', () => {
    expect(voiceOptions([])).toEqual([])
  })
})
