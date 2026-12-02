import { Check, Clock, Hammer, Printer, Sparkles, X } from 'lucide-react'
import { useMemo, useState } from 'react'

import {
  BUILD_PROJECTS,
  HOUSEHOLD_FILTERS,
  LAB_LABELS,
  PROJECT_BANDS,
  type BuildProject,
  type ProjectBand,
} from '../academy/projects'
import { useAcademy } from '../academy/store'
import { Reveal } from '../components/Reveal'
import { useSound } from '../components/SoundProvider'
import { Button, Chip, Patch, SectionTitle } from '../components/ui'
import { cx } from '../lib/cx'

const BAND_TONE: Record<ProjectBand, string> = {
  'K-2': 'bg-lime',
  '3-5': 'bg-cyan',
  '6-8': 'bg-clay',
  '9-12': 'bg-blue text-white',
}

const MINUTE_OPTIONS = [
  { value: 0, label: 'Any time' },
  { value: 20, label: '20 min or less' },
  { value: 30, label: '30 min or less' },
  { value: 45, label: '45 min or less' },
]

export function Projects() {
  const { data, markBuilt } = useAcademy()
  const { play } = useSound()

  const [band, setBand] = useState<'all' | ProjectBand>('all')
  const [maxMinutes, setMaxMinutes] = useState(0)
  const [have, setHave] = useState<string[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [note, setNote] = useState('')

  const projects = useMemo(() => {
    return BUILD_PROJECTS.filter((project) => {
      if (band !== 'all' && project.band !== band) return false
      if (maxMinutes && project.minutes > maxMinutes) return false
      if (have.length) {
        const text = project.materials.join(' ')
        const everyMatch = have.every((id) => {
          const filter = HOUSEHOLD_FILTERS.find((entry) => entry.id === id)
          return filter ? filter.match.test(text) : true
        })
        if (!everyMatch) return false
      }
      return true
    })
  }, [band, have, maxMinutes])

  const selected = projects.find((project) => project.id === selectedId) ?? null
  const builtCount = data.built.length

  const toggleHave = (id: string) => {
    play('tap')
    setHave((prev) => (prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id]))
  }

  const choose = (project: BuildProject) => {
    play('tap')
    setSelectedId(project.id)
    setNote(data.buildNotes[project.id] ?? '')
  }

  const saveBuilt = (project: BuildProject) => {
    play('correct')
    markBuilt(project.id, note.trim())
  }

  const printCard = (project: BuildProject) => {
    play('print')
    setSelectedId(project.id)
    // Let the print-only card render before the dialog opens.
    window.setTimeout(() => window.print(), 60)
  }

  return (
    <div className="flex flex-col gap-5">
      <Patch className="relative overflow-hidden p-6 sm:p-8">
        <span className="absolute -right-12 -top-14 size-44 rounded-full bg-lime/30 blur-2xl" aria-hidden />
        <span className="absolute -bottom-16 left-1/3 size-40 rounded-full bg-clay/25 blur-2xl" aria-hidden />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap gap-2">
              <Chip tone="ink">Learn &amp; Build</Chip>
              <Chip tone="lime">{BUILD_PROJECTS.length} projects</Chip>
              <Chip tone="paper">{builtCount} built</Chip>
            </div>
            <h1 className="mt-3 text-[32px] font-black leading-[0.95] tracking-[-0.035em] sm:text-[40px]">
              Build something
              <br />
              real this week.
            </h1>
            <p className="mt-2 max-w-[520px] text-[13.5px] font-semibold leading-relaxed text-ink-soft">
              Every project uses what is already in the house: paper, tape, string, coins, water, cardboard, a torch.
              Nothing is bought, nothing needs a power tool, and each one ends with something a child can show you.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {PROJECT_BANDS.map((entry) => (
              <span
                key={entry}
                className={cx(
                  'rounded-[12px] border-[2.5px] border-ink px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] shadow-[3px_3px_0_var(--color-ink)]',
                  BAND_TONE[entry],
                )}
              >
                {entry} · {BUILD_PROJECTS.filter((project) => project.band === entry).length}
              </span>
            ))}
          </div>
        </div>
      </Patch>

      <Patch flat className="no-print flex flex-col gap-3 p-5">
        <SectionTitle>Find a build</SectionTitle>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">Grade</span>
          <button
            type="button"
            onClick={() => {
              play('tap')
              setBand('all')
            }}
            aria-pressed={band === 'all'}
            className={cx(
              'h-8 rounded-[9px] border-2 border-ink px-2.5 text-[11.5px] font-extrabold',
              band === 'all' ? 'bg-ink text-paper' : 'bg-card hover:bg-paper',
            )}
          >
            All
          </button>
          {PROJECT_BANDS.map((entry) => (
            <button
              key={entry}
              type="button"
              onClick={() => {
                play('tap')
                setBand(entry)
              }}
              aria-pressed={band === entry}
              className={cx(
                'h-8 rounded-[9px] border-2 border-ink px-2.5 text-[11.5px] font-extrabold',
                band === entry ? 'bg-ink text-paper' : 'bg-card hover:bg-paper',
              )}
            >
              {entry}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">Time</span>
          {MINUTE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                play('tap')
                setMaxMinutes(option.value)
              }}
              aria-pressed={maxMinutes === option.value}
              className={cx(
                'h-8 rounded-[9px] border-2 border-ink px-2.5 text-[11.5px] font-extrabold',
                maxMinutes === option.value ? 'bg-ink text-paper' : 'bg-card hover:bg-paper',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">What we have</span>
          {HOUSEHOLD_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => toggleHave(filter.id)}
              aria-pressed={have.includes(filter.id)}
              className={cx(
                'h-8 rounded-[9px] border-2 border-ink px-2.5 text-[11.5px] font-extrabold',
                have.includes(filter.id) ? 'bg-lime' : 'bg-card hover:bg-paper',
              )}
            >
              {filter.label}
            </button>
          ))}
          {have.length > 0 && (
            <button
              type="button"
              onClick={() => {
                play('tap')
                setHave([])
              }}
              className="inline-flex h-8 items-center gap-1 rounded-[9px] border-2 border-ink/30 px-2 text-[11px] font-bold text-ink-soft hover:border-ink"
            >
              <X className="size-3" strokeWidth={3} /> Clear
            </button>
          )}
        </div>

        <p className="text-[11.5px] font-semibold text-ink-faint">
          {projects.length} of {BUILD_PROJECTS.length} projects match. Filters only narrow the shelf; nothing is hidden
          from a parent.
        </p>
      </Patch>

      {projects.length === 0 ? (
        <Patch flat className="no-print p-8 text-center">
          <p className="text-[15px] font-black">Nothing matches that combination yet.</p>
          <p className="mt-1 text-[13px] font-semibold text-ink-soft">Drop one filter and the shelf refills.</p>
        </Patch>
      ) : (
        <div className="no-print grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => {
            const built = data.built.includes(project.id)
            return (
              <Reveal key={project.id} delay={index * 30}>
                <button
                  type="button"
                  onClick={() => choose(project)}
                  aria-pressed={selected?.id === project.id}
                  className={cx(
                    'flex h-full w-full flex-col rounded-[20px] border-[2.5px] border-ink bg-card text-left shadow-[5px_5px_0_var(--color-ink)] transition-transform duration-150 hover:-translate-y-1 hover:shadow-[7px_7px_0_var(--color-ink)]',
                    selected?.id === project.id && 'shadow-[7px_7px_0_var(--color-blue)]',
                  )}
                >
                  <div className={cx('flex items-center justify-between rounded-t-[17px] border-b-[2.5px] border-ink px-3.5 py-2', BAND_TONE[project.band])}>
                    <span className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em]">
                      <Hammer className="size-3.5" strokeWidth={3} />
                      {project.band}
                    </span>
                    <span className="flex items-center gap-1 text-[10.5px] font-extrabold tabular-nums">
                      <Clock className="size-3.5" strokeWidth={3} />
                      {project.minutes} min
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-3.5">
                    <p className="text-[14.5px] font-black leading-snug">{project.title}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {project.labs.map((lab) => (
                        <span
                          key={lab}
                          className="rounded-[6px] border-2 border-ink/20 bg-paper px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-[0.06em] text-ink-soft"
                        >
                          {LAB_LABELS[lab] ?? lab}
                        </span>
                      ))}
                    </div>
                    <p className="mt-2 line-clamp-3 text-[12px] font-semibold leading-relaxed text-ink-soft">{project.idea}</p>
                    {built && (
                      <span className="mt-2 inline-flex w-fit items-center gap-1 rounded-[7px] border-2 border-ink bg-lime px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-[0.08em]">
                        <Check className="size-3" strokeWidth={4} /> Built
                      </span>
                    )}
                  </div>
                </button>
              </Reveal>
            )
          })}
        </div>
      )}

      {selected && (
        <Patch className="no-print p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Chip tone="ink">{selected.band}</Chip>
                <Chip tone="paper">{selected.minutes} min</Chip>
                {data.built.includes(selected.id) && <Chip tone="lime">Built</Chip>}
              </div>
              <h2 className="mt-2.5 text-[26px] font-black leading-tight tracking-[-0.03em]">{selected.title}</h2>
              <p className="mt-1 max-w-[560px] text-[13px] font-semibold leading-relaxed text-ink-soft">{selected.idea}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="paper" size="sm" onClick={() => printCard(selected)}>
                <Printer className="size-4" strokeWidth={3} /> Print card
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setSelectedId(null)} aria-label="Close project">
                <X className="size-4" strokeWidth={3} />
              </Button>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr]">
            <div className="flex flex-col gap-3">
              <div className="rounded-[14px] border-2 border-ink/20 bg-paper p-3.5">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">Materials</p>
                <ul className="mt-1.5 flex flex-col gap-1">
                  {selected.materials.map((item) => (
                    <li key={item} className="flex gap-1.5 text-[12.5px] font-semibold leading-snug">
                      <span className="mt-1 size-1.5 shrink-0 rounded-full bg-ink" aria-hidden /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[14px] border-2 border-clay bg-clay/20 p-3.5">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-clay-deep">Safety and age</p>
                <p className="mt-1 text-[12.5px] font-semibold leading-relaxed">{selected.safety}</p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="rounded-[14px] border-2 border-ink/20 bg-paper p-3.5">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">Steps</p>
                <ol className="mt-1.5 flex flex-col gap-1.5">
                  {selected.steps.map((step, index) => (
                    <li key={step} className="flex gap-2 text-[12.5px] font-semibold leading-snug">
                      <span className="grid size-5 shrink-0 place-items-center rounded-[6px] border-2 border-ink text-[10px] font-black tabular-nums">
                        {index + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-[14px] border-2 border-lime-deep/30 bg-lime/25 p-3.5">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-lime-deep">What a good build looks like</p>
              <p className="mt-1 text-[12.5px] font-semibold leading-relaxed">{selected.check}</p>
            </div>
            <div className="rounded-[14px] border-2 border-ink/20 bg-paper p-3.5">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">Evidence to keep</p>
              <p className="mt-1 text-[12.5px] font-semibold leading-relaxed">{selected.evidence}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2 rounded-[14px] border-[2.5px] border-ink bg-card p-3.5">
            <label className="flex flex-col gap-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">
                One line: what would you change next time?
              </span>
              <input
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={140}
                placeholder="The second bridge held more because the triangles were smaller."
                className="h-10 rounded-[10px] border-2 border-ink bg-paper px-3 text-[13px] font-semibold outline-none placeholder:text-ink-faint focus:border-blue"
              />
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant={data.built.includes(selected.id) ? 'paper' : 'lime'} size="sm" onClick={() => saveBuilt(selected)}>
                <Check className="size-4" strokeWidth={3} />
                {data.built.includes(selected.id) ? 'Update note' : 'Mark built'}
              </Button>
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-faint">
                <Sparkles className="size-3.5" strokeWidth={2.8} />
                Saved on this device, with the rest of the portfolio.
              </span>
            </div>
          </div>
        </Patch>
      )}

      {/* One-page build card. Hidden on screen, printed alone. */}
      {selected && (
        <article className="print-only print-sheet mt-4">
          <header className="flex items-end justify-between gap-3 border-b-[2.5px] border-ink pb-2">
            <div>
              <p className="text-[7.5pt] font-extrabold uppercase tracking-[0.24em]">Aethera Academy · Learn &amp; Build</p>
              <h1 className="mt-0.5 text-[17pt] font-black leading-tight">{selected.title}</h1>
            </div>
            <div className="text-right text-[8pt] font-bold uppercase tracking-[0.08em]">
              <p>{selected.band}</p>
              <p>{selected.minutes} minutes</p>
            </div>
          </header>

          <p className="mt-2 text-[9pt] font-semibold leading-snug">
            <span className="font-black uppercase tracking-[0.08em]">The idea · </span>
            {selected.idea}
          </p>

          <div className="mt-2.5 grid grid-cols-[1fr_1.35fr] gap-3">
            <section>
              <h2 className="text-[7.5pt] font-extrabold uppercase tracking-[0.14em]">Materials</h2>
              <ul className="mt-1 flex list-disc flex-col gap-0.5 pl-4 text-[8.5pt] font-semibold leading-snug">
                {selected.materials.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="mt-2 border-t border-dashed border-ink/40 pt-1.5 text-[8pt] font-semibold leading-snug">
                <span className="font-black uppercase tracking-[0.08em]">Safety · </span>
                {selected.safety}
              </p>
            </section>
            <section>
              <h2 className="text-[7.5pt] font-extrabold uppercase tracking-[0.14em]">Steps</h2>
              <ol className="mt-1 flex list-decimal flex-col gap-1 pl-4 text-[9pt] font-semibold leading-snug">
                {selected.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </section>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-3 border-t-2 border-ink pt-2">
            <p className="text-[8pt] font-semibold leading-snug">
              <span className="font-black uppercase tracking-[0.08em]">Check · </span>
              {selected.check}
            </p>
            <p className="text-[8pt] font-semibold leading-snug">
              <span className="font-black uppercase tracking-[0.08em]">Keep as evidence · </span>
              {selected.evidence}
            </p>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-3 text-[7.5pt] font-bold uppercase tracking-[0.08em]">
            <p>
              Built on <span className="ml-1 inline-block w-[110px] border-b border-ink" />
            </p>
            <p className="text-right">
              What I would change <span className="ml-1 inline-block w-[150px] border-b border-ink" />
            </p>
          </div>
          <p className="mt-1.5 text-[6.5pt] font-bold uppercase tracking-[0.16em] text-ink-faint">
            Aethera Academy · free · no accounts, no ads · progress stays on this device
          </p>
        </article>
      )}
    </div>
  )
}
