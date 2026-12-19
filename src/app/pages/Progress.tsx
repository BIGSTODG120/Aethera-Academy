import { ArrowRight, Check, Flame, Trophy, X } from 'lucide-react'
import { Link } from 'react-router'

import { BANK_SIZE, RANKS, SUBJECTS, computeRank, subjectById, subjectOpensFor, subjectStartGrade } from '../academy/curriculum'
import { diagnose } from '../academy/diagnose'
import { activityByDay, scoreBySubject, useAcademy } from '../academy/store'
import { buttonClass, Chip, Meter, Patch, SectionTitle, Stat } from '../components/ui'
import { cx } from '../lib/cx'
import { relativeTime } from '../lib/format'

export function Progress() {
  const { data } = useAcademy()
  const profile = data.profile
  if (!profile) return null

  const rank = computeRank(data.xp)
  // Every weak spot and plan step below comes from the local answer log alone.
  const diagnosis = diagnose(data.answers, profile.ageBand)
  const scores = scoreBySubject(data.answers)
  const answered = data.answers.length
  const correct = data.answers.filter((answer) => answer.correct).length
  const accuracy = answered ? Math.round((correct / answered) * 100) : 0
  const days = activityByDay(data.answers, 84)
  const maxDay = Math.max(1, ...days.map((day) => day.count))
  const weeks: typeof days[] = []
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7))
  const recent = [...data.answers].reverse().slice(0, 10)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">Progress ledger</p>
          <h1 className="mt-1 text-[30px] font-black leading-none tracking-[-0.03em]">{profile.explorer}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip tone="ink">{rank.title}</Chip>
          <Chip tone="lime">Level {rank.level}</Chip>
          <Chip tone="paper">
            {data.sessions} {data.sessions === 1 ? 'quest' : 'quests'}
          </Chip>
          <Link to="/mastery" className={buttonClass('paper', 'sm')}>
            Mastery
          </Link>
          <Link to="/certificate" className={buttonClass('ink', 'sm')}>
            Certificate
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Total XP" value={data.xp} tone="lime" />
        <Stat label="Accuracy" value={`${accuracy}%`} note={`${correct}/${answered} correct`} tone="paper" />
        <Stat label="Streak" value={`${data.streak}d`} note={`Best ${data.longestStreak}d`} tone="clay" />
        <Stat label="Answers" value={answered} note={`of ${BANK_SIZE.toLocaleString()} in the bank`} tone="paper" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <Patch flat className="p-5">
          <SectionTitle
            right={
              <span className="text-[11.5px] font-bold text-ink-faint">
                {diagnosis.spots.length ? 'weakest first' : 'nothing weak logged'}
              </span>
            }
          >
            Trouble spots
          </SectionTitle>
          {diagnosis.spots.length === 0 ? (
            <p className="mt-3 text-[12.5px] font-semibold leading-relaxed text-ink-soft">
              {diagnosis.answers
                ? 'Every logged answer is correct, so there is no trouble spot to name. Try a harder grade band or a lab you have not opened.'
                : 'Answer one ten-question mission and this list names the skill behind the misses.'}
            </p>
          ) : (
            <ol className="mt-3 flex flex-col gap-2.5">
              {diagnosis.spots.slice(0, 3).map((spot) => (
                <li key={`${spot.subject}-${spot.family}`} className="rounded-[12px] border-2 border-ink/20 bg-paper px-3 py-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="min-w-0 truncate text-[13px] font-extrabold">{spot.label}</span>
                    <span className="shrink-0 text-[12px] font-bold tabular-nums text-ink-soft">
                      {spot.correct}/{spot.attempts} · {spot.accuracy}%
                    </span>
                  </div>
                  <Meter value={spot.accuracy} tone="berry" className="mt-1.5" />
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-[10.5px] font-semibold text-ink-faint">
                      {spot.subjectName}
                      {spot.standard ? ` · ${spot.standard}` : ''}
                    </span>
                    {subjectOpensFor(subjectById(spot.subject)!, profile.ageBand) ? <Link
                      to={spot.href}
                      className="inline-flex shrink-0 items-center gap-1 text-[11px] font-extrabold uppercase tracking-[0.06em] underline decoration-2 underline-offset-2"
                    >
                      Practice
                      <ArrowRight className="size-3" strokeWidth={3} />
                    </Link> : <span className="text-[11px] font-bold text-ink-soft">Opens grade {subjectStartGrade(subjectById(spot.subject)!)}</span>}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Patch>

        <Patch flat className="p-5">
          <SectionTitle right={<Chip tone="lime">Next 20 minutes</Chip>}>Action plan</SectionTitle>
          <ol className="mt-3 flex flex-col gap-2">
            {diagnosis.plan.map((step, index) => (
              <li key={`${step.to}-${step.title}`} className="flex gap-2.5 rounded-[12px] border-2 border-ink bg-card px-3 py-2.5">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-[7px] border-2 border-ink bg-lime text-[11px] font-black">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-extrabold leading-tight">{step.title}</p>
                  <p className="mt-0.5 text-[11.5px] font-semibold leading-relaxed text-ink-soft">{step.detail}</p>
                  <Link
                    to={step.to}
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-[0.06em] underline decoration-2 underline-offset-2"
                  >
                    {step.cta}
                    <ArrowRight className="size-3" strokeWidth={3} />
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </Patch>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.15fr]">
        <Patch flat className="h-fit p-5">
          <SectionTitle right={<span className="text-[11.5px] font-bold text-ink-faint">Rank {rank.index + 1} of {RANKS.length}</span>}>Rank ladder</SectionTitle>
          <ol className="mt-3 flex flex-col gap-1.5">
            {(rank.index > 4
              ? RANKS.slice(
                  Math.max(0, Math.min(rank.index - 4, RANKS.length - 11)),
                  Math.max(0, Math.min(rank.index - 4, RANKS.length - 11)) + 11,
                )
              : RANKS.slice(0, 11)
            ).map((step, local) => {
              const i = (rank.index > 4 ? Math.max(0, Math.min(rank.index - 4, RANKS.length - 11)) : 0) + local
              const reached = i <= rank.index
              const active = i === rank.index
              return (
                <li
                  key={step.title}
                  className={cx(
                    'flex items-center gap-3 rounded-[12px] border-2 px-3 py-2',
                    active ? 'border-ink bg-ink text-paper' : reached ? 'border-ink bg-lime/45' : 'border-ink/15 bg-paper',
                  )}
                >
                  <span
                    className={cx(
                      'grid size-6 shrink-0 place-items-center rounded-[7px] border-2 text-[11px] font-black',
                      active ? 'border-paper/70 bg-paper text-ink' : reached ? 'border-ink bg-lime text-ink' : 'border-ink/25 text-ink-faint',
                    )}
                  >
                    {reached ? <Check className="size-3.5" strokeWidth={4} /> : i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-extrabold leading-tight">{step.title}</span>
                    <span className={cx('block truncate text-[11px] font-semibold', active ? 'text-paper/60' : 'text-ink-faint')}>
                      {step.threshold.toLocaleString()} XP
                    </span>
                  </span>
                  {active && <Trophy className="size-4 shrink-0" strokeWidth={2.8} />}
                </li>
              )
            })}
          </ol>
        </Patch>

        <div className="flex flex-col gap-4">
          <Patch flat className="p-5">
            <SectionTitle right={<span className="text-[11.5px] font-bold text-ink-faint">{SUBJECTS.length} subjects</span>}>Skill meters</SectionTitle>
            <ul className="mt-3 flex flex-col gap-3">
              {SUBJECTS.map((subject) => {
                const score = scores[subject.id]
                return (
                  <li key={subject.id}>
                    <div className="flex items-baseline justify-between gap-2">
                      <Link to={`/quest/${subject.id}`} className="text-[13px] font-extrabold hover:underline">
                        {subject.name}
                      </Link>
                      <span className="text-[12px] font-bold tabular-nums text-ink-soft">
                        {score.answered ? `${score.correct}/${score.answered}` : 'no attempts'}
                      </span>
                    </div>
                    <Meter value={score.accuracy} tone={subject.accent} className="mt-1.5" />
                  </li>
                )
              })}
            </ul>
          </Patch>

          <Patch flat className="p-5">
            <SectionTitle right={<span className="text-[11.5px] font-bold text-ink-faint">Last 12 weeks</span>}>Activity</SectionTitle>
            <div className="mt-3 grid grid-flow-col grid-rows-7 gap-1">
              {weeks.map((week) =>
                week.map((day) => (
                  <span
                    key={day.date}
                    title={`${day.date}: ${day.count} ${day.count === 1 ? 'answer' : 'answers'}`}
                    className="aspect-square rounded-[4px] border border-ink/15"
                    style={{
                      background: day.count
                        ? `color-mix(in srgb, var(--color-lime) ${45 + (day.count / maxDay) * 55}%, white)`
                        : 'var(--color-paper)',
                    }}
                  />
                )),
              )}
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-ink-faint">
              <span className="size-3 rounded-[3px] border border-ink/15 bg-paper" /> none
              <span className="ml-2 size-3 rounded-[3px] border border-ink/15 bg-lime/50" /> some
              <span className="ml-2 size-3 rounded-[3px] border border-ink/15 bg-lime" /> a lot
            </div>
          </Patch>
        </div>
      </div>

      <Patch flat className="overflow-hidden p-0">
        <div className="flex items-center justify-between border-b-[2.5px] border-ink px-5 py-3">
          <SectionTitle>Recent answers</SectionTitle>
          <Link to="/" className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-ink-faint hover:text-ink">
            New quest
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="px-5 py-8 text-center text-[13.5px] font-semibold text-ink-soft">
            No answers yet.{' '}
            <Link to="/quest/math" className="underline decoration-2 underline-offset-2">
              Start a quest
            </Link>{' '}
            to fill this in.
          </p>
        ) : (
          <ul className="divide-y-2 divide-ink/10">
            {recent.map((answer) => (
              <li key={answer.id} className="flex items-center gap-3 px-4 py-2.5">
                <span
                  className={cx(
                    'grid size-6 shrink-0 place-items-center rounded-full border-2 border-ink',
                    answer.correct ? 'bg-lime' : 'bg-berry',
                  )}
                >
                  {answer.correct ? <Check className="size-3.5" strokeWidth={4} /> : <X className="size-3.5" strokeWidth={4} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-bold leading-tight">{answer.prompt}</span>
                  <span className="block truncate text-[11px] font-semibold text-ink-faint">
                    {subjectById(answer.subject)?.name ?? answer.subject} · {answer.standard}
                  </span>
                </span>
                <span className="hidden text-[11px] font-bold text-ink-faint sm:block">{relativeTime(answer.at)}</span>
                <span className="w-12 text-right text-[12px] font-extrabold tabular-nums text-ink-soft">
                  {answer.xp ? `+${answer.xp}` : '—'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Patch>

      <div className="flex flex-wrap gap-2">
        <Link to="/parent" className={buttonClass('paper', 'md')}>
          Parent portfolio
        </Link>
        <Link to="/worksheet" className={buttonClass('paper', 'md')}>
          Printable worksheet
        </Link>
        <span className="inline-flex items-center gap-1.5 self-center text-[11.5px] font-semibold text-ink-faint">
          <Flame className="size-3.5" strokeWidth={2.8} /> {data.streak} consecutive {data.streak === 1 ? 'day' : 'days'}
        </span>
      </div>
    </div>
  )
}
