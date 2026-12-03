import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { DEFAULT_MUSIC, musicTrack, type MusicPrefs } from '../academy/music'
import { useAcademy } from '../academy/store'

// Background music, off until a grown-up turns it on. One audio element, looped,
// served from the build itself, so it works with the network off and reports
// nothing. The volume is its own setting: turning the sound effects down does
// not have to silence the music, or the other way round.

interface MusicValue {
  prefs: MusicPrefs
  playing: boolean
  toggle: () => void
  setPrefs: (patch: Partial<MusicPrefs>) => void
}

const MusicContext = createContext<MusicValue | null>(null)

export function MusicProvider({ children }: { children: ReactNode }) {
  const { data, setMusic } = useAcademy()
  const prefs = data.music ?? DEFAULT_MUSIC
  const track = musicTrack(prefs.track)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)

  // Volume is applied immediately, without restarting the track.
  useEffect(() => {
    const audio = audioRef.current
    if (audio) audio.volume = Math.max(0, Math.min(1, prefs.volume))
  }, [prefs.volume])

  // Starting, stopping and switching tracks all go through play()/pause().
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (!prefs.on) {
      audio.pause()
      return
    }
    const attempt = audio.play()
    if (attempt) {
      attempt.catch((error: DOMException) => {
        // Only a refusal (no tap yet) should turn the switch off. Changing track
        // aborts the previous play(), and that is not a failure.
        if (error?.name !== 'NotAllowedError') return
        setPlaying(false)
        setMusic({ on: false })
      })
    }
  }, [prefs.on, prefs.track, setMusic])

  useEffect(
    () => () => {
      audioRef.current?.pause()
    },
    [],
  )

  const toggle = useCallback(() => setMusic({ on: !prefs.on }), [prefs.on, setMusic])
  const setPrefs = useCallback((patch: Partial<MusicPrefs>) => setMusic(patch), [setMusic])

  const value = useMemo<MusicValue>(
    () => ({ prefs, playing, toggle, setPrefs }),
    [playing, prefs, setPrefs, toggle],
  )

  return (
    <MusicContext.Provider value={value}>
      <audio
        ref={audioRef}
        src={`${import.meta.env.BASE_URL}${track.file}`}
        loop
        preload="none"
        aria-hidden
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        // A missing or unreadable file must not leave the switch claiming music.
        onError={() => {
          setPlaying(false)
          setMusic({ on: false })
        }}
        className="hidden"
      />
      {children}
    </MusicContext.Provider>
  )
}

export function useMusic(): MusicValue {
  const value = useContext(MusicContext)
  if (!value) throw new Error('useMusic must be used inside MusicProvider')
  return value
}
