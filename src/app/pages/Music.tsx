import { Check, Clock, Music2, Play, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'

import { useAcademy } from '../academy/store'
import { KipMascot } from '../components/KipMascot'
import { MelodyStudio } from '../components/MelodyStudio'
import { useSound } from '../components/SoundProvider'
import { Button, buttonClass, Chip, Meter, Patch, SectionTitle } from '../components/ui'
import { cx } from '../lib/cx'
import { usePrefersReducedMotion } from '../lib/motion'
import {
  DRUM_KIT,
  INSTRUMENTS,
  INSTRUMENT_LIST,
  playDrum,
  playNote,
  playNotes,
  stopAll,
  type DrumKind,
  type Instrument,
  type NoteEvent,
} from '../lib/sound'

// The Music lab: six ways to work on beat, pitch and timbre, plus the music
// missions in the bank. Every voice is synthesised on the device from real
// partials and filtered noise, so the lab works offline and carries no audio
// files. Every game still reads with the sound off: pads light up, patterns
// show, and scores count.

type Mode = 'echo' | 'pitch' | 'build' | 'compose' | 'instruments' | 'play'

const MODES: { id: Mode; label: string }[] = [
  { id: 'echo', label: 'Rhythm echo' },
  { id: 'pitch', label: 'Pitch' },
  { id: 'build', label: 'Build a bar' },
  { id: 'compose', label: 'Compose' },
  { id: 'instruments', label: 'Instruments' },
  { id: 'play', label: 'Free play' },
]

const BEATS = 4
const TEMPOS = [
  { id: 'slow', label: 'Slow', ms: 760 },
  { id: 'normal', label: 'Normal', ms: 520 },
  { id: 'fast', label: 'Fast', ms: 380 },
] as const
type TempoId = (typeof TEMPOS)[number]['id']

/** Equal temperament from middle C. */
const tone = (semitones: number) => 261.63 * Math.pow(2, semitones / 12)

const SCALE = [
  { name: 'C', semi: 0 },
  { name: 'D', semi: 2 },
  { name: 'E', semi: 4 },
  { name: 'F', semi: 5 },
  { name: 'G', semi: 7 },
  { name: 'A', semi: 9 },
  { name: 'B', semi: 11 },
  { name: 'C', semi: 12 },
] as const

// A short major-pentatonic motif for Kip, so a copied rhythm is also a tune.
const ECHO_MELODY = [12, 16, 19, 24]

const NOTE_VALUES = [
  { id: 'empty', label: 'Empty', beats: 0 },
  { id: 'eighth', label: 'Eighth', beats: 0.5 },
  { id: 'quarter', label: 'Quarter', beats: 1 },
  { id: 'half', label: 'Half', beats: 2 },
  { id: 'whole', label: 'Whole', beats: 4 },
] as const

// Quarter notes on beats one to four: a complete 4/4 bar to start from.
const DEFAULT_STEPS = [2, 0, 2, 0, 2, 0, 2, 0]

const MAX_RECORDING = 16

const SOUND_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']

function noteName(frequency: number): string {
  const midi = Math.round(69 + 12 * Math.log2(frequency / 440))
  return `${SOUND_NAMES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`
}

const INTERVALS = ['unison', 'minor second', 'major second', 'minor third', 'major third', 'perfect fourth', 'tritone', 'perfect fifth', 'minor sixth', 'major sixth', 'minor seventh', 'major seventh', 'octave']

function intervalName(first: number, second: number): string {
  const semitones = Math.abs(Math.round(12 * Math.log2(second / first)))
  return INTERVALS[semitones] ?? 'wide leap'
}

function makePattern(seed: number): boolean[] {
  // A four-beat pattern with at least one hit and at least one rest, so a child
  // always has something to copy and something to leave silent.
  const out = Array.from({ length: BEATS }, (_, index) => ((seed >> index) & 1) === 1)
  if (out.every(Boolean)) out[1] = false
  if (!out.some(Boolean)) out[0] = true
  return out
}

export function Music() {
  const { data, activeId } = useAcademy()
  const { on: soundOn, toggle: toggleSound, play } = useSound()
  const reduced = usePrefersReducedMotion()
  const [mode, setMode] = useState<Mode>('echo')
  const [stopToken,setStopToken]=useState(0)
  const [instrument, setInstrument] = useState<Instrument>('marimba')
  const [tempo, setTempo] = useState<TempoId>('normal')
  const beatMs = TEMPOS.find((entry) => entry.id === tempo)?.ms ?? 520

  // --- shared visuals -----------------------------------------------------
  const [playhead, setPlayhead] = useState(-1)
  const [activePad, setActivePad] = useState<string | null>(null)
  const [countdown, setCountdown] = useState<number | null>(null)
  const timers = useRef<number[]>([])
  const padTimer = useRef<number | null>(null)
  const pulseTimers = useRef<number[]>([])

  const clearTimers = useCallback(() => {
    stopAll()
    setPlayhead(-1)
    setCountdown(null)
    for (const id of timers.current) window.clearTimeout(id)
    timers.current = []
    for (const id of pulseTimers.current) window.clearTimeout(id)
    pulseTimers.current = []
  }, [])

  const flashPad = useCallback((id: string) => {
    setActivePad(id)
    if (padTimer.current) window.clearTimeout(padTimer.current)
    padTimer.current = window.setTimeout(() => setActivePad(null), 150)
  }, [])

  useEffect(
    () => () => {
      clearTimers()
      if (padTimer.current) window.clearTimeout(padTimer.current)
      for (const id of pulseTimers.current) window.clearTimeout(id)
    },
    [clearTimers],
  )

  // --- echo ---------------------------------------------------------------
  const [seed, setSeed] = useState(7)
  const model = useMemo(() => makePattern(seed), [seed])
  const [copy, setCopy] = useState<boolean[]>(() => Array(BEATS).fill(false))
  const [echoResult, setEchoResult] = useState<{ matched: boolean[]; clean: boolean } | null>(null)
  const [echoHistory, setEchoHistory] = useState<boolean[]>([])
  const [countIn, setCountIn] = useState(true)
  const logged = useRef(false)

  const playPattern = useCallback(() => {
    clearTimers()
    const beatSec = beatMs / 1000
    const lead = countIn ? BEATS * beatSec : 0
    const notes: NoteEvent[] = []

    if (countIn) {
      setCountdown(BEATS)
      for (let index = 0; index < BEATS; index += 1) {
        playDrum('hat', { at: index * beatSec, velocity: index === 0 ? 0.7 : 0.38 })
        timers.current.push(window.setTimeout(() => setCountdown(BEATS - index), index * beatMs))
      }
      timers.current.push(window.setTimeout(() => setCountdown(null), lead * 1000))
      playDrum('kick', { at: 0, velocity: 0.4 })
    }

    // Kip's pattern is a groove, not four beeps: a pitched note on every hit on
    // top of a soft backbeat, with a bass root so the pattern has a floor.
    model.forEach((hit, index) => {
      if (!hit) return
      notes.push({ f: tone(ECHO_MELODY[index % ECHO_MELODY.length]), at: lead + index * beatSec, d: 0.42, instrument, velocity: 0.85 })
    })
    for (let beat = 0; beat < BEATS; beat += 1) {
      playDrum('hat', { at: lead + beat * beatSec, velocity: beat % 2 === 0 ? 0.24 : 0.16 })
    }
    playDrum('kick', { at: lead, velocity: 0.55 })
    playDrum('kick', { at: lead + 2 * beatSec, velocity: 0.4 })
    playDrum('snare', { at: lead + beatSec, velocity: 0.28 })
    playDrum('snare', { at: lead + 3 * beatSec, velocity: 0.28 })
    playNote(tone(-12), { at: lead, d: 0.55, instrument: 'bass', velocity: 0.7 })
    playNote(tone(-5), { at: lead + 2 * beatSec, d: 0.55, instrument: 'bass', velocity: 0.58 })
    playNotes(notes)
    play('tap')

    model.forEach((_, index) => {
      timers.current.push(window.setTimeout(() => setPlayhead(index), lead * 1000 + index * beatMs))
    })
    timers.current.push(window.setTimeout(() => setPlayhead(-1), (lead + BEATS * beatSec) * 1000))
  }, [beatMs, clearTimers, countIn, instrument, model, play])

  const toggleBeat = (index: number) => {
    if (echoResult) return
    flashPad(`echo-${index}`)
    if (!copy[index]) {
      playNote(tone(ECHO_MELODY[index % ECHO_MELODY.length] - 12), { d: 0.3, instrument, velocity: 0.7 })
    } else {
      play('tap')
    }
    setCopy((current) => current.map((value, position) => (position === index ? !value : value)))
  }

  const checkCopy = () => {
    if (echoResult) return
    const matched = model.map((hit, index) => hit === copy[index])
    const clean = matched.every(Boolean)
    setEchoResult({ matched, clean })
    if (!logged.current) {
      logged.current = true
      setEchoHistory((current) => [...current, clean])
    }
    play(clean ? 'combo' : matched.filter(Boolean).length >= 3 ? 'correct' : 'wrong')
  }

  const playMyAnswer = () => {
    clearTimers()
    const notes = copy.flatMap((hit, index) =>
      hit
        ? [{ f: tone(ECHO_MELODY[index % ECHO_MELODY.length] - 12), at: (index * beatMs) / 1000, d: 0.42, instrument, velocity: 0.8 }]
        : [],
    )
    playNotes(notes)
    play('tap')
  }

  const nextEcho = () => {
    clearTimers()
    setSeed((value) => value + 13)
    setCopy(Array(BEATS).fill(false))
    setEchoResult(null)
    setPlayhead(-1)
    setCountdown(null)
    logged.current = false
    play('tap')
  }

  const echoClean = echoHistory.filter(Boolean).length

  // --- pitch --------------------------------------------------------------
  const [pitchRound, setPitchRound] = useState(0)
  const [pitchAnswer, setPitchAnswer] = useState<'higher' | 'lower' | null>(null)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [activeTone, setActiveTone] = useState<'first' | 'second' | null>(null)
  const [closePitch, setClosePitch] = useState(false)

  const pitchPair = useMemo(() => {
    const base = 4 + (pitchRound % 7)
    const gap = closePitch ? 2 + (pitchRound % 2) : 7 + (pitchRound % 3)
    const second = base + gap
    // Swap on alternate rounds so the answer is not always "higher".
    return pitchRound % 2 === 0 ? [tone(base), tone(second)] : [tone(second), tone(base)]
  }, [closePitch, pitchRound])

  const playPair = useCallback(() => {
    clearTimers()
    for (const id of pulseTimers.current) window.clearTimeout(id)
    pulseTimers.current = []
    playNotes([
      { f: pitchPair[0], at: 0, d: 0.5, instrument, velocity: 0.85 },
      { f: pitchPair[1], at: 0.66, d: 0.5, instrument, velocity: 0.85 },
    ])
    play('tap')
    setActiveTone('first')
    pulseTimers.current.push(window.setTimeout(() => setActiveTone('second'), 660))
    pulseTimers.current.push(window.setTimeout(() => setActiveTone(null), 1220))
  }, [clearTimers, instrument, pitchPair, play])

  const answerPitch = (answer: 'higher' | 'lower') => {
    if (pitchAnswer) return
    setPitchAnswer(answer)
    const correct = answer === (pitchPair[1] > pitchPair[0] ? 'higher' : 'lower')
    if (correct) {
      setStreak((value) => {
        const next = value + 1
        setBestStreak((best) => Math.max(best, next))
        return next
      })
      play(streak + 1 >= 3 ? 'combo' : 'correct')
    } else {
      setStreak(0)
      play('wrong')
    }
  }

  const nextPitch = () => {
    clearTimers()
    setActiveTone(null)
    setPitchRound((round) => round + 1)
    setPitchAnswer(null)
  }

  // --- build a bar ---------------------------------------------------------
  const [steps, setSteps] = useState<number[]>(DEFAULT_STEPS)
  const [meter, setMeter] = useState<3 | 4>(4)
  const totalBeats = steps.reduce((sum, index) => sum + NOTE_VALUES[index].beats, 0)
  const barComplete = Math.abs(totalBeats - meter) < 0.001

  const cycleStep = (index: number) => {
    clearTimers()
    setPlayhead(-1)
    const nextValue = (steps[index] + 1) % NOTE_VALUES.length
    const selected = NOTE_VALUES[nextValue]
    flashPad(`step-${index}`)
    if (selected.beats === 0) {
      play('tap')
    } else {
      playNote(tone(SCALE[index].semi), { d: Math.min(0.9, Math.max(0.18, selected.beats * 0.36)), instrument, velocity: 0.8 })
    }
    setSteps((current) => current.map((value, position) => (position === index ? nextValue : value)))
  }

  const playBar = useCallback(() => {
    clearTimers()
    let at = 0
    const notes: NoteEvent[] = []
    const stepStarts: number[] = []
    steps.forEach((value, index) => {
      const selected = NOTE_VALUES[value]
      stepStarts.push(at)
      if (selected.beats > 0) {
        notes.push({
          f: tone(SCALE[index].semi),
          at,
          d: Math.max(0.16, selected.beats * beatMs / 1000 * .85),
          instrument,
          velocity: 0.82,
        })
      }
      at += selected.beats * beatMs / 1000
    })
    playNotes(notes)
    // A real pulse under the bar: kick on beat one, hat on every beat.
    for (let beat = 0; beat < meter; beat += 1) {
      playDrum(beat === 0 ? 'kick' : 'hat', { at: beat * beatMs / 1000, velocity: beat === 0 ? 0.5 : 0.18 })
    }
    play('tap')
    stepStarts.forEach((start, index) => {
      timers.current.push(window.setTimeout(() => setPlayhead(index), start * 1000))
    })
    timers.current.push(window.setTimeout(() => setPlayhead(-1), Math.max(at, 0.6) * 1000))
  }, [beatMs, clearTimers, instrument, meter, play, steps])

  const hearBeat = () => {
    // Quarter notes, not eighths: each of the meter's beats gets one.
    const next = Array.from({ length: 8 }, (_, index) => (index % 2 === 0 && index / 2 < meter ? 2 : 0))
    setSteps(next)
    clearTimers()
    for (let beat = 0; beat < meter; beat += 1) {
      playDrum(beat === 0 ? 'kick' : 'hat', { at: beat * beatMs / 1000, velocity: beat === 0 ? 0.6 : 0.25 })
    }
    play('tap')
  }

  // --- instruments ---------------------------------------------------------
  const hearInstrument = (id: Instrument) => {
    clearTimers()
    setActiveTone(null)
    setInstrument(id)
    // A major arpeggio shows off the attack, body and decay of the voice.
    playNotes([0, 4, 7, 12].map((semi, index) => ({ f: tone(semi), at: index * 0.16, d: 0.55, instrument: id, velocity: 0.82 })))
    play('tap')
  }

  // --- free play ----------------------------------------------------------
  const [recordingOn, setRecordingOn] = useState(false)
  const [recording, setRecording] = useState<
    { kind: 'note' | 'drum'; index: number; at: number; instrument: Instrument; octave: number }[]
  >([])
  const [octave, setOctave] = useState(0)
  const recordBase = useRef(0)

  const recordHit = useCallback(
    (kind: 'note' | 'drum', index: number) => {
      if (!recordingOn) return
      setRecording((current) =>
        current.length >= MAX_RECORDING
          ? current
          : [...current, { kind, index, at: performance.now() - recordBase.current, instrument, octave }],
      )
    },
    [instrument, octave, recordingOn],
  )

  // A full recording closes itself, so the child does not keep tapping into a
  // full buffer without knowing why nothing is saved.
  useEffect(() => {
    if (recordingOn && recording.length >= MAX_RECORDING) {
      setRecordingOn(false)
      play('level')
    }
  }, [play, recording.length, recordingOn])

  const hitNote = useCallback(
    (index: number) => {
      playNote(tone(SCALE[index].semi + octave), { d: 0.45, instrument, velocity: 0.85 })
      flashPad(`note-${index}`)
      recordHit('note', index)
    },
    [flashPad, instrument, octave, recordHit],
  )

  const hitDrum = useCallback(
    (index: number) => {
      playDrum(DRUM_KIT[index].id, { velocity: 0.9 })
      flashPad(`drum-${index}`)
      recordHit('drum', index)
    },
    [flashPad, recordHit],
  )

  useEffect(() => {
    if (mode !== 'play') return
    const keys = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k']
    const drums = ['z', 'x', 'c', 'v', 'b']
    function onKey(event: KeyboardEvent) {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (target && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)||target.isContentEditable)) return
      const noteIndex = keys.indexOf(event.key.toLowerCase())
      if (noteIndex >= 0) {
        event.preventDefault()
        hitNote(noteIndex)
        return
      }
      const drumIndex = drums.indexOf(event.key.toLowerCase())
      if (drumIndex >= 0) {
        event.preventDefault()
        hitDrum(drumIndex)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hitDrum, hitNote, mode])

  const toggleRecording = () => {
    if (recordingOn) {
      setRecordingOn(false)
      play('tap')
      return
    }
    clearTimers()
    setRecording([])
    recordBase.current = performance.now()
    setRecordingOn(true)
    play('streak')
  }

  const replayRecording = () => {
    if (!recording.length) return
    clearTimers()
    const notes: NoteEvent[] = []
    const hits: { kind: DrumKind; at: number; velocity?: number }[] = []
    for (const hit of recording) {
      if (hit.kind === 'note') {
        notes.push({ f: tone(SCALE[hit.index].semi + hit.octave), at: hit.at / 1000, d: 0.4, instrument: hit.instrument, velocity: 0.82 })
      } else {
        hits.push({ kind: DRUM_KIT[hit.index].id, at: hit.at / 1000, velocity: 0.88 })
      }
    }
    playNotes(notes)
    for (const hit of hits) playDrum(hit.kind, { at: hit.at, velocity: hit.velocity })
    play('tap')
  }

  const current = INSTRUMENTS[instrument]

  useEffect(()=>{const stop=()=>{clearTimers();setPlayhead(-1);setCountdown(null);setActiveTone(null);setRecordingOn(false)};stop();const hide=()=>{if(document.hidden)stop()};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide)},[clearTimers,mode])

  return (
    <div className="flex flex-col gap-5">
      <Patch className="relative overflow-hidden p-6 sm:p-8">
        <span className="absolute -right-12 -top-14 size-48 rounded-full bg-berry/30 blur-2xl" aria-hidden />
        <div className="relative grid items-center gap-4 sm:grid-cols-[1.35fr_0.65fr]">
          <div>
            <div className="flex flex-wrap gap-2">
              <Chip tone="berry">Music lab</Chip>
              <Chip tone="paper">K–12</Chip>
              <Chip tone="paper">6 instruments · 5 drums</Chip>
            </div>
            <h1 className="mt-4 text-[32px] font-black leading-[0.95] tracking-[-0.035em] sm:text-[40px]">
              Hear the beat.
              <br /> Then make it.
            </h1>
            <p className="mt-3 max-w-[470px] text-[13.5px] font-semibold leading-relaxed text-ink-soft">
              Beat, rhythm, pitch and timbre, played from this device. Copy Kip's groove, build a bar, or play the pads.
              Nothing is streamed and nothing leaves this device.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button variant={soundOn ? 'lime' : 'ink'} onClick={toggleSound}>
                {soundOn ? <Volume2 className="size-4" strokeWidth={3} /> : <VolumeX className="size-4" strokeWidth={3} />}
                {soundOn ? 'Sound on' : 'Sound off'}
              </Button>
              <Link to="/quest/music" className={buttonClass('paper', 'md')}>
                <Music2 className="size-4" strokeWidth={3} />
                Music mission
              </Link>
              <span className="text-[11.5px] font-semibold text-ink-faint">
                {data.built.length ? `${data.built.length} builds finished` : 'Leader: your own ear'}
              </span>
            </div>
          </div>
          <div className="flex justify-center">
            <KipMascot mood={barComplete ? 'happy' : 'idle'} className="w-[140px]" />
          </div>
        </div>
      </Patch>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setMode(item.id)}
            aria-pressed={mode === item.id}
            className={cx(
              'h-11 rounded-[11px] border-[2.5px] border-ink px-2 text-[11.5px] font-extrabold',
              mode === item.id ? 'bg-ink text-paper' : 'bg-card hover:bg-paper',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <Patch flat className="p-4">
        <div className="mb-3 flex justify-end"><Button size="sm" variant="paper" onClick={()=>{clearTimers();setStopToken(t=>t+1);setPlayhead(-1);setCountdown(null);setActiveTone(null);setRecordingOn(false)}}>Stop lab playback</Button></div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <SectionTitle>Your instrument</SectionTitle>
            <p className="mt-1 text-[12px] font-semibold text-ink-soft">
              {current.label} · {current.family}. {current.blurb}
            </p>
          </div>
          <span className={cx('text-[11px] font-extrabold uppercase tracking-[0.1em]', soundOn ? 'text-lime-deep' : 'text-ink-faint')}>
            {soundOn ? 'Tap to hear each one' : 'Sound is off'}
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {INSTRUMENT_LIST.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => hearInstrument(id)}
              aria-pressed={instrument === id}
              className={cx(
                'flex h-12 flex-col items-center justify-center rounded-[11px] border-[2.5px] border-ink text-[12px] font-extrabold',
                instrument === id ? 'bg-lime' : 'bg-card hover:bg-paper',
              )}
            >
              {INSTRUMENTS[id].label}
              <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-ink-faint">{INSTRUMENTS[id].family}</span>
            </button>
          ))}
        </div>
      </Patch>

      {mode === 'echo' && (
        <Patch flat className="p-5">
          <SectionTitle
            right={
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-faint">Tempo</span>
                {TEMPOS.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {clearTimers();setPlayhead(-1);setCountdown(null);setTempo(entry.id)}}
                    aria-pressed={tempo === entry.id}
                    className={cx(
                      'rounded-[8px] border-2 border-ink px-2 py-0.5 text-[10.5px] font-extrabold',
                      tempo === entry.id ? 'bg-lime' : 'bg-paper',
                    )}
                  >
                    {entry.label}
                  </button>
                ))}
              </div>
            }
          >
            Rhythm echo
          </SectionTitle>
          <p className="mt-1 text-[12.5px] font-semibold text-ink-soft">
            Listen to Kip's four beats, played on the {current.label.toLowerCase()}. Then light up the beats you heard and
            check your copy. A dark pad is a silent beat.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button variant="ink" onClick={playPattern}>
              <Play className="size-4" strokeWidth={3} /> Play Kip's pattern
            </Button>
            <Button variant="paper" onClick={nextEcho}>
              <RotateCcw className="size-4" strokeWidth={3} /> New pattern
            </Button>
            <button
              type="button"
              onClick={() => setCountIn((value) => !value)}
              aria-pressed={countIn}
              className={cx(
                'rounded-[9px] border-2 border-ink px-2.5 py-1 text-[10.5px] font-extrabold',
                countIn ? 'bg-cyan' : 'bg-paper',
              )}
            >
              Count-in
            </button>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-ink-soft">
              <Clock className="size-3.5" strokeWidth={3} />
              {beatMs / 1000}s per beat
            </span>
            {echoHistory.length > 0 && (
              <span className="inline-flex items-center gap-1 text-[12px] font-extrabold text-ink-soft">
                <Sparkles className="size-3.5 text-lime-deep" strokeWidth={3} />
                {echoClean} of {echoHistory.length} clean
              </span>
            )}
          </div>

          <p className="mt-5 text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">
            Your copy
            {countdown !== null && <span className="ml-2 text-berry-deep">Count-in {countdown}</span>}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {Array.from({ length: BEATS }, (_, index) => {
              const lit = copy[index]
              const matched = echoResult?.matched[index]
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => toggleBeat(index)}
                  disabled={Boolean(echoResult)}
                  aria-pressed={lit}
                  aria-label={`Beat ${index + 1}: ${lit ? 'a hit' : 'silent'}`}
                  className={cx(
                    'relative grid size-20 place-items-center rounded-[16px] border-[2.5px] border-ink text-[14px] font-black',
                    lit ? 'bg-cyan' : 'bg-card',
                    playhead === index && 'ring-4 ring-berry',
                    echoResult && matched && 'bg-lime',
                    echoResult && matched === false && 'bg-clay/70',
                    !reduced && 'transition-transform duration-150 active:translate-y-[2px] disabled:opacity-100',
                  )}
                >
                  {index + 1}
                  {echoResult && (
                    <span className="absolute right-1.5 top-1.5 text-[10px] font-black" aria-hidden>
                      {matched ? '✓' : '×'}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button variant="lime" onClick={checkCopy} disabled={Boolean(echoResult)}>
              <Check className="size-4" strokeWidth={3.5} /> Check my copy
            </Button>
            <Button variant="paper" onClick={playMyAnswer}>
              <Play className="size-4" strokeWidth={3} /> Play my answer
            </Button>
            {echoResult && (
              <span className={cx('text-[13px] font-extrabold', echoResult.clean ? 'text-lime-deep' : 'text-ink-soft')}>
                {echoResult.clean
                  ? 'Every beat matched.'
                  : `${echoResult.matched.filter(Boolean).length} of ${BEATS} matched. Kip's pattern is shown below.`}
              </span>
            )}
          </div>

          {(echoResult || !soundOn) && (
            <div className="mt-4 rounded-[14px] border-2 border-dashed border-ink/25 bg-paper p-3">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">
                Kip played{!soundOn && !echoResult ? ' · shown because sound is off' : ''}
              </p>
              <div className="mt-2 flex gap-2">
                {model.map((hit, index) => (
                  <span
                    key={index}
                    className={cx(
                      'grid size-9 place-items-center rounded-[9px] border-2 border-ink text-[11px] font-black',
                      hit ? 'bg-berry' : 'bg-card text-ink-faint',
                    )}
                    aria-label={`Beat ${index + 1}: ${hit ? 'a hit' : 'silent'}`}
                    title={hit ? noteName(tone(ECHO_MELODY[index % ECHO_MELODY.length])) : 'Rest'}
                  >
                    {index + 1}
                  </span>
                ))}
              </div>
            </div>
          )}
          <p className="mt-3 text-[11px] font-semibold text-ink-faint">
            One score per pattern. Sound off? The pattern is shown so the game still works.
          </p>
        </Patch>
      )}

      {mode === 'pitch' && (
        <Patch flat className="p-5">
          <SectionTitle
            right={
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearTimers()
                    setActiveTone(null)
                    setClosePitch((value) => !value)
                    setPitchRound((round) => round + 1)
                    setPitchAnswer(null)
                    setStreak(0)
                  }}
                  aria-pressed={closePitch}
                  className={cx(
                    'rounded-[8px] border-2 border-ink px-2 py-0.5 text-[10.5px] font-extrabold',
                    closePitch ? 'bg-clay' : 'bg-paper',
                  )}
                >
                  {closePitch ? 'Close steps' : 'Wide steps'}
                </button>
                <span className="text-[11.5px] font-bold text-ink-faint">
                  Round {pitchRound + 1} · best streak {bestStreak}
                </span>
              </div>
            }
          >
            Higher or lower
          </SectionTitle>
          <p className="mt-1 text-[12.5px] font-semibold text-ink-soft">
            Play two {current.label.toLowerCase()} notes in order. Decide whether the second is higher or lower. Play again whenever you need.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex gap-2">
              {(['first', 'second'] as const).map((slot) => (
                <div
                  key={slot}
                  className={cx(
                    'grid size-16 place-items-center rounded-[14px] border-[2.5px] border-ink text-[11px] font-extrabold uppercase tracking-[0.08em]',
                    activeTone === slot ? 'bg-berry' : 'bg-card text-ink-faint',
                    !reduced && activeTone === slot && 'motion-pop',
                  )}
                >
                  {slot}
                </div>
              ))}
            </div>
            <Button variant="ink" onClick={playPair}>
              <Play className="size-4" strokeWidth={3} /> Play the two notes
            </Button>
            <span className="text-[12.5px] font-extrabold tabular-nums">Streak {streak}</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="paper" onClick={() => answerPitch('higher')} disabled={!!pitchAnswer}>
              Second is higher
            </Button>
            <Button variant="paper" onClick={() => answerPitch('lower')} disabled={!!pitchAnswer}>
              Second is lower
            </Button>
            <Button variant="lime" onClick={nextPitch}>
              Next round
            </Button>
          </div>
          {!soundOn && (
            <div className="mt-4 rounded-[14px] border-2 border-dashed border-ink/25 bg-paper p-3">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">
                Sound off · the taller bar is the higher note
              </p>
              <div className="mt-2 flex items-end gap-4">
                {pitchPair.map((frequency, index) => (
                  <div key={index} className="flex flex-col items-center gap-1">
                    <span
                      className={cx(
                        'w-10 rounded-t-[6px] border-[2.5px] border-ink',
                        activeTone === (index === 0 ? 'first' : 'second') ? 'bg-berry' : 'bg-cyan',
                      )}
                      style={{ height: `${36 + Math.max(0, Math.log2(frequency / 200)) * 70}px` }}
                    />
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink-faint">
                      {index === 0 ? 'first' : 'second'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {pitchAnswer && (
            <p className="mt-3 text-[13px] font-extrabold">
              {pitchAnswer === (pitchPair[1] > pitchPair[0] ? 'higher' : 'lower') ? 'Right.' : 'Not quite.'} The second
              tone was {pitchPair[1] > pitchPair[0] ? 'higher' : 'lower'} — a {intervalName(pitchPair[0], pitchPair[1])}.
            </p>
          )}
          <div className="mt-3 max-w-[220px]">
            <Meter value={Math.min(1, streak / 5)} tone={streak >= 3 ? 'lime' : 'cyan'} />
          </div>
          <p className="mt-3 text-[11px] font-semibold text-ink-faint">
            {noteName(pitchPair[0])} ({Math.round(pitchPair[0])} Hz) then {noteName(pitchPair[1])} (
            {Math.round(pitchPair[1])} Hz). Pitch is measured in Hertz.
          </p>
        </Patch>
      )}

      {mode === 'build' && (
        <Patch flat className="p-5">
          <SectionTitle
            right={
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-faint">Meter</span>
                {([4, 3] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {clearTimers();setPlayhead(-1);setMeter(value)}}
                    aria-pressed={meter === value}
                    className={cx(
                      'rounded-[8px] border-2 border-ink px-2 py-0.5 text-[10.5px] font-extrabold',
                      meter === value ? 'bg-lime' : 'bg-paper',
                    )}
                  >
                    {value}/4
                  </button>
                ))}
              </div>
            }
          >
            Build a bar
          </SectionTitle>
          <p className="mt-1 text-[12.5px] font-semibold text-ink-soft">
            Tap a step to change its value; each step plays its own pitch on the {current.label.toLowerCase()} so you can
            hear the bar as you edit. The bar is complete when the values add up to exactly {meter} beats, like a {meter}/4
            measure.
            Empty removes a slot; use Compose for timed rests.
          </p>
          <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8">
            {steps.map((value, index) => (
              <button
                key={index}
                type="button"
                onClick={() => cycleStep(index)}
                aria-label={`Step ${index + 1}: ${SCALE[index].name}, ${NOTE_VALUES[value].label}`}
                className={cx(
                  'flex h-24 flex-col items-center justify-center gap-1 rounded-[14px] border-[2.5px] border-ink px-1',
                  NOTE_VALUES[value].beats === 0 ? 'bg-paper text-ink-faint' : 'bg-card',
                  playhead === index && 'bg-lime',
                  activePad === `step-${index}` && 'ring-4 ring-berry',
                  !reduced && 'transition-transform duration-150 active:translate-y-[2px]',
                )}
              >
                <span className="text-[10px] font-extrabold uppercase tracking-[0.08em]">
                  {index + 1} · {SCALE[index].name}
                </span>
                <span className="text-[12px] font-black leading-none">{NOTE_VALUES[value].label}</span>
                <span className="text-[10px] font-bold text-ink-faint">{NOTE_VALUES[value].beats} b</span>
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="text-[12px] font-extrabold">Tempo <select aria-label="Bar tempo" value={tempo} onChange={e=>{clearTimers();setPlayhead(-1);setTempo(e.target.value as TempoId)}} className="rounded-lg border-2 border-ink bg-card p-2">{TEMPOS.map(t=><option key={t.id} value={t.id}>{t.label} / {t.ms/1000}s per beat</option>)}</select></label>
            <span className="text-[11.5px] font-extrabold uppercase tracking-[0.08em] text-ink-faint">
              {totalBeats} of {meter} beats
            </span>
            <Button variant="ink" onClick={playBar}>
              <Play className="size-4" strokeWidth={3} /> Play the bar
            </Button>
            <Button variant="paper" onClick={hearBeat}>
              <Music2 className="size-4" strokeWidth={3} /> Hear the beat
            </Button>
            <Button variant="paper" onClick={() => {clearTimers();setPlayhead(-1);setSteps(DEFAULT_STEPS)}}>
              <RotateCcw className="size-4" strokeWidth={3} /> Reset
            </Button>
            <span className={cx('text-[12.5px] font-extrabold', barComplete ? 'text-lime-deep' : 'text-ink-soft')}>
              {barComplete
                ? `Complete bar: ${meter} beats.`
                : totalBeats < meter
                  ? `${meter - totalBeats} beats short.`
                  : `${totalBeats - meter} beats over.`}
            </span>
          </div>
        </Patch>
      )}

      {mode === 'instruments' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {INSTRUMENT_LIST.map((id) => {
            const profile = INSTRUMENTS[id]
            return (
              <Patch flat key={id} className={cx('flex flex-col p-4', instrument === id && 'bg-lime/20')}>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[17px] font-black leading-tight">{profile.label}</h3>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-faint">{profile.family}</span>
                </div>
                <p className="mt-1.5 flex-1 text-[12px] font-semibold leading-relaxed text-ink-soft">{profile.blurb}</p>
                <div className="mt-3 flex items-center gap-2">
                  <Button size="sm" variant={instrument === id ? 'ink' : 'paper'} onClick={() => hearInstrument(id)}>
                    <Play className="size-3.5" strokeWidth={3} /> Hear it
                  </Button>
                  {instrument === id && <span className="text-[10.5px] font-extrabold uppercase tracking-[0.1em]">Chosen</span>}
                </div>
              </Patch>
            )
          })}
        </div>
      )}

      <div hidden={mode!=='compose'}><MelodyStudio key={activeId} active={mode==='compose'} stopToken={stopToken} instrument={instrument} soundOn={soundOn}/></div>

      {mode === 'play' && (
        <div className="flex flex-col gap-4">
          <Patch flat className="p-5">
            <SectionTitle
              right={
                <span className="text-[11.5px] font-bold text-ink-faint">
                  {recording.length} of {MAX_RECORDING} saved
                </span>
              }
            >
              Note pads
            </SectionTitle>
            <p className="mt-1 text-[12.5px] font-semibold text-ink-soft">
              A C-major scale on the {current.label.toLowerCase()}. Tap a pad or use the keys A–K; press Record first and
              the tune records up to sixteen hits.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-faint">Octave</span>
              {[
                { label: 'Low', value: -12 },
                { label: 'Middle', value: 0 },
                { label: 'High', value: 12 },
              ].map((entry) => (
                <button
                  key={entry.value}
                  type="button"
                  onClick={() => setOctave(entry.value)}
                  aria-pressed={octave === entry.value}
                  className={cx(
                    'rounded-[8px] border-2 border-ink px-2 py-0.5 text-[10.5px] font-extrabold',
                    octave === entry.value ? 'bg-cyan' : 'bg-paper',
                  )}
                >
                  {entry.label}
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-8">
              {SCALE.map((note, index) => (
                <button
                  key={`${note.name}-${index}`}
                  type="button"
                  onClick={() => hitNote(index)}
                  aria-label={`Play ${note.name}${index === SCALE.length - 1 ? ' one octave up' : ''}`}
                  className={cx(
                    'flex h-24 flex-col items-center justify-center gap-1 rounded-[14px] border-[2.5px] border-ink text-[13px] font-black',
                    activePad === `note-${index}` ? 'bg-cyan' : 'bg-card',
                    !reduced && 'transition-transform duration-100 active:translate-y-[2px]',
                  )}
                >
                  <span>{note.name}</span>
                  <span className="text-[10px] font-bold text-ink-faint">{['a', 's', 'd', 'f', 'g', 'h', 'j', 'k'][index]}</span>
                </button>
              ))}
            </div>

            <p className="mt-4 text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">Drums</p>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {DRUM_KIT.map((drum, index) => (
                <button
                  key={drum.id}
                  type="button"
                  onClick={() => hitDrum(index)}
                  aria-label={`Play ${drum.label}`}
                  className={cx(
                    'flex h-16 flex-col items-center justify-center gap-0.5 rounded-[12px] border-[2.5px] border-ink',
                    activePad === `drum-${index}` ? 'bg-clay' : 'bg-paper',
                    !reduced && 'transition-transform duration-100 active:translate-y-[2px]',
                  )}
                >
                  <span className="text-[12.5px] font-black">{drum.label}</span>
                  <span className="text-[10px] font-semibold text-ink-faint">{drum.hint}</span>
                </button>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button variant={recordingOn ? 'ink' : 'lime'} onClick={toggleRecording}>
                {recordingOn ? <Check className="size-4" strokeWidth={3} /> : <Play className="size-4" strokeWidth={3} />}
                {recordingOn ? 'Stop recording' : 'Record my tune'}
              </Button>
              <Button variant="paper" onClick={replayRecording} disabled={!recording.length}>
                <Play className="size-4" strokeWidth={3} /> Replay
              </Button>
              <Button variant="paper" onClick={() => setRecording([])} disabled={!recording.length}>
                <RotateCcw className="size-4" strokeWidth={3} /> Clear
              </Button>
              {recordingOn && (
                <span className="text-[11.5px] font-extrabold text-ink-soft">
                  Recording — {MAX_RECORDING - recording.length} hits left.
                </span>
              )}
            </div>
          </Patch>
        </div>
      )}

      <Patch flat className="p-5">
        <SectionTitle>What the missions ask</SectionTitle>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            ['K–2', 'Count the beats in a whole note, name the instrument family, hear loud and soft.'],
            ['3–5', 'Rests, dotted notes, 3/4 and 4/4 time signatures, tempo words.'],
            ['6–8 and 9–12', 'Intervals, key signatures, chords, cadences and harmony.'],
          ].map(([label, body]) => (
            <div key={label} className="rounded-[14px] border-[2.5px] border-ink bg-paper p-3.5">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">{label}</p>
              <p className="mt-1.5 text-[13px] font-semibold leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </Patch>
    </div>
  )
}
