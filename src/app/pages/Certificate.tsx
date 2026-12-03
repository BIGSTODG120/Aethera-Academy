import { ArrowLeft, Printer } from 'lucide-react'
import { Link } from 'react-router'

import { computeRank, gradeBandById, SUBJECTS } from '../academy/curriculum'
import { scoreBySubject, useAcademy } from '../academy/store'
import { Crest } from '../components/Crest'
import { Button, Chip } from '../components/ui'

export function Certificate() {
  const { data } = useAcademy()
  const profile = data.profile
  if (!profile) return null

  const rank = computeRank(data.xp)
  const band = gradeBandById(profile.ageBand)
  const scores = scoreBySubject(data.answers)
  const studied = SUBJECTS.map((subject) => ({ subject, score: scores[subject.id] }))
    .filter((entry) => entry.score.answered > 0)
    .sort((a, b) => b.score.answered - a.score.answered)
    .slice(0, 5)
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  const totalCorrect = data.answers.filter((answer) => answer.correct).length

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Link to="/progress">
          <Button variant="paper" size="sm">
            <ArrowLeft className="size-3.5" strokeWidth={3} />
            Progress
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <Chip tone="lime">Letter · print at 100%</Chip>
          <Button variant="ink" size="sm" onClick={() => window.print()}>
            <Printer className="size-3.5" strokeWidth={3} />
            Print certificate
          </Button>
        </div>
      </div>

      <div className="print-sheet mx-auto w-full max-w-[820px] rounded-[6px] border-2 border-ink bg-white p-8 text-ink sm:p-12">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Crest className="h-14 w-auto" wordmark={false} />
            <div className="leading-none">
              <p className="text-[15px] font-black tracking-[0.14em]">AETHERA ACADEMY</p>
              <p className="mt-1 text-[8.5px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
                Record of work
              </p>
            </div>
          </div>
          <p className="text-right text-[8.5px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
            Grades {band.label}
            <span className="mt-1 block font-bold normal-case tracking-normal">{today}</span>
          </p>
        </div>

        <div className="mt-10 border-y-[3px] border-ink py-8">
          <h1 className="text-[9px] font-extrabold uppercase tracking-[0.32em] text-ink-faint">Certificate of progress</h1>
          <p className="mt-3 text-[13px] font-semibold text-ink-soft">This certifies that</p>
          <p className="mt-1 text-[40px] font-black leading-[1.05] tracking-[-0.02em]">{profile.explorer}</p>
          <p className="mt-4 max-w-[560px] text-[12.5px] font-semibold leading-relaxed text-ink-soft">
            has completed {data.answers.length} graded questions across {studied.length || 0}{' '}
            {studied.length === 1 ? 'lab' : 'labs'} at grades {band.label}, with {totalCorrect} correct, and holds the
            rank of <strong className="font-extrabold text-ink">{rank.title}</strong> at {data.xp} XP.
          </p>
        </div>

        <div className="mt-7 grid gap-6 sm:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="text-[8.5px] font-extrabold uppercase tracking-[0.2em] text-ink-faint">Work sampled</p>
            <ul className="mt-2 flex flex-col gap-1.5">
              {(studied.length ? studied : [{ subject: SUBJECTS[0], score: { answered: 0, correct: 0, accuracy: 0 } }]).map(
                ({ subject, score }) => (
                  <li key={subject.id} className="flex items-baseline justify-between gap-3 border-b border-ink/10 pb-1">
                    <span className="text-[11.5px] font-extrabold">{subject.name}</span>
                    <span className="text-[11px] font-semibold tabular-nums text-ink-soft">
                      {score.answered ? `${score.answered} answered · ${score.accuracy}%` : 'starting'}
                    </span>
                  </li>
                ),
              )}
            </ul>
          </div>
          <div className="flex flex-col justify-between gap-4">
            <div className="rounded-[10px] border-2 border-ink bg-lime p-3">
              <p className="text-[8.5px] font-extrabold uppercase tracking-[0.18em]">Rank holds</p>
              <p className="mt-1 text-[16px] font-black leading-tight">{rank.title}</p>
              <p className="text-[10.5px] font-semibold text-ink/70">{rank.note}</p>
            </div>
            <div className="text-[10px] font-semibold leading-relaxed text-ink-soft">
              <p>Streak {data.streak} {data.streak === 1 ? 'day' : 'days'} · sessions {data.sessions}</p>
              <p className="mt-1">Progress stays on this device. No account, no upload.</p>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-3">
          {['Learner', 'Parent or guardian', 'Educator / co-op'].map((role) => (
            <div key={role}>
              <div className="h-9 border-b-2 border-ink" />
              <p className="mt-1 text-[8.5px] font-extrabold uppercase tracking-[0.16em] text-ink-faint">{role}</p>
            </div>
          ))}
        </div>

        <p className="mt-8 text-[8px] font-semibold leading-relaxed text-ink-faint">
          Aethera Academy · a product of NYTHIS OBSIDIAN AI, INC · generated from the answers recorded on this device.
        </p>
      </div>

      <p className="px-1 text-[11px] font-semibold text-ink-faint print:hidden">
        Prints to US Letter at 100%. This is a record of work completed, not a credential from a state or district.
      </p>
    </div>
  )
}
