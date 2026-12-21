import { ArrowUpRight, Compass, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { COVERAGE_TABLE } from '../academy/coverage-table'
import {
  BANK_SIZE,
  GRADE_BANDS,
  labsForGrade,
  SUBJECTS,
  subjectStartGrade,
  type GradeBandId,
} from '../academy/curriculum'
import { buttonClass, Chip, Patch, SectionTitle } from '../components/ui'
import { cx } from '../lib/cx'

// A lab's accent is its own; the header uses the same color the lab card on
// Home uses, so the map reads as the same fourteen labs.
const TONE: Record<string, string> = {
  lime: 'bg-lime',
  blue: 'bg-blue text-white',
  clay: 'bg-clay',
  berry: 'bg-berry',
  ink: 'bg-ink text-paper',
}

export function Curriculum() {
  const [band, setBand] = useState<GradeBandId>('K-2')

  // The counts come from a table generated out of the bank at build time
  // (scripts/build-coverage.ts). Counting them here meant building and banding
  // sixteen thousand questions inside the first render, which left the page
  // blank for 9.7 s on a 4x-CPU tablet; tests/coverage.test.ts fails if this
  // table and the lab pools ever disagree.
  const labs = labsForGrade(band)
  const rows = labs
    .map((lab) => ({
      lab,
      coverage: COVERAGE_TABLE[lab.id].find((row) => row.band === band) ?? { band, count: 0, skills: [] },
    }))
    .filter((row) => row.coverage.count > 0)
  const later = SUBJECTS.filter((subject) => !labs.some((lab) => lab.id === subject.id))

  const questions = rows.reduce((sum, row) => sum + row.coverage.count, 0)
  // Every number a reader can add up has to reach the headline. The labs hold
  // all four bands; the bank counts a prompt once when two labs teach it, so
  // the page prints the lab total and the bank total, not just one of them.
  const allLabs = SUBJECTS.reduce(
    (sum, lab) => sum + COVERAGE_TABLE[lab.id].reduce((total, row) => total + row.count, 0),
    0,
  )
  const closedInBand = later.reduce(
    (sum, lab) => sum + (COVERAGE_TABLE[lab.id].find((row) => row.band === band)?.count ?? 0),
    0,
  )
  const skills = new Set(rows.flatMap((row) => row.coverage.skills.map((skill) => `${row.lab.id}:${skill.key}`))).size

  return (
    <div className="flex flex-col gap-5">
      <Patch className="relative overflow-hidden p-6 sm:p-8">
        <span className="absolute -right-10 -top-12 size-44 rounded-full bg-cyan/30 blur-2xl" aria-hidden />
        <span className="absolute -bottom-16 left-1/3 size-44 rounded-full bg-lime/30 blur-2xl" aria-hidden />
        <div className="relative">
          <div className="flex flex-wrap gap-2">
            <Chip tone="ink">Curriculum map</Chip>
            <Chip tone="paper">{SUBJECTS.length} labs</Chip>
            <Chip tone="paper">Four grade bands</Chip>
          </div>
          <h1 className="mt-3 max-w-[620px] text-[32px] font-black leading-[0.95] tracking-[-0.035em] sm:text-[42px]">
            Every band, every lab,
            <br />
            counted.
          </h1>
          <p className="mt-3 max-w-[560px] text-[13.5px] font-semibold leading-relaxed text-ink-soft">
            Pick a grade band to see what each lab actually holds there: the skills, and how many questions back each
            one. Every count is read from the fourteen lab pools a mission draws on — counted when this build was made,
            with a test that fails if these numbers and the pools ever disagree.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link to="/question-library" className={buttonClass('paper', 'sm')}>Preview every question and answer</Link>
            <Link to="/word-practice" className={buttonClass('paper', 'sm')}>Practice high-frequency words</Link>
          </div>
          <p className="mt-3 max-w-2xl text-sm text-ink-soft">This map shows available practice, not a complete course or individual grade assessment. State framework labels identify the selected reference framework; they do not certify each question against a specific standard.</p>
        </div>
      </Patch>

      <div className="flex flex-wrap gap-2">
        {GRADE_BANDS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={band === item.id}
            onClick={() => setBand(item.id)}
            className={cx(
              'h-10 rounded-[12px] border-[2.5px] border-ink px-4 text-[13px] font-extrabold transition-colors',
              band === item.id ? 'bg-ink text-paper shadow-[3px_3px_0_var(--color-ink)]' : 'bg-card hover:bg-lime/40',
            )}
          >
            Grades {item.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: 'Labs in band', value: String(rows.length), tone: 'bg-lime text-ink' },
          { label: 'Questions open now', value: questions.toLocaleString(), tone: 'bg-blue text-white' },
          { label: 'Skills in band', value: String(skills), tone: 'bg-clay text-ink' },
          { label: 'Grade band', value: band, tone: 'bg-cyan text-ink' },
        ].map((tile) => (
          <div
            key={tile.label}
            className={cx('rounded-[14px] border-[2.5px] border-ink px-3 py-2.5 shadow-[3px_3px_0_var(--color-ink)]', tile.tone)}
          >
            <p className="text-[22px] font-black leading-none tabular-nums">{tile.value}</p>
            <p className="mt-1 text-[10px] font-extrabold uppercase leading-tight tracking-[0.1em]">{tile.label}</p>
          </div>
        ))}
      </div>

      <p className="text-[11.5px] font-semibold leading-relaxed text-ink-soft">
        Grades {band} open {rows.length} of the {SUBJECTS.length} labs, holding {questions.toLocaleString()} questions.
        {later.length === 0
          ? ' Every lab is open to these grades.'
          : closedInBand > 0
            ? ` The ${later.length} that open later hold ${closedInBand.toLocaleString()} more written for these grades.`
            : ` The ${later.length} that open later hold none written for these grades.`}{' '}
        All {SUBJECTS.length} labs hold {allLabs.toLocaleString()} questions. The bank publishes{' '}
        {BANK_SIZE.toLocaleString()}, because {allLabs - BANK_SIZE} prompts teach in two labs and count once.
      </p>

      <div>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <SectionTitle>What grades {band} covers, lab by lab</SectionTitle>
          <span className="text-[11.5px] font-bold text-ink-faint">Counted from the lab pools · no sampling</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {rows.map(({ lab, coverage }) => (
            <article
              key={lab.id}
              className="flex flex-col overflow-hidden rounded-[20px] border-[2.5px] border-ink bg-card shadow-[4px_4px_0_var(--color-ink)]"
            >
              <div className={cx('flex items-center justify-between gap-3 border-b-[2.5px] border-ink px-4 py-2.5', TONE[lab.accent])}>
                <span className="flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.13em]">
                  <Compass className="size-3.5" strokeWidth={3} aria-hidden />
                  {lab.label}
                </span>
                <span className="shrink-0 text-[10.5px] font-extrabold tabular-nums">
                  {coverage.count.toLocaleString()}
                  <span className="ml-1">questions</span>
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h2 className="text-[17px] font-black leading-tight tracking-[-0.02em]">{lab.name}</h2>
                <p className="mt-1 text-[11.5px] font-bold uppercase tracking-[0.1em] text-ink-soft">
                  {coverage.skills.length} skills in grades {band}
                </p>
                <ul className="mt-2 flex flex-1 flex-wrap content-start gap-1.5">
                  {coverage.skills.map((skill) => (
                    <li
                      key={skill.key}
                      className="rounded-[8px] border-2 border-ink/15 bg-paper px-2 py-0.5 text-[11px] font-bold"
                    >
                      {skill.label}
                      <span className="ml-1 tabular-nums text-ink-faint">{skill.count}</span>
                    </li>
                  ))}
                </ul>
                <Link to={`/quest/${lab.id}`} className={buttonClass('paper', 'sm', 'mt-3 inline-flex')}>
                  Start a {lab.short} mission
                  <ArrowUpRight className="size-3.5" strokeWidth={3} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      {later.length > 0 && (
        <Patch flat className="p-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <SectionTitle>Opens later in the academy</SectionTitle>
            <span className="text-[11px] font-bold text-ink-faint">Nothing is hidden — only gated by grade</span>
          </div>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {later.map((subject) => (
              <li key={subject.id} className="rounded-[8px] border-2 border-ink/15 bg-paper px-2 py-0.5 text-[11px] font-bold">
                {subject.short}
                <span className="ml-1 text-ink-faint">from grade {subjectStartGrade(subject)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11.5px] font-semibold leading-relaxed text-ink-soft">
            These labs still hold questions in this band's range, but their easiest work starts later, so the plan keeps
            them closed until the learner's band reaches them.
          </p>
        </Patch>
      )}

      <Patch className="flex flex-wrap items-center justify-between gap-3 bg-lime p-5">
        <div className="flex items-center gap-3">
          <Sparkles className="size-6 shrink-0" strokeWidth={2.8} />
          <p className="text-[13.5px] font-extrabold leading-tight">
            Want the week-by-week version instead?
            <span className="block text-[12px] font-bold text-ink/70">The grade plan turns this coverage into twelve weeks.</span>
          </p>
        </div>
        <Link to="/plan" className={buttonClass('ink', 'md')}>
          Open the grade plan
        </Link>
      </Patch>
    </div>
  )
}
