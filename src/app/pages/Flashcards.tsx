import { Check, RotateCcw, Shuffle, Sparkles, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'

import { labsForGrade, subjectById, type Question } from '../academy/curriculum'
import { buildRotatingQuest } from '../academy/quests'
import { getStandard } from '../academy/standards'
import { useAcademy } from '../academy/store'
import { spokenAnswer } from '../academy/voice'
import { KipMascot } from '../components/KipMascot'
import { ListenButton } from '../components/ReadAlong'
import { useVoice } from '../components/VoiceProvider'
import { Button, buttonClass, Chip, Field, Meter, Patch, Select } from '../components/ui'
import { cx } from '../lib/cx'
import { fromField } from '../lib/keys'

const DECK = 20

export function Flashcards() {
  const { data } = useAcademy()
  const { speak, stop, prefs: voicePrefs } = useVoice()
  const profile = data.profile
  const standard = getStandard(profile?.stateCode ?? 'US')

  const labs = labsForGrade(profile?.ageBand ?? '3-5')
  const [subjectId, setSubjectId] = useState<string>(labs[0].id)
  const [round, setRound] = useState(0)
  const [deck, setDeck] = useState<Question[]>(() =>
    buildRotatingQuest(labs[0].id, standard, profile?.ageBand, data.answers, DECK),
  )
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState(0)
  const [again, setAgain] = useState(0)

  const subject = subjectById(subjectId) ?? labs[0]
  const current = deck[index]
  const finished = index >= deck.length
  const cardId = current ? `card-${current.id}` : 'card-empty'
  const cardParts = current ? (flipped ? [spokenAnswer(current)] : [current.prompt]) : []

  const rebuild = useCallback(
    (nextSubject: string) => {
      const deckQuestions = buildRotatingQuest(
        subjectById(nextSubject)?.id ?? labs[0].id,
        standard,
        profile?.ageBand,
        data.answers,
        DECK,
      )
      setDeck(deckQuestions)
      setIndex(0)
      setFlipped(false)
      setKnown(0)
      setAgain(0)
      setRound((value) => value + 1)
    },
    [standard, profile?.ageBand, labs],
  )

  const advance = useCallback(
    (gotIt: boolean) => {
      if (!flipped) return
      setKnown((value) => value + (gotIt ? 1 : 0))
      setAgain((value) => value + (gotIt ? 0 : 1))
      setFlipped(false)
      setIndex((value) => value + 1)
    },
    [flipped],
  )

  // The flip is the moment the card becomes useful, so it is read when the
  // learner has the voice on.
  useEffect(() => {
    if (!current || !voicePrefs.autoRead) return
    speak([flipped ? spokenAnswer(current) : current.prompt], {
      id: cardId,
      band: profile?.ageBand,
    })
    return () => stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, flipped, voicePrefs.autoRead])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (finished || event.repeat) return
      // With the Lab menu focused, 1/2 belong to the menu, not to the card.
      if (fromField(event)) return
      if (event.code === 'Space') {
        event.preventDefault()
        setFlipped((value) => !value)
        return
      }
      if (!flipped) return
      if (event.key === '1') advance(false)
      if (event.key === '2') advance(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [advance, finished, flipped])

  const progress = useMemo(() => (deck.length ? (index / deck.length) * 100 : 0), [deck.length, index])

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-ink-faint">Play · Flashcards</p>
          <h1 className="mt-1 text-[30px] font-black leading-none tracking-[-0.03em]">Flip it till it sticks.</h1>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <Field label="Lab">
            <Select
              aria-label="Flashcard lab"
              value={subjectId}
              onChange={(event) => {
                setSubjectId(event.target.value)
                rebuild(event.target.value)
              }}
              className="w-[190px]"
            >
              {labs.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </Select>
          </Field>
          {!finished && (
            <ListenButton
              parts={cardParts}
              id={cardId}
              band={profile?.ageBand}
              label={flipped ? 'Hear the answer' : 'Read the card'}
            />
          )}
          <Button variant="paper" onClick={() => rebuild(subjectId)} aria-label="Shuffle a new deck">
            <Shuffle className="size-4" strokeWidth={3} />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Meter value={progress} tone="blue" className="h-3" />
        <span className="shrink-0 text-[11.5px] font-extrabold uppercase tracking-[0.1em] text-ink-soft tabular-nums">
          {Math.min(index + 1, deck.length)}/{deck.length}
        </span>
      </div>

      {finished ? (
        <Patch className="overflow-hidden p-0">
          <div className="flex flex-col items-center gap-4 px-6 py-8 text-center">
            <KipMascot mood={known >= deck.length - 2 ? 'happy' : 'idle'} className="w-[130px]" />
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">Deck finished</p>
              <h2 className="mt-1 text-[34px] font-black leading-none tracking-[-0.03em] tabular-nums">
                {known}
                <span className="text-[20px] text-ink-faint">/{deck.length}</span>
              </h2>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Chip tone="lime">
                <Check className="size-3" strokeWidth={3.5} /> {known} known
              </Chip>
              <Chip tone="paper">
                <RotateCcw className="size-3" strokeWidth={3} /> {again} to repeat
              </Chip>
              <Chip tone="blue">{subject.short}</Chip>
            </div>
            <div className="mt-2 flex w-full flex-col gap-2 sm:flex-row">
              <Button variant="lime" size="lg" className="flex-1" onClick={() => rebuild(subjectId)}>
                New deck
              </Button>
              <Link to={`/quest/${subject.id}`} className={buttonClass('ink', 'lg', 'w-full flex-1')}>
                Take the {subject.short.toLowerCase()} mission
              </Link>
            </div>
          </div>
        </Patch>
      ) : (
        <button
          type="button"
          onClick={() => setFlipped((value) => !value)}
          className="text-left"
          aria-label={flipped ? 'Show the question' : 'Show the answer'}
        >
          <Patch
            flat
            className={cx(
              'relative flex min-h-[300px] flex-col justify-between overflow-hidden p-6 transition-colors sm:p-8',
              flipped ? 'bg-lime' : 'bg-card',
            )}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/60">
                {flipped ? 'Answer' : 'Question'} · {subject.label}
              </span>
              <KipMascot mood={flipped ? 'happy' : 'idle'} className="w-9" />
            </div>
            <div className="py-6">
              {flipped ? (
                <>
                  <p className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-ink/60">Answer</p>
                  <p className="mt-1 text-[26px] font-black leading-tight tracking-[-0.02em] sm:text-[32px]">{current.answer}</p>
                  <p className="mt-3 max-w-[520px] text-[13.5px] font-semibold leading-relaxed text-ink/75">{current.explanation}</p>
                </>
              ) : (
                <p className="text-[24px] font-black leading-tight tracking-[-0.02em] sm:text-[30px]">{current.prompt}</p>
              )}
            </div>
            <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink/55">
              {flipped ? 'Rate yourself below' : 'Tap the card or press space to flip'}
            </span>
          </Patch>
        </button>
      )}

      {!finished && (
        <div className="grid grid-cols-2 gap-3">
          <Button variant="paper" size="lg" onClick={() => advance(false)} disabled={!flipped}>
            <RotateCcw className="size-4" strokeWidth={3} />
            Again
          </Button>
          <Button variant="lime" size="lg" onClick={() => advance(true)} disabled={!flipped}>
            <Check className="size-4" strokeWidth={3.5} />
            Got it
          </Button>
        </div>
      )}

      <div className="flex items-center justify-between px-1 text-[11.5px] font-semibold text-ink-faint">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="size-3.5" strokeWidth={2.8} /> Round {round + 1} · {subject.name}
        </span>
        <span>Space to flip · 1 again · 2 got it</span>
      </div>

      <p className="px-1 text-[11.5px] font-semibold text-ink-faint">
        Flashcards do not change your accuracy record — they are for rehearsal, not grading.
      </p>

      {!profile && (
        <p className="inline-flex items-center gap-2 text-[12px] font-semibold text-ink-soft">
          <X className="size-3.5" strokeWidth={3} /> Create an explorer profile to save progress.
        </p>
      )}
    </div>
  )
}
