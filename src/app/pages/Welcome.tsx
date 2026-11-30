import { ArrowRight, Blocks, Check, Layers, MessagesSquare, Minus, Pencil, Printer, ShieldCheck, Sparkles, Users } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { COMPARE } from '../academy/compare'
import { BANK_SIZE, GRADE_BANDS, SUBJECTS, type AgeBandId } from '../academy/curriculum'
import { DEFAULT_STATE, STATE_LIST } from '../academy/standards'
import { useAcademy } from '../academy/store'
import { Crest } from '../components/Crest'
import { KipMascot, Sprout } from '../components/KipMascot'
import { Button, Chip, Field, Input, Select } from '../components/ui'
import { cx } from '../lib/cx'

const PROOF = [
  { value: BANK_SIZE.toLocaleString(), label: 'unique questions' },
  { value: String(SUBJECTS.length), label: 'labs, core to AI' },
  { value: '51', label: 'state + DC frameworks' },
  { value: '$0', label: 'forever, no ads' },
]


export function Welcome() {
  const { data, saveProfile } = useAcademy()
  const navigate = useNavigate()
  const [explorer, setExplorer] = useState(data.profile?.explorer ?? '')
  const [gradeBand, setGradeBand] = useState<AgeBandId>(data.profile?.ageBand ?? '3-5')
  const [stateCode, setStateCode] = useState(data.profile?.stateCode ?? DEFAULT_STATE)

  const ready = explorer.trim().length > 0

  function start() {
    if (!ready) return
    saveProfile({ explorer: explorer.trim(), ageBand: gradeBand, stateCode })
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-3 px-4 py-5 sm:px-7">
        <div className="flex items-center gap-3">
          <Crest className="h-12 w-auto" wordmark={false} />
          <div className="leading-none">
            <p className="text-[17px] font-black tracking-[0.14em]">AETHERA</p>
            <p className="mt-1 text-[9px] font-extrabold uppercase tracking-[0.32em] text-ink-soft">Academy</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {data.profile && (
            <Link to="/">
              <Button variant="ink" size="sm">
                Enter the academy
                <ArrowRight className="size-3.5" strokeWidth={3} />
              </Button>
            </Link>
          )}
          <Chip tone="lime">Free forever</Chip>
          <Chip tone="paper" className="hidden sm:inline-flex">
            No ads · no accounts
          </Chip>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pb-16 sm:px-7">
        <section className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="relative overflow-hidden rounded-[26px] border-[2.5px] border-ink bg-card p-6 shadow-[7px_7px_0_var(--color-ink)] sm:p-9">
            <span className="absolute -right-10 -top-10 size-40 rounded-full bg-lime/50 blur-2xl" aria-hidden />
            <span className="absolute -left-16 top-1/3 size-44 rounded-full bg-blue/25 blur-2xl" aria-hidden />
            <span className="absolute -bottom-16 right-1/4 size-40 rounded-full bg-clay/35 blur-2xl" aria-hidden />
            <p className="relative flex flex-wrap items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.2em] text-ink-soft">
              <span className="inline-flex items-center gap-1.5 rounded-[7px] border-2 border-ink bg-lime px-2 py-0.5 text-ink">
                <Sparkles className="size-3" strokeWidth={3} /> Free academy
              </span>
              Grades K–12 · US-wide standards
            </p>
            <h1 className="relative mt-4 text-[38px] font-black leading-[0.92] tracking-[-0.04em] sm:text-[58px]">
              {SUBJECTS.length} labs.
              <br />
              {BANK_SIZE.toLocaleString()} questions.
              <br />
              <span className="text-clay-deep">Zero dollars.</span>
            </h1>
            <p className="relative mt-4 max-w-[520px] text-[14.5px] font-semibold leading-relaxed text-ink-soft">
              A practice academy that actually prepares kids for the AI era: math, reading, science, social studies,
              health and debate, plus money, cyber defense, AI logic, engineering, the trades, construction and
              logistics. Ten-question missions, worked explanations, print packs and a portfolio record that never
              leaves this device.
            </p>

            <div className="relative mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {PROOF.map((item) => (
                <div key={item.label} className="rounded-[13px] border-[2.5px] border-ink bg-paper px-3 py-2">
                  <p className="text-[22px] font-black leading-none tabular-nums">{item.value}</p>
                  <p className="mt-1 text-[10px] font-extrabold uppercase leading-tight tracking-[0.08em] text-ink-soft">{item.label}</p>
                </div>
              ))}
            </div>

            <div className="relative mt-5 grid gap-2 sm:grid-cols-3">
              {[
                { step: 'Warm up', body: '2 minutes of flashcards', tone: 'bg-lime text-ink' },
                { step: 'Mission', body: '10 questions, 1 standard', tone: 'bg-blue text-white' },
                { step: 'Keep it', body: '1 printed sheet + key', tone: 'bg-clay text-ink' },
              ].map((item) => (
                <div key={item.step} className={`rounded-[12px] border-[2px] border-ink px-2.5 py-1.5 ${item.tone}`}>
                  <p className="text-[9px] font-black uppercase tracking-[0.14em] opacity-80">{item.step}</p>
                  <p className="text-[12px] font-extrabold leading-tight">{item.body}</p>
                </div>
              ))}
            </div>

            <div className="relative mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] font-bold text-ink-soft">
              {['No ads', 'No paywall', 'No uploads', 'No upsell'].map((item) => (
                <span key={item} className="inline-flex items-center gap-1">
                  <Check className="size-3.5 text-lime-deep" strokeWidth={4} />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-[26px] border-[2.5px] border-ink bg-card p-6 shadow-[7px_7px_0_var(--color-ink)] sm:p-7">
            <Chip tone="ink">Start in 20 seconds</Chip>
            <h2 className="mt-3 text-[24px] font-black leading-tight tracking-[-0.02em]">Who is exploring today?</h2>
            <p className="mt-1 text-[13px] font-medium text-ink-soft">Names the portfolio and tunes the questions. No account, no email.</p>

            <div className="mt-5 flex flex-col gap-4">
              <Field label="Explorer name">
                <Input
                  value={explorer}
                  onChange={(event) => setExplorer(event.target.value)}
                  placeholder="e.g. Ada"
                  maxLength={24}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') start()
                  }}
                />
              </Field>

              <Field label="Grade band" hint={GRADE_BANDS.find((band) => band.id === gradeBand)?.note}>
                <div className="grid grid-cols-4 gap-2">
                  {GRADE_BANDS.map((band) => (
                    <button
                      key={band.id}
                      type="button"
                      onClick={(event) => {
                        event.preventDefault()
                        setGradeBand(band.id)
                      }}
                      aria-pressed={gradeBand === band.id}
                      className={cx(
                        'h-10 rounded-[11px] border-[2.5px] border-ink text-[13.5px] font-extrabold transition-colors',
                        gradeBand === band.id ? 'bg-ink text-paper' : 'bg-card text-ink hover:bg-paper',
                      )}
                    >
                      {band.label}
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Standards" hint="Every question carries your state's math and CS code — or the US national baseline.">
                <Select value={stateCode} onChange={(event) => setStateCode(event.target.value)}>
                  {STATE_LIST.map((state) => (
                    <option key={state.code} value={state.code}>
                      {state.name}
                    </option>
                  ))}
                </Select>
              </Field>

              <Button variant="lime" size="lg" disabled={!ready} onClick={start}>
                Start exploring
                <ArrowRight className="size-4" strokeWidth={3} />
              </Button>
              <p className="text-[11px] font-semibold text-ink-faint">
                Progress stays in this browser. Nothing is created online, nothing is emailed, nothing is sold.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-[24px] border-[2.5px] border-ink bg-[#201f26] p-6 text-paper shadow-[6px_6px_0_var(--color-ink)] sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.22em] text-lime">Why families switch</p>
              <h2 className="mt-1.5 text-[26px] font-black leading-none tracking-[-0.03em] sm:text-[32px]">
                The same drills. Without the meter running.
              </h2>
            </div>
            <p className="max-w-[300px] text-[11.5px] font-semibold leading-relaxed text-paper/60">
              Typical paid practice, side by side with what a family gets here.
            </p>
          </div>

          <div className="mt-5 grid gap-2">
            <div className="hidden grid-cols-[1.1fr_1.2fr_1fr] gap-3 px-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-paper/45 sm:grid">
              <span>What matters</span>
              <span>Typical paid practice</span>
              <span className="text-lime">Aethera</span>
            </div>
            {COMPARE.map((row) => (
              <div
                key={row.claim}
                className="grid gap-2 rounded-[13px] border-2 border-paper/15 bg-paper/5 px-3 py-2.5 sm:grid-cols-[1.1fr_1.2fr_1fr] sm:items-center sm:gap-3"
              >
                <p className="text-[12.5px] font-extrabold">{row.claim}</p>
                <p className="flex items-start gap-1.5 text-[12px] font-semibold text-paper/65">
                  <Minus className="mt-0.5 size-3 shrink-0 text-clay" strokeWidth={3} />
                  {row.paid}
                </p>
                <p className="flex items-start gap-1.5 text-[12px] font-bold text-lime">
                  <Check className="mt-0.5 size-3 shrink-0" strokeWidth={4} />
                  {row.ours}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Pick a lab',
              body: `${SUBJECTS.length} labs, from number sense to pouring concrete. Ten questions per mission, no timer pressure.`,
            },
            {
              step: '02',
              title: 'Get the why',
              body: 'Every answer explains itself. Miss one and you see the worked reasoning, not just a red X.',
            },
            {
              step: '03',
              title: 'Keep the record',
              body: 'Progress, grade tags, worksheets and a parent report — all generated on this device.',
            },
          ].map((item) => (
            <article key={item.step} className="rounded-[20px] border-[2.5px] border-ink bg-card p-5 shadow-[5px_5px_0_var(--color-ink)]">
              <p className="text-[11px] font-black tracking-[0.2em] text-clay-deep">{item.step}</p>
              <h3 className="mt-2 text-[18px] font-black leading-tight tracking-[-0.02em]">{item.title}</h3>
              <p className="mt-1.5 text-[12.5px] font-semibold leading-relaxed text-ink-soft">{item.body}</p>
            </article>
          ))}
        </section>

        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex items-end gap-3">
              <div>
                <p className="text-[10.5px] font-extrabold uppercase tracking-[0.22em] text-ink-soft">Four ways to practice</p>
                <h2 className="mt-1 text-[26px] font-black leading-none tracking-[-0.03em] sm:text-[32px]">
                  Read it. Flip it. Spell it. Print it.
                </h2>
              </div>
              <div className="hidden items-end sm:flex">
                <KipMascot mood="happy" className="w-[64px]" />
                <Sprout className="w-[58px]" />
              </div>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Pencil, tone: 'bg-blue text-white', title: 'Ten-question missions', body: 'Short enough to finish, hard enough to matter. Every answer explains itself.' },
              { icon: Layers, tone: 'bg-lime', title: 'Flashcards', body: 'Twenty cards a round, flip and rate. No timer, no score pressure.' },
              { icon: Blocks, tone: 'bg-clay', title: 'Word builder', body: 'A clue, scrambled tiles, unlimited tries. Spelling as a puzzle.' },
              { icon: Printer, tone: 'bg-ink text-paper', title: 'Worksheet studio', body: 'Practice, tracing, letter banks and cut-out cards, straight to PDF.' },
            ].map((tool) => {
              const Icon = tool.icon
              return (
                <article key={tool.title} className="overflow-hidden rounded-[18px] border-[2.5px] border-ink bg-card shadow-[4px_4px_0_var(--color-ink)]">
                  <div className={cx('flex items-center gap-2 border-b-[2.5px] border-ink px-3 py-2', tool.tone)}>
                    <Icon className="size-3.5" strokeWidth={3} />
                    <span className="text-[9.5px] font-extrabold uppercase tracking-[0.12em]">{tool.title}</span>
                  </div>
                  <p className="px-3 py-3 text-[12px] font-semibold leading-relaxed text-ink-soft">{tool.body}</p>
                </article>
              )
            })}
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border-[2.5px] border-ink bg-ink px-5 py-4 text-paper">
          <div className="flex items-center gap-3">
            <MessagesSquare className="size-6 shrink-0 text-lime" strokeWidth={2.6} />
            <p className="text-[13.5px] font-extrabold leading-tight">
              Stuck at 9pm? Kip Coach talks it through.
              <span className="block text-[12px] font-bold text-paper/70">
                A hint ladder, the full reasoning, another example. On this device, no account, no upload.
              </span>
            </p>
          </div>
          <Link to="/coach">
            <Button variant="paper" size="sm">
              Open Kip Coach
              <ArrowRight className="size-3.5" strokeWidth={3} />
            </Button>
          </Link>
        </section>

        <section className="grid gap-3 sm:grid-cols-3">
          {[
                        { icon: Users, title: 'For families', body: 'Several learners, one device, no subscription. A separate report and printed portfolio for each child.' },
            { icon: Pencil, title: 'For tutors', body: 'Sit beside a learner, print the sheet before the session and send the parent a CSV of what was covered.' },
            { icon: Layers, title: 'For co-ops', body: 'Run the same lab across a group, then compare which labs each child finished rather than raw scores.' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <article key={item.title} className="rounded-[18px] border-[2.5px] border-ink bg-card p-4 shadow-[4px_4px_0_var(--color-ink)]">
                <span className="grid size-9 place-items-center rounded-[10px] border-[2.5px] border-ink bg-lime">
                  <Icon className="size-4" strokeWidth={2.8} />
                </span>
                <h3 className="mt-2.5 text-[16px] font-black leading-tight">{item.title}</h3>
                <p className="mt-1 text-[12px] font-semibold leading-relaxed text-ink-soft">{item.body}</p>
              </article>
            )
          })}
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border-[2.5px] border-ink bg-lime px-5 py-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="size-6 shrink-0" strokeWidth={2.8} />
            <p className="text-[13.5px] font-extrabold leading-tight">
              Built for homeschool portfolios, after-school practice and tutoring sessions.
              <span className="block text-[12px] font-bold text-ink/70">Open source · AGPL-3.0 · works offline after first load.</span>
            </p>
          </div>
          <Button variant="ink" onClick={start} disabled={!ready}>
            Start free
          </Button>
        </section>

        <footer className="px-1 text-[11px] font-semibold leading-relaxed text-ink-faint">
          Aethera Academy · no accounts, no ads, no uploads · questions generated from open curricula, not copied from a paid product.
          Brand marks are vector: the crest prints clean from 0.5 in up, so the same file works on a worksheet header and a wall poster.
          One palette for every child — berry, clay, lime, blue and cyan — bright for girls and boys alike, with no pink/blue split.
          <span className="mt-2 block">
            <a
              href={`${import.meta.env.BASE_URL}aethera-academy-brief.pdf`}
              className="inline-flex items-center gap-1 font-extrabold text-ink underline decoration-[2px] underline-offset-2"
            >
              Product brief (PDF, 10 pages)
              <ArrowRight className="size-3" strokeWidth={3} />
            </a>
          </span>
        </footer>
      </main>
    </div>
  )
}
