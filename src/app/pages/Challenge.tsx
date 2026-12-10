import { Check, ChevronRight, Trophy, Users } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'

import {
  CHALLENGE_LENGTH,
  challengeDeck,
  clearLearnerChallenge,
  dayKey,
  isFinished,
  readChallenge,
  scoreOf,
  startChallenge,
  withPick,
  writeChallenge,
  type SavedChallenge,
} from '../academy/challenge'
import { gradeBandById, type Question } from '../academy/curriculum'
import { getStandard } from '../academy/standards'
import { useAcademy, type Learner } from '../academy/store'
import { KipMascot } from '../components/KipMascot'
import { useCue } from '../components/SoundProvider'
import { Button, buttonClass, Chip, Patch } from '../components/ui'
import { cx } from '../lib/cx'
import { fromField, fromPressable } from '../lib/keys'

/**
 * The Household Challenge: five questions, the same five for every learner on
 * this device at the same grade band and date. One try each, nothing timed, no
 * server. It does not touch XP, rank, the streak or the answer log: the round
 * lives on its own key and the chart shows a finished tick as clearly as a
 * score.
 */
export function Challenge() {
  const { data, learners, activeId } = useAcademy()
  const play = useCue()
  const profile = data.profile
  const band = profile?.ageBand ?? '3-5'
  const bandLabel = gradeBandById(band).label
  const standard = useMemo(() => (profile ? getStandard(profile.stateCode) : null), [profile])

  // The day is fixed for the visit: a round opened at 23:59 stays that day's.
  const day = useMemo(() => dayKey(), [])

  const [deck, setDeck] = useState<Question[]>([])
  const [dealt, setDealt] = useState(false)
  const [saved, setSaved] = useState<SavedChallenge | null>(null)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  // A finished round shows its result after the fifth explanation, not instead
  // of it: the last reason is the point of answering the question.
  const [showResult, setShowResult] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)

  // The round is read straight from its key, so a reload or a second learner
  // lands on their own result without waiting for the bank.
  useEffect(() => {
    const existing = readChallenge(activeId, day, band)
    setSaved(existing)
    setShowResult(isFinished(existing))
    setSelected(null)
    setIndex(existing ? Math.min(existing.entries.length, CHALLENGE_LENGTH - 1) : 0)
  }, [activeId, day, band])

  // The bank is built after the shell paints, the way a lab deals its deck.
  useEffect(() => {
    if (!standard) return
    const timer = window.setTimeout(() => {
      const questions = challengeDeck(day, band, standard)
      setDeck(questions)
      setDealt(true)
      // A stored round from a build whose five were different cannot be
      // resumed against this deck, so it is dropped rather than half-shown.
      const existing = readChallenge(activeId, day, band)
      if (existing && questions.length && existing.ids.join('|') !== questions.map((question) => question.id).join('|')) {
        clearLearnerChallenge(activeId ?? '')
        setSaved(null)
        setShowResult(false)
        setIndex(0)
        setSelected(null)
      }
    }, 0)
    return () => clearTimeout(timer)
  }, [activeId, day, band, standard])

  const showResults = showResult && isFinished(saved)
  const current = deck[index]

  const begin = useCallback(() => {
    const next = startChallenge(activeId, day, band)
    if (!next) return
    play('level')
    setSaved(next)
    setShowResult(isFinished(next))
    setIndex(next.entries.length >= CHALLENGE_LENGTH ? CHALLENGE_LENGTH - 1 : next.entries.length)
    setSelected(null)
  }, [activeId, band, day, play])

  const choose = useCallback(
    (option: string) => {
      if (!current || !saved || selected !== null || saved.finishedAt !== null) return
      const next = withPick(saved, { id: current.id, pick: option, answer: current.answer })
      writeChallenge(activeId, next)
      setSaved(next)
      setSelected(option)
      play(option === current.answer ? 'correct' : 'wrong')
    },
    [activeId, current, play, saved, selected],
  )

  const advance = useCallback(() => {
    if (selected === null) return
    if (index + 1 >= CHALLENGE_LENGTH) {
      play('level')
      setShowResult(true)
      return
    }
    setSelected(null)
    setIndex((value) => value + 1)
  }, [index, play, selected])

  // A new card reports itself, so the keyboard is never dropped onto <body>.
  useEffect(() => {
    if (index === 0) return
    heading.current?.focus()
  }, [index])

  useEffect(() => {
    if (showResults || !current) return
    function onKey(event: KeyboardEvent) {
      if (fromField(event)) return
      if (selected === null) {
        const slot = Number(event.key)
        if (slot >= 1 && slot <= 4) {
          const option = current?.options[slot - 1]
          if (option) choose(option)
        }
        return
      }
      if (event.key === 'Enter' && !fromPressable(event)) advance()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [advance, choose, current, selected, showResults])

  // Every learner on the device, in the order they were added. The chart shows
  // who finished and their score; it never ranks them or names a last place.
  const rows = useMemo(
    () =>
      learners.map((learner) => ({
        learner,
        record: readChallenge(learner.id, day, learner.profile.ageBand),
      })),
    // `saved` is a dependency because the chart must redraw on the fifth answer.
    [learners, day, saved],
  )

  if (!profile) return null

  if (!dealt) {
    return (
      <div className="mx-auto flex w-full max-w-[620px] flex-col gap-4">
        <Patch className="flex items-center gap-4 p-6">
          <KipMascot mood="idle" className="w-[72px] shrink-0" />
          <div>
            <h1 className="text-[20px] font-black leading-tight tracking-[-0.02em]">The household challenge</h1>
            <p aria-live="polite" className="mt-1 text-[12.5px] font-semibold text-ink-soft">
              Laying out today&rsquo;s five questions…
            </p>
          </div>
        </Patch>
      </div>
    )
  }

  if (showResults && saved) {
    const score = scoreOf(saved.entries)
    return (
      <div className="mx-auto flex w-full max-w-[680px] flex-col gap-5">
        <Patch className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b-[2.5px] border-ink bg-ink px-5 py-3 text-paper">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.16em]">Today&rsquo;s challenge</span>
            <Chip tone="lime">Grades {bandLabel}</Chip>
          </div>
          <div className="flex flex-col items-center gap-4 px-6 py-7 text-center">
            <KipMascot mood={score >= 4 ? 'happy' : 'idle'} className="w-[110px]" />
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">Finished for today</p>
              <h1 className="mt-1 text-[42px] font-black leading-none tracking-[-0.04em] tabular-nums">
                {score}
                <span className="text-[22px] text-ink-faint">/{CHALLENGE_LENGTH}</span>
              </h1>
            </div>
            <p className="max-w-[44ch] text-[13px] font-semibold leading-relaxed text-ink-soft">
              One try each, so the five are done until tomorrow. This round does not change XP, rank or the streak.
            </p>
            <div className="flex w-full flex-col gap-2 sm:flex-row">
              <Link to="/" className={buttonClass('ink', 'lg', 'w-full flex-1')}>
                Back to the academy
              </Link>
              <Link to="/progress" className={buttonClass('paper', 'lg', 'w-full flex-1')}>
                See progress
              </Link>
            </div>
          </div>
        </Patch>

        <Chart rows={rows} bandLabel={bandLabel} band={band} />
      </div>
    )
  }

  // A started round has an ids list and may have no entries yet: the first
  // question is dealt, not the intro again.
  if (!saved) {
    return (
      <div className="mx-auto flex w-full max-w-[620px] flex-col gap-4">
        <Patch className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b-[2.5px] border-ink bg-lime px-4 py-2.5">
            <span className="text-[10.5px] font-extrabold uppercase tracking-[0.16em]">Household challenge</span>
            <Chip tone="paper">Grades {bandLabel}</Chip>
          </div>
          <div className="flex flex-col gap-4 px-5 py-6 sm:px-7">
            <div className="flex items-center gap-3">
              <Users className="size-6 shrink-0" strokeWidth={2.8} />
              <h1 className="text-[24px] font-black leading-tight tracking-[-0.03em]">Five questions, one try each.</h1>
            </div>
            <p className="text-[13.5px] font-semibold leading-relaxed text-ink-soft">
              Everyone on this device at Grades {bandLabel} gets the same five questions today. There is no timer and no
              second try, so a sibling can take the same round and compare at the table.
            </p>
            <ul className="grid gap-2 text-[12.5px] font-semibold text-ink-soft">
              <li>Five questions from {bandLabel === 'K–2' ? 'the early labs' : 'your grade band'}.</li>
              <li>One pick per question. The reason shows straight away.</li>
              <li>Results stay on this device and change nothing else.</li>
            </ul>
            <Button variant="lime" size="lg" onClick={begin} className="w-full">
              Start today&rsquo;s five
              <ChevronRight className="size-4" strokeWidth={3} />
            </Button>
            <p className="text-center text-[11.5px] font-semibold text-ink-faint">
              Saved on this device only. This round does not change XP, rank or the streak.
            </p>
          </div>
        </Patch>
        <Chart rows={rows} bandLabel={bandLabel} band={band} />
      </div>
    )
  }

  if (!current) {
    return (
      <div className="mx-auto flex w-full max-w-[620px]">
        <Patch className="p-6">
          <h1 className="text-[20px] font-black">This build cannot deal today&rsquo;s round.</h1>
          <p className="mt-2 text-[13px] font-semibold text-ink-soft">
            The five questions are not in this copy of the app. Reload, or come back after the next update.
          </p>
          <Link to="/" className={buttonClass('ink', 'md', 'mt-4')}>
            Back to the academy
          </Link>
        </Patch>
      </div>
    )
  }

  const answered = selected !== null
  const isCorrect = selected === current.answer
  const last = index + 1 === CHALLENGE_LENGTH

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex h-9 items-center gap-1.5 rounded-[11px] px-2.5 text-[13px] font-bold text-ink-soft hover:bg-ink/6"
        >
          <ChevronRight className="size-4 rotate-180" strokeWidth={3} />
          Exit
        </Link>
        <div className="flex items-center gap-1.5">
          {saved.ids.map((id, i) => (
            <span
              key={id}
              className={cx(
                'h-2.5 rounded-full border-2 border-ink transition-all',
                i === index ? 'w-7 bg-ink' : i < index ? 'w-2.5 bg-lime' : 'w-2.5 bg-card',
              )}
            />
          ))}
        </div>
        <span className="text-[12px] font-extrabold uppercase tracking-[0.1em] text-ink-soft tabular-nums">
          {index + 1}/{CHALLENGE_LENGTH}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 rounded-[16px] border-[2.5px] border-ink bg-card/85 px-3 py-2">
        <span className="grid size-10 shrink-0 place-items-center rounded-[11px] border-[2.5px] border-ink bg-blue">
          <Trophy className="size-5 text-white" strokeWidth={2.6} />
        </span>
        <p className="min-w-0 flex-1 text-[12.5px] font-bold leading-tight">
          Household challenge
          <span className="block font-semibold text-ink-soft sm:inline">
            {' '}
            · the same five for everyone at Grades {bandLabel}
          </span>
        </p>
        <Chip tone="paper">No timer</Chip>
      </div>

      <Patch className="overflow-hidden p-0">
        <div className="flex items-center justify-between border-b-[2.5px] border-ink bg-lime px-4 py-2.5">
          <span className="text-[10.5px] font-extrabold uppercase tracking-[0.16em]">Question {index + 1}</span>
          <span className="text-[10.5px] font-extrabold uppercase tracking-[0.1em] opacity-70">One try</span>
        </div>
        <div className="p-5 sm:p-7">
          <p className="text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-ink-faint">{current.standardLabel}</p>
          <h1 ref={heading} tabIndex={-1} className="mt-3 text-[22px] font-black leading-[1.15] tracking-[-0.02em] sm:text-[26px]">
            {current.prompt}
          </h1>

          <p className="sr-only" role="status" aria-live="polite">
            {answered
              ? `${isCorrect ? 'Correct.' : `Not quite. The answer is ${current.answer}.`} ${current.explanation}`
              : ''}
          </p>

          <div className="mt-5 grid gap-2.5">
            {current.options.map((option, i) => {
              const chosen = selected === option
              const right = option === current.answer
              const state = !answered ? 'idle' : right ? 'right' : chosen ? 'wrong' : 'dim'
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    if (!answered) choose(option)
                  }}
                  aria-disabled={answered}
                  className={cx(
                    'flex items-center gap-3 rounded-[14px] border-[2.5px] border-ink px-3.5 py-3 text-left text-[14.5px] font-bold leading-snug transition-[transform,background-color,box-shadow]',
                    state === 'idle' && 'bg-card shadow-[3px_3px_0_var(--color-ink)] hover:-translate-y-0.5 hover:bg-lime',
                    state === 'right' && 'bg-lime shadow-[3px_3px_0_var(--color-ink)]',
                    state === 'wrong' && 'bg-berry shadow-[3px_3px_0_var(--color-ink)]',
                    state === 'dim' && 'bg-card opacity-45',
                  )}
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-[8px] border-2 border-ink bg-paper text-[12px] font-black">
                    {state === 'right' ? <Check className="size-4" strokeWidth={3.5} /> : state === 'wrong' ? '×' : i + 1}
                  </span>
                  <span className="flex-1">{option}</span>
                </button>
              )
            })}
          </div>

          {answered && (
            <div className={cx('mt-5 flex gap-3 rounded-[16px] border-[2.5px] border-ink p-4', isCorrect ? 'bg-lime' : 'bg-berry')}>
              <KipMascot mood={isCorrect ? 'happy' : 'oops'} className="hidden w-[58px] shrink-0 sm:block" />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-[13px] font-extrabold uppercase tracking-[0.1em]">
                  {isCorrect ? <Check className="size-4" strokeWidth={3.5} /> : null}
                  {isCorrect ? 'Correct' : 'Not quite'}
                </p>
                {!isCorrect && (
                  <p className="mt-2 text-[13.5px] font-bold">
                    Answer: <span className="underline decoration-2 underline-offset-2">{current.answer}</span>
                  </p>
                )}
                <p className="mt-1.5 text-[13.5px] font-semibold leading-relaxed">{current.explanation}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.08em] opacity-60">
                    {last ? 'Last question' : 'Press Enter'}
                  </span>
                  <Button variant="ink" onClick={advance}>
                    {last ? 'See the result' : 'Next question'}
                    <ChevronRight className="size-4" strokeWidth={3} />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </Patch>

      <div className="flex items-center justify-between px-1 text-[11.5px] font-semibold text-ink-faint">
        <span>One try per learner · nothing timed</span>
        <span>Tap an answer or press 1–4</span>
      </div>
    </div>
  )
}

/** Today's result per learner on this device, in the order they were added. */
function Chart({
  rows,
  bandLabel,
  band,
}: {
  rows: { learner: Learner; record: SavedChallenge | null }[]
  bandLabel: string
  band: string
}) {
  return (
    <Patch className="overflow-hidden p-0">
      <div className="flex items-center justify-between border-b-[2.5px] border-ink bg-card px-4 py-2.5">
        <span className="text-[10.5px] font-extrabold uppercase tracking-[0.16em]">Today on this device</span>
        <Chip tone="paper">{rows.length === 1 ? '1 learner' : `${rows.length} learners`}</Chip>
      </div>
      <ul className="divide-y-[2px] divide-ink/10">
        {rows.map(({ learner, record }) => {
          const own = learner.profile.ageBand === band
          const done = isFinished(record)
          const score = record ? scoreOf(record.entries) : 0
          const progress = record ? record.entries.length : 0
          return (
            <li key={learner.id} className="flex flex-wrap items-center gap-2.5 px-4 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-[10px] border-2 border-ink bg-paper text-[13px] font-black uppercase">
                {learner.profile.explorer.trim().slice(0, 1) || '?'}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-extrabold">{learner.profile.explorer}</p>
                <p className="text-[11px] font-semibold text-ink-faint">
                  Grades {gradeBandById(learner.profile.ageBand).label}
                  {own ? '' : ' · their own band, their own five'}
                </p>
              </div>
              {!own ? (
                <Chip tone="paper">Own set</Chip>
              ) : done ? (
                <span className="inline-flex items-center gap-1.5 rounded-[8px] border-2 border-ink bg-lime px-2 py-0.5 text-[11px] font-extrabold">
                  <Check className="size-3.5" strokeWidth={3.5} /> {score} of {CHALLENGE_LENGTH}
                </span>
              ) : progress > 0 ? (
                <Chip tone="blue">
                  {progress} of {CHALLENGE_LENGTH} answered
                </Chip>
              ) : (
                <Chip tone="paper">Not started</Chip>
              )}
            </li>
          )
        })}
      </ul>
      <p className="border-t-[2px] border-ink/10 px-4 py-2.5 text-[11px] font-semibold text-ink-faint">
        The same five are shared by everyone at Grades {bandLabel}. A finished tick counts the same as a score.
      </p>
    </Patch>
  )
}
