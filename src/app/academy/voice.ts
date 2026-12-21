// Read-aloud helpers. The academy speaks with the voices the browser already
// has on this device: nothing is recorded, uploaded or sent to a server, and
// there is no cloud voice, key or account.
//
// Everything in this module is pure so it can be tested without a browser; the
// speech engine itself lives in `components/VoiceProvider.tsx`.

export type NarratorId = 'kip' | 'sprout' | 'nova' | 'bramble'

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
  { id: 'nova', name: 'Nova', note: 'Bright and quick: for a reader who is flying.' },
  { id: 'bramble', name: 'Bramble', note: 'Low and storybook-slow: the bedtime read.' },
]

/** True for a narrator id this build knows, so a stored vault is never trusted. */
export function isNarrator(value: unknown): value is NarratorId {
  return NARRATORS.some((narrator) => narrator.id === value)
}

/** The name to show or say for a stored narrator id. */
export function narratorName(id: NarratorId): string {
  return NARRATORS.find((narrator) => narrator.id === id)?.name ?? NARRATORS[0].name
}

/** Younger bands hear a slower voice, and nobody is rushed. */
const BAND_PACE: Record<string, number> = {
  'K-2': 0.8,
  '3-5': 0.88,
  '6-8': 0.95,
  '9-12': 1,
}

const PERSONA: Record<NarratorId, { rate: number; pitch: number }> = {
  kip: { rate: 0.98, pitch: 1 },
  sprout: { rate: 0.94, pitch: 1.3 },
  nova: { rate: 1.08, pitch: 1.14 },
  bramble: { rate: 0.9, pitch: 0.82 },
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
  [/−/g, ' minus '],
  [/[–—]/g, ', '],
  [/=/g, ' equals '],
  [/°/g, ' degrees '],
  [/¢/g, ' cents '],
  [/→/g, ' to '],
  [/%/g, ' percent '],
  [/&/g, ' and '],
  [/`/g, ' '],
]

const PUNCTUATION_NAMES: Record<string, string> = {
  '.': 'period', '?': 'question mark', '!': 'exclamation point', ',': 'comma',
  ':': 'colon', ';': 'semicolon', '’': 'apostrophe', "'": 'apostrophe',
  '—': 'dash', '–': 'dash', '-': 'hyphen', '“ ”': 'quotation marks', '" "': 'quotation marks',
}

/** Keep an offset back to the written character when a symbol becomes words. */
export function speechTextMap(text: string): { text: string; offsets: number[] } {
  let value = text, offsets = Array.from({ length: text.length }, (_, i) => i)
  const replace = (pattern: RegExp, replacement: string | ((...args: string[]) => string)) => {
    let next = '', mapped: number[] = [], cursor = 0
    for (const match of value.matchAll(pattern)) {
      const at = match.index!; next += value.slice(cursor, at); mapped.push(...offsets.slice(cursor, at))
      const inserted = typeof replacement === 'string' ? replacement : replacement(...match)
      next += inserted; mapped.push(...Array(inserted.length).fill(offsets[at] ?? text.length)); cursor = at + match[0].length
    }
    next += value.slice(cursor); mapped.push(...offsets.slice(cursor)); value = next; offsets = mapped
  }
  const named = PUNCTUATION_NAMES[text.trim()]
  if (named) return { text: named, offsets: Array(named.length).fill(Math.max(0, text.indexOf(text.trim()))) }
  // Only a standalone fill-in is a blank. Identifiers such as snake_case and
  // __init__ retain their literal underscore names.
  replace(/(?<![\p{L}\p{N}_])_+(?![\p{L}\p{N}_])/gu, ' blank ')
  replace(/_/g, ' underscore ')
  replace(/(\d)\s*\*\s*(?=-?\d)/g, (_all, a) => `${a} times `)
  replace(/\*/g, ' star ')
  replace(/&&/g, ' and ')
  replace(/!=|≠/g, ' is not equal to ')
  replace(/≤/g, ' less than or equal to ')
  replace(/≥/g, ' greater than or equal to ')
  replace(/</g, ' less than ')
  replace(/>/g, ' greater than ')
  replace(/²/g, ' squared ')
  replace(/³/g, ' cubed ')
  replace(/(?<![\p{L}\p{N}])-(?=\d)|(?<=\d)\s*-\s*(?=\d)/gu, ' minus ')
  for (const [pattern, replacement] of SPEECH_SYMBOLS) replace(pattern, replacement)
  replace(/(\d)\s*\/\s*(\d)/g, (_all, a, b) => `${a} over ${b}`)
  replace(/\s+/g, ' ')
  replace(/\s+([,.;:!?])/g, (_all, mark) => mark)
  const left = value.length - value.trimStart().length
  return { text: value.trim(), offsets: offsets.slice(left, left + value.trim().length) }
}

/**
 * Turn a written prompt into something a voice reads naturally: symbols become
 * words, simple fractions become "three over four", and stray punctuation
 * spacing is tidied. The displayed text is never changed.
 */
export function cleanForSpeech(text: string): string {
  return speechTextMap(text).text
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
  const sentences = source.match(/.*?[.!?]+["')\]]*(?=\s|$)|.+$/g) ?? [source]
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

/** The one path used by every speaker, with offsets in the original parts. */
export function narrationChunks(parts: string[], max = 220): (SpeechChunk & { offsets: number[] })[] {
  let base = 0
  return parts.flatMap(part => {
    const mapped = speechTextMap(part), start = base
    base += part.length + 1
    return speechChunks(mapped.text, max).map(chunk => ({
      ...chunk, start: start + (mapped.offsets[chunk.start] ?? 0),
      offsets: mapped.offsets.slice(chunk.start, chunk.start + chunk.text.length).map(at => at + start),
    }))
  })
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

/**
 * A voice family to look for first, per narrator, so four readers do not come
 * out as one voice with a different speed on a device that has several.
 */
const NARRATOR_VOICE_HINTS: Record<NarratorId, RegExp[]> = {
  kip: [/microsoft.*(?:natural|neural)/i, /microsoft.*zira/i, /microsoft.*aria/i, /microsoft.*jenny/i, /samantha/i, /natural/i, /google us english/i],
  sprout: [/zira/i, /moira/i, /susan/i, /google uk english female/i],
  nova: [/victoria/i, /tessa/i, /female/i, /google uk english/i],
  bramble: [/daniel/i, /david/i, /george/i, /alex/i, /male/i],
}

/**
 * Hand the installed voices out to the narrators so they sound different. Each
 * one first takes the closest voice in its own family (Kip the warm read,
 * Bramble the low one); whatever is left is spread over the rest, so no two
 * narrators share a voice unless the device has fewer voices than narrators.
 */
export function narratorVoices(
  voices: SpeechSynthesisVoice[],
): Record<NarratorId, SpeechSynthesisVoice | null> {
  const local = voices.filter(voice => voice.localService)
  const english = local.filter((voice) => voice.lang.toLowerCase().startsWith('en'))
  const ranked = [...(english.length ? english : local)].sort((a, b) =>
    Number(b.lang.toLowerCase() === 'en-us') - Number(a.lang.toLowerCase() === 'en-us') ||
    Number(isNaturalVoice(b)) - Number(isNaturalVoice(a)))
  const used = new Set<string>()
  const out = {} as Record<NarratorId, SpeechSynthesisVoice | null>

  for (const narrator of NARRATORS) {
    const hit = (NARRATOR_VOICE_HINTS[narrator.id] ?? [])
      .map((pattern) => ranked.find((voice) => pattern.test(voice.name) && !used.has(voice.voiceURI)))
      .find(Boolean)
    if (hit) {
      used.add(hit.voiceURI)
      out[narrator.id] = hit
    }
  }

  for (const narrator of NARRATORS) {
    if (out[narrator.id] !== undefined) continue
    const next = ranked.find((voice) => !used.has(voice.voiceURI)) ?? ranked[0] ?? null
    if (next) used.add(next.voiceURI)
    out[narrator.id] = next
  }
  return out
}

/**
 * Choose the voice for a narrator: the listener's pick if it is still
 * installed, otherwise the sharing above.
 */
export function pickVoice(
  voices: SpeechSynthesisVoice[],
  voiceURI: string | null,
  narrator: NarratorId = DEFAULT_VOICE.narrator,
): SpeechSynthesisVoice | null {
  if (!voices.length) return null
  if (voiceURI) {
    const chosen = voices.find((voice) => voice.voiceURI === voiceURI && voice.localService)
    if (chosen) return chosen
  }
  return narratorVoices(voices)[narrator] ?? null
}

/**
 * Voices the engine itself calls natural, neural, premium or enhanced sound far
 * better than the old formant ones, so they are offered first.
 */
const NATURAL_HINT = /natural|neural|premium|enhanced|siri/i

export function isNaturalVoice(voice: { name: string }): boolean {
  return NATURAL_HINT.test(voice.name)
}

export interface VoiceOption {
  uri: string
  /** "Samantha · en-US · natural" — what the parent picker shows. */
  label: string
  lang: string
  natural: boolean
  /** Installed on this device, so it works with the network off. */
  local: boolean
}

/**
 * Every installed voice for the parent picker, best first: natural, then
 * English, then local, then by name. Every language is listed, because a
 * family that installed another language should still be able to pick it.
 */
export function voiceOptions(voices: SpeechSynthesisVoice[]): VoiceOption[] {
  const rank = (voice: SpeechSynthesisVoice) => [
    isNaturalVoice(voice) ? 0 : 1,
    voice.lang.toLowerCase().startsWith('en') ? 0 : 1,
    voice.localService ? 0 : 1,
  ]
  return [...voices]
    .sort((left, right) => {
      const a = rank(left)
      const b = rank(right)
      for (let index = 0; index < a.length; index += 1) {
        if (a[index] !== b[index]) return a[index] - b[index]
      }
      return left.name.localeCompare(right.name)
    })
    .map((voice) => ({
      uri: voice.voiceURI,
      lang: voice.lang,
      natural: isNaturalVoice(voice),
      local: voice.localService,
      label: [voice.name, voice.lang, isNaturalVoice(voice) ? 'natural' : null, voice.localService ? null : 'online']
        .filter(Boolean)
        .join(' · '),
    }))
}

/** True when this browser exposes the on-device speech engine. */
export function voiceSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}
