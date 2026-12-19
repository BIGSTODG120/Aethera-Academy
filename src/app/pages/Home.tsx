import { ArrowUpRight, BookOpen, Brain, Calculator, Coins, Compass, Cpu, FlaskConical, Flame, Globe2, Hammer, HardHat, HeartPulse, Layers, MessagesSquare, Music2, ShieldCheck, Sparkles, Timer, Trophy, Truck, Volume2, Wrench } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router'

import { BANK_SIZE, CORE_SUBJECTS, FUTURE_SUBJECTS, QUEST_LENGTH, SUBJECTS, computeRank, subjectOpensFor, subjectStartGrade, type Subject } from '../academy/curriculum'
import { BUILD_PROJECTS } from '../academy/projects'
import { Reveal } from '../components/Reveal'
import { avatarGlyph, nameStyleClass, rewardById } from '../academy/rewards'
import { getStandard } from '../academy/standards'
import { activityByDay, dayKey, scoreBySubject, useAcademy, weeklySummary } from '../academy/store'
import { startOfDay, todayRows } from '../academy/today'
import { Crest, KipMark } from '../components/Crest'
import { ColorLearnFeature } from '../components/ColorLearnFeature'
import { InstallCard } from '../components/InstallCard'
import { StreakCard } from '../components/StreakCard'
import { TodayCard } from '../components/TodayCard'
import { useVoice } from '../components/VoiceProvider'
import { Button, buttonClass, Chip, Meter, Patch, SectionTitle } from '../components/ui'
import { cx } from '../lib/cx'

const WORN: Record<string, string> = {
  lime: 'bg-lime',
  blue: 'bg-blue',
  clay: 'bg-clay',
  cyan: 'bg-cyan',
  berry: 'bg-berry',
  ink: 'bg-ink',
}

const ACCENTS: Record<Subject['accent'], string> = {
  lime: 'bg-lime',
  blue: 'bg-blue',
  clay: 'bg-clay',
  berry: 'bg-berry',
  ink: 'bg-ink',
}

const ICONS: Record<string, typeof Calculator> = {
  math: Calculator,
  reading: BookOpen,
  science: FlaskConical,
  social: Globe2,
  money: Coins,
  cyber: ShieldCheck,
  ai: Cpu,
  health: HeartPulse,
  engineering: Wrench,
  trades: Hammer,
  debate: MessagesSquare,
  construction: HardHat,
  logistics: Truck,
  music: Music2,
}

function SubjectCard({ subject, accuracy, answered, open }: { subject: Subject; accuracy: number; answered: number; open: boolean }) {
  const Icon = ICONS[subject.id] ?? Brain
  const light = subject.accent === 'blue' || subject.accent === 'ink'
  return (
    <Link
      to={`/quest/${subject.id}`}
      className="group flex flex-col rounded-[20px] border-[2.5px] border-ink bg-card shadow-[5px_5px_0_var(--color-ink)] transition-transform duration-150 hover:-translate-y-1 hover:shadow-[7px_7px_0_var(--color-ink)]"
    >
      <div className={cx('flex items-center justify-between rounded-t-[17px] border-b-[2.5px] border-ink px-4 py-2.5', ACCENTS[subject.accent])}>
        <span className={cx('flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.14em]', light && 'text-white')}>
          <Icon className="size-3.5" strokeWidth={3} />
          {subject.label}
        </span>
        <ArrowUpRight className={cx('size-4', light ? 'text-white' : 'text-ink')} strokeWidth={3} />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[18px] font-black leading-tight tracking-[-0.02em]">{subject.name}</h3>
        <p className="mt-1.5 text-[12.5px] font-medium leading-relaxed text-ink-soft">{subject.blurb}</p>
        <div className="mt-4 flex flex-wrap gap-2 pt-1">
          <Chip tone="paper">{answered ? `${accuracy}% correct` : 'Not started'}</Chip>
          <Chip tone="paper">Grades {subject.grades}</Chip>
          {open ? <Chip tone="paper">{QUEST_LENGTH} questions</Chip> : <Chip tone="clay">Opens grade {subjectStartGrade(subject)}</Chip>}
        </div>
      </div>
    </Link>
  )
}

export function Home() {
  const { data, learners, activeId, switchLearner, ensureToday } = useAcademy()
  const { prefs: voicePrefs, setPrefs: setVoicePrefs, speak: speakVoice, supported: voiceReady } = useVoice()

  // The board is chosen on the first visit of the day. A minute tick lets a tab
  // left open past midnight roll over instead of showing yesterday's ticks.
  useEffect(() => {
    ensureToday()
    const timer = window.setInterval(ensureToday, 60_000)
    return () => window.clearInterval(timer)
  }, [ensureToday, data.id])

  const profile = data.profile
  if (!profile) return null

  const standard = getStandard(profile.stateCode)
  const rank = computeRank(data.xp)
  const scores = scoreBySubject(data.answers)
  const worn = rewardById(data.equipped)
  const avatar = rewardById(data.avatar)
  const week = weeklySummary(data.answers, data.sessionLog)
  const todayCount = activityByDay(data.answers, 1)[0]?.count ?? 0
  // Earlier answers can belong to a different band after a profile change.
  // Recommend a subject the learner can actually open in the current band.
  const attempted = SUBJECTS.filter((subject) => subjectOpensFor(subject, profile.ageBand) && scores[subject.id].answered > 0)
  const suggested = attempted.length
    ? [...attempted].sort((a, b) => scores[a.id].accuracy - scores[b.id].accuracy)[0]
    : SUBJECTS[0]
  const reviewLabs = new Set(data.review.map((entry) => entry.subject)).size
  const reviewByLab = SUBJECTS.map((subject) => ({
    subject,
    count: data.review.filter((entry) => entry.subject === subject.id).length,
  }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 4)
  const reviewRound = Math.min(QUEST_LENGTH, data.review.length)

  return (
    <div className="flex flex-col gap-5">
      <Patch className="relative overflow-hidden p-0">
        <div className="grid items-center gap-5 p-6 sm:p-8 lg:grid-cols-[1.35fr_0.65fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone="blue">{standard.name}</Chip>
              <Chip tone="paper">Grades {profile.ageBand}</Chip>
              <Chip tone="lime">{BANK_SIZE.toLocaleString()} questions</Chip>
              {learners.length > 1 ? (
                <label className="inline-flex items-center gap-1.5 rounded-[8px] border-2 border-ink bg-card px-2 py-0.5 text-[10.5px] font-extrabold uppercase tracking-[0.1em]">
                  <span className="text-[13px] leading-none" aria-hidden>
                    {avatarGlyph(data.avatar)}
                  </span>
                  Learning as
                  <select
                    value={activeId ?? ''}
                    onChange={(event) => switchLearner(event.target.value)}
                    className="bg-transparent text-[10.5px] font-extrabold uppercase tracking-[0.1em]"
                  >
                    {learners.map((learner) => (
                      <option key={learner.id} value={learner.id}>
                        {learner.profile.explorer}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <Link
                  to="/parent"
                  className="inline-flex items-center gap-1 rounded-[8px] border-2 border-dashed border-ink/50 bg-card px-2 py-0.5 text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-ink-soft hover:border-ink hover:text-ink"
                >
                  <span
                    className="size-2.5 rounded-full border border-ink bg-[linear-gradient(135deg,var(--color-berry),var(--color-blue))]"
                    aria-hidden
                  />
                  Add a learner
                </Link>
              )}
            </div>
            {worn && (
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-[8px] border-2 border-ink bg-card px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em]">
                <span className={cx('size-2 rounded-full border border-ink', WORN[worn.tone])} aria-hidden />
                Wearing {worn.name}
              </p>
            )}
            <div className="mt-4 flex items-center gap-3">
              <span
                className={cx(
                  'grid size-12 shrink-0 place-items-center rounded-[14px] border-[2.5px] border-ink text-[26px] leading-none shadow-[3px_3px_0_var(--color-ink)]',
                  avatar ? WORN[avatar.tone] : 'bg-card',
                )}
                aria-hidden
              >
                {avatarGlyph(data.avatar)}
              </span>
              <h1 className="text-[34px] font-black leading-[0.95] tracking-[-0.035em] sm:text-[46px]">
                Welcome back,
                <br />
                <span className={nameStyleClass(data.nameStyle)}>{profile.explorer}.</span>
              </h1>
            </div>
            <p className="mt-3 max-w-[440px] text-[14px] font-semibold leading-relaxed text-ink-soft">
              {SUBJECTS.length} labs, one portfolio. Every answer is banded to a grade, mapped to{' '}
              <strong className="font-extrabold text-ink">{standard.framework}</strong>, and saved on this device.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Link to={`/quest/${suggested.id}`} className={buttonClass('ink', 'lg')}>
                Continue with {suggested.name}
                <ArrowUpRight className="size-4" strokeWidth={3} />
              </Link>
              <Link to="/plan" className={buttonClass('paper', 'lg')}>
                Grade plan
              </Link>
              <Link to="/parent" className={buttonClass('paper', 'lg')}>
                Parent corner
              </Link>
              {voiceReady && (
                <Button
                  variant={voicePrefs.autoRead ? 'lime' : 'paper'}
                  size="lg"
                  aria-pressed={voicePrefs.autoRead}
                  title="Kip and Sprout read the question, the options and the reason out loud."
                  onClick={() => {
                    const next = !voicePrefs.autoRead
                    setVoicePrefs({ autoRead: next })
                    if (next) {
                      speakVoice(
                        [
                          `Hi ${profile.explorer}. I am Kip. I will read every question, every choice and the reason out loud. You can change my voice or my pace in the parent corner.`,
                        ],
                        { id: 'home-voice', band: profile.ageBand },
                      )
                    }
                  }}
                >
                  <Volume2 className="size-4" strokeWidth={2.8} />
                  {voicePrefs.autoRead ? 'Voice on' : 'Read to me'}
                </Button>
              )}
            </div>
          </div>

          <div className="relative flex justify-center">
            <span className="absolute inset-x-4 bottom-1 top-5 rounded-[28px] bg-lime" aria-hidden />
            <Crest className="relative w-[200px]" />
          </div>
        </div>
      </Patch>

      <TodayCard rows={todayRows(data.quest, dayKey(), startOfDay(), data.answers, data.sessionLog)} />
      <ColorLearnFeature compact />

      <Patch flat className="flex flex-col gap-3 bg-card p-4 sm:flex-row sm:items-center sm:gap-4">
        <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
          <span className="grid size-11 shrink-0 place-items-center rounded-[12px] border-[2.5px] border-ink bg-blue">
            <Layers className="size-5 text-white" strokeWidth={2.6} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
              Review queue · {data.review.length} {data.review.length === 1 ? 'miss' : 'misses'}
            </p>
            <p className="text-[15px] font-black leading-tight">
              {data.review.length
                ? `Every wrong answer from any lab waits here — ${reviewLabs} ${reviewLabs === 1 ? 'lab' : 'labs'} to revisit.`
                : 'Nothing queued — every wrong answer from any lab will land here.'}
            </p>
            {reviewByLab.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {reviewByLab.map(({ subject, count }) => (
                  <Chip key={subject.id} tone="paper">
                    {subject.short} · {count}
                  </Chip>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex sm:shrink-0">
          {data.review.length > 0 ? (
            <Link to="/review" className={cx(buttonClass('ink', 'md', 'w-full sm:w-auto'), 'flex-1 sm:flex-none')}>
              Review {reviewRound} {reviewRound === 1 ? 'miss' : 'misses'}
            </Link>
          ) : (
            <Link to={`/quest/${suggested.id}`} className={cx(buttonClass('paper', 'md', 'w-full sm:w-auto'), 'flex-1 sm:flex-none')}>
              Start a mission
            </Link>
          )}
        </div>
      </Patch>

      <div className="grid gap-4 sm:grid-cols-2">
        <Reveal>
          <Link to="/session" className="block">
            <Patch flat className="flex items-center gap-3 bg-lime p-4 transition-transform duration-150 hover:-translate-y-0.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-[12px] border-[2.5px] border-ink bg-card">
                <Timer className="size-5" strokeWidth={2.6} />
              </span>
              <div className="min-w-0">
                <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-ink/70">The 20-minute block</p>
                <p className="text-[15px] font-black leading-tight">Warm up, mission, make, close.</p>
              </div>
              <ArrowUpRight className="ml-auto size-4 shrink-0" strokeWidth={3} />
            </Patch>
          </Link>
        </Reveal>
        <Reveal delay={70}>
          <Link to="/projects" className="block">
            <Patch flat className="flex items-center gap-3 p-4 transition-colors hover:bg-paper">
              <span className="grid size-11 shrink-0 place-items-center rounded-[12px] border-[2.5px] border-ink bg-clay">
                <Hammer className="size-5" strokeWidth={2.6} />
              </span>
              <div className="min-w-0">
                <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                  Learn &amp; Build · {BUILD_PROJECTS.length} projects
                </p>
                <p className="text-[15px] font-black leading-tight">Build something at home today.</p>
              </div>
              <ArrowUpRight className="ml-auto size-4 shrink-0 text-ink-faint" strokeWidth={3} />
            </Patch>
          </Link>
        </Reveal>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link to="/rewards">
          <Patch flat className="flex items-center gap-3 p-4 transition-colors hover:bg-lime/20">
            <span className="grid size-11 shrink-0 place-items-center rounded-[12px] border-[2.5px] border-ink bg-lime">
              <Trophy className="size-5" strokeWidth={2.6} />
            </span>
            <div className="min-w-0">
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">Rank · {data.tokens} tokens</p>
              <p className="truncate text-[16px] font-black leading-tight">{rank.title}</p>
            </div>
            <ArrowUpRight className="ml-auto size-4 shrink-0 text-ink-faint" strokeWidth={3} />
          </Patch>
        </Link>
        <Patch flat className="flex items-center gap-3 p-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-[12px] border-[2.5px] border-ink bg-clay">
            <Flame className="size-5" strokeWidth={2.6} />
          </span>
          <div className="min-w-0">
            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">Streak</p>
            <p className="text-[16px] font-black leading-tight tabular-nums">
              {data.streak} {data.streak === 1 ? 'day' : 'days'}
            </p>
          </div>
        </Patch>
        <Patch flat className="flex items-center gap-3 p-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-[12px] border-[2.5px] border-ink bg-blue">
            <Sparkles className="size-5 text-white" strokeWidth={2.6} />
          </span>
          <div className="min-w-0">
            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">Level {rank.level}</p>
            <p className="text-[16px] font-black leading-tight tabular-nums">{data.xp} XP</p>
          </div>
        </Patch>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: 'Answers this week', value: week.answers, tone: 'bg-lime text-ink' },
          { label: 'Accuracy', value: `${week.accuracy}%`, tone: 'bg-blue text-white' },
          { label: 'Minutes on task', value: week.minutes, tone: 'bg-clay text-ink' },
          { label: 'Active days', value: week.activeDays, tone: 'bg-cyan text-ink' },
        ].map((tile) => (
          <div key={tile.label} className={cx('rounded-[14px] border-[2.5px] border-ink px-3 py-2.5 shadow-[3px_3px_0_var(--color-ink)]', tile.tone)}>
            <p className="text-[22px] font-black leading-none tabular-nums">{tile.value}</p>
            <p className="mt-1 text-[10px] font-extrabold uppercase leading-tight tracking-[0.1em]">{tile.label}</p>
          </div>
        ))}
      </div>

      <Patch flat className="p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <SectionTitle>Progress to the next rank</SectionTitle>
          <p className="text-[12px] font-bold text-ink-soft tabular-nums">
            {rank.next ? `${rank.toNext} XP to ${rank.next.title}` : 'Top rank reached'}
          </p>
        </div>
        <Meter value={rank.progress * 100} tone="lime" className="mt-3 h-4" />
        <p className="mt-2 text-[12px] font-semibold text-ink-faint">{rank.note}</p>
      </Patch>

      <StreakCard
        streak={data.streak}
        xp={data.xp}
        days={data.answers.length}
        goal={data.dailyGoal}
        today={todayCount}
      />

      <InstallCard />

      <div>
        <div className="mb-3 flex items-end justify-between gap-3">
          <SectionTitle>Core academics</SectionTitle>
          <span className="text-[11.5px] font-bold text-ink-faint">{QUEST_LENGTH}-question missions</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_SUBJECTS.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              accuracy={scores[subject.id].accuracy}
              answered={scores[subject.id].answered}
              open={subjectOpensFor(subject, profile.ageBand)}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-end justify-between gap-3">
          <SectionTitle>Future skills</SectionTitle>
          <span className="text-[11.5px] font-bold text-ink-faint">Money · AI · cyber · engineering · trades</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FUTURE_SUBJECTS.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              accuracy={scores[subject.id].accuracy}
              answered={scores[subject.id].answered}
              open={subjectOpensFor(subject, profile.ageBand)}
            />
          ))}
        </div>
      </div>

      <Link to="/services" className="block">
        <Patch className="flex flex-wrap items-center justify-between gap-4 bg-ink p-5 text-paper">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-[12px] border-[2.5px] border-paper/30 bg-paper/10">
              <Sparkles className="size-5 text-lime" strokeWidth={2.8} />
            </span>
            <div>
              <p className="text-[15px] font-black tracking-[-0.01em]">All services, one tab</p>
              <p className="text-[12.5px] font-semibold text-paper/70">Missions, flashcards, worksheets, records, reports and print packs.</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-[10px] border-2 border-paper/30 bg-paper/10 px-3 py-1.5 text-[12px] font-extrabold text-lime">
            Open services
            <ArrowUpRight className="size-3.5" strokeWidth={3} />
          </span>
        </Patch>
      </Link>

      <Link to="/curriculum" className="block">
        <Patch flat className="flex items-center gap-3 p-4 transition-colors hover:bg-cyan/20">
          <span className="grid size-11 shrink-0 place-items-center rounded-[12px] border-[2.5px] border-ink bg-cyan">
            <Compass className="size-5" strokeWidth={2.6} />
          </span>
          <div className="min-w-0">
            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
              Curriculum map · {SUBJECTS.length} labs
            </p>
            <p className="text-[15px] font-black leading-tight">See what each grade band covers in each lab.</p>
          </div>
          <ArrowUpRight className="ml-auto size-4 shrink-0 text-ink-faint" strokeWidth={3} />
        </Patch>
      </Link>

      <Patch flat className="flex flex-wrap items-center gap-4 p-5">
        <span className="grid size-12 shrink-0 place-items-center rounded-[13px] border-[2.5px] border-ink bg-lime">
          <KipMark className="size-8" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-black tracking-[-0.01em]">Kip's field note</p>
          <p className="text-[13px] font-semibold text-ink-soft">
            {data.answers.length} {data.answers.length === 1 ? 'answer' : 'answers'} logged · {data.sessions}{' '}
            {data.sessions === 1 ? 'quest' : 'quests'} · free forever, no ads, no paywall — every question unique across the whole bank.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/worksheet" className={buttonClass('paper', 'sm')}>
            Worksheet
          </Link>
          <Link to="/progress" className={buttonClass('paper', 'sm')}>
            Progress
          </Link>
        </div>
      </Patch>

      <p className="px-1 text-[11px] font-semibold leading-relaxed text-ink-faint">
        Mapped to math, computer-science and science frameworks · {standard.name}
      </p>
    </div>
  )
}
