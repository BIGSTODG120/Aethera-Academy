import { Square, Volume2 } from 'lucide-react'
import type { ReactNode } from 'react'

import { activeWordIndex } from '../academy/voice'
import { Button } from './ui'
import { useVoice } from './VoiceProvider'
import { cx } from '../lib/cx'

/**
 * "Read it to me". One tap speaks the parts in order; a second tap stops. The
 * speaker only appears when the browser has a speech engine, so no child is
 * offered a button that cannot work.
 */
export function ListenButton({
  parts,
  id,
  band,
  label = 'Read it to me',
  stopLabel = 'Stop',
  className,
  size = 'sm',
  variant = 'paper',
}: {
  parts: string[]
  id: string
  band?: string
  label?: string
  stopLabel?: string
  className?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'ink' | 'lime' | 'paper' | 'ghost'
}) {
  const { speak, stop, speakingId, supported } = useVoice()
  if (!supported) return null
  const active = speakingId === id
  return (
    <Button
      size={size}
      variant={active ? 'lime' : variant}
      className={className}
      aria-pressed={active}
      onClick={() => {
        if (active) stop()
        else speak(parts, { id, band })
      }}
    >
      {active ? (
        <Square className="size-3.5" strokeWidth={3} fill="currentColor" />
      ) : (
        <Volume2 className="size-4" strokeWidth={2.8} />
      )}
      {active ? stopLabel : label}
    </Button>
  )
}

/** A small speaker for a chat bubble or a card header. */
export function SpeakIconButton({
  parts,
  id,
  band,
  label = 'Read this aloud',
  className,
}: {
  parts: string[]
  id: string
  band?: string
  label?: string
  className?: string
}) {
  const { speak, stop, speakingId, supported } = useVoice()
  if (!supported) return null
  const active = speakingId === id
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? 'Stop reading' : label}
      title={active ? 'Stop reading' : label}
      onClick={() => {
        if (active) stop()
        else speak(parts, { id, band })
      }}
      className={cx(
        'grid size-6 shrink-0 place-items-center rounded-[7px] border-2 border-ink transition-colors',
        active ? 'bg-lime' : 'bg-paper hover:bg-lime/50',
        className,
      )}
    >
      {active ? (
        <Square className="size-2.5" strokeWidth={4} fill="currentColor" />
      ) : (
        <Volume2 className="size-3" strokeWidth={3} />
      )}
    </button>
  )
}

/**
 * The prompt, with the word being spoken marked. Words are matched by their
 * offsets in the normalized text, which is what the speech engine reports, so
 * the highlight follows the voice instead of guessing at a timer.
 */
export function ReadAlongText({
  text,
  activeChar,
  className,
}: {
  text: string
  activeChar?: number
  className?: string
}) {
  if (activeChar === undefined || activeChar < 0) {
    return <span className={className}>{text}</span>
  }
  const words = [...text.matchAll(/\S+/g)]
  if (!words.length) return <span className={className}>{text}</span>
  const active = activeWordIndex(text, activeChar)

  const out: ReactNode[] = []
  let cursor = 0
  words.forEach((word, index) => {
    const at = word.index ?? 0
    if (at > cursor) out.push(text.slice(cursor, at))
    out.push(
      <span
        key={`${at}-${index}`}
        className={cx(
          'rounded-[4px] transition-colors duration-100',
          index === active && 'bg-lime px-0.5 text-ink',
        )}
      >
        {word[0]}
      </span>,
    )
    cursor = at + word[0].length
  })
  if (cursor < text.length) out.push(text.slice(cursor))

  return <span className={className}>{out}</span>
}
