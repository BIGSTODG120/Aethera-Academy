import { describe, expect, test } from 'bun:test'

import { DRUM_KIT, INSTRUMENTS, INSTRUMENT_LIST } from '../src/app/lib/sound'

// The music lab synthesises every voice. These checks describe the timbre data
// itself, so a regression that makes two instruments identical, or a mix that
// would clip, fails before anyone has to listen for it.

describe('instrument voices', () => {
  test('six instruments, each with a unique id, name and family', () => {
    expect(INSTRUMENT_LIST.length).toBe(6)
    expect(new Set(INSTRUMENT_LIST).size).toBe(6)
    expect(new Set(INSTRUMENT_LIST.map((id) => INSTRUMENTS[id].label)).size).toBe(6)
    for (const id of INSTRUMENT_LIST) expect(INSTRUMENTS[id].id).toBe(id)
  })

  test('every instrument has a real partial set and a short attack', () => {
    for (const id of INSTRUMENT_LIST) {
      const profile = INSTRUMENTS[id]
      expect(profile.partials.length).toBeGreaterThanOrEqual(2)
      expect(profile.attack).toBeGreaterThan(0)
      expect(profile.attack).toBeLessThan(0.1)
      let previous = 0
      for (const partial of profile.partials) {
        expect(partial.ratio).toBeGreaterThan(previous)
        previous = partial.ratio
        expect(partial.gain).toBeGreaterThan(0)
        expect(partial.gain).toBeLessThanOrEqual(1)
        expect(partial.decay).toBeGreaterThan(0)
      }
    }
  })

  test('no two instruments share the same partial signature', () => {
    const signatures = INSTRUMENT_LIST.map((id) =>
      INSTRUMENTS[id].partials.map((partial) => `${partial.ratio}:${partial.type}:${partial.gain}`).join('|'),
    )
    expect(new Set(signatures).size).toBe(signatures.length)
  })

  test('each partial set stays under unity before the limiter', () => {
    for (const id of INSTRUMENT_LIST) {
      const profile = INSTRUMENTS[id]
      const total = profile.partials.reduce((sum, partial) => sum + partial.gain, 0)
      expect(total).toBeLessThanOrEqual(1)
    }
  })

  test('the wind and organ hold; the struck voices ring', () => {
    expect(INSTRUMENTS.flute.sustain).toBe(true)
    expect(INSTRUMENTS.organ.sustain).toBe(true)
    for (const id of ['marimba', 'pluck', 'bell', 'bass'] as const) {
      expect(INSTRUMENTS[id].sustain).toBeUndefined()
    }
  })

  test('the drum kit covers five distinct voices', () => {
    expect(DRUM_KIT.length).toBe(5)
    expect(new Set(DRUM_KIT.map((drum) => drum.id)).size).toBe(5)
    expect(new Set(DRUM_KIT.map((drum) => drum.label)).size).toBe(5)
    for (const drum of DRUM_KIT) {
      expect(drum.label.trim().length).toBeGreaterThan(1)
      expect(drum.hint.trim().length).toBeGreaterThan(1)
    }
  })
})
