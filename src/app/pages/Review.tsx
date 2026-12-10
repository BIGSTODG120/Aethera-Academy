import { Check, ChevronRight, Layers, RotateCcw, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'

import { computeRank, QUEST_LENGTH, subjectById, type Question } from '../academy/curriculum'
import { buildReviewQuest } from '../academy/quests'
import { getStandard } from '../academy/standards'
import { useAcademy } from '../academy/store'
import { narratorName, spokenOptions, spokenResult } from '../academy/voice'
import { Celebration } from '../components/Celebration'
import { KipMascot } from '../components/KipMascot'
import { ListenButton, ReadAlongText } from '../components/ReadAlong'
import { useCue } from '../components/SoundProvider'
import { useVoice } from '../components/VoiceProvider'
import { Button, buttonClass, Chip, Patch } from '../components/ui'
import { fromField, fromPressable } from '../lib/keys'
import { cx } from '../lib/cx'

/**
 * The cross-lab review round: ten cards dealt from the misses the learner left
 * in any lab, each still labelled with the lab it came from. Answering one
 * right clears it from the queue, so the queue is a list of what is left to
 * learn rather than a permanent record of mistakes.
 */
export function Review() {
  const { data, recordAnswer, clearReview } = useAcademy()
  const play = useCue()
  const { speak, stop, speakingId, charIndex, prefs: voicePrefs, supported: voiceReady } = useVoice()
  const profile = data.profile

  const standard = profile ? getStandard(profile.stateCode) : null
  const band = profile?.ageBand ?? '3-5'

  const [questions, setQuestions] = useState<Question[]>([])
  const [dealt, setDealt] = useState(false)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [earned, setEarned] = useState(0)
  const [done, setDone] = useState(false)

  const deal = useCallback(
    (count: number) => (standard ? buildReviewQuest(data.review, standard, count) : []),
    [data.review, standard],
  )

  // Deal after the shell paints, the way a lab does: the first deck waits on
  // the bank build, and that must not block the page from appearing.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const deck = deal(QUEST_LENGTH)
      setQuestions(deck)
      setDealt(true)
      // A queue whose questions are no longer in this build cannot be played:
      // drop it rather than leave Home offering a round that can never start.
      if (!deck.length && data.review.length) clearReview()
    }, 0)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const heading = useRef<HTMLHeadingElement>(null)

  // A new card reports itself: the prompt heading takes focus, so a keyboard
  // user is never dropped onto <body> when the answer panel unmounts.
  useEffect(() => {
    if (index === 0) return
    heading.current?.focus()
  }, [index])

  const current = questions[index]
  const readId = current ? `review-${current.id}` : 'review-empty'
  const promptChar = speakingId === readId && current && charIndex <= current.prompt.length ? charIndex : -1
  const rank = computeRank(data.xp)
  const labs = new Set(questions.map((question) => question.subject))

  const choose = useCallback(
    (option: string) => {
      if (!current || selected !== null) return
      const correct = option === current.answer
      setSelected(option)
      play(correct ? 'correct' : 'wrong')
      if (correct) setScore((value) => value + 1)
      setEarned((value) => value + (correct ? current.xp : 0))
      recordAnswer(current, correct, option)
    },
    [current, play, recordAnswer, selected],
  )

  const next = useCallback(() => {
    if (selected === null) return
    if (index + 1 >= questions.length) {
      play('level')
      setDone(true)
      return
    }
    setIndex((value) => value + 1)
    setSelected(null)
  }, [index, play, questions.length, selected])

  const restart = useCallback(() => {
    setQuestions(deal(QUEST_LENGTH))
    setDealt(true)
    setIndex(0)
    setSelected(null)
    setScore(0)
    setEarned(0)
    setDone(false)
  }, [deal])

  // Read the card and its options when the learner asked for a narrator.
  useEffect(() => {
    if (!current || done || !voicePrefs.autoRead) return
    speak([current.prompt, spokenOptions(current)], { id: readId, band })
    return () => stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, done, voicePrefs.autoRead, band])

  useEffect(() => {
    if (selected === null || !current || !voicePrefs.autoRead) return
    speak([spokenResult(current, selected === current.answer)], { id: `review-result-${current.id}`, band })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected])

  useEffect(() => {
    if (done || !current) return
    function onKey(event: KeyboardEvent) {
      if (fromField(event)) return
      if (selected === null) {
        const slot = Number(event.key)
        if (slot >= 1 && slot <= 4) {
          const option = questions[index]?.options[slot - 1]
          if (option) choose(option)
        }
        return
      }
      // A focused button already clicks on Enter; advancing here would skip a card.
      if (event.key === 'Enter' && !fromPressable(event)) next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [choose, done, index, next, questions, selected, current])

  if (!profile) return null

  if (!dealt) {
    return (
      <div className="mx-auto flex w-full max-w-[620px] flex-col gap-4">
        <Patch className="flex items-center gap-4 p-6">
          <KipMascot mood="idle" className="w-[72px] shrink-0" />
          <div>
            <h1 className="text-[20px] font-black leading-tight tracking-[-0.02em]">Your review queue</h1>
            <p aria-live="polite" className="mt-1 text-[12.5px] font-semibold text-ink-soft">
              Gathering the questions you missed across your labs…
            </p>
          </div>
        </Patch>
      </div>
    )
  }

  if (!questions.length) {
    return (
      <div className="mx-auto flex w-full max-w-[620px] flex-col gap-4">
        <Patch className="p-6">
          <Chip tone="blue">Review queue</Chip>
          <h1 className="mt-3 text-[28px] font-black leading-tight tracking-[-0.03em]">Nothing to review.</h1>
          <p className="mt-2 text-[13.5px] font-semibold leading-relaxed text-ink-soft">
            Every wrong answer from any of the fourteen labs lands here, and a right answer clears it. Miss something in
            a mission and it will be waiting on this page.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/" className={buttonClass('ink', 'md')}>
              Back to the academy
            </Link>
            <Link to="/plan" className={buttonClass('paper', 'md')}>
              Grade plan
            </Link>
          </div>
        </Patch>
      </div>
    )
  }

  if (done) {
    const perfect = score === questions.length
    const left = data.review.length
    return (
      <div className="mx-auto flex w-full max-w-[620px] flex-col gap-5">
        <Celebration run={perfect ? 1 : 0} variant={perfect ? 'run' : 'small'} />
        <Patch className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b-[2.5px] border-ink bg-blue px-5 py-3 text-white">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.16em]">Review complete</span>
            <Chip tone="paper">
              {labs.size} {labs.size === 1 ? 'lab' : 'labs'}
            </Chip>
          </div>
          <div className="flex flex-col items-center gap-4 px-6 py-8 text-center">
            <KipMascot mood={perfect ? 'happy' : score > 0 ? 'idle' : 'hint'} className="w-[120px]" />
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
                {perfect ? 'Every card right' : score > 0 ? 'Misses cleared' : 'Another look soon'}
              </p>
              <h1 className="mt-1 text-[42px] font-black leading-none tracking-[-0.04em] tabular-nums">
                {score}
                <span className="text-[22px] text-ink-faint">/{questions.length}</span>
              </h1>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Chip tone="lime">+{earned} XP</Chip>
              <Chip tone="paper">
                {left} {left === 1 ? 'miss' : 'misses'} still queued
              </Chip>
              <Chip tone="blue">{rank.title}</Chip>
            </div>
            <div className="mt-2 flex w-full flex-col gap-2 sm:flex-row">
              {left > 0 ? (
                <Button variant="lime" size="lg" className="flex-1" onClick={restart}>
                  <RotateCcw className="size-4" strokeWidth={3} /> Review what is left
                </Button>
              ) : null}
              <Link to="/" className={buttonClass('paper', 'lg', 'w-full flex-1')}>
                Back to the academy
              </Link>
            </div>
          </div>
        </Patch>
        <p className="text-center text-[11.5px] font-semibold text-ink-faint">
          Saved on this device only · answers count toward XP, streaks and every lab's accuracy.
        </p>
      </div>
    )
  }

  const answered = selected !== null
  const isCorrect = selected === current.answer
  const lab = subjectById(current.subject)

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <Link to="/" className="inline-flex h-9 items-center gap-1.5 rounded-[11px] px-2.5 text-[13px] font-bold text-ink-soft hover:bg-ink/6">
          <ChevronRight className="size-4 rotate-180" strokeWidth={3} />
          Exit
        </Link>
        <div className="flex items-center gap-1.5">
          {questions.map((question, i) => (
            <span
              key={`${question.id}-${i}`}
              className={cx(
                'h-2.5 rounded-full border-2 border-ink transition-all',
                i === index ? 'w-7 bg-ink' : i < index ? 'w-2.5 bg-lime' : 'w-2.5 bg-card',
              )}
            />
          ))}
        </div>
        <span className="text-[12px] font-extrabold uppercase tracking-[0.1em] text-ink-soft tabular-nums">
          {index + 1}/{questions.length}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 rounded-[16px] border-[2.5px] border-ink bg-card/85 px-3 py-2">
        <span className="grid size-10 shrink-0 place-items-center rounded-[11px] border-[2.5px] border-ink bg-blue">
          <Layers className="size-5 text-white" strokeWidth={2.6} />
        </span>
        <p className="min-w-0 flex-1 text-[12.5px] font-bold leading-tight">
          Cross-lab review{' '}
          <span className="block font-semibold text-ink-soft sm:inline">
            {questions.length} {questions.length === 1 ? 'card' : 'cards'} from {labs.size} {labs.size === 1 ? 'lab' : 'labs'}
          </span>
        </p>
        <Chip tone="paper">{data.review.length} queued</Chip>
      </div>

      <Patch className="overflow-hidden p-0">
        <div className="flex items-center justify-between border-b-[2.5px] border-ink bg-lime px-4 py-2.5">
          <span className="text-[10.5px] font-extrabold uppercase tracking-[0.16em]">
            {lab?.name ?? 'Review'}
          </span>
          <span className="text-[10.5px] font-extrabold uppercase tracking-[0.1em] opacity-70">+{current.xp} XP</span>
        </div>

        <div className="p-5 sm:p-7">
          <p className="text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-ink-faint">
            {current.standardLabel}
          </p>
          <h1
            ref={heading}
            tabIndex={-1}
            className="mt-3 text-[22px] font-black leading-[1.15] tracking-[-0.02em] sm:text-[26px]"
          >
            <ReadAlongText text={current.prompt} activeChar={promptChar} />
          </h1>

          {/* Mounted for the whole card, so the verdict is announced when it
              changes rather than only when a screen-reader user reaches it.
              One reading only: with a narrator on, the device already speaks
              this same sentence, so the region stays empty. */}
          <p className="sr-only" role="status" aria-live="polite">
            {answered && !(voicePrefs.autoRead && voiceReady)
              ? `${isCorrect ? 'Correct. Cleared from the queue.' : `Not quite. The answer is ${current.answer}. It stays in the queue.`} ${current.explanation}`
              : ''}
          </p>

          {voiceReady && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <ListenButton
                parts={[current.prompt, spokenOptions(current)]}
                id={readId}
                band={band}
                label={band === 'K-2' ? 'Read it to me' : 'Listen'}
              />
              <span className="text-[11px] font-bold text-ink-faint">
                {voicePrefs.autoRead
                  ? `${narratorName(voicePrefs.narrator)} reads every card here.`
                  : 'A narrator can read the question, the options and the reason.'}
              </span>
            </div>
          )}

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
                    // Off after one pick, but never `disabled`: a disabled button
                    // that holds focus drops the keyboard user onto <body>.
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
                    {state === 'right' ? <Check className="size-4" strokeWidth={3.5} /> : state === 'wrong' ? <X className="size-4" strokeWidth={3.5} /> : i + 1}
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
                  {isCorrect ? <Check className="size-4" strokeWidth={3.5} /> : <X className="size-4" strokeWidth={3.5} />}
                  {isCorrect ? `Correct · cleared from the queue · +${current.xp} XP` : 'Not quite · it stays in the queue'}
                </p>
                {!isCorrect && (
                  <p className="mt-2 text-[13.5px] font-bold">
                    Answer: <span className="underline decoration-2 underline-offset-2">{current.answer}</span>
                  </p>
                )}
                <p className="mt-1.5 text-[13.5px] font-semibold leading-relaxed">{current.explanation}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.08em] opacity-60">
                    {index + 1 === questions.length ? 'Last card' : 'Press Enter'}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <ListenButton
                      parts={[spokenResult(current, isCorrect)]}
                      id={`review-result-${current.id}`}
                      band={band}
                      label="Hear the reason"
                    />
                    <Button variant="ink" onClick={next}>
                      {index + 1 === questions.length ? 'See results' : 'Next card'}
                      <ChevronRight className="size-4" strokeWidth={3} />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Patch>

      <div className="flex items-center justify-between px-1 text-[11.5px] font-semibold text-ink-faint">
        <span>{rank.title} · level {rank.level}</span>
        <span>Tap an answer or press 1–4</span>
      </div>
    </div>
  )
}
