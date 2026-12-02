// Every sound in the academy is synthesised here: no audio files, no library,
// nothing loaded until the learner turns sound on. A single AudioContext is
// created on the first gesture, never at boot, so a page load is silent.
//
// The music lab needs more than beeps, so this module also carries a small
// instrument and drum engine: additive partials for marimba, bell, flute, bass,
// pluck and organ, plus filtered noise for drums. Each voice is built from an
// oscillator/noise source, an envelope and the shared master gain.

export type Cue = 'tap' | 'correct' | 'wrong' | 'combo' | 'level' | 'streak' | 'page' | 'print' | 'tick'

interface Note {
  /** Frequency in Hz. */
  f: number
  /** Start offset in seconds from the start of the cue. */
  at?: number
  /** Length in seconds. */
  d?: number
  type?: OscillatorType
  gain?: number
}

// Soft, short cues. The wrong-answer sound is a falling fifth, never a buzzer:
// a child should hear "not that one", not "you failed".
const CUES: Record<Cue, Note[]> = {
  tap: [{ f: 520, d: 0.05, type: 'triangle', gain: 0.18 }],
  correct: [
    { f: 660, d: 0.09, type: 'triangle' },
    { f: 880, at: 0.07, d: 0.12, type: 'triangle' },
  ],
  wrong: [
    { f: 392, d: 0.1, type: 'sine' },
    { f: 294, at: 0.08, d: 0.16, type: 'sine' },
  ],
  combo: [
    { f: 587, d: 0.08, type: 'triangle' },
    { f: 784, at: 0.06, d: 0.1, type: 'triangle' },
    { f: 988, at: 0.13, d: 0.12, type: 'triangle' },
  ],
  level: [
    { f: 523, d: 0.1, type: 'triangle' },
    { f: 659, at: 0.09, d: 0.1, type: 'triangle' },
    { f: 784, at: 0.18, d: 0.1, type: 'triangle' },
    { f: 1047, at: 0.27, d: 0.2, type: 'triangle' },
  ],
  streak: [
    { f: 440, d: 0.09, type: 'sine' },
    { f: 660, at: 0.08, d: 0.12, type: 'sine' },
  ],
  page: [{ f: 330, d: 0.07, type: 'sine', gain: 0.09 }],
  print: [
    { f: 220, d: 0.06, type: 'square', gain: 0.06 },
    { f: 180, at: 0.07, d: 0.07, type: 'square', gain: 0.06 },
  ],
  tick: [{ f: 1200, d: 0.025, type: 'square', gain: 0.05 }],
}

// ---------------------------------------------------------------------------
// Timbres
// ---------------------------------------------------------------------------

export type Instrument = 'marimba' | 'pluck' | 'bell' | 'flute' | 'bass' | 'organ'

interface Partial {
  /** Multiple of the fundamental. */
  ratio: number
  /** Relative level, 0-1. */
  gain: number
  /** Natural decay in seconds; a shorter note cuts it off. */
  decay: number
  type: OscillatorType
  detune?: number
}

interface InstrumentProfile {
  id: Instrument
  label: string
  family: string
  blurb: string
  /** How hard the note starts, in seconds. */
  attack: number
  /** Wind and organ hold their pitch; struck voices ring and decay. */
  sustain?: boolean
  /** Output trim so a held note matches a struck one in the mix. */
  level?: number
  partials: Partial[]
  /** Optional breath or pick noise. */
  noise?: { gain: number; decay: number; type: BiquadFilterType; frequency: number }
  vibrato?: { rate: number; depth: number }
}

// The partial sets are what make each instrument recognisable: a marimba's
// strong fourth partial, a bell's inharmonic 2.76 and 5.4, a flute's breath.
export const INSTRUMENTS: Record<Instrument, InstrumentProfile> = {
  marimba: {
    id: 'marimba',
    label: 'Marimba',
    family: 'Wood percussion',
    blurb: 'Warm rosewood bars with a soft mallet. The fourth partial gives it the wooden knock.',
    attack: 0.006,
    partials: [
      { ratio: 1, gain: 0.5, decay: 0.6, type: 'sine' },
      { ratio: 4, gain: 0.14, decay: 0.18, type: 'sine' },
      { ratio: 10, gain: 0.04, decay: 0.07, type: 'sine' },
    ],
  },
  pluck: {
    id: 'pluck',
    label: 'Pluck',
    family: 'String',
    blurb: 'A nylon-string pluck: bright at the pick, then a quick, round decay.',
    attack: 0.004,
    partials: [
      { ratio: 1, gain: 0.52, decay: 0.55, type: 'triangle' },
      { ratio: 2, gain: 0.12, decay: 0.34, type: 'triangle' },
      { ratio: 3, gain: 0.05, decay: 0.2, type: 'sine' },
    ],
    noise: { gain: 0.06, decay: 0.04, type: 'highpass', frequency: 2200 },
    level: 1.12,
  },
  bell: {
    id: 'bell',
    label: 'Bell',
    family: 'Metal percussion',
    blurb: 'A glockenspiel bell. The high, slightly out-of-tune partials ring on after the strike.',
    attack: 0.003,
    partials: [
      { ratio: 1, gain: 0.36, decay: 1.5, type: 'sine' },
      { ratio: 2.76, gain: 0.17, decay: 0.95, type: 'sine' },
      { ratio: 5.4, gain: 0.08, decay: 0.5, type: 'sine' },
      { ratio: 8.9, gain: 0.03, decay: 0.24, type: 'sine' },
    ],
  },
  flute: {
    id: 'flute',
    label: 'Flute',
    family: 'Woodwind',
    blurb: 'Air across the mouthpiece: a sine tone with breath noise and a gentle vibrato.',
    attack: 0.05,
    sustain: true,
    level: 0.65,
    partials: [
      { ratio: 1, gain: 0.46, decay: 1.4, type: 'sine' },
      { ratio: 2, gain: 0.05, decay: 0.9, type: 'sine' },
    ],
    noise: { gain: 0.05, decay: 0.9, type: 'bandpass', frequency: 1900 },
    vibrato: { rate: 5.2, depth: 4 },
  },
  bass: {
    id: 'bass',
    label: 'Bass',
    family: 'String',
    blurb: 'A low, round bass note. The second partial keeps it clear on a small speaker.',
    attack: 0.012,
    partials: [
      { ratio: 1, gain: 0.52, decay: 0.9, type: 'sine' },
      { ratio: 2, gain: 0.14, decay: 0.6, type: 'triangle' },
      { ratio: 3, gain: 0.05, decay: 0.4, type: 'sine' },
    ],
  },
  organ: {
    id: 'organ',
    label: 'Organ',
    family: 'Keyboard',
    blurb: 'Drawbars stacked in octaves, with a slow attack so chords blend.',
    attack: 0.04,
    sustain: true,
    level: 0.6,
    partials: [
      { ratio: 1, gain: 0.3, decay: 1.2, type: 'sine' },
      { ratio: 2, gain: 0.16, decay: 1.0, type: 'sine' },
      { ratio: 3, gain: 0.09, decay: 0.8, type: 'sine' },
      { ratio: 4, gain: 0.06, decay: 0.6, type: 'sine' },
    ],
  },
}

export const INSTRUMENT_LIST: Instrument[] = ['marimba', 'pluck', 'bell', 'flute', 'bass', 'organ']

export type DrumKind = 'kick' | 'snare' | 'hat' | 'clap' | 'tom'

export const DRUM_KIT: { id: DrumKind; label: string; hint: string }[] = [
  { id: 'kick', label: 'Kick', hint: 'Low drum' },
  { id: 'snare', label: 'Snare', hint: 'Rattle' },
  { id: 'hat', label: 'Hi-hat', hint: 'Tss' },
  { id: 'clap', label: 'Clap', hint: 'Hands' },
  { id: 'tom', label: 'Tom', hint: 'Round drum' },
]

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

let context: AudioContext | null = null
let master: GainNode | null = null
let enabled = false
let volume = 0.5
let noise: AudioBuffer | null = null

function audioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!context) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    try {
      context = new Ctor()
      master = context.createGain()
      master.gain.value = volume

      // A gentle limiter and a short room keep six voices and five drums from
      // sounding thin or clipping. Both sit after the volume knob, so the
      // learner's volume still controls the whole mix.
      const glue = context.createDynamicsCompressor()
      glue.threshold.value = -16
      glue.knee.value = 12
      glue.ratio.value = 3
      glue.attack.value = 0.004
      glue.release.value = 0.22
      glue.connect(context.destination)

      const room = context.createConvolver()
      room.normalize = true
      room.buffer = impulseResponse(context)
      const wet = context.createGain()
      wet.gain.value = 0.16
      master.connect(glue)
      master.connect(room)
      room.connect(wet)
      wet.connect(glue)
    } catch {
      return null
    }
  }
  if (context.state === 'suspended') void context.resume().catch(() => undefined)
  return context
}

/** The shared bus, only when a sound is allowed to start right now. */
function bus(): { ctx: AudioContext; master: GainNode } | null {
  if (!enabled || volume <= 0) return null
  if (typeof document !== 'undefined' && document.hidden) return null
  const ctx = audioContext()
  if (!ctx || !master) return null
  return { ctx, master }
}

export function soundEnabled(): boolean {
  return enabled
}

export function setSoundEnabled(on: boolean) {
  enabled = on
  if (!on) stopAll()
}

export function setSoundVolume(next: number) {
  volume = Math.max(0, Math.min(1, next))
  if (master && context) master.gain.setTargetAtTime(volume, context.currentTime, 0.01)
}

// Sources in flight, so mute can cut a note that is already sounding.
const tracked = new Set<AudioScheduledSourceNode>()

function track(node: AudioScheduledSourceNode) {
  tracked.add(node)
  node.onended = () => tracked.delete(node)
}

/** A short, dark room: noise under an exponential decay. */
function impulseResponse(ctx: AudioContext): AudioBuffer {
  const seconds = 0.7
  const frames = Math.floor(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(2, frames, ctx.sampleRate)
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const data = buffer.getChannelData(channel)
    for (let index = 0; index < frames; index += 1) {
      const fade = Math.pow(1 - index / frames, 3.4)
      data[index] = (Math.random() * 2 - 1) * fade * 0.7
    }
  }
  return buffer
}

function noiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noise && noise.sampleRate === ctx.sampleRate) return noise
  const frames = Math.floor(ctx.sampleRate * 1.2)
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  // A tiny bit of smoothing keeps the noise from sounding like a data error.
  let previous = 0
  for (let index = 0; index < frames; index += 1) {
    const white = Math.random() * 2 - 1
    previous = previous * 0.18 + white * 0.82
    data[index] = previous
  }
  noise = buffer
  return buffer
}

/** Attack, optional hold, then an exponential tail. */
function swell(param: AudioParam, start: number, attack: number, peak: number, holdUntil: number, end: number) {
  const level = Math.max(0.0002, peak)
  const attackEnd = start + Math.max(0.004, attack)
  param.setValueAtTime(0.0001, start)
  param.linearRampToValueAtTime(level, attackEnd)
  if (holdUntil > attackEnd + 0.005) param.setValueAtTime(level, holdUntil)
  param.exponentialRampToValueAtTime(0.0001, Math.max(end, attackEnd + 0.03))
}

// ---------------------------------------------------------------------------
// Instruments
// ---------------------------------------------------------------------------

export interface NoteOptions {
  /** Seconds from now. */
  at?: number
  /** Note length in seconds. */
  d?: number
  instrument?: Instrument
  /** 0-1, like pressing a key harder. */
  velocity?: number
}

/** Play one instrument note. Returns false when sound is off or unavailable. */
export function playNote(frequency: number, options: NoteOptions = {}): boolean {
  const live = bus()
  if (!live) return false
  const { ctx, master: out } = live
  const profile = INSTRUMENTS[options.instrument ?? 'marimba']
  const trim = profile.level ?? 1
  const start = ctx.currentTime + 0.02 + (options.at ?? 0)
  const gate = Math.max(0.06, options.d ?? 0.5)
  const velocity = Math.max(0.05, Math.min(1, options.velocity ?? 0.8))
  if (frequency <= 0) return false

  // A struck voice rings past the finger lift, but not forever: a 0.4 s note
  // on the bell is allowed roughly 0.9 s of tail, while a marimba bar gets its
  // natural 0.6 s. Wind and organ hold until the note ends, then release.
  const released = profile.sustain ? start + gate : start
  const oscillators: OscillatorNode[] = []
  for (const partial of profile.partials) {
    const pitch = frequency * partial.ratio
    if (pitch < 25 || pitch > 12000) continue
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    osc.type = partial.type
    osc.frequency.setValueAtTime(pitch, start)
    if (partial.detune) osc.detune.setValueAtTime(partial.detune, start)
    const end = profile.sustain
      ? released + 0.09
      : start + Math.min(partial.decay, gate * 2 + 0.08)
    swell(amp.gain, start, profile.attack, partial.gain * velocity * 0.95 * trim, released, end)
    osc.connect(amp)
    amp.connect(out)
    track(osc)
    osc.start(start)
    osc.stop(end + 0.03)
    oscillators.push(osc)
  }

  if (profile.noise) {
    const source = ctx.createBufferSource()
    const filter = ctx.createBiquadFilter()
    const amp = ctx.createGain()
    source.buffer = noiseBuffer(ctx)
    filter.type = profile.noise.type
    filter.frequency.setValueAtTime(profile.noise.frequency, start)
    filter.Q.value = 1.2
    const end = profile.sustain
      ? released + 0.05
      : start + Math.min(profile.noise.decay, gate * 2 + 0.02)
    swell(amp.gain, start, Math.min(0.02, profile.attack), profile.noise.gain * velocity * 1.1 * trim, released, end)
    source.connect(filter)
    filter.connect(amp)
    amp.connect(out)
    track(source)
    source.start(start)
    source.stop(end + 0.03)
  }

  if (profile.vibrato && oscillators.length) {
    const lfo = ctx.createOscillator()
    const depth = ctx.createGain()
    lfo.frequency.setValueAtTime(profile.vibrato.rate, start)
    depth.gain.setValueAtTime(profile.vibrato.depth, start)
    lfo.connect(depth)
    for (const osc of oscillators) depth.connect(osc.frequency)
    track(lfo)
    lfo.start(start)
    lfo.stop(released + 0.12)
  }

  return true
}

export interface NoteEvent extends NoteOptions {
  f: number
}

/** Schedule a phrase. Each note can carry its own instrument. */
export function playNotes(notes: NoteEvent[]): boolean {
  if (!bus()) return false
  let played = false
  for (const note of notes) {
    if (playNote(note.f, note)) played = true
  }
  return played
}

// ---------------------------------------------------------------------------
// Drums
// ---------------------------------------------------------------------------

export interface DrumOptions {
  at?: number
  velocity?: number
}

/** Play one drum voice from the kit. */
export function playDrum(kind: DrumKind, options: DrumOptions = {}): boolean {
  const live = bus()
  if (!live) return false
  const { ctx, master: out } = live
  const start = ctx.currentTime + 0.02 + (options.at ?? 0)
  const velocity = Math.max(0.05, Math.min(1, options.velocity ?? 0.85))
  const source = (buffer: AudioBuffer, playbackRate = 1) => {
    const node = ctx.createBufferSource()
    node.buffer = buffer
    node.playbackRate.value = playbackRate
    return node
  }

  if (kind === 'kick') {
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(150, start)
    osc.frequency.exponentialRampToValueAtTime(46, start + 0.16)
    swell(amp.gain, start, 0.004, 0.95 * velocity, start, start + 0.26)
    osc.connect(amp)
    amp.connect(out)
    track(osc)
    osc.start(start)
    osc.stop(start + 0.26)
    return true
  }

  if (kind === 'snare') {
    const body = ctx.createOscillator()
    const bodyAmp = ctx.createGain()
    body.type = 'triangle'
    body.frequency.setValueAtTime(188, start)
    swell(bodyAmp.gain, start, 0.003, 0.3 * velocity, start, start + 0.14)
    body.connect(bodyAmp)
    bodyAmp.connect(out)
    track(body)
    body.start(start)
    body.stop(start + 0.14)

    const rattle = source(noiseBuffer(ctx))
    const filter = ctx.createBiquadFilter()
    const amp = ctx.createGain()
    filter.type = 'highpass'
    filter.frequency.setValueAtTime(1300, start)
    filter.Q.value = 0.8
    swell(amp.gain, start, 0.003, 0.55 * velocity, start, start + 0.2)
    rattle.connect(filter)
    filter.connect(amp)
    amp.connect(out)
    track(rattle)
    rattle.start(start)
    rattle.stop(start + 0.2)
    return true
  }

  if (kind === 'hat') {
    const hat = source(noiseBuffer(ctx), 1.4)
    const filter = ctx.createBiquadFilter()
    const amp = ctx.createGain()
    filter.type = 'highpass'
    filter.frequency.setValueAtTime(7200, start)
    swell(amp.gain, start, 0.002, 0.55 * velocity, start, start + 0.09)
    hat.connect(filter)
    filter.connect(amp)
    amp.connect(out)
    track(hat)
    hat.start(start)
    hat.stop(start + 0.09)
    return true
  }

  if (kind === 'clap') {
    for (const offset of [0, 0.014, 0.029]) {
      const clap = source(noiseBuffer(ctx), 1.1)
      const filter = ctx.createBiquadFilter()
      const amp = ctx.createGain()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(1500, start + offset)
      filter.Q.value = 1.6
      swell(amp.gain, start + offset, 0.002, 1.75 * velocity, start + offset, start + offset + 0.06)
      clap.connect(filter)
      filter.connect(amp)
      amp.connect(out)
      track(clap)
      clap.start(start + offset)
      clap.stop(start + offset + 0.07)
    }
    return true
  }

  const tom = ctx.createOscillator()
  const amp = ctx.createGain()
  tom.type = 'sine'
  tom.frequency.setValueAtTime(230, start)
  tom.frequency.exponentialRampToValueAtTime(116, start + 0.22)
  swell(amp.gain, start, 0.004, 0.7 * velocity, start, start + 0.32)
  tom.connect(amp)
  amp.connect(out)
  track(tom)
  tom.start(start)
  tom.stop(start + 0.32)
  return true
}

/** Schedule a drum pattern: each entry picks a voice and an offset in seconds. */
export function playDrumPattern(hits: { kind: DrumKind; at: number; velocity?: number }[]): boolean {
  if (!bus()) return false
  let played = false
  for (const hit of hits) if (playDrum(hit.kind, { at: hit.at, velocity: hit.velocity })) played = true
  return played
}

// ---------------------------------------------------------------------------
// Legacy sequence + cues
// ---------------------------------------------------------------------------

/** Play an arbitrary sequence of tones (works without the instrument profiles). */
export function playSequence(notes: { f: number; at?: number; d?: number; type?: OscillatorType }[], gain = 0.2): boolean {
  const live = bus()
  if (!live) return false
  const { ctx, master: out } = live
  const now = ctx.currentTime + 0.02
  for (const note of notes) {
    const osc = ctx.createOscillator()
    const envelope = ctx.createGain()
    const start = now + (note.at ?? 0)
    const length = note.d ?? 0.18
    osc.type = note.type ?? 'sine'
    osc.frequency.setValueAtTime(note.f, start)
    envelope.gain.setValueAtTime(0.0001, start)
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * Math.max(0.15, volume)), start + 0.01)
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + length)
    osc.connect(envelope)
    envelope.connect(out)
    track(osc)
    osc.start(start)
    osc.stop(start + length + 0.03)
  }
  return true
}

/** Play a cue. Returns false when sound is off, muted, or unavailable. */
export function playCue(cue: Cue): boolean {
  const live = bus()
  if (!live) return false
  const { ctx, master: out } = live

  const now = ctx.currentTime
  for (const note of CUES[cue]) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const start = now + (note.at ?? 0)
    const length = note.d ?? 0.1
    const peak = (note.gain ?? 0.22) * Math.max(0.12, volume)

    osc.type = note.type ?? 'triangle'
    osc.frequency.setValueAtTime(note.f, start)
    // A short attack and exponential tail, so nothing clicks.
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    osc.connect(gain)
    gain.connect(out)
    track(osc)
    osc.start(start)
    osc.stop(start + length + 0.02)
  }
  return true
}

/** Stop every scheduled note; used by the mute switch. */
export function stopAll() {
  for (const node of tracked) {
    try {
      node.stop()
    } catch {
      // Already stopped.
    }
  }
  tracked.clear()
}
