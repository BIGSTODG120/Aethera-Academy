import { useEffect, useState } from 'react'

import { BANK_SIZE, type GradeBandId } from '../academy/curriculum'
import { SAMPLE_QUESTIONS } from '../academy/sample-questions'
import type { DemoQuestion } from '../academy/samples'
import { spokenOptions } from '../academy/voice'
import { ListenButton } from './ReadAlong'
import { Button, Chip } from './ui'
import { cx } from '../lib/cx'
import { fromField, fromPressable } from '../lib/keys'

const BANDS: { id: GradeBandId; label: string }[] = [
  { id: 'K-2', label: 'K–2' },
  { id: '3-5', label: '3–5' },
  { id: '6-8', label: '6–8' },
  { id: '9-12', label: '9–12' },
]

/** A sample from the band, never the one just shown when the band has another. */
function sampleFor(band: GradeBandId, avoid?: string): DemoQuestion {
  const list = SAMPLE_QUESTIONS[band]
  const pool = avoid ? list.filter((question) => question.id !== avoid) : list
  return pool[Math.floor(Math.random() * pool.length)] ?? list[0]
}

/**
 * A real question from the bank, playable without an account. This is the
 * shortest honest demo of the product: pick a band, answer, read the reason.
 *
 * The questions are drawn from the bank at build time (`samples.ts`), so the
 * page does not fetch the whole bank to show one card.
 */
export function TryQuestion() {
  const [band, setBand] = useState<GradeBandId>('3-5')
  const [picked, setPicked] = useState<string | null>(null)
  const [current, setCurrent] = useState<DemoQuestion>(() => sampleFor('3-5'))

  function chooseBand(next: GradeBandId) {
    setBand(next)
    setPicked(null)
    setCurrent(sampleFor(next))
  }

  function next() {
    setPicked(null)
    setCurrent(sampleFor(band, current.id))
  }

  const answered = picked !== null
  const correct = picked === current.answer

  // The public demo answers to the same keys as a mission: 1–4 to pick,
  // Enter for the next question.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (fromField(event)) return
      if (event.key === 'Enter') {
        if (answered && !fromPressable(event)) {
          event.preventDefault()
          next()
        }
        return
      }
      const slot = Number(event.key)
      if (slot < 1 || slot > 4 || answered) return
      const option = current.options[slot - 1]
      if (!option) return
      event.preventDefault()
      setPicked(option)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [answered, current, next])

  return (
    <section className="overflow-hidden rounded-[22px] border-[2.5px] border-ink bg-card shadow-[5px_5px_0_var(--color-ink)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-[2.5px] border-ink bg-ink px-4 py-2.5 text-paper">
        <p className="flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em]">
          <span className="inline-block size-2 rounded-full bg-lime" />
          Try a real question · no account
        </p>
        <div className="flex flex-wrap gap-1.5">
          {BANDS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={band === item.id}
              onClick={() => chooseBand(item.id)}
              className={cx(
                'h-7 rounded-full border-2 border-paper/30 px-2.5 text-[10.5px] font-extrabold transition-colors',
                band === item.id ? 'border-lime bg-lime text-ink' : 'text-paper/70 hover:border-paper hover:text-paper',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 p-4 sm:grid-cols-[1.15fr_1fr] sm:p-5">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Chip tone="blue">Math</Chip>
            <Chip tone="paper">Grade {band}</Chip>
            <Chip tone="paper">From the {BANK_SIZE.toLocaleString()}-question bank</Chip>
          </div>
          <p className="mt-3 text-[17px] font-extrabold leading-snug tracking-[-0.01em]">{current.prompt}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <ListenButton
              parts={[current.prompt, spokenOptions(current)]}
              id={`try-${current.id}`}
              band={band}
              label="Read it to me"
            />
            <span className="text-[10.5px] font-bold text-ink-faint">
              {band === 'K-2' ? 'Built for a child who cannot read the question yet.' : 'Spoken by this device, not a server.'}
            </span>
          </div>
          <div className="mt-3 grid gap-2">
            {current.options.map((option) => {
              const isAnswer = option === current.answer
              const isPicked = option === picked
              return (
                <button
                  key={option}
                  type="button"
                  disabled={answered}
                  onClick={() => setPicked(option)}
                  className={cx(
                    'flex items-center justify-between gap-2 rounded-[11px] border-[2.5px] border-ink px-3 py-2 text-left text-[13px] font-extrabold transition-colors',
                    !answered && 'hover:bg-lime/40',
                    answered && isAnswer && 'bg-lime',
                    answered && isPicked && !isAnswer && 'bg-berry/30',
                    answered && !isPicked && !isAnswer && 'opacity-60',
                  )}
                >
                  {option}
                  {answered && isAnswer && <span className="text-[11px] uppercase tracking-[0.1em]">Correct</span>}
                  {answered && isPicked && !isAnswer && <span className="text-[11px] uppercase tracking-[0.1em]">Your pick</span>}
                </button>
              )
            })}
          </div>
        </div>

        <div
          aria-live="polite"
          className={cx(
            'flex flex-col justify-between rounded-[14px] border-[2.5px] border-ink p-3.5',
            answered ? (correct ? 'bg-lime' : 'bg-paper') : 'bg-paper',
          )}
        >
          {answered ? (
            <>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-soft">
                  {correct ? 'Right — here is why' : 'Not quite — here is why'}
                </p>
                <p className="mt-1.5 text-[13px] font-bold leading-relaxed">{current.explanation}</p>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <Button size="sm" variant="ink" onClick={next}>
                  Another question
                </Button>
                <span className="text-[10.5px] font-bold text-ink-soft">Answer, reason, retry — the whole loop.</span>
              </div>
            </>
          ) : (
            <>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-soft">How this works</p>
                <p className="mt-1.5 text-[13px] font-bold leading-relaxed">
                  Pick an answer. The academy marks it and explains the reasoning — then you can try the next one, or the
                  same lab at another grade.
                </p>
              </div>
              <p className="mt-3 text-[10.5px] font-bold text-ink-soft">
                Everything on this page runs on this device. Nothing is sent anywhere.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
