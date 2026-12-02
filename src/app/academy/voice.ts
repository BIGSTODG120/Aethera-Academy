// Read-aloud helpers. The academy speaks with the voices the browser already
// has on this device: nothing is recorded, uploaded or sent to a server, and
// there is no cloud voice, key or account.
//
// Everything in this module is pure so it can be tested without a browser; the
// speech engine itself lives in `components/VoiceProvider.tsx`.

export type NarratorId = 'kip' | 'sprout'

/** Which letter or number the listener hears before each option. */
export type SpeechStyle = 'number' | 'letter'

export interface VoicePrefs {
  /** Read each question and answer without being asked. Off by default. */
  autoRead: boolean
  narrator: NarratorId
  /** The listener's pace, multiplied by the grade band's own pace. */
  rate: number
  /** A speechSynthesis voiceURI; null picks the best local English voice. */
  voiceURI: string | null
}

export const DEFAULT_VOICE: VoicePrefs = {
  autoRead: false,
  narrator: 'kip',
  rate: 1,
  voiceURI: null,
}

export const NARRATORS: { id: NarratorId; name: string; note: string }[] = [
  { id: 'kip', name: 'Kip', note: 'Warm and steady: the everyday read.' },
  { id: 'sprout', name: 'Sprout', note: 'Slower and higher: for the newest readers.' },
]

/** Younger bands hear a slower voice, and nobody is rushed. */
const BAND_PACE: Record<string, number> = {
  'K-2': 0.8,
  '3-5': 0.88,
  '6-8': 0.95,
  '9-12': 1,
}

const PERSONA: Record<NarratorId, { rate: number; pitch: number }> = {
  kip: { rate: 1, pitch: 1.02 },
  sprout: { rate: 0.94, pitch: 1.3 },
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** Rate and pitch for one narrator in one grade band, at the listener's pace. */
export function narrationTone(
  narrator: NarratorId,
  band: string,
  pace = 1,
): { rate: number; pitch: number } {
  const persona = PERSONA[narrator] ?? PERSONA.kip
  const bandPace = BAND_PACE[band] ?? 0.92
  const safePace = Number.isFinite(pace) ? clamp(pace, 0.6, 1.4) : 1
  return {
    rate: Math.round(clamp(persona.rate * bandPace * safePace, 0.5, 1.6) * 100) / 100,
    pitch: persona.pitch,
  }
}

/** Collapse whitespace without changing any other character. */
export function normalizeSpeechText(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

const SPEECH_SYMBOLS: [RegExp, string][] = [
  [/[×✕]/g, ' times '],
  [/÷/g, ' divided by '],
  [/[−–—]/g, ', '],
  [/=/g, ' equals '],
  [/°/g, ' degrees '],
  [/¢/g, ' cents '],
  [/→/g, ' to '],
  [/%/g, ' percent '],
  [/&/g, ' and '],
  [/[*`_]/g, ' '],
]

/**
 * Turn a written prompt into something a voice reads naturally: symbols become
 * words, simple fractions become "three over four", and stray punctuation
 * spacing is tidied. The displayed text is never changed.
 */
export function cleanForSpeech(text: string): string {
  let out = normalizeSpeechText(text)
  for (const [pattern, replacement] of SPEECH_SYMBOLS) out = out.replace(pattern, replacement)
  out = out.replace(/(\d)\s*\/\s*(\d)/g, '$1 over $2')
  return out
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.!?])/g, '$1')
    .replace(/([,.])\1+/g, '$1')
    .trim()
}

/** "Option A: … Option B: …" or "Number 1: … Number 2: …". */
export function spokenOptions(
  question: { options: string[] },
  style: SpeechStyle = 'number',
): string {
  const labels = style === 'letter' ? ['A', 'B', 'C', 'D'] : ['1', '2', '3', '4']
  const noun = style === 'letter' ? 'Option' : 'Number'
  // A colon, not a period: the label and its option belong in one breath, so
  // the sentence splitter does not cut between "Number 1" and the answer.
  return `${question.options
    .slice(0, 4)
    .map((option, index) => `${noun} ${labels[index]}: ${cleanForSpeech(option)}`)
    .join('. ')}.`
}

/** The full question as a listener hears it: stem first, then every option. */
export function spokenQuestion(
  question: { prompt: string; options: string[] },
  style: SpeechStyle = 'number',
): string {
  return `${cleanForSpeech(question.prompt)} ${spokenOptions(question, style)}`.trim()
}

/** The answer side of a flashcard: no judgment, just the answer and the why. */
export function spokenAnswer(question: { answer: string; explanation: string }): string {
  return `Answer. ${cleanForSpeech(question.answer)}. ${cleanForSpeech(question.explanation)}`
}

/** The result as a listener hears it: the judgment, the answer, the reason. */
export function spokenResult(
  question: { answer: string; explanation: string },
  correct: boolean,
): string {
  const answer = cleanForSpeech(question.answer)
  const why = cleanForSpeech(question.explanation)
  return correct ? `Correct. ${answer}. ${why}` : `Not quite. The answer is ${answer}. ${why}`
}

export interface SpeechChunk {
  /** What the browser says. */
  text: string
  /** Where this chunk starts in the normalized source, for word highlighting. */
  start: number
}

/**
 * Split a long line into utterance-sized pieces. Browsers cut long utterances
 * off (Chrome is the worst offender), so every piece stays under `max`.
 */
export function speechChunks(text: string, max = 220): SpeechChunk[] {
  const source = normalizeSpeechText(text)
  if (!source) return []
  const sentences = source.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) ?? [source]
  const out: SpeechChunk[] = []
  let cursor = 0

  const place = (value: string) => {
    const at = source.indexOf(value, cursor)
    const start = at >= 0 ? at : cursor
    cursor = start + value.length
    return start
  }

  for (const sentence of sentences) {
    let rest = sentence.trim()
    while (rest.length > max) {
      let cut = rest.lastIndexOf(' ', max)
      if (cut < Math.floor(max / 2)) cut = max
      const head = rest.slice(0, cut).trim()
      if (head) out.push({ text: head, start: place(head) })
      rest = rest.slice(cut).trim()
    }
    if (rest) out.push({ text: rest, start: place(rest) })
  }
  return out
}

/**
 * Which word a speech offset lands on, for the read-along highlight. -1 means
 * "no highlight": the voice has not started, the browser reports no offsets,
 * or it has moved past the end of the text into the options.
 */
export function activeWordIndex(text: string, charIndex: number): number {
  if (charIndex < 0) return -1
  const words = [...text.matchAll(/\S+/g)]
  if (!words.length) return -1
  let active = -1
  for (let index = 0; index < words.length; index += 1) {
    if ((words[index].index ?? 0) <= charIndex) active = index
    else break
  }
  const last = words[active]
  if (active === words.length - 1 && charIndex > (last.index ?? 0) + last[0].length) return -1
  return active
}

const PREFERRED_VOICES = [/samantha/i, /aria/i, /jenny/i, /zira/i, /google us english/i, /natural/i]

/**
 * Choose the voice for a narrator: the listener's pick if it is still
 * installed, otherwise the best English voice this browser offers.
 */
export function pickVoice(
  voices: SpeechSynthesisVoice[],
  voiceURI: string | null,
): SpeechSynthesisVoice | null {
  if (!voices.length) return null
  if (voiceURI) {
    const chosen = voices.find((voice) => voice.voiceURI === voiceURI)
    if (chosen) return chosen
  }
  const english = voices.filter((voice) => voice.lang.toLowerCase().startsWith('en'))
  const pool = english.length ? english : voices
  for (const pattern of PREFERRED_VOICES) {
    const hit = pool.find((voice) => pattern.test(voice.name))
    if (hit) return hit
  }
  return pool.find((voice) => voice.localService) ?? pool[0] ?? null
}

/** True when this browser exposes the on-device speech engine. */
export function voiceSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}
