import { ArrowRight, Clock } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'

import { subjectById } from '../academy/curriculum'
import { dueLabel, dueSkills, masteryFor, masteryLabel } from '../academy/mastery'
import { useAcademy } from '../academy/store'
import { buttonClass, Chip, Meter, Patch, SectionTitle, Stat } from '../components/ui'
import { cx } from '../lib/cx'
import { relativeTime } from '../lib/format'

// The mastery page reads the answer log already in the vault: nothing new is
// saved, so the numbers match the record the parent corner exports.
export function Mastery() {
  const { data } = useAcademy()
  const [now] = useState(() => Date.now())
  const profile = data.profile

  const skills = useMemo(() => masteryFor(data.answers, now), [data.answers, now])
  const due = useMemo(() => dueSkills(data.answers, now), [data.answers, now])

  const ordered = useMemo(
    () =>
      [...skills].sort(
        (a, b) =>
          Number(b.due) - Number(a.due) ||
          (a.dueAt ?? Number.MAX_SAFE_INTEGER) - (b.dueAt ?? Number.MAX_SAFE_INTEGER) ||
          a.mastery - b.mastery ||
          a.label.localeCompare(b.label),
      ),
    [skills],
  )

  if (!profile) return null

  const answered = data.answers.length
  const strongest = skills.reduce<typeof skills[number] | null>(
    (best, skill) => (!best || skill.mastery > best.mastery ? skill : best),
    null,
  )

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">Skill mastery</p>
          <h1 className="mt-1 text-[30px] font-black leading-none tracking-[-0.03em]">What you can do</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip tone="ink">{profile.explorer}</Chip>
          <Link to="/progress" className={buttonClass('paper', 'sm')}>
            Progress ledger
          </Link>
        </div>
      </div>

      <p className="text-[12.5px] font-semibold leading-relaxed text-ink-soft">
        This is a practice score on this device, not a grade or a test result. It comes from the answers already in
        this learner's record, and nothing here is sent anywhere.
      </p>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Skills seen" value={skills.length} tone="paper" note={`${answered} ${answered === 1 ? 'answer' : 'answers'} in the log`} />
        <Stat label="Due today" value={due.length} tone="lime" note={due.length ? 'oldest first' : 'nothing waiting'} />
        <Stat
          label="Strongest"
          value={strongest ? strongest.mastery : '—'}
          tone="clay"
          note={strongest ? strongest.label : 'answer one mission'}
        />
        <Stat label="Ladder" value={due.length ? 'now' : 'set'} tone="paper" note="1, 3, 7, 16 then 35 days" />
      </div>

      <Patch flat className="p-5">
        <SectionTitle
          right={
            due.length ? (
              <Link to={due[0].href} className={buttonClass('lime', 'sm')}>
                Practice {due[0].label}
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-ink-faint">
                <Clock className="size-3.5" strokeWidth={2.8} /> nothing due
              </span>
            )
          }
        >
          {due.length ? `${due.length} ${due.length === 1 ? 'skill' : 'skills'} due for review today` : 'Review queue is clear'}
        </SectionTitle>
        <p className="mt-2 text-[12px] font-semibold leading-relaxed text-ink-soft">
          {due.length
            ? 'The button opens a ten-question mission on the skill that has waited longest. A right answer moves that skill one rung along the ladder.'
            : 'A miss comes back tomorrow. A right answer pushes the next review out by 1, 3, 7, 16, then 35 days.'}
        </p>
      </Patch>

      {ordered.length === 0 ? (
        <Patch flat className="p-5">
          <SectionTitle>No skills logged yet</SectionTitle>
          <p className="mt-2 text-[12.5px] font-semibold leading-relaxed text-ink-soft">
            Answer one ten-question mission and every skill behind those answers shows up here with its own score and
            review day.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/quest/math" className={buttonClass('ink', 'sm')}>
              Start a math mission
            </Link>
            <Link to="/review" className={buttonClass('paper', 'sm')}>
              Open the review queue
            </Link>
          </div>
        </Patch>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {ordered.map((skill) => {
            const subject = subjectById(skill.subject)
            return (
              <li key={`${skill.subject}-${skill.family}`} className="rounded-[16px] border-[2.5px] border-ink bg-card px-4 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span className="min-w-0 text-[14px] font-extrabold leading-tight">{skill.label}</span>
                  <span className="text-[12px] font-bold tabular-nums text-ink-soft">
                    {skill.mastery}/100 · {masteryLabel(skill.mastery)}
                  </span>
                </div>
                <Meter value={skill.mastery} tone={subject?.accent ?? 'lime'} className="mt-1.5" />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-[10.5px] font-semibold text-ink-faint">
                    {subject?.name ?? skill.subject} · {skill.correct}/{skill.attempts} correct · seen {relativeTime(skill.lastAt, now)}
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <Chip tone={skill.due ? 'clay' : 'paper'}>{dueLabel(skill.dueAt, now)}</Chip>
                    <Link
                      to={skill.href}
                      className={cx(
                        'inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-[0.06em] underline decoration-2 underline-offset-2',
                      )}
                    >
                      Practice
                      <ArrowRight className="size-3" strokeWidth={3} />
                    </Link>
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <p className="text-[11.5px] font-semibold leading-relaxed text-ink-faint">
        Scoring rule: a right answer adds 8 and a miss takes 12 off, from 0 to 100. A miss sets the next review to
        tomorrow, and at most one rung is added in a day. The record stays on this device; the parent corner can export
        it as a file.
      </p>
    </div>
  )
}
