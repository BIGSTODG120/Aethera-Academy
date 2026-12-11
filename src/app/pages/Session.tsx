import { ArrowRight, Check, Clock, Pause, Play, Printer, RotateCcw, SkipForward, Sparkles } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'

import { labQuestions, type BankQuestion } from '../academy/bank'
import { subjectById, type Question, type SubjectId } from '../academy/curriculum'
import { buildRotatingQuest } from '../academy/quests'
import { getStandard } from '../academy/standards'
import {
  SESSION_BLOCKS,
  SESSION_TOTAL_SECONDS,
  blockById,
  clearSession,
  emptyProgress,
  loadSession,
  makeRotation,
  resumeStartedAt,
  saveSession,
  weakestLab,
  type MakeStation,
  type SessionFeel,
  type SessionProgress,
} from '../academy/session'
import { useAcademy } from '../academy/store'
import { spokenOptions, spokenResult } from '../academy/voice'
import { KipMascot } from '../components/KipMascot'
import { ListenButton } from '../components/ReadAlong'
import { useSound } from '../components/SoundProvider'
import { useVoice } from '../components/VoiceProvider'
import { Button, buttonClass, Chip, Patch, SectionTitle } from '../components/ui'
import { cx } from '../lib/cx'
import { fromField, fromPressable } from '../lib/keys'
import { usePrefersReducedMotion } from '../lib/motion'

const STATION: Record<MakeStation, { to: string; title: string; blurb: string }> = {
  trace: { to: '/trace', title: 'Trace a letter', blurb: 'Follow the model, then write it yourself.' },
  art: { to: '/art', title: 'Paint something', blurb: 'Brush, fill and stamps on a real canvas.' },
  music: { to: '/music', title: 'Play a rhythm', blurb: 'Echo the beat, then build your own bar.' },
}

const FEELINGS: { id: SessionFeel; label: string; tone: string }[] = [
  { id: 'easy', label: 'Easy', tone: 'bg-lime' },
  { id: 'ok', label: 'About right', tone: 'bg-cyan' },
  { id: 'hard', label: 'Hard', tone: 'bg-clay' },
]

interface Summary {
  score: number
  total: number
  feel: SessionFeel
  blocks: { block: string; seconds: number }[]
  minutes: number
}

const clock = (seconds: number) => {
  // Round once, before splitting, so a value like 179.6 s is never shown as 2:60.
  const total = Math.max(0, Math.round(seconds))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export function Session() {
  const { data, activeId, recordAnswer, finishSession } = useAcademy()
  const { play } = useSound()
  const { speak, stop, prefs: voicePrefs } = useVoice()
  const reduced = usePrefersReducedMotion()
  const profile = data.profile

  const band = profile?.ageBand ?? '3-5'
  // A fresh object every render made the question effect re-run on every clock
  // tick, rebuilding (and reshuffling) the deck 250 times a minute.
  const standard = useMemo(() => getStandard(profile?.stateCode ?? 'US'), [profile?.stateCode])

  const [savedSession] = useState(() => {
    const saved = loadSession(activeId)
    if (!saved || saved.blockStartedAt == null) return saved
    const deadline = saved.blockStartedAt + SESSION_BLOCKS[saved.blockIndex].seconds * 1000
    // A tab closed past the end of a block must not bank minutes nobody worked
    // the moment the page opens. It comes back paused at the end of its clock,
    // so the child sees 0:00 and chooses what happens next.
    return deadline <= Date.now() ? { ...saved, blockStartedAt: null, remainingMs: 0 } : saved
  })
  const [progress, setProgress] = useState<SessionProgress | null>(savedSession)
  const [phase, setPhase] = useState<'intro' | 'run' | 'done'>(savedSession ? 'run' : 'intro')
  const [remainingMs, setRemainingMs] = useState(() => {
    if (!savedSession) return SESSION_BLOCKS[0].seconds * 1000
    const full = blockById(SESSION_BLOCKS[savedSession.blockIndex].id).seconds * 1000
    return savedSession.remainingMs ?? full
  })
  const [questions, setQuestions] = useState<Question[]>([])
  const [qIndex, setQIndex] = useState(savedSession?.questionIndex ?? 0)
  const [picked, setPicked] = useState<string | null>(savedSession?.picked ?? null)
  const [blockScore, setBlockScore] = useState(savedSession?.blockScore ?? 0)
  const [summary, setSummary] = useState<Summary | null>(null)

  const block = SESSION_BLOCKS[progress?.blockIndex ?? 0]
  const paused = phase === 'run' && progress?.blockStartedAt == null
  const totalSeconds = block.seconds
  const ring = totalSeconds > 0 ? Math.max(0, Math.min(1, remainingMs / (totalSeconds * 1000))) : 0
  const station = STATION[makeRotation(new Date().toISOString().slice(0, 10))]

  // The lab for the warm up and the mission: the learner's weakest, kept steady
  // for the whole session so the two blocks build on the same subject.
  const subject: SubjectId = progress?.subject ?? weakestLab(data.answers, band)

  // Persist on every change so a reload lands in the same block.
  useEffect(() => {
    if (progress) saveSession(activeId, progress)
  }, [activeId, progress])

  // Build the questions whenever a question block starts.
  useEffect(() => {
    if (phase !== 'run' || !progress) return
    const id = SESSION_BLOCKS[progress.blockIndex].id
    if (id !== 'warm' && id !== 'mission') {
      setQuestions([])
      return
    }
    // A reload keeps the cards already dealt for this block instead of
    // reshuffling a fresh set under the child.
    if (progress.deckBlock === id && progress.deckIds.length) {
      // Read the lab's pool, not the assembled bank: the bank keeps one copy
      // of a prompt two labs teach, so its other lab's card would be lost here.
      const pool = labQuestions(subject)
      const restored = progress.deckIds
        .map((questionId) => pool.find((item) => item.id === questionId))
        .filter((item): item is BankQuestion => Boolean(item))
        .map((item) => ({
          ...item,
          standardLabel: `${standard.framework} · ${subjectById(subject)?.label ?? 'Practice'}`,
        }))
      if (restored.length) {
        setQuestions(restored)
        setQIndex((value) => Math.min(value, restored.length - 1))
        return
      }
    }
    const count = id === 'warm' ? 5 : 10
    const deck = buildRotatingQuest(subject, standard, band, data.answers, count)
    setQuestions(deck)
    setQIndex(0)
    setPicked(null)
    setBlockScore(0)
    setProgress((prev) =>
      prev
        ? {
            ...prev,
            deckBlock: id,
            deckIds: deck.map((question) => question.id),
            questionIndex: 0,
            blockScore: 0,
            picked: null,
          }
        : prev,
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, progress?.blockIndex, subject, standard, band])

  const finish = useCallback(
    // `final` lets the auto-finish bank the close block first and finish from
    // that same snapshot; reading the old `progress` there lost its seconds.
    (feel: SessionFeel, final: SessionProgress | null = progress) => {
      if (!final) return
      const blocks = SESSION_BLOCKS.map((entry) => ({ block: entry.id, seconds: final.blockSeconds[entry.id] ?? 0 }))
      const minutes = Math.max(1, Math.round(blocks.reduce((sum, entry) => sum + entry.seconds, 0) / 60))
      finishSession(subject, final.missionScore, final.missionTotal || 10, minutes * 60, { blocks, feel })
      setSummary({ score: final.missionScore, total: final.missionTotal || 10, feel, blocks, minutes })
      clearSession(activeId)
      setProgress(null)
      setPhase('done')
      play('level')
    },
    [activeId, finishSession, play, progress, subject],
  )

  const completeBlock = useCallback(
    (skipped = false) => {
      if (!progress) return
      const current = SESSION_BLOCKS[progress.blockIndex]
      const spent = skipped ? 0 : Math.max(1, Math.round((current.seconds * 1000 - remainingMs) / 1000))
      const blocksDone = [...progress.completed, current.id]
      const blockSeconds = { ...progress.blockSeconds, [current.id]: spent }
      const missionScore = current.id === 'mission' ? progress.missionScore + blockScore : progress.missionScore
      const missionTotal = current.id === 'mission' ? progress.missionTotal || questions.length : progress.missionTotal

      if (progress.blockIndex + 1 >= SESSION_BLOCKS.length) {
        // The close has run out: bank the block and finish from the same
        // snapshot, so its seconds and the mission totals are the real ones.
        const banked = { ...progress, completed: blocksDone, blockSeconds, missionScore, missionTotal, blockStartedAt: null }
        setProgress(banked)
        finish(progress.feel ?? 'ok', banked)
        return
      }
      setProgress({
        ...progress,
        blockIndex: progress.blockIndex + 1,
        completed: blocksDone,
        blockSeconds,
        missionScore,
        missionTotal,
        blockStartedAt: Date.now(),
        remainingMs: null,
        deckBlock: null,
        deckIds: [],
        questionIndex: 0,
        blockScore: 0,
        picked: null,
      })
    },
    [blockScore, finish, progress, questions.length, remainingMs],
  )

  // Tapping how the close felt finishes straight from that block, so its three
  // minutes must be banked first: without this the summary and the parent
  // report read 0:00 for the close and counted the block as 17 minutes.
  const closeAndFinish = useCallback(
    (feel: SessionFeel) => {
      if (!progress) return
      const current = SESSION_BLOCKS[progress.blockIndex]
      const spent = Math.max(1, Math.round((current.seconds * 1000 - remainingMs) / 1000))
      finish(feel, {
        ...progress,
        completed: progress.completed.includes(current.id) ? progress.completed : [...progress.completed, current.id],
        blockSeconds: { ...progress.blockSeconds, [current.id]: spent },
        blockStartedAt: null,
        feel,
      })
    },
    [finish, progress, remainingMs],
  )

  // The clock: one deadline, recomputed from the stored start time. It does not
  // run in a hidden tab, and a pause freezes the remaining time.
  const completeRef = useRef(completeBlock)
  const firingRef = useRef(false)
  useEffect(() => {
    completeRef.current = completeBlock
  }, [completeBlock])

  useEffect(() => {
    if (phase !== 'run' || !progress || progress.blockStartedAt == null) return
    firingRef.current = false
    const deadline = progress.blockStartedAt + SESSION_BLOCKS[progress.blockIndex].seconds * 1000
    const tick = () => {
      const left = deadline - Date.now()
      setRemainingMs(Math.max(0, left))
      // One auto-finish per block, so a slow render cannot skip two parts.
      if (left <= 0 && !firingRef.current) {
        firingRef.current = true
        completeRef.current()
      }
    }
    tick()
    const timer = setInterval(tick, 250)
    return () => clearInterval(timer)
  }, [phase, progress?.blockIndex, progress?.blockStartedAt])

  // Leaving the tab pauses the block instead of silently burning its minutes.
  useEffect(() => {
    if (phase !== 'run') return
    const onHidden = () => {
      if (!document.hidden) return
      setProgress((prev) =>
        prev && prev.blockStartedAt != null ? { ...prev, blockStartedAt: null, remainingMs: Math.max(0, remainingMs) } : prev,
      )
    }
    document.addEventListener('visibilitychange', onHidden)
    return () => document.removeEventListener('visibilitychange', onHidden)
  }, [phase, remainingMs])

  const start = useCallback(() => {
    const fresh = emptyProgress()
    fresh.subject = weakestLab(data.answers, band)
    setProgress(fresh)
    setPhase('run')
    setRemainingMs(SESSION_BLOCKS[0].seconds * 1000)
    play('level')
  }, [band, data.answers, play])

  const resume = useCallback(() => {
    setProgress((prev) =>
      prev ? { ...prev, blockStartedAt: resumeStartedAt(Date.now(), block.seconds, remainingMs), remainingMs: null } : prev,
    )
    play('tap')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block.seconds, play, remainingMs])

  const pause = useCallback(() => {
    setProgress((prev) => (prev ? { ...prev, blockStartedAt: null, remainingMs: Math.max(0, remainingMs) } : prev))
    play('tap')
  }, [play, remainingMs])

  const answer = (option: string) => {
    const current = questions[qIndex]
    if (!current || picked !== null) return
    const correct = option === current.answer
    setPicked(option)
    setProgress((prev) => (prev ? { ...prev, picked: option } : prev))
    recordAnswer(current, correct, option)
    if (correct) {
      setBlockScore((value) => {
        const next = value + 1
        setProgress((prev) => (prev ? { ...prev, blockScore: next } : prev))
        return next
      })
    }
    play(correct ? 'correct' : 'wrong')
  }

  const nextQuestion = () => {
    if (picked === null) return
    if (qIndex + 1 >= questions.length) {
      completeBlock()
      return
    }
    setQIndex((value) => {
      const next = value + 1
      setProgress((prev) => (prev ? { ...prev, questionIndex: next, picked: null } : prev))
      return next
    })
    setPicked(null)
    play('tap')
  }

  // The 20-minute block reads too, so a pre-reader can run the warm up alone.
  const spokenCard = questions[qIndex]
  useEffect(() => {
    if (!spokenCard || !voicePrefs.autoRead) return
    speak([spokenCard.prompt, spokenOptions(spokenCard)], {
      id: `session-${spokenCard.id}`,
      band,
    })
    return () => stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spokenCard?.id, voicePrefs.autoRead])

  useEffect(() => () => stop(), [stop])

  // The same 1–4 and Enter keys as a mission, so the 20-minute block is not
  // the one question surface that needs a mouse.
  useEffect(() => {
    if (phase !== 'run' || !progress) return
    const blockId = SESSION_BLOCKS[progress.blockIndex]?.id
    if (blockId !== 'warm' && blockId !== 'mission') return
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (fromField(event)) return
      if (event.key === 'Enter') {
        // A focused Next button would also click, which completed a block twice.
        if (picked !== null && !fromPressable(event)) {
          event.preventDefault()
          nextQuestion()
        }
        return
      }
      const slot = Number(event.key)
      if (slot < 1 || slot > 4 || picked !== null) return
      const option = questions[qIndex]?.options[slot - 1]
      if (!option) return
      event.preventDefault()
      answer(option)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, progress?.blockIndex, qIndex, picked, questions])

  if (!profile) return null

  // ------------------------------------------------------------------ intro
  if (phase === 'intro') {
    return (
      <div className="flex flex-col gap-5">
        <Patch className="relative overflow-hidden p-6 sm:p-8">
          <span className="absolute -right-12 -top-14 size-48 rounded-full bg-cyan/25 blur-2xl" aria-hidden />
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div>
              <Chip tone="ink">20-minute block</Chip>
              <h1 className="mt-3 text-[32px] font-black leading-[0.95] tracking-[-0.035em] sm:text-[40px]">
                One block.
                <br />
                Four parts.
              </h1>
              <p className="mt-2 max-w-[520px] text-[13.5px] font-semibold leading-relaxed text-ink-soft">
                Twenty minutes with a warm up, a real mission, four minutes making something and a close. Nothing here
                locks you out — if the clock runs out, the block simply ends and you pick up next time.
              </p>
            </div>
            <KipMascot mood="happy" className="w-[128px] shrink-0" />
          </div>
          <div className="relative mt-5 flex flex-wrap gap-2.5">
            <Button variant="ink" size="lg" onClick={start}>
              Start the 20
              <ArrowRight className="size-4" strokeWidth={3} />
            </Button>
            <Link to="/" className={buttonClass('paper', 'lg')}>
              Back to home
            </Link>
          </div>
        </Patch>

        <div className="grid gap-3 sm:grid-cols-2">
          {SESSION_BLOCKS.map((entry, index) => (
            <div key={entry.id} className="rounded-[18px] border-[2.5px] border-ink bg-card p-4 shadow-[4px_4px_0_var(--color-ink)]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">
                  0{index + 1} · {entry.label}
                </span>
                <Chip tone={index === 1 ? 'blue' : 'paper'}>
                  <Clock className="size-3" strokeWidth={3} /> {entry.seconds / 60} min
                </Chip>
              </div>
              <p className="mt-2 text-[14px] font-black">{entry.purpose}</p>
              <p className="mt-1 text-[12.5px] font-semibold leading-relaxed text-ink-soft">{entry.instruction}</p>
            </div>
          ))}
        </div>

        <Patch flat className="bg-lime p-4">
          <p className="text-[13px] font-bold leading-relaxed">
            Total: {SESSION_TOTAL_SECONDS / 60} minutes. Warm up and mission come from your weakest lab — today that is{' '}
            {subjectById(subject)?.name ?? 'Math'}.
          </p>
        </Patch>
      </div>
    )
  }

  // -------------------------------------------------------------------- done
  if (phase === 'done' && summary) {
    return (
      <div className="mx-auto flex w-full max-w-[620px] flex-col gap-5">
        <Patch className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b-[2.5px] border-ink bg-ink px-5 py-3 text-paper">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.16em]">Block complete</span>
            <span className="text-[11px] font-bold uppercase tracking-[0.1em]">{summary.minutes} min</span>
          </div>
          <div className="flex flex-col items-center gap-4 px-6 py-8 text-center">
            <KipMascot mood={summary.score >= summary.total - 2 ? 'happy' : 'idle'} className="w-[120px]" />
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">Mission score</p>
              <h1 className="mt-1 text-[42px] font-black leading-none tracking-[-0.04em] tabular-nums">
                {summary.score}
                <span className="text-[22px] text-ink-faint">/{summary.total}</span>
              </h1>
            </div>
            <Chip tone="lime">Felt {summary.feel}</Chip>
          </div>
        </Patch>

        <Patch flat className="p-5">
          <SectionTitle>Where the minutes went</SectionTitle>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {summary.blocks.map((entry) => (
              <div key={entry.block} className="flex items-center justify-between rounded-[12px] border-2 border-ink/20 bg-paper px-3 py-2">
                <span className="text-[12.5px] font-extrabold capitalize">{entry.block === 'warm' ? 'Warm up' : entry.block}</span>
                <span className="text-[12px] font-bold tabular-nums text-ink-soft">{clock(entry.seconds)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="ink" onClick={start}>
              <RotateCcw className="size-4" strokeWidth={3} /> Another 20
            </Button>
            <Link to="/" className={buttonClass('paper', 'md')}>
              Back to home
            </Link>
          </div>
        </Patch>
      </div>
    )
  }

  // --------------------------------------------------------------------- run
  if (!progress) return null

  const current = questions[qIndex]
  const answered = picked !== null
  const correct = current ? picked === current.answer : false
  const isQuestionBlock = block.id === 'warm' || block.id === 'mission'

  return (
    <div className="flex flex-col gap-4">
      <Patch className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative grid size-[92px] shrink-0 place-items-center">
              <svg viewBox="0 0 120 120" className="size-[92px] -rotate-90" aria-hidden>
                <circle cx="60" cy="60" r="52" fill="none" stroke="var(--color-paper)" strokeWidth="10" />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke={ring < 0.2 ? 'var(--color-clay)' : 'var(--color-lime)'}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 52}`}
                  strokeDashoffset={`${2 * Math.PI * 52 * (1 - ring)}`}
                  style={{ transition: reduced ? 'none' : 'stroke-dashoffset 240ms linear' }}
                />
              </svg>
              <span className="absolute text-[17px] font-black tabular-nums">{clock(remainingMs / 1000)}</span>
            </div>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink-faint">
                Part {progress.blockIndex + 1} of {SESSION_BLOCKS.length}
              </p>
              <h1 className="text-[22px] font-black leading-tight tracking-[-0.02em]">{block.label}</h1>
              <p className="text-[12px] font-semibold text-ink-soft">{block.purpose}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {paused ? (
              <Button variant="lime" size="sm" onClick={resume}>
                <Play className="size-3.5" strokeWidth={3} /> Resume
              </Button>
            ) : (
              <Button variant="paper" size="sm" onClick={pause}>
                <Pause className="size-3.5" strokeWidth={3} /> Pause
              </Button>
            )}
            {block.id === 'make' && (
              <Button variant="paper" size="sm" onClick={() => completeBlock()}>
                <SkipForward className="size-3.5" strokeWidth={3} /> Skip
              </Button>
            )}
            {block.id !== 'close' && (
              <Button variant="ghost" size="sm" onClick={() => completeBlock()}>
                Finish part early
              </Button>
            )}
          </div>
        </div>

        <ol className="mt-4 flex flex-wrap gap-1.5">
          {SESSION_BLOCKS.map((entry, index) => {
            const done = progress.completed.includes(entry.id)
            const active = index === progress.blockIndex
            return (
              <li
                key={entry.id}
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-[8px] border-2 border-ink px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.08em]',
                  done ? 'bg-lime' : active ? 'bg-ink text-paper' : 'bg-paper text-ink-faint',
                )}
              >
                {done ? <Check className="size-3" strokeWidth={3.5} /> : null}
                {entry.label}
              </li>
            )
          })}
        </ol>
      </Patch>

      {paused && (
        <Patch flat className="border-clay bg-clay/20 p-3 text-[12.5px] font-bold">
          Paused at {clock(remainingMs / 1000)}. The clock is not running.
        </Patch>
      )}

      {isQuestionBlock && (
        <Patch className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SectionTitle right={<span className="text-[11px] font-bold text-ink-faint">{subjectById(subject)?.name}</span>}>
              {block.id === 'warm' ? 'Warm up · 5 questions' : 'Mission · 10 questions'}
            </SectionTitle>
            <Chip tone="paper">
              {questions.length ? `${Math.min(qIndex + 1, questions.length)} / ${questions.length}` : '0 / 0'}
            </Chip>
          </div>

          {current ? (
            <div className="mt-3">
              <p className="text-[17px] font-extrabold leading-snug tracking-[-0.01em]">{current.prompt}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <ListenButton
                  parts={[current.prompt, spokenOptions(current)]}
                  id={`session-${current.id}`}
                  band={band}
                  label="Read it to me"
                />
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {current.options.map((option) => {
                  const isAnswer = option === current.answer
                  const isPicked = option === picked
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={answered}
                      onClick={() => answer(option)}
                      className={cx(
                        'flex items-center justify-between gap-2 rounded-[11px] border-[2.5px] border-ink px-3 py-2 text-left text-[13px] font-extrabold transition-colors',
                        !answered && 'hover:bg-lime/40',
                        answered && isAnswer && 'bg-lime',
                        answered && isPicked && !isAnswer && 'bg-berry/30',
                        answered && !isPicked && !isAnswer && 'opacity-60',
                      )}
                    >
                      {option}
                      {answered && isAnswer && <span className="text-[10px] uppercase tracking-[0.1em]">Correct</span>}
                    </button>
                  )
                })}
              </div>

              <div aria-live="polite" className="mt-3">
                {answered ? (
                  <div className={cx('rounded-[12px] border-2 border-ink p-3', correct ? 'bg-lime/40' : 'bg-paper')}>
                    <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                      {correct ? 'Right — here is why' : 'Not quite — here is why'}
                    </p>
                    <p className="mt-1 text-[12.5px] font-bold leading-relaxed">{current.explanation}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <ListenButton
                        parts={[spokenResult(current, correct)]}
                        id={`session-result-${current.id}`}
                        band={band}
                        label="Hear the reason"
                      />
                      <Button size="sm" variant="ink" onClick={nextQuestion}>
                        {qIndex + 1 >= questions.length ? 'Finish this part' : 'Next question'}
                        <ArrowRight className="size-3.5" strokeWidth={3} />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-[11.5px] font-semibold text-ink-faint">
                    {block.id === 'mission'
                      ? 'No timer pressure inside the question — the block clock is only a guide.'
                      : 'Pick an answer; the reason appears either way.'}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="mt-3 text-[12.5px] font-semibold text-ink-soft">Preparing questions…</p>
          )}
        </Patch>
      )}

      {block.id === 'make' && (
        <Patch className="p-5">
          <SectionTitle right={<Chip tone="clay">4 min</Chip>}>Make something</SectionTitle>
          <p className="mt-2 text-[13px] font-semibold leading-relaxed text-ink-soft">{station.blurb}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to={station.to} className={buttonClass('ink', 'md')}>
              <Sparkles className="size-4" strokeWidth={3} /> {station.title}
            </Link>
            <Button variant="paper" onClick={() => completeBlock()}>
              Done, back to the block
            </Button>
          </div>
          <p className="mt-2 text-[11px] font-semibold text-ink-faint">
            The clock keeps running while you make. Come back before it ends and the block moves on to the close.
          </p>
        </Patch>
      )}

      {block.id === 'close' && (
        <Patch className="p-5">
          <SectionTitle>How did that feel?</SectionTitle>
          <p className="mt-1 text-[12.5px] font-semibold text-ink-soft">
            One line for the record — the parent report shows it beside the minutes.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {FEELINGS.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => closeAndFinish(entry.id)}
                className={cx(
                  'h-10 rounded-[12px] border-[2.5px] border-ink px-4 text-[13px] font-extrabold shadow-[3px_3px_0_var(--color-ink)] transition-transform hover:-translate-y-0.5',
                  entry.tone,
                )}
              >
                {entry.label}
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-ink/15 pt-3">
            <Link to="/worksheet" className={buttonClass('paper', 'sm')}>
              <Printer className="size-3.5" strokeWidth={3} /> Print a sheet
            </Link>
            <span className="text-[11.5px] font-semibold text-ink-faint">
              The sheet prints in one page; the close ends when you pick how it felt.
            </span>
          </div>
        </Patch>
      )}
    </div>
  )
}
