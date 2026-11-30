import { ArrowRight, BookOpen, Check, Lightbulb, RotateCcw, Send, Sparkles, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'

import { QUESTION_BANK } from '../academy/bank'
import { buildQuest, gradeBandById, labsForGrade, subjectById, SUBJECTS, type Question, type SubjectId } from '../academy/curriculum'
import { getStandard } from '../academy/standards'
import { scoreBySubject, useAcademy } from '../academy/store'
import { KipMascot } from '../components/KipMascot'
import { Button, Chip, Patch } from '../components/ui'
import { cx } from '../lib/cx'

/**
 * Kip Coach runs a real tutoring session on this device: it greets the learner,
 * works one question at a time, checks answers, gives a hint ladder, explains
 * the reasoning and names the next thing to practice. Every sentence comes from
 * the academy's own bank; there is no model call and no upload.
 */

interface Message {
  id: number
  role: 'coach' | 'learner'
  text: string
  tone?: 'plain' | 'good' | 'nudge'
}

const ONE_LINE = (question: Question) => {
  const first = question.explanation.split(/(?<=\.)\s/)[0] ?? question.explanation
  return first.replace(/\s+/g, ' ').trim()
}

const clean = (text: string) =>
  text
    .toLowerCase()
    .replace(/['\u2019]/g, '')
    .replace(/[^a-z0-9\s.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const STOP_WORDS = new Set([
  'what', 'when', 'where', 'which', 'there', 'their', 'about', 'this', 'that', 'these', 'those',
  'with', 'from', 'have', 'does', 'your', 'they', 'them', 'then', 'than', 'into', 'just', 'like',
  'some', 'more', 'much', 'many', 'very', 'also', 'been', 'were', 'will', 'would', 'could',
  'should', 'tell', 'know', 'want', 'need', 'help', 'please', 'question', 'answer',
])

const isNumberLike = (text: string) => /^-?\$?\d+(\.\d+)?\s*(cm|m|km|kg|g|ml|l|min|s|h|n|f|c|%|\$)?$/i.test(text.trim())

export function Coach() {
  const { data, recordAnswer } = useAcademy()
  const profile = data.profile
  const standard = useMemo(() => getStandard(profile?.stateCode ?? 'US'), [profile?.stateCode])
  const band = gradeBandById(profile?.ageBand ?? '3-5')
  const [params, setParams] = useSearchParams()

  const requested = (params.get('subject') as SubjectId | null) ?? 'math'
  const openLabs = labsForGrade(profile?.ageBand ?? '3-5')
  const requestedOpen = requested && openLabs.some((lab) => lab.id === requested)
  const startSubject = (requestedOpen ? requested : openLabs[0]?.id ?? 'math') as SubjectId

  const [subjectId, setSubjectId] = useState<SubjectId>(startSubject)
  const [questions, setQuestions] = useState<Question[]>(() => buildQuest(startSubject, standard, 8, [], profile?.ageBand))
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)

  const hintStep = useRef(0)
  const nameRef = useRef(profile?.explorer ?? 'explorer')
  const nextId = useRef(1)
  const listRef = useRef<HTMLDivElement>(null)
  const pendingRef = useRef(false)

  const current = questions[index]
  const subject = subjectById(subjectId) ?? SUBJECTS[0]
  const scores = useMemo(() => scoreBySubject(data.answers), [data.answers])
  const weakest = useMemo(() => {
    const answered = SUBJECTS.filter((item) => scores[item.id].answered > 0)
    if (!answered.length) return null
    return [...answered].sort((a, b) => scores[a.id].accuracy - scores[b.id].accuracy)[0]
  }, [scores])

  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: 0,
      role: 'coach',
      text: `Hi ${nameRef.current} — I'm Kip, your tutor for this session. We're in ${subjectById(startSubject)?.name ?? 'Math'}, grades ${band.label}.`,
    },
    {
      id: -1,
      role: 'coach',
      text: 'We will work one question at a time. Try it on the card above, or type an answer here. If you get stuck, say "hint" and I will give you the smallest push first.',
    },
  ])
  nextId.current = 1

  const push = useCallback((message: Omit<Message, 'id'>) => {
    setMessages((prev) => [...prev, { ...message, id: nextId.current++ }])
  }, [])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  const reply = useCallback(
    (produce: () => Omit<Message, 'id'>[]) => {
      if (pendingRef.current) return
      pendingRef.current = true
      setTyping(true)
      window.setTimeout(() => {
        const items = produce()
        setMessages((prev) => [...prev, ...items.map((item) => ({ ...item, id: nextId.current++ }))])
        setTyping(false)
        pendingRef.current = false
      }, 420)
    },
    [],
  )

  const explain = useCallback(
    (question: Question) =>
      `Answer: ${question.answer}. How we get there: ${question.explanation}`,
    [],
  )

  const hintFor = useCallback((question: Question) => {
    const step = hintStep.current + 1
    hintStep.current = step >= 3 ? 0 : step
    if (step === 1) {
      return `Hint 1 — read it once more: “${question.prompt}” Which numbers matter, and what is the question asking you to find?`
    }
    if (step === 2) {
      return `Hint 2 — the idea you need: ${ONE_LINE(question)} Try the step before the final answer.`
    }
    return `Hint 3 — the answer is ${question.answer}. Cover it with your hand, do the last step yourself, then check the reason: ${question.explanation}`
  }, [])

  const loadQuestion = useCallback(
    (nextIndex: number, deck = questions) => {
      setIndex(nextIndex)
      setPicked(null)
      hintStep.current = 0
      const question = deck[nextIndex]
      return question
    },
    [questions],
  )

  const newQuestion = useCallback(
    (nextSubject: SubjectId = subjectId, announce = true) => {
      const deck = buildQuest(nextSubject, standard, 8, [], profile?.ageBand)
      setSubjectId(nextSubject)
      setQuestions(deck)
      setIndex(0)
      setPicked(null)
      hintStep.current = 0
      setParams({ subject: nextSubject }, { replace: true })
      if (announce) {
        reply(() => [{ role: 'coach', text: `New one from ${subjectById(nextSubject)?.name}: “${deck[0].prompt}” Take your time — I'm right here.` }])
      }
      return deck[0]
    },
    [reply, setParams, standard, subjectId],
  )

  const similar = useCallback(
    (question: Question) => {
      const pool = QUESTION_BANK.filter((item) => item.subject === question.subject && item.id !== question.id)
      const pick = pool[Math.floor(Math.random() * pool.length)] ?? question
      return `Here's a cousin of that question: “${pick.prompt}” The answer is ${pick.answer}. ${pick.explanation}`
    },
    [],
  )

  const searchBank = useCallback((text: string) => {
    const words = clean(text)
      .split(' ')
      .filter((word) => word.length >= 4 && !STOP_WORDS.has(word))
    if (!words.length) return null
    let best: { question: (typeof QUESTION_BANK)[number]; hits: number } | null = null
    for (const question of QUESTION_BANK) {
      const prompt = question.prompt.toLowerCase()
      const hits = words.filter((word) => prompt.includes(word)).length
      if (hits && (!best || hits > best.hits)) best = { question, hits }
    }
    // A two-word query should match both words, or it is not the same idea.
    const needed = Math.min(2, words.length)
    return best && best.hits >= needed ? best.question : null
  }, [])

  const handleSend = useCallback(
    (raw?: string) => {
      const text = (raw ?? draft).trim()
      if (!text || !current) return
      setDraft('')
      push({ role: 'learner', text })
      const lower = clean(text)

      const nameMatch = text.match(/(?:my name is|call me|i am|i'm)\s+([A-Za-z]{2,16})/i)
      if (nameMatch) {
        nameRef.current = nameMatch[1]
        reply(() => [{ role: 'coach', text: `Nice to meet you, ${nameMatch[1]}. Let's get to work — the question is on the card above.`, tone: 'good' }])
        return
      }

      if (/^(hi|hello|hey|yo|good morning|good afternoon|good evening)\b/.test(lower)) {
        reply(() => [
          {
            role: 'coach',
            text: `Hi ${nameRef.current}. We're on question ${index + 1} of ${questions.length} in ${subject.name}. Want to try it, or should I start you with a hint?`,
          },
        ])
        return
      }

      if (/thank|thanks|cheers/.test(lower)) {
        reply(() => [{ role: 'coach', text: `Anytime, ${nameRef.current}. One more question and you'll have this lab moving.`, tone: 'good' }])
        return
      }

      if (/give up|just tell me|tell me the answer|i can'?t do it|i cant do it/.test(lower)) {
        reply(() => [{ role: 'coach', text: explain(current) }, { role: 'coach', text: 'Read that once, then try the next one without help. That is how it sticks.' }])
        return
      }

      if (/stupid|hate|too hard|so hard|confus|don'?t get|dont get|i can'?t|i cant|frustrat/.test(lower)) {
        reply(() => [
          {
            role: 'coach',
            text: `That feeling is normal — it means the question is at the edge of what you know, which is exactly where learning happens. Let's shrink it.`,
            tone: 'nudge',
          },
          { role: 'coach', text: hintFor(current) },
        ])
        return
      }

      if (/hint|stuck|help|nudge|clue/.test(lower)) {
        reply(() => [{ role: 'coach', text: hintFor(current) }])
        return
      }

      if (/explain|why|reason|how do|how does|how did|show me/.test(lower)) {
        reply(() => [{ role: 'coach', text: explain(current) }])
        return
      }

      if (/another|different|example|more practice|more practice/.test(lower)) {
        reply(() => [{ role: 'coach', text: similar(current) }])
        return
      }

      if (/next|practi[cs]e next|focus|weak/.test(lower)) {
        reply(() => [
          {
            role: 'coach',
            text: weakest
              ? `Your lowest accuracy right now is ${weakest.name} at ${scores[weakest.id].accuracy}% over ${scores[weakest.id].answered} answers. Ten questions there will do more than another round in a lab you already hold.`
              : 'You have not answered anything yet, so start anywhere. Ten questions in one lab gives me enough to find the pattern.',
          },
        ])
        return
      }

      if (/test me|quiz me|new question|start over|harder|easier/.test(lower)) {
        reply(() => {
          const question = newQuestion(subjectId, false)
          return [{ role: 'coach', text: `Fresh question: “${question.prompt}”` }]
        })
        return
      }

      const guess = text.replace(/[.!?]+$/, '').trim()
      const answerText = current.answer.trim()
      const answerMatch =
        clean(guess) === clean(answerText) ||
        (isNumberLike(guess) && Number(guess.replace(/[^0-9.-]/g, '')) === Number(answerText.replace(/[^0-9.-]/g, '')))

      if (answerMatch) {
        setPicked(current.answer)
        recordAnswer(current, true)
        reply(() => [
          { role: 'coach', text: `Yes — ${current.answer}. ${ONE_LINE(current)}`, tone: 'good' },
          { role: 'coach', text: 'Say “next” when you want another one, or ask me to explain the full reasoning.' },
        ])
        return
      }

      if (isNumberLike(guess) && isNumberLike(answerText)) {
        const mine = Number(guess.replace(/[^0-9.-]/g, ''))
        const real = Number(answerText.replace(/[^0-9.-]/g, ''))
        if (Number.isFinite(mine) && Number.isFinite(real) && real !== 0 && Math.abs(mine - real) / Math.abs(real) <= 0.15) {
          reply(() => [
            { role: 'coach', text: `You're close — ${guess} is near, not exact. Check the last operation once more, then lock it in.`, tone: 'nudge' },
          ])
          return
        }
      }

      const found = searchBank(text)
      if (found) {
        reply(() => [
          {
            role: 'coach',
            text: `That idea comes up in the ${subjectById(found.subject)?.name ?? found.subject} lab: “${found.prompt}” ${found.explanation}`,
          },
        ])
        return
      }

      if (/^(what|why|how|who|when|where|is|are|can|could|do|does|did|should|would)\b/.test(lower)) {
        reply(() => [
          {
            role: 'coach',
            text: `That one is outside this lab, ${nameRef.current}. I can help with the question on the card and with any word or idea in the ${SUBJECTS.length} labs - a hint, the reasoning, another example, or what to practice next.`,
          },
        ])
        return
      }

      if (guess.split(' ').length <= 4 && guess.length <= 24) {
        reply(() => [
          { role: 'coach', text: `Not quite. You're looking for ${current.answer.length > 18 ? 'a phrase' : 'a short answer'} here — want hint 1?`, tone: 'nudge' },
        ])
        return
      }

      reply(() => [
        {
          role: 'coach',
          text: `That's outside what I can check, ${nameRef.current}. I'm your tutor for this academy, so I stay with the question on the card and the words in the ${SUBJECTS.length} labs. Ask me for a hint, the reasoning, another example, or what to practice next.`,
        },
      ])
    },
    [current, draft, explain, hintFor, index, newQuestion, push, questions.length, recordAnswer, reply, scores, searchBank, similar, subject.name, subjectId, weakest],
  )

  const choose = useCallback(
    (option: string) => {
      if (!current || picked) return
      const correct = option === current.answer
      setPicked(option)
      recordAnswer(current, correct)
      push({ role: 'learner', text: option })
      reply(() =>
        correct
          ? [
              { role: 'coach', text: `Correct — ${current.answer}. ${ONE_LINE(current)}`, tone: 'good' },
              { role: 'coach', text: 'Say “next” for a fresh question, or “explain” if you want the whole chain.' },
            ]
          : [
              { role: 'coach', text: `Not that one. Look at the card again — which number is the question asking about?`, tone: 'nudge' },
              { role: 'coach', text: hintFor(current) },
            ],
      )
    },
    [current, hintFor, picked, push, recordAnswer, reply],
  )

  if (!profile) return null

  const options = current ? current.options.slice(0, 4) : []

  return (
    <div className="mx-auto flex w-full max-w-[860px] flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-ink-faint">Tutor session · on this device</p>
          <h1 className="mt-1 text-[30px] font-black leading-none tracking-[-0.03em]">Kip Coach.</h1>
          <p className="mt-1.5 max-w-[560px] text-[12.5px] font-semibold text-ink-soft">
            A tutor who knows the child by name, checks answers, gives the smallest hint first, and stops at the edge of
            the academy. Offline, private, no account.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip tone="paper">Grades {band.label}</Chip>
          <Chip tone="lime">Offline · private</Chip>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-ink-soft" htmlFor="coach-lab">
          Lab
        </label>
        <select
          id="coach-lab"
          value={subjectId}
          onChange={(event) => newQuestion(event.target.value as SubjectId)}
          className="h-9 rounded-[10px] border-[2.5px] border-ink bg-card px-2.5 text-[12.5px] font-extrabold"
        >
          {openLabs.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <Button size="sm" variant="paper" onClick={() => newQuestion(subjectId)}>
          <RotateCcw className="size-3.5" strokeWidth={3} />
          New question
        </Button>
        <Link to={`/quest/${subjectId}`}>
          <Button size="sm" variant="ghost">
            <BookOpen className="size-3.5" strokeWidth={3} />
            Take the mission
          </Button>
        </Link>
        <span className="ml-auto text-[11.5px] font-bold text-ink-faint tabular-nums">
          Question {index + 1} of {questions.length}
        </span>
      </div>

      {current && (
        <Patch flat className="p-4 sm:p-5">
          <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">{subject.name}</p>
          <p className="mt-1.5 text-[17px] font-bold leading-snug">{current.prompt}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {options.map((option, optionIndex) => {
              const isAnswer = option === current.answer
              const isPicked = picked === option
              return (
                <button
                  key={option}
                  type="button"
                  disabled={Boolean(picked)}
                  onClick={() => choose(option)}
                  className={cx(
                    'flex items-center gap-2 rounded-[12px] border-[2.5px] border-ink px-3 py-2 text-left text-[13.5px] font-extrabold transition-colors disabled:cursor-default',
                    isPicked && isAnswer && 'bg-lime',
                    isPicked && !isAnswer && 'bg-berry/40',
                    !picked && 'bg-card hover:bg-paper',
                    picked && !isPicked && 'opacity-60',
                  )}
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-[7px] border-2 border-ink bg-paper text-[11px] font-black">
                    {'ABCD'[optionIndex]}
                  </span>
                  {option}
                  {isPicked && isAnswer && <Check className="ml-auto size-4" strokeWidth={4} />}
                  {isPicked && !isAnswer && <X className="ml-auto size-4" strokeWidth={4} />}
                </button>
              )
            })}
          </div>
          {picked && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[11px] border-2 border-ink/15 bg-paper px-3 py-2">
              <p className="text-[12px] font-semibold text-ink-soft">
                {picked === current.answer ? 'Logged. Nice work.' : `The answer is ${current.answer}. Ask for the reasoning.`}
              </p>
              <button
                type="button"
                onClick={() => {
                  const next = loadQuestion(Math.min(index + 1, questions.length - 1))
                  if (next) push({ role: 'coach', text: `Next question: “${next.prompt}”` })
                }}
                className="inline-flex items-center gap-1 text-[12px] font-extrabold text-ink underline decoration-2 underline-offset-2"
              >
                Next question
                <ArrowRight className="size-3.5" strokeWidth={3} />
              </button>
            </div>
          )}
        </Patch>
      )}

      <Patch flat className="overflow-hidden p-0">
        <div className="flex items-center gap-2 border-b-[2.5px] border-ink bg-lime px-4 py-2">
          <span className="grid size-7 place-items-center rounded-full border-2 border-ink bg-card">
            <KipMascot mood="hint" className="w-5" />
          </span>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.12em]">Kip · {subject.short}</p>
          <span className="ml-auto text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink/60">Session</span>
        </div>

        <div ref={listRef} className="flex max-h-[420px] min-h-[280px] flex-col gap-3 overflow-y-auto p-4">
          {messages.map((message) => (
            <div key={message.id} className={cx('flex gap-2', message.role === 'learner' ? 'justify-end' : 'justify-start')}>
              {message.role === 'coach' && (
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper">
                  <KipMascot mood="idle" className="w-6" />
                </span>
              )}
              <div
                className={cx(
                  'max-w-[82%] rounded-[14px] border-[2.5px] border-ink px-3.5 py-2.5 text-[13px] font-semibold leading-relaxed',
                  message.role === 'learner'
                    ? 'bg-blue text-white'
                    : message.tone === 'good'
                      ? 'bg-lime'
                      : message.tone === 'nudge'
                        ? 'bg-clay/40'
                        : 'bg-card',
                )}
              >
                {message.text}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex gap-2">
              <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-paper">
                <KipMascot mood="idle" className="w-6" />
              </span>
              <div className="flex items-center gap-1 rounded-[14px] border-[2.5px] border-ink bg-card px-3.5 py-3">
                <span className="size-1.5 animate-bounce rounded-full bg-ink/50" />
                <span className="size-1.5 animate-bounce rounded-full bg-ink/50 [animation-delay:120ms]" />
                <span className="size-1.5 animate-bounce rounded-full bg-ink/50 [animation-delay:240ms]" />
              </div>
            </div>
          )}
        </div>

        <div className="border-t-[2.5px] border-ink bg-paper p-3">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {[
              ['I need a hint', Lightbulb],
              ['Explain the answer', Sparkles],
              ['Another example', BookOpen],
              ['What should I practice next?', ArrowRight],
            ].map(([label, Icon]) => {
              const QuickIcon = Icon as typeof Lightbulb
              return (
                <button
                  key={label as string}
                  type="button"
                  onClick={() => handleSend(label as string)}
                  className="inline-flex items-center gap-1.5 rounded-[9px] border-2 border-ink bg-card px-2.5 py-1 text-[11px] font-extrabold hover:bg-lime"
                >
                  <QuickIcon className="size-3" strokeWidth={3} />
                  {label as string}
                </button>
              )
            })}
          </div>
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              handleSend()
            }}
          >
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={`Answer the question, or ask ${nameRef.current}'s tutor…`}
              className="h-11 flex-1 rounded-[12px] border-[2.5px] border-ink bg-card px-3 text-[13.5px] font-semibold outline-none placeholder:text-ink-faint focus:border-blue"
              aria-label="Message Kip Coach"
            />
            <Button variant="ink" type="submit" disabled={!draft.trim()}>
              <Send className="size-4" strokeWidth={3} />
              Send
            </Button>
          </form>
        </div>
      </Patch>

      <p className="px-1 text-[11.5px] font-semibold leading-relaxed text-ink-faint">
        Kip is a tutor, not a search engine: it stays inside this academy, works from the same questions a child sees,
        and says so when a request is outside the labs. Nothing a child types leaves this device.
      </p>
    </div>
  )
}
