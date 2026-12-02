import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react'

import { useAcademy } from '../academy/store'
import { playCue, setSoundEnabled, setSoundVolume, type Cue } from '../lib/sound'

// The app's sound switch. The preference lives in the vault so it survives a
// reload and follows the device rather than a learner, and every page can ask
// for a cue without knowing whether an AudioContext exists yet.

interface SoundValue {
  on: boolean
  volume: number
  toggle: () => void
  setVolume: (next: number) => void
  play: (cue: Cue) => boolean
}

const SoundContext = createContext<SoundValue | null>(null)

export function SoundProvider({ children }: { children: ReactNode }) {
  const { data, setSound, setVolume } = useAcademy()
  const on = data.sound
  const volume = data.volume

  // Keep the audio engine in step with the vault, including a mute mid-cue.
  useEffect(() => {
    setSoundEnabled(on)
    setSoundVolume(volume)
  }, [on, volume])

  const value = useMemo<SoundValue>(
    () => ({
      on,
      volume,
      toggle: () => setSound(!on),
      setVolume,
      play: (cue: Cue) => {
        if (!on) return false
        return playCue(cue)
      },
    }),
    [on, setSound, setVolume, volume],
  )

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
}

export function useSound(): SoundValue {
  const value = useContext(SoundContext)
  if (!value) throw new Error('useSound must be used inside SoundProvider')
  return value
}

/** Convenience for a component that only needs to fire a cue. */
export function useCue() {
  const { play } = useSound()
  return play
}
