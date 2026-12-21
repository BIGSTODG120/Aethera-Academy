import { Check, ChevronRight, Clock, Flame, Trophy, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router'

import {
  computeRank,
  labsForGrade,
  QUEST_LENGTH,
  subjectById,
  subjectOpensFor,
  subjectStartGrade,
  type Question,
} from '../academy/curriculum'
import { buildFocusedQuest, buildRotatingQuest } from '../academy/quests'
import { seenPrompts } from '../academy/rotation'
import { skillLabel } from '../academy/skills'
import { explanationSteps } from '../academy/coach-lines'
import { getStandard } from '../academy/standards'
import { useAcademy } from '../academy/store'
import { narratorName, spokenOptions, spokenResult } from '../academy/voice'
import { Celebration } from '../components/Celebration'
import { KipMascot, Sprout } from '../components/KipMascot'
import { ListenButton, ReadAlongText } from '../components/ReadAlong'
import { fromField, fromPressable } from '../lib/keys'
import { useCue } from '../components/SoundProvider'
import { useVoice } from '../components/VoiceProvider'
import { Button, buttonClass, Chip, Meter, Patch } from '../components/ui'
import { cx } from '../lib/cx'

const ACCENTS: Record<string, string> = {
  lime: 'bg-lime',
  blue: 'bg-blue',
  clay: 'bg-clay',
  ink: 'bg-ink',
}

// The companion strip changes costume, motion and line on every question, so
// the lab never looks static between items.
const COMPANION_TILES = ['bg-lime', 'bg-blue', 'bg-clay', 'bg-cyan']
const COMPANION_MOTION = ['motion-float', 'motion-sway', 'motion-pop', 'motion-tilt']
const COMPANION_LINES = [
  'Read it twice before you tap.',
  'No timer here — work it out.',
  'A wrong answer still teaches you something.',
  'Choose the answer you could explain.',
  'Underline what the question is asking.',
  'Check the units before you pick.',
  'One more look at the whole sentence.',
  'Slow is smooth; smooth is fast.',
]

export function Quest() {
  const params = useParams()
  const [query] = useSearchParams()
  // A trouble-spot link asks for one skill: the mission leans on that family.
  const focus = query.get('focus')
  const subject = subjectById(params.trackId)
  const { data, recordAnswer, finishSession } = useAcademy()
  const play = useCue()
  const { speak, stop, speakingId, charIndex, prefs: voicePrefs, supported: voiceReady } = useVoice()
  const profile = data.profile
  const standard = profile ? getStandard(profile.stateCode) : null

  const band = profile?.ageBand ?? '3-5'
  const opens = subject ? subjectOpensFor(subject, band) : true

  const deal = useCallback(
    (count: number): Question[] => {
      if (!subject || !standard || !opens) return []
      // The answer log is the rotation: a card this learner already answered
      // waits until the band has nothing new, so two turns never share a ten.
      return focus
        ? buildFocusedQuest(subject.id, standard, focus, count, band, seenPrompts(data.answers, subject.id), data.questionHistory)
        : buildRotatingQuest(subject.id, standard, band, data.answers, count, data.questionHistory)
    },
    [band, data.answers, data.questionHistory, focus, opens, standard, subject],
  )

  // The bank is built the first time a deck is dealt — this lab's first
  // mission. Doing that inside the click froze the lab for ~200 ms before it
  // could paint, so the deck is dealt after the shell is on screen instead.
  const [questions, setQuestions] = useState<Question[]>([])
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [earned, setEarned] = useState(0)
  const [done, setDone] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const startedAt = useRef(Date.now())
  const heading = useRef<HTMLHeadingElement>(null)

  // Deal once, on mount, the way the useState initialiser used to, but in a
  // task of its own: passive effects run after the shell has painted, so the
  // lab is on screen before the bank build starts.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuestions(deal(QUEST_LENGTH))
      startedAt.current = Date.now()
    }, 0)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const current = questions[index]
  const light = subject?.accent === 'blue' || subject?.accent === 'ink'
  const readId = current ? `quest-${current.id}` : 'quest-empty'
  // The voice reports offsets in the spoken text; only offsets inside the
  // prompt should mark a word.
  const promptChar =
    speakingId === readId && current && charIndex <= current.prompt.length ? charIndex : -1

  const choose = useCallback(
    (option: string) => {
      if (!current || selected !== null) return
      const correct = option === current.answer
      setSelected(option)
      play(correct ? 'correct' : 'wrong')
      if (correct) setScore((value) => value + 1)
      setEarned((value) => value + (correct ? current.xp : 0))
      // The chosen option is what lets the hint ladder name the mistake.
      recordAnswer(current, correct, option)
    },
    [current, play, recordAnswer, selected],
  )

  // A new question reports itself: the prompt heading takes focus, so the
  // keyboard is never dropped onto <body> when the answer panel unmounts.
  useEffect(() => {
    if (index === 0) return
    heading.current?.focus()
  }, [index])

  const next = useCallback(() => {
    if (selected === null) return
    if (index + 1 >= questions.length) {
      const seconds = Math.round((Date.now() - startedAt.current) / 1000)
      setElapsed(seconds)
      if (subject) finishSession(subject.id, score, questions.length, seconds)
      setDone(true)
      return
    }
    setIndex((value) => value + 1)
    setSelected(null)
  }, [finishSession, index, questions.length, score, selected, subject])

  const restart = useCallback(() => {
    if (!subject || !standard) return
    setQuestions(deal(questions.length))
    setIndex(0)
    setSelected(null)
    setScore(0)
    setEarned(0)
    setDone(false)
    setElapsed(0)
    startedAt.current = Date.now()
  }, [deal, questions.length, standard, subject])

  // Read each new question and its options when the learner asked for it.
  useEffect(() => {
    if (!current || done || !voicePrefs.autoRead) return
    speak([current.prompt, spokenOptions(current)], { id: readId, band })
    return () => stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, done, voicePrefs.autoRead, band, voiceReady])

  // The reason is the point of the answer, so it is read too.
  useEffect(() => {
    if (selected === null || !current || !voicePrefs.autoRead) return
    speak([spokenResult(current, selected === current.answer)], {
      id: `result-${current.id}`,
      band,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected])

  useEffect(() => {
    if (done || !subject) return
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
      // A focused button already fires a click on Enter: advancing here too
      // would skip a question, and on the last one bank the quest twice.
      if (event.key === 'Enter' && !fromPressable(event)) next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [choose, done, index, next, questions, selected, subject])

  if (!subject || !profile) return <Navigate to="/" replace />

  if (!opens) {
    const opensAt = subjectStartGrade(subject)
    const alternatives = labsForGrade(band).filter((lab) => lab.id !== subject.id).slice(0, 3)
    return (
      <div className="mx-auto flex min-h-[66vh] w-full max-w-[620px] flex-col justify-center gap-4">
        <Patch className="p-6">
          <Chip tone="clay">Grade {band}</Chip>
          <h1 className="mt-3 text-[28px] font-black leading-tight tracking-[-0.03em]">
            {subject.name} opens at grade {opensAt}.
          </h1>
          <p className="mt-2 text-[13.5px] font-semibold leading-relaxed text-ink-soft">
            It is written for grades {subject.grades}. Your grade plan opens it in a later year. For grades {band},
            these labs are ready now:
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {alternatives.map((lab) => (
              <Link key={lab.id} to={`/quest/${lab.id}`} className="rounded-[12px] border-[2.5px] border-ink bg-card px-3 py-2 text-[12.5px] font-extrabold shadow-[3px_3px_0_var(--color-ink)] hover:bg-lime/30">
                {lab.name}
                <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.08em] text-ink-faint">
                  Grades {lab.grades}
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/plan" className={buttonClass('ink', 'sm')}>
              See the grade plan
            </Link>
            <Link to="/" className={buttonClass('paper', 'sm')}>
              Back home
            </Link>
          </div>
        </Patch>
      </div>
    )
  }

  const rank = computeRank(data.xp)

  if (done) {
    const perfect = score === questions.length
    return (
      <div className="mx-auto flex w-full max-w-[620px] flex-col gap-5">
        <Celebration run={perfect ? 1 : 0} variant={perfect ? 'run' : 'small'} />
        <Patch className="overflow-hidden p-0">
          <div className={cx('flex items-center justify-between border-b-[2.5px] border-ink px-5 py-3', ACCENTS[subject.accent])}>
            <span className={cx('text-[11px] font-extrabold uppercase tracking-[0.16em]', light && 'text-white')}>Quest complete</span>
            <Chip tone="paper">{subject.short}</Chip>
          </div>
          <div className="flex flex-col items-center gap-4 px-6 py-8 text-center">
            <div className="flex items-end justify-center gap-1">
              <KipMascot mood={perfect ? 'happy' : score >= questions.length / 2 ? 'idle' : 'hint'} className="w-[124px]" />
              {perfect && <Sprout className="w-[104px]" />}
            </div>
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
                {perfect ? 'Perfect run' : score >= 3 ? 'Strong run' : 'Good effort'}
              </p>
              <h1 className="mt-1 text-[42px] font-black leading-none tracking-[-0.04em] tabular-nums">
                {score}
                <span className="text-[22px] text-ink-faint">/{questions.length}</span>
              </h1>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Chip tone="lime">+{earned} XP</Chip>
              <Chip tone="paper">
                <Clock className="size-3" strokeWidth={3} /> {Math.max(1, Math.round(elapsed / 60))} min
              </Chip>
              <Chip tone="paper">
                <Flame className="size-3" strokeWidth={3} /> {data.streak} day streak
              </Chip>
              <Chip tone="blue">{rank.title}</Chip>
            </div>

            <div className="w-full">
              <div className="mb-1.5 flex items-center justify-between text-[12px] font-bold text-ink-soft">
                <span>Level {rank.level}</span>
                <span className="tabular-nums">{rank.next ? `${rank.toNext} XP to ${rank.next.title}` : 'Top rank'}</span>
              </div>
              <Meter value={rank.progress * 100} tone="lime" />
            </div>

            <div className="mt-2 flex w-full flex-col gap-2 sm:flex-row">
              <Button variant="lime" size="lg" className="flex-1" onClick={restart}>
                Another {subject.short.toLowerCase()} quest
              </Button>
              <Link to="/" className={buttonClass('paper', 'lg', 'w-full flex-1')}>
                Back to academy
              </Link>
            </div>
          </div>
        </Patch>
        <p className="text-center text-[11.5px] font-semibold text-ink-faint">
          Recorded against {current?.standardLabel ?? standard?.framework} · saved on this device only.
        </p>
      </div>
    )
  }

  if (!current) {
    return (
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-[11px] px-2.5 text-[13px] font-bold text-ink-soft hover:bg-ink/6"
          >
            <ChevronRight className="size-4 rotate-180" strokeWidth={3} />
            Exit
          </Link>
          <span className="text-[12px] font-extrabold uppercase tracking-[0.1em] text-ink-soft">
            Grade {band}
          </span>
        </div>
        <Patch className="flex items-center gap-4 p-6">
          <KipMascot mood="idle" className="w-[72px] shrink-0" />
          <div>
            <h1 className="text-[20px] font-black leading-tight tracking-[-0.02em]">{subject.name}</h1>
            <p aria-live="polite" className="mt-1 text-[12.5px] font-semibold text-ink-soft">
              Preparing {QUEST_LENGTH} questions for grade {band}…
            </p>
          </div>
        </Patch>
      </div>
    )
  }
  const answered = selected !== null
  const isCorrect = selected === current.answer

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

      <div className="flex items-center gap-2.5 rounded-[16px] border-[2.5px] border-ink bg-card/85 px-3 py-2 backdrop-blur-sm">
        <span
          className={cx(
            'grid size-11 shrink-0 place-items-center overflow-hidden rounded-[12px] border-[2.5px] border-ink',
            COMPANION_TILES[index % COMPANION_TILES.length],
          )}
        >
          <span className={cx('block w-9', COMPANION_MOTION[index % COMPANION_MOTION.length])}>
            <KipMascot mood={selected === null ? 'idle' : isCorrect ? 'happy' : 'oops'} className="w-full" />
          </span>
        </span>
        {index % 4 === 3 && (
          <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-[12px] border-[2.5px] border-ink bg-paper">
            <span className="block w-9 motion-float">
              <Sprout className="w-full" />
            </span>
          </span>
        )}
        <p className="min-w-0 flex-1 text-[12.5px] font-bold leading-tight">
          Question {index + 1} of {questions.length}
          <span className="ml-2 inline-flex font-semibold text-ink-soft">
            {COMPANION_LINES[(index + subject.id.length) % COMPANION_LINES.length]}
          </span>
        </p>
        <Link
          to={`/coach?subject=${subject.id}`}
          className="hidden shrink-0 items-center gap-1 rounded-[8px] border-2 border-ink bg-paper px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em] hover:bg-lime sm:inline-flex"
        >
          Ask Kip
        </Link>
        <span className="hidden shrink-0 rounded-[7px] border-2 border-ink bg-paper px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em] md:inline-flex">
          {subject.short}
        </span>
      </div>

      <Patch className="overflow-hidden p-0">
        <div className={cx('flex items-center justify-between border-b-[2.5px] border-ink px-4 py-2.5', ACCENTS[subject.accent])}>
          <span className={cx('text-[10.5px] font-extrabold uppercase tracking-[0.16em]', light && 'text-white')}>
            {subject.name}
            {focus ? ` · focus: ${skillLabel(subject.id, focus)}` : ''}
          </span>
          <span className={cx('text-[10.5px] font-extrabold uppercase tracking-[0.1em]', light ? 'text-white' : 'opacity-70')}>
            +{current.xp} XP
          </span>
        </div>

        <div className="p-5 sm:p-7">
          <p className="text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-ink-faint">
            Grade {band} · {current.standardLabel}
          </p>
          <h1
            ref={heading}
            tabIndex={-1}
            className="mt-3 text-[22px] font-black leading-[1.15] tracking-[-0.02em] sm:text-[26px]"
          >
            <ReadAlongText text={current.prompt} activeChar={promptChar} />
          </h1>

          {/* The verdict is written into a live region that stays mounted, so a
              screen reader hears it when it appears instead of only on focus.
              One reading only: with a narrator on, the device already speaks
              this same sentence, so the region stays empty to stop a screen
              reader and the narrator saying it together. */}
          <p className="sr-only" role="status" aria-live="polite">
            {answered && !(voicePrefs.autoRead && voiceReady)
              ? `${isCorrect ? 'Correct.' : `Not quite. The answer is ${current.answer}.`} ${current.explanation}`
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
                  ? `${narratorName(voicePrefs.narrator)} reads every question here.`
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
                    'flex items-center gap-3 rounded-[14px] border-[2.5px] border-ink px-3.5 py-3 text-left text-[14.5px] font-bold leading-snug transition-[background-color,box-shadow]',
                    state === 'idle' && 'bg-card shadow-[3px_3px_0_var(--color-ink)] hover:shadow-[4px_4px_0_var(--color-ink)] hover:bg-lime',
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
                {isCorrect ? `Correct · +${current.xp} XP` : 'Not quite'}
              </p>
              {!isCorrect && (
                <p className="mt-2 text-[13.5px] font-bold">
                  Answer: <span className="underline decoration-2 underline-offset-2">{current.answer}</span>
                </p>
              )}
              <ol aria-label="Why this answer works" className="mt-2 list-decimal space-y-1.5 pl-5 text-[13.5px] font-semibold leading-relaxed">
                {explanationSteps(current).map((step, i) => <li key={i}>{step}</li>)}
              </ol>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] opacity-60">
                  {index + 1 === questions.length ? 'Last question' : 'Press Enter'}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <ListenButton
                    parts={[spokenResult(current, isCorrect)]}
                    id={`result-${current.id}`}
                    band={band}
                    label="Hear the reason"
                  />
                  <Button variant="ink" onClick={next}>
                    {index + 1 === questions.length ? 'See results' : 'Next question'}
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
        <span className="inline-flex items-center gap-1.5">
          <Trophy className="size-3.5" strokeWidth={2.8} />
          {rank.title} · level {rank.level}
        </span>
        <span>Tap an answer or press 1–4</span>
      </div>
    </div>
  )
}
