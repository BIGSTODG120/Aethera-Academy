import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Flame,
  Footprints,
  Lightbulb,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'

import { QUESTION_BAND, QUESTION_BANK } from '../academy/bank'
import { coachingTip, distractorHint, explainedAnswer, hintLadder, JOKES, rephraseQuestion, simplerExplanation } from '../academy/coach-lines'
import { gradeBandById, labsForGrade, subjectById, SUBJECTS, type Question, type SubjectId } from '../academy/curriculum'
import { buildRotatingQuest } from '../academy/quests'
import { getStandard } from '../academy/standards'
import { scoreBySubject, useAcademy } from '../academy/store'
import { spokenOptions } from '../academy/voice'
import { KipMascot, type KipMood } from '../components/KipMascot'
import { ListenButton, SpeakIconButton } from '../components/ReadAlong'
import { useSound } from '../components/SoundProvider'
import { useVoice } from '../components/VoiceProvider'
import { Button, buttonClass, Chip, Patch } from '../components/ui'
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

const BAND_ORDER = ['K-2', '3-5', '6-8', '9-12'] as const

const MOOD_LINE: Record<KipMood, string> = {
  idle: 'Ready when you are.',
  happy: 'That is the way.',
  oops: 'Let us look again.',
  hint: 'Small hint, big help.',
}

const ACTIONS: { label: string; Icon: typeof Lightbulb }[] = [
  { label: 'I need a hint', Icon: Lightbulb },
  { label: 'Start with the smallest step', Icon: Footprints },
  { label: 'Explain the answer', Icon: Sparkles },
  { label: 'Say that another way', Icon: MessageSquare },
  { label: 'Another example', Icon: BookOpen },
  { label: 'Give me a harder one', Icon: TrendingUp },
  { label: 'What should I practice next?', Icon: ArrowRight },
]

export function Coach() {
  const { data, recordAnswer } = useAcademy()
  const { play } = useSound()
  const { speak, stop, prefs: voicePrefs } = useVoice()
  const profile = data.profile
  const standard = useMemo(() => getStandard(profile?.stateCode ?? 'US'), [profile?.stateCode])
  const band = gradeBandById(profile?.ageBand ?? '3-5')
  const [params, setParams] = useSearchParams()

  const requested = (params.get('subject') as SubjectId | null) ?? 'math'
  const openLabs = labsForGrade(profile?.ageBand ?? '3-5')
  const requestedOpen = requested && openLabs.some((lab) => lab.id === requested)
  const startSubject = (requestedOpen ? requested : openLabs[0]?.id ?? 'math') as SubjectId

  const [subjectId, setSubjectId] = useState<SubjectId>(startSubject)
  const [questions, setQuestions] = useState<Question[]>(() =>
    buildRotatingQuest(startSubject, standard, profile?.ageBand, data.answers, 8, data.questionHistory),
  )
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const [mood, setMood] = useState<KipMood>('idle')
  const [session, setSession] = useState({ answered: 0, correct: 0, streak: 0, best: 0, xp: 0 })
  const [showAllActions, setShowAllActions] = useState(false)

  const hintStep = useRef(0)
  const explainedId = useRef<string | null>(null)
  const nameRef = useRef(profile?.explorer ?? 'explorer')
  const nextId = useRef(1)
  const listRef = useRef<HTMLDivElement>(null)
  const pendingRef = useRef(false)
  const moodTimer = useRef<number | null>(null)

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

  const flashMood = useCallback((next: KipMood) => {
    setMood(next)
    if (moodTimer.current) window.clearTimeout(moodTimer.current)
    if (next === 'idle') return
    moodTimer.current = window.setTimeout(() => setMood('idle'), 3200)
  }, [])

  useEffect(() => () => {
    if (moodTimer.current) window.clearTimeout(moodTimer.current)
  }, [])

  // A tutor session is spoken as well as shown. One reply often arrives as two
  // bubbles (the reasoning, then the follow-up), so the voice reads every new
  // coach line since the last one it read, in order, instead of only the tail.
  // The cursor moves even when auto-read is off, so turning it on never dumps
  // the transcript the child has already read.
  const readFrom = useRef(0)
  useEffect(() => {
    const pending = messages.slice(readFrom.current)
    readFrom.current = messages.length
    const coach = pending.filter((message) => message.role === 'coach')
    if (!voicePrefs.autoRead || !coach.length) return
    speak(coach.map((message) => message.text), {
      id: `coach-${coach[coach.length - 1].id}`,
      band: profile?.ageBand,
    })
  }, [messages, voicePrefs.autoRead, profile?.ageBand, speak])

  useEffect(() => () => stop(), [stop])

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
        const lastTone = items[items.length - 1]?.tone
        if (lastTone === 'good') flashMood('happy')
        else if (lastTone === 'nudge') flashMood('oops')
        setTyping(false)
        pendingRef.current = false
      }, 420)
    },
    [flashMood],
  )

  const bump = useCallback((correct: boolean, xp = 0) => {
    setSession((before) => {
      const streak = correct ? before.streak + 1 : 0
      return {
        answered: before.answered + 1,
        correct: before.correct + (correct ? 1 : 0),
        streak,
        best: Math.max(before.best, streak),
        xp: before.xp + (correct ? xp : 0),
      }
    })
  }, [])

  const explain = useCallback(
    (question: Question) => { explainedId.current=question.id; return explainedAnswer(question) },
    [],
  )

  const firstStep = useCallback((question: Omit<Question,'standardLabel'>) =>
    hintLadder(question, { step: 1, gradeBand: QUESTION_BAND[question.id] ?? profile?.ageBand }).replace(/^Hint 1 — /,''), [profile?.ageBand])

  /** The option the child actually chose on this card, read back from the local log. */
  const lastWrongPick = useCallback(
    (question: Question) => {
      for (let i = data.answers.length - 1; i >= 0; i -= 1) {
        const entry = data.answers[i]
        if (entry.prompt !== question.prompt) continue
        return entry.correct ? null : (entry.picked ?? null)
      }
      return null
    },
    [data.answers],
  )

  /**
   * Task-aware scaffolds keep the learner doing the work. Worked explanations
   * are reserved for an explicit request, rather than redacted into hints.
   */
  const hintFor = useCallback(
    (question: Question, chosen?: string) => {
      const step = hintStep.current + 1
      hintStep.current = step >= 3 ? 0 : step
      return hintLadder(question, { step, picked: chosen ?? lastWrongPick(question), gradeBand: QUESTION_BAND[question.id] ?? profile?.ageBand })
    },
    [lastWrongPick, profile?.ageBand],
  )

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
      const deck = buildRotatingQuest(nextSubject, standard, profile?.ageBand, data.answers, 8, data.questionHistory)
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
    [reply, setParams, standard, subjectId, profile?.ageBand, data.answers, data.questionHistory],
  )

  /** Move on inside the deck; at the end, deal a fresh set instead of repeating the last card. */
  const advance = useCallback(() => {
    if (index + 1 >= questions.length) {
      const question = newQuestion(subjectId, false)
      push({ role: 'coach', text: `Fresh set: “${question.prompt}”` })
      return
    }
    const next = loadQuestion(index + 1)
    if (next) push({ role: 'coach', text: `Next question: “${next.prompt}”` })
  }, [index, loadQuestion, newQuestion, push, questions.length, subjectId])

  /** Swap the rest of the deck for one question from a higher band, when there is one. */
  const harderQuestion = useCallback(() => {
    if (!current) return null
    const rank = BAND_ORDER.indexOf((QUESTION_BAND[current.id] ?? '3-5') as (typeof BAND_ORDER)[number])
    const pool = QUESTION_BANK.filter((item) => {
      if (item.subject !== current.subject) return false
      const itemRank = BAND_ORDER.indexOf((QUESTION_BAND[item.id] ?? '3-5') as (typeof BAND_ORDER)[number])
      // One band up, not a leap to high school: the ladder stays walkable.
      return itemRank === rank + 1
    })
    if (!pool.length) return null
    const next: Question = {
      ...pool[Math.floor(Math.random() * pool.length)],
      standardLabel: current.standardLabel,
    }
    setQuestions((deck) => [...deck.slice(0, index + 1), next])
    setIndex(index + 1)
    setPicked(null)
    hintStep.current = 0
    return next
  }, [current, index])

  const similar = useCallback(
    (question: Question) => {
      const sameBand = QUESTION_BANK.filter((item) => item.subject === question.subject && item.id !== question.id && QUESTION_BAND[item.id] === QUESTION_BAND[question.id])
      const sameSkill = sameBand.filter(item=>item.family===question.family)
      const pool = sameSkill
      const pick = pool[Math.floor(Math.random() * pool.length)]
      return pick ? `Worked example of the same skill: “${pick.prompt}”\n${explainedAnswer(pick)}\nNow return to the card above and try that method.` : `I do not have another example of this exact skill in your band. Let us stay with this card. ${firstStep(question)}`
    },
    [firstStep],
  )

  const searchBank = useCallback((text: string) => {
    const words = clean(text)
      .split(' ')
      .filter((word) => word.length >= 4 && !STOP_WORDS.has(word))
    if (!words.length) return null
    let best: { question: (typeof QUESTION_BANK)[number]; hits: number } | null = null
    for (const question of QUESTION_BANK) {
      if (QUESTION_BAND[question.id] !== (profile?.ageBand ?? '3-5')) continue
      const prompt = question.prompt.toLowerCase()
      const hits = words.filter((word) => prompt.includes(word)).length
      if (hits && (!best || hits > best.hits)) best = { question, hits }
    }
    // A two-word query should match both words, or it is not the same idea.
    const needed = Math.min(2, words.length)
    return best && best.hits >= needed ? best.question : null
  }, [profile?.ageBand])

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

      if (/how are you|how r u|how is it going/.test(lower)) {
        reply(() => [
          {
            role: 'coach',
            text: `Running on this device, no cloud and no account, and ready to work on ${subject.name}. Thanks for asking.`,
          },
        ])
        return
      }

      if (/what can you do|what do you do|who are you|help me understand you/.test(lower)) {
        reply(() => [
          {
            role: 'coach',
            text: `I can check an answer, give a three-step hint ladder, explain the reasoning, say it a different way, find another example, raise the difficulty, and point you at the lab you should practice next. I stay inside the ${SUBJECTS.length} labs and I never send anything off this device.`,
          },
        ])
        return
      }

      if (/^joke|tell me a joke|make me laugh/.test(lower)) {
        reply(() => [{ role: 'coach', text: JOKES[(index + session.answered) % JOKES.length] }])
        return
      }

      if (/how many questions|question count|size of the bank|how big/.test(lower)) {
        reply(() => [
          {
            role: 'coach',
            text: `${QUESTION_BANK.length.toLocaleString()} questions across ${SUBJECTS.length} labs, all built into this app. No accounts, no downloads, no ads.`,
          },
        ])
        return
      }

      if (/what labs|which labs|what subjects|which subjects/.test(lower)) {
        reply(() => [
          {
            role: 'coach',
            text: `There are ${SUBJECTS.length}: ${SUBJECTS.slice(0, 7).map((item) => item.name).join(', ')}, and ${SUBJECTS.length - 7} more. Ask me about any of them.`,
          },
        ])
        return
      }

      const spellMatch = text.match(/^spell\s+([A-Za-z]{2,20})$/i)
      if (spellMatch) {
        const word = spellMatch[1]
        const letters = word.toUpperCase().split('').join(' ')
        const found = searchBank(word)
        reply(() => [
          {
            role: 'coach',
            text: found
              ? `${word.toUpperCase()} is spelled ${letters} — ${word.length} letters. I know it from the ${subjectById(found.subject)?.name} lab: “${found.prompt}”`
              : `${word.toUpperCase()} is spelled ${letters} — ${word.length} letters. Say each letter once, then write the whole word without looking.`,
          },
        ])
        return
      }

      if (/^(next|next question|another one|move on)$/.test(lower)) {
        if (!picked) {
          reply(() => [{ role: 'coach', text: 'Answer this card first, then say “next” and I will put a fresh one up.' }])
          return
        }
        advance()
        return
      }

      if (/give up|just tell me|tell me the answer/.test(lower)) {
        reply(() => [{ role: 'coach', text: explain(current) }, { role: 'coach', text: 'Read that once, then try the next one without help. That is how it sticks.' }])
        return
      }

      if (/stupid|hate|too hard|so hard|confus|don'?t get|dont get|i can'?t|i cant|frustrat/.test(lower)) {
        flashMood('hint')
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

      if (/smallest step|first step|where do i start|start me/.test(lower)) {
        flashMood('hint')
        reply(() => [{ role: 'coach', text: firstStep(current) }])
        return
      }

      if (/hint|stuck|help|nudge|clue/.test(lower)) {
        flashMood('hint')
        play('tap')
        reply(() => [{ role: 'coach', text: hintFor(current) }])
        return
      }

      if (/another way|rephrase|say that again|in simpler|simpler words/.test(lower)) {
        reply(() => [
          {
            role: 'coach',
            text: explainedId.current===current.id ? simplerExplanation(current) : rephraseQuestion(current, QUESTION_BAND[current.id] ?? profile?.ageBand),
          },
        ])
        return
      }

      if (/explain|why|reason|how do|how does|how did|show me/.test(lower)) {
        reply(() => [{ role: 'coach', text: explain(current) }])
        return
      }

      if (/another|different|example|more practice/.test(lower)) {
        reply(() => [{ role: 'coach', text: similar(current) }])
        return
      }

      if (/harder|challenge me|stretch me|next level/.test(lower)) {
        const next = harderQuestion()
        if (next) {
          play('level')
          reply(() => [
            {
              role: 'coach',
              text: `Here is a harder one from ${subjectById(next.subject)?.name}: “${next.prompt}” Try it on the card above before you ask for help.`,
              tone: 'good',
            },
          ])
        } else {
          reply(() => [
            {
              role: 'coach',
              text: `That question is already at the top band I hold for ${subject.name}. Try explaining your reasoning out loud instead — that is harder than it sounds.`,
            },
          ])
        }
        return
      }

      if (/next|practi[cs]e|focus|weak/.test(lower)) {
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

      if (/test me|quiz me|new question|start over|make it easier/.test(lower)) {
        reply(() => {
          const question = newQuestion(subjectId, false)
          return [{ role: 'coach', text: `Fresh question: “${question.prompt}”` }]
        })
        return
      }

      // One card, one answer: stop a second answer from logging twice.
      if (picked) {
        reply(() => [{ role: 'coach', text: 'This card is already answered. Say “next” and I will put a fresh one up.' }])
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
        bump(true, current.xp)
        flashMood('happy')
        play('correct')
        reply(() => [
          { role: 'coach', text: explain(current), tone: 'good' },
          { role: 'coach', text: 'Point to the clue that helped you. Say “next” for another question.' },
        ])
        return
      }

      if (isNumberLike(guess) && isNumberLike(answerText)) {
        const mine = Number(guess.replace(/[^0-9.-]/g, ''))
        const real = Number(answerText.replace(/[^0-9.-]/g, ''))
        if (Number.isFinite(mine) && Number.isFinite(real) && real !== 0 && Math.abs(mine - real) / Math.abs(real) <= 0.15) {
          flashMood('oops')
          play('wrong')
          reply(() => [
            {
              role: 'coach',
              text: distractorHint(current, guess, QUESTION_BAND[current.id] ?? profile?.ageBand),
              tone: 'nudge',
            },
          ])
          return
        }
      }

      const found = searchBank(text)
      if (found) {
        reply(() => [
          {
            role: 'coach',
            text: `That idea comes up in the ${subjectById(found.subject)?.name ?? found.subject} lab: “${found.prompt}” ${firstStep(found)}`,
          },
        ])
        return
      }

      if (/^(what|why|how|who|when|where|is|are|can|could|do|does|did|should|would)\b/.test(lower)) {
        flashMood('hint')
        reply(() => [
          {
            role: 'coach',
            text: `I do not know that one, ${nameRef.current}. Let's stay with the card: ${firstStep(current)}`,
          },
        ])
        return
      }

      if (guess.split(' ').length <= 4 && guess.length <= 24) {
        flashMood('oops')
        play('wrong')
        reply(() => [
          { role: 'coach', text: `Not quite. You're looking for ${current.answer.length > 18 ? 'a phrase' : 'a short answer'} here — want hint 1?`, tone: 'nudge' },
        ])
        return
      }

      flashMood('hint')
      reply(() => [
        {
          role: 'coach',
          text: `I do not know that one, ${nameRef.current}. I stay with the question on the card. Here is the smallest step: ${firstStep(current)}`,
        },
      ])
    },
    [
      advance,
      current,
      draft,
      explain,
      firstStep,
      harderQuestion,
      hintFor,
      index,
      newQuestion,
      picked,
      play,
      push,
      questions.length,
      recordAnswer,
      bump,
      reply,
      scores,
      searchBank,
      session.answered,
      similar,
      flashMood,
      subject.name,
      subjectId,
      weakest,
      profile?.ageBand,
    ],
  )

  const choose = useCallback(
    (option: string) => {
      if (!current || picked) return
      const correct = option === current.answer
      setPicked(option)
      recordAnswer(current, correct, option)
      bump(correct, current.xp)
      flashMood(correct ? 'happy' : 'oops')
      play(correct ? 'correct' : 'wrong')
      push({ role: 'learner', text: option })
      reply(() =>
        correct
          ? [
              { role: 'coach', text: explain(current), tone: 'good' },
              { role: 'coach', text: 'Try saying the reason in your own words, then say “next” for a fresh question.' },
            ]
          : [
              { role: 'coach', text: distractorHint(current, option, QUESTION_BAND[current.id] ?? profile?.ageBand), tone: 'nudge' },
              {
                role: 'coach',
                text: 'Run that step on paper, then say “hint” for the next one. I will not hand you the answer.',
              },
            ],
      )
    },
    [bump, current, flashMood, hintFor, picked, play, push, recordAnswer, reply, profile?.ageBand],
  )

  if (!profile) return null

  const options = current ? current.options.slice(0, 4) : []
  const tip = current ? coachingTip(current, QUESTION_BAND[current.id] ?? profile?.ageBand) : 'Take your time and read the card.'

  return (
    <div className="mx-auto flex w-full max-w-[860px] flex-col gap-4">
      <div className="coach-intro flex flex-wrap items-end justify-between gap-3">
        <div className="coach-intro-copy">
          <p className="text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-ink-faint">Tutor session · on this device</p>
          <h1 className="mt-1 text-[30px] font-black leading-none tracking-[-0.03em]">Kip Coach.</h1>
          <p className="mt-1.5 max-w-[560px] text-[12.5px] font-semibold text-ink-soft">
            A tutor who knows the child by name, checks answers, gives the smallest hint first, and stops at the edge of
            the academy. Offline, private, no account.
          </p>
          <div className="coach-intro-steps" aria-label="How a tutor session works"><span>1 · Try an idea</span><span>2 · Ask for a hint</span><span>3 · Explain why</span></div>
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
        <Link to={`/quest/${subjectId}`} className={buttonClass('ghost', 'sm')}>
          <BookOpen className="size-3.5" strokeWidth={3} />
          Take the mission
        </Link>
        <span className="ml-auto text-[11.5px] font-bold text-ink-faint tabular-nums">
          Question {index + 1} of {questions.length}
        </span>
      </div>

      {current && (
        <Patch flat className="p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">{subject.name}</p>
              <p className="mt-1.5 max-w-[620px] text-[17px] font-bold leading-snug">{current.prompt}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <ListenButton
                  parts={[current.prompt, spokenOptions(current, 'letter')]}
                  id={`coach-q-${current.id}`}
                  band={profile?.ageBand}
                  label="Read the question"
                />
              </div>
            </div>
            <KipMascot mood={mood} className="hidden w-16 shrink-0 sm:block" />
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {options.map((option, optionIndex) => {
              const isAnswer = option === current.answer
              const isPicked = picked === option
              return (
                <button
                  // Two options can carry the same text in a numeric set; the position keeps the key unique.
                  key={`${option}-${optionIndex}`}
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

          <div className="mt-3 flex items-start gap-2 rounded-[11px] border-2 border-dashed border-ink/25 bg-lime/25 px-3 py-2">
            <Lightbulb className="mt-0.5 size-4 shrink-0" strokeWidth={3} />
            <p className="text-[11.5px] font-semibold leading-relaxed">
              <span className="font-extrabold uppercase tracking-[0.08em]">Kip’s tip · </span>
              {tip}
            </p>
          </div>

          {picked && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[11px] border-2 border-ink/15 bg-paper px-3 py-2">
              <p className="text-[12px] font-semibold text-ink-soft">
                {picked === current.answer
                  ? 'Logged. Nice work.'
                  : 'Not this one — Kip has the reason below. Ask for a hint, or for the reasoning.'}
              </p>
              <button
                type="button"
                onClick={advance}
                className="inline-flex items-center gap-1 rounded-[9px] border-2 border-ink bg-lime px-2.5 py-1 text-[12px] font-extrabold"
              >
                Next question
                <ArrowRight className="size-3.5" strokeWidth={3} />
              </button>
            </div>
          )}
        </Patch>
      )}

      <Patch flat className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center gap-2 border-b-[2.5px] border-ink bg-lime px-3 py-2">
          <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-ink bg-card">
            <KipMascot mood={mood} className="w-11 translate-y-1.5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-extrabold uppercase tracking-[0.12em]">Kip · {subject.short}</p>
            <p className="text-[10.5px] font-bold text-ink/60" aria-live="polite">
              {MOOD_LINE[mood]}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.06em]">
            <span
              className="inline-flex items-center gap-1 rounded-[8px] border-2 border-ink bg-card px-2 py-0.5 tabular-nums"
              title="Correct answers this session"
            >
              {session.correct}/{session.answered}
            </span>
            <span
              className="hidden items-center gap-1 rounded-[8px] border-2 border-ink bg-card px-2 py-0.5 tabular-nums sm:inline-flex"
              title="Current correct-answer streak"
            >
              <Flame className="size-3" strokeWidth={3} /> {session.streak}
            </span>
            <span
              className="hidden items-center gap-1 rounded-[8px] border-2 border-ink bg-card px-2 py-0.5 tabular-nums sm:inline-flex"
              title="XP earned this session"
            >
              {session.xp} XP
            </span>
          </div>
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
                  'max-w-[82%] whitespace-pre-line rounded-[14px] border-[2.5px] border-ink px-3.5 py-2.5 text-[13px] font-semibold leading-relaxed',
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
              {message.role === 'coach' && (
                <SpeakIconButton
                  parts={[message.text]}
                  id={`coach-${message.id}`}
                  band={profile?.ageBand}
                  className="mt-0.5"
                />
              )}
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
            {ACTIONS.map((action, actionIndex) => {
              const Icon = action.Icon
              return (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => handleSend(action.label)}
                  className={cx(
                    'inline-flex items-center gap-1.5 rounded-[9px] border-2 border-ink bg-card px-2.5 py-1 text-[11px] font-extrabold hover:bg-lime',
                    actionIndex >= 3 && !showAllActions && 'coach-secondary-action',
                  )}
                >
                  <Icon className="size-3" strokeWidth={3} />
                  {action.label}
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => setShowAllActions((value) => !value)}
              aria-expanded={showAllActions}
              className="inline-flex items-center gap-1 rounded-[9px] border-2 border-ink bg-card px-2.5 py-1 text-[11px] font-extrabold hover:bg-lime sm:hidden"
            >
              {showAllActions ? <ChevronUp className="size-3" strokeWidth={3} /> : <ChevronDown className="size-3" strokeWidth={3} />}
              {showAllActions ? 'Fewer' : 'More'}
            </button>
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
