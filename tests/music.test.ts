import { describe, expect, test } from 'bun:test'

import { coerceMusic, DEFAULT_MUSIC, musicTrack, MUSIC_TRACKS } from '../src/app/academy/music'

describe('background music', () => {
  test('the academy is silent until someone turns the music on', () => {
    expect(DEFAULT_MUSIC.on).toBe(false)
    expect(coerceMusic(undefined).on).toBe(false)
    expect(coerceMusic({ on: 'yes' }).on).toBe(false)
    expect(coerceMusic({ on: true }).on).toBe(true)
  })

  test('a stored track that no longer exists falls back to the first one', () => {
    expect(coerceMusic({ track: 'gone' }).track).toBe(MUSIC_TRACKS[0].id)
    expect(coerceMusic({ track: MUSIC_TRACKS[1].id }).track).toBe(MUSIC_TRACKS[1].id)
    expect(musicTrack('gone').id).toBe(MUSIC_TRACKS[0].id)
  })

  test('the volume is kept inside 0 and 1', () => {
    expect(coerceMusic({ volume: 4 }).volume).toBe(1)
    expect(coerceMusic({ volume: -2 }).volume).toBe(0)
    expect(coerceMusic({ volume: Number.NaN }).volume).toBe(DEFAULT_MUSIC.volume)
  })

  test('every track carries a file, a credit and a licence', () => {
    for (const track of MUSIC_TRACKS) {
      expect(track.file).toMatch(/^music\/.+\.mp3$/)
      expect(track.credit.length).toBeGreaterThan(3)
      expect(track.license).toContain('Pixabay')
    }
  })
})
