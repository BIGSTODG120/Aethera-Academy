// Optional background music. Two short, loopable beds supplied by the owner,
// both under the Pixabay Content License (see docs/music-credits.md).
//
// The files are part of the build: nothing streams, nothing is tracked, and the
// player is off until someone turns it on. A track that cannot play (for
// example, a browser that blocks audio) turns itself back off rather than
// pretending to play.

export interface MusicTrack {
  id: string
  title: string
  /** Path under the app's base URL, so it works at the root and under a sub-path. */
  file: string
  credit: string
  license: string
}

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'playground',
    title: 'Playground',
    file: 'music/prettyjohn1-kids-kids-music-604448.mp3',
    credit: 'prettyjohn1 via Pixabay',
    license: 'Pixabay Content License',
  },
  {
    id: 'happy-fifteen',
    title: 'Happy kids (15 seconds)',
    file: 'music/bombinsound-happy-kids-background-music-15-second-499550.mp3',
    credit: 'BombinSound via Pixabay',
    license: 'Pixabay Content License',
  },
]

export interface MusicPrefs {
  /** Off by default: a child's device should be quiet until asked. */
  on: boolean
  track: string
  volume: number
}

export const DEFAULT_MUSIC: MusicPrefs = { on: false, track: MUSIC_TRACKS[0].id, volume: 0.35 }

/** The chosen track, or the first one when a stored id is gone. */
export function musicTrack(id: string): MusicTrack {
  return MUSIC_TRACKS.find((track) => track.id === id) ?? MUSIC_TRACKS[0]
}

/** A stored music preference is never trusted: unknown tracks and volumes are clamped. */
export function coerceMusic(raw: unknown): MusicPrefs {
  const value = (raw && typeof raw === 'object' ? raw : {}) as Partial<MusicPrefs>
  const volume =
    typeof value.volume === 'number' && Number.isFinite(value.volume)
      ? Math.max(0, Math.min(1, value.volume))
      : DEFAULT_MUSIC.volume
  return {
    on: value.on === true,
    track: MUSIC_TRACKS.some((track) => track.id === value.track) ? (value.track as string) : DEFAULT_MUSIC.track,
    volume,
  }
}
