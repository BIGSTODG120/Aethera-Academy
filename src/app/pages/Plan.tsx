import { ArrowRight, Printer } from 'lucide-react'
import { Link } from 'react-router'

import { GRADE_BANDS, subjectById } from '../academy/curriculum'
import { buildGradePlan, labsForBand } from '../academy/plan'
import { useAcademy } from '../academy/store'
import { Button, Chip, Patch, SectionTitle } from '../components/ui'
import { cx } from '../lib/cx'

const PHASE_TONE: Record<string, string> = {
  Explore: 'bg-lime',
  Build: 'bg-blue text-white',
  Prove: 'bg-clay',
}

export function Plan() {
  const { data, updateProfile } = useAcademy()
  const profile = data.profile
  if (!profile) return null

  const band = profile.ageBand
  const weeks = buildGradePlan(band)
  const labs = labsForBand(band)
  const hasFuture = labs.some((lab) => lab.group === 'future')
  const secondLabel = hasFuture ? 'Future lab' : 'Second lab'

  return (
    <div className="flex flex-col gap-5">
      <Patch className="relative overflow-hidden p-6 sm:p-8">
        <span className="absolute -right-10 -top-12 size-44 rounded-full bg-berry/30 blur-2xl" aria-hidden />
        <span className="absolute -bottom-16 left-1/3 size-44 rounded-full bg-cyan/25 blur-2xl" aria-hidden />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <Chip tone="ink">Grade plan</Chip>
            <h1 className="mt-3 text-[32px] font-black leading-[0.95] tracking-[-0.035em] sm:text-[40px]">
              Twelve weeks, two labs at a time.
            </h1>
            <p className="mt-2 max-w-[520px] text-[13.5px] font-semibold leading-relaxed text-ink-soft">
              A starting sequence for grades {band}. {labs.length} labs fit this band; each week pairs two labs and names
              the check that closes it. Change the band any time — nothing is lost.
            </p>
          </div>
          <Button variant="ink" onClick={() => window.print()}>
            <Printer className="size-4" strokeWidth={3} />
            Print the plan
          </Button>
        </div>

        <div className="relative mt-5 flex flex-wrap gap-2 print:hidden">
          {GRADE_BANDS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => updateProfile({ ageBand: item.id })}
              aria-pressed={band === item.id}
              className={cx(
                'h-9 rounded-[10px] border-[2.5px] border-ink px-3 text-[12px] font-extrabold',
                band === item.id ? 'bg-ink text-paper' : 'bg-card hover:bg-paper',
              )}
            >
              Grades {item.label}
            </button>
          ))}
        </div>
      </Patch>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 print:hidden">
        {[
          { label: 'Weeks', value: '12', tone: 'bg-lime' },
          { label: 'Labs in band', value: String(labs.length), tone: 'bg-cyan' },
          { label: 'Missions', value: String(weeks.reduce((sum, week) => sum + week.missions, 0)), tone: 'bg-clay' },
          { label: 'Grade band', value: band, tone: 'bg-blue text-white' },
        ].map((tile) => (
          <div key={tile.label} className={cx('rounded-[14px] border-[2.5px] border-ink px-3 py-2.5 shadow-[3px_3px_0_var(--color-ink)]', tile.tone)}>
            <p className="text-[22px] font-black leading-none tabular-nums">{tile.value}</p>
            <p className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.1em] opacity-80">{tile.label}</p>
          </div>
        ))}
      </div>

      <Patch flat className="p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <SectionTitle>Scope and sequence</SectionTitle>
          <span className="text-[11.5px] font-bold text-ink-faint">Explore · Build · Prove</span>
        </div>

        <div className="mt-3 hidden grid-cols-[52px_1.1fr_1.1fr_130px] gap-3 px-3 text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-ink-faint sm:grid">
          <span>Week</span>
          <span>Core lab</span>
          <span>{secondLabel}</span>
          <span>Check</span>
        </div>

        <ol className="mt-2 flex flex-col gap-1.5">
          {weeks.map((week) => (
            <li
              key={week.week}
              className="grid gap-2 rounded-[12px] border-2 border-ink/15 bg-paper px-3 py-2 sm:grid-cols-[52px_1.1fr_1.1fr_130px] sm:items-center sm:gap-3"
            >
              <span className="flex items-center gap-2">
                <span className={cx('grid size-7 place-items-center rounded-[8px] border-2 border-ink text-[11px] font-black tabular-nums', PHASE_TONE[week.phase])}>
                  {week.week}
                </span>
              </span>
              <Link to={`/quest/${week.core.id}`} className="text-[13px] font-extrabold hover:underline">
                {week.core.name}
              </Link>
              <Link to={`/quest/${week.second.id}`} className="text-[13px] font-extrabold hover:underline">
                {week.second.name}
              </Link>
              <span className="text-[11px] font-semibold text-ink-soft">
                {week.missions} missions
                <span className="block text-[10px] uppercase tracking-[0.08em] text-ink-faint">{week.phase}</span>
              </span>
            </li>
          ))}
        </ol>

        <p className="mt-3 text-[11px] font-semibold leading-relaxed text-ink-faint">
          Missions are ten questions. A check is met at 70% or better across the week; anything below that repeats the
          week with a hint ladder from Kip Coach first.
        </p>
      </Patch>

      <Patch flat className="flex flex-wrap items-center justify-between gap-3 bg-lime p-5">
        <div>
          <p className="text-[15px] font-black">Start week one now.</p>
          <p className="text-[12.5px] font-semibold text-ink/70">
            {subjectById(weeks[0].core.id)?.name} · {weeks[0].missions} missions · then {weeks[0].second.short}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to={`/quest/${weeks[0].core.id}`}>
            <Button variant="ink">
              Start the week
              <ArrowRight className="size-4" strokeWidth={3} />
            </Button>
          </Link>
          <Link to="/progress">
            <Button variant="paper">Progress</Button>
          </Link>
        </div>
      </Patch>
    </div>
  )
}
