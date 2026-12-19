import { ArrowUpRight, Award, Blocks, BookOpenCheck, Brush, Check, ClipboardList, Compass, FileSpreadsheet, Gift, Layers, Lock, MessagesSquare, Minus, Music2, Pencil, Printer, Volume2, ShieldCheck, Sparkles, Target, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { COMPARE } from '../academy/compare'
import { BANK_SIZE, RANKS, SUBJECTS, type Subject } from '../academy/curriculum'
import { NARRATORS } from '../academy/voice'
import { REWARDS } from '../academy/rewards'
import { filterByQuery, matchesQuery } from '../academy/search'
import { STATE_LIST } from '../academy/standards'
import { BUILD_WORDS } from '../academy/words'
import { KipMascot, Sprout } from '../components/KipMascot'
import { TryQuestion } from '../components/TryQuestion'
import { Button, buttonClass, Chip, Input, Patch, SectionTitle } from '../components/ui'
import { cx } from '../lib/cx'

/** Scrolls to a section without relying on native smooth scrolling, which
 *  some browsers disable. Respects reduced-motion by jumping straight there. */
function scrollToSection(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  const start = window.scrollY
  const end = target.getBoundingClientRect().top + start - 12
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, end)
    return
  }
  const begin = performance.now()
  // setTimeout rather than requestAnimationFrame: rAF pauses in a background
  // tab, which would leave the page stranded halfway down. This always lands.
  const step = () => {
    const t = Math.min(1, (performance.now() - begin) / 550)
    const eased = 1 - (1 - t) ** 3
    window.scrollTo(0, start + (end - start) * eased)
    if (t < 1) window.setTimeout(step, 16)
  }
  step()
}

type TabId = 'learn' | 'practice' | 'track' | 'family'

const TABS: { id: TabId; label: string }[] = [
  { id: 'learn', label: 'Learn' },
  { id: 'practice', label: 'Practice' },
  { id: 'track', label: 'Track' },
  { id: 'family', label: 'Family & tutors' },
]

interface Service {
  icon: typeof Layers
  tone: string
  light?: boolean
  title: string
  body: string
  meta: string
  to: string
  cta: string
  /** Scroll to a section on this page instead of navigating. */
  scrollTo?: string
}

const SERVICES: Record<TabId, Service[]> = {
  learn: [
    {
      icon: BookOpenCheck,
      tone: 'bg-blue',
      light: true,
      title: 'Missions',
      body: `${SUBJECTS.length} labs, ten questions each, with the reasoning after every answer and the grade band and framework named on every question.`,
      meta: `${BANK_SIZE.toLocaleString()} unique questions`,
      to: '/',
      cta: 'Pick a lab',
    },
    {
      icon: MessagesSquare,
      tone: 'bg-lime',
      title: 'Kip Coach tutor session',
      body: 'A tutor that greets the child by name, shows one question at a time, checks the answer, gives the smallest hint first and explains the reasoning when asked.',
      meta: 'On-device · offline',
      to: '/coach',
      cta: 'Start a session',
    },
    {
      icon: Volume2,
      tone: 'bg-cyan',
      title: 'Read aloud with Kip and Sprout',
      body: `Every question, option and explanation can be spoken by the device itself. ${NARRATORS.length} narrators, a pace that fits the grade band, and a word that lights up as it is read.`,
      meta: 'On-device voices · no upload',
      to: '/parent',
      cta: 'Set the voice',
    },
    {
      icon: ClipboardList,
      tone: 'bg-berry',
      title: 'Twelve-week grade plan',
      body: 'A scope and sequence per grade band: two labs a week, a mission count and a check that closes the week.',
      meta: 'Explore · Build · Prove',
      to: '/plan',
      cta: 'Open the plan',
    },
    {
      icon: Compass,
      tone: 'bg-berry',
      title: 'Curriculum map',
      body: `All ${SUBJECTS.length} labs, band by band, with the skills each band really covers and the question count behind every skill. Every number is read from the bank, not typed in.`,
      meta: `${SUBJECTS.length} labs · 4 bands`,
      to: '/curriculum',
      cta: 'Open the map',
    },
    {
      icon: Target,
      tone: 'bg-cyan',
      title: 'Grades K–12',
      body: 'Four grade bands from K–2 to 9–12. Each lab opens at the grade where its questions fit, and a quest draws from the learner’s own band.',
      meta: 'K–2 · 3–5 · 6–8 · 9–12',
      to: '/services',
      cta: 'See coverage',
      scrollTo: 'coverage',
    },
    {
      icon: Target,
      tone: 'bg-lime',
      title: 'Framework map',
      body: 'A national CCSS + NGSS + CSTA baseline plus all 50 states and DC, so plans, worksheets and reports name the framework a district uses.',
      meta: '52 frameworks',
      to: '/parent',
      cta: 'Set the standard',
    },
    {
      icon: Layers,
      tone: 'bg-clay',
      title: 'Flashcards',
      body: 'Twenty cards a round drawn from your own grade band. No card repeats inside a deck. Flip, rate yourself, repeat — no score penalty anywhere.',
      meta: '20 cards · no repeats',
      to: '/flashcards',
      cta: 'Open flashcards',
    },
  ],
  practice: [
    { icon: Brush, tone: 'bg-lime', title: 'Color & Learn explorer library', body: '57 illustrated activities cover all fourteen subjects in every grade band. Color and trace on screen, save an editable draft, or build a printed book.', meta: '4 books / Letter + A4', to: '/color-learn', cta: 'Open the explorer library' },
    {
      icon: Blocks,
      tone: 'bg-lime',
      title: 'Word builder',
      body: `A clue, scrambled tiles and unlimited tries across ${BUILD_WORDS.length} words in science, money, debate, cyber, trades and health.`,
      meta: `${BUILD_WORDS.length} words`,
      to: '/builder',
      cta: 'Build a word',
    },
    {
      icon: Printer,
      tone: 'bg-clay',
      title: 'Worksheet studio',
      body: 'Practice, tracing, letter banks and cut-out cards. Every sheet is distinct: a question cannot appear twice until the whole lab has been printed.',
      meta: '4 formats',
      to: '/worksheet',
      cta: 'Make a sheet',
    },
    {
      icon: Brush,
      tone: 'bg-berry',
      title: 'Art studio and coloring pages',
      body: 'A real canvas with brush, fill, shapes and stamps, plus ten vector coloring pages. Fill stops at the outline, undo is lossless, and a page prints as a full Letter sheet at 100%.',
      meta: '10 pages · vector print',
      to: '/art',
      cta: 'Open the studio',
    },
    {
      icon: Pencil,
      tone: 'bg-cyan',
      title: 'Trace lab',
      body: '62 single-stroke capitals, lowercase letters and digits, plus every number from 10 to 100. The page samples the real path and scores how much of the model your line covers — three tries, then freehand.',
      meta: '62 glyphs · 91 numbers',
      to: '/trace',
      cta: 'Trace a model',
    },
    {
      icon: Music2,
      tone: 'bg-berry',
      title: 'Music lab',
      body: 'Rhythm echo, pitch, meter, six synthesized instruments and five drums. Every voice is built from partials and filtered noise on the device — no audio files, no streaming.',
      meta: '6 instruments · 5 drums',
      to: '/music',
      cta: 'Open the music lab',
    },
    {
      icon: ClipboardList,
      tone: 'bg-ink',
      light: true,
      title: 'Print packs',
      body: 'Print the sheet, keep the key. Built to the Print Quality Kit: Letter, 0.5 in safe margin, binding edge, vector type at 100%. Coloring pages and tracing models print as vectors too.',
      meta: 'Letter · no bleed',
      to: '/worksheet',
      cta: 'Open studio',
    },
  ],
  track: [
    {
      icon: FileSpreadsheet,
      tone: 'bg-cyan',
      title: 'Portfolio record',
      body: 'Every answer logged with its lab, grade band and result. Filter it, print it, or export CSV and JSON for a co-op or district file.',
      meta: 'CSV · JSON · print',
      to: '/parent',
      cta: 'Open the record',
    },
    {
      icon: Gift,
      tone: 'bg-berry',
      title: 'Field Kit and ranks',
      body: `One token for every 250 XP, spent on ${REWARDS.length} frames, pins, pennants and gear for the child’s own page. ${RANKS.length} ranks, lifetime XP, nothing to lose by spending.`,
      meta: `${RANKS.length} ranks · ${REWARDS.length} rewards`,
      to: '/rewards',
      cta: 'Open the kit',
    },
    {
      icon: Target,
      tone: 'bg-blue',
      light: true,
      title: 'Mastery, not a falling score',
      body: 'Labs show emerging, developing and secure bands from real answers. A wrong answer never subtracts from a score you already earned.',
      meta: 'No score penalty',
      to: '/progress',
      cta: 'See progress',
    },
    {
      icon: Award,
      tone: 'bg-berry',
      title: 'Certificate of progress',
      body: 'A printable record with the learner’s name, grade band, rank, work sampled and three signature lines.',
      meta: 'Letter · print at 100%',
      to: '/certificate',
      cta: 'Print certificate',
    },
    {
      icon: ClipboardList,
      tone: 'bg-lime',
      title: 'Report and signature',
      body: 'A portfolio page with the weekly summary, labs covered, recent work and a parent signature line — for the filing folder.',
      meta: 'One page',
      to: '/parent',
      cta: 'Print report',
    },
  ],
  family: [
    {
      icon: Users,
      tone: 'bg-clay',
      title: 'Tutoring sessions',
      body: 'Sit with Kip Coach for a guided session, or print the sheet and work the lab together, then hand the parent a CSV and a one-page report.',
      meta: 'No accounts needed',
      to: '/worksheet',
      cta: 'Plan a session',
    },
    {
      icon: Lock,
      tone: 'bg-ink',
      light: true,
      title: 'Private by default',
      body: 'No sign-up, no email, no uploads. Progress lives in this browser; a 4-digit PIN keeps the parent corner out of reach.',
      meta: 'On-device only',
      to: '/parent',
      cta: 'Parent settings',
    },
    {
      icon: ShieldCheck,
      tone: 'bg-lime',
      title: 'Free forever',
      body: 'No trial clock, no locked lab, no ads inside a lesson, no upsell after question ten. Open source under AGPL-3.0.',
      meta: '$0',
      to: '/welcome',
      cta: 'Read the promise',
    },
  ],
}

const GRADE_BANDS: { label: string; start: number; end: number }[] = [
  { label: 'K-2', start: 0, end: 2 },
  { label: '3-5', start: 3, end: 5 },
  { label: '6-8', start: 6, end: 8 },
  { label: '9-12', start: 9, end: 12 },
]

const gradeValue = (value: string) => (value === 'K' ? 0 : Number(value))

function labsForBand(start: number, end: number) {
  return SUBJECTS.filter((subject) => {
    const [low, high] = subject.grades.split('-').map(gradeValue)
    return low <= end && high >= start
  })
}

/** Everything a search may look at for one lab. */
const labText = (lab: Subject) =>
  `${lab.name} ${lab.short} ${lab.label} ${lab.skill} ${lab.blurb} ${lab.grades}`

const serviceText = (service: Service, tab: string) =>
  `${service.title} ${service.body} ${service.meta} ${service.cta} ${tab}`

const standardText = (standard: { code: string; name: string; framework: string }) =>
  `${standard.code} ${standard.name} ${standard.framework}`

function ServiceCard({ service, origin }: { service: Service; origin?: string }) {
  const Icon = service.icon
  return (
    <article className="flex flex-col overflow-hidden rounded-[20px] border-[2.5px] border-ink bg-card shadow-[4px_4px_0_var(--color-ink)]">
      <div className={cx('flex items-center justify-between border-b-[2.5px] border-ink px-4 py-2.5', service.tone)}>
        <span className={cx('flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.13em]', service.light && 'text-white')}>
          <Icon className="size-3.5" strokeWidth={3} />
          {service.meta}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        {origin ? (
          <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">{origin}</p>
        ) : null}
        <h2 className="text-[17px] font-black leading-tight tracking-[-0.02em]">{service.title}</h2>
        <p className="mt-1.5 flex-1 text-[12.5px] font-semibold leading-relaxed text-ink-soft">{service.body}</p>
        {service.scrollTo ? (
          <div className="mt-3 inline-flex">
            <Button size="sm" variant="paper" onClick={() => scrollToSection(service.scrollTo!)}>
              {service.cta}
              <ArrowUpRight className="size-3.5" strokeWidth={3} />
            </Button>
          </div>
        ) : (
          <Link to={service.to} className={buttonClass('paper', 'sm', 'mt-3 inline-flex')}>
            {service.cta}
            <ArrowUpRight className="size-3.5" strokeWidth={3} />
          </Link>
        )}
      </div>
    </article>
  )
}

export function Services() {
  const [tab, setTab] = useState<TabId>('learn')
  const [query, setQuery] = useState('')
  const list = SERVICES[tab]

  const trimmed = query.trim()
  const searching = trimmed.length > 0

  // The search looks at every tab, every lab and every framework name, so a
  // teacher does not have to guess which tab holds the answer.
  const allServices = TABS.flatMap((item) =>
    SERVICES[item.id].map((service) => ({ service, tab: item.label, text: serviceText(service, item.label) })),
  )
  const matchedServices = searching
    ? filterByQuery(trimmed, allServices, (row) => row.text)
    : []
  const matchedLabs = searching ? filterByQuery(trimmed, SUBJECTS, labText) : []
  const matchedStandards = searching ? filterByQuery(trimmed, STATE_LIST, standardText) : []
  const total = matchedServices.length + matchedLabs.length + matchedStandards.length

  const status = !searching
    ? ''
    : total === 0
      ? `Nothing matches “${trimmed}”. Try a state, a lab or a service name.`
      : `${total} ${total === 1 ? 'match' : 'matches'}: ${matchedServices.length} services, ${matchedLabs.length} labs, ${matchedStandards.length} standards.`

  return (
    <div className="flex flex-col gap-5">
      <Patch className="relative overflow-hidden p-0">
        <div className="absolute -right-8 -top-10 size-40 rounded-full bg-blue/20 blur-2xl" aria-hidden />
        <div className="absolute -bottom-12 left-1/3 size-40 rounded-full bg-clay/25 blur-2xl" aria-hidden />
        <div className="relative grid items-center gap-4 p-6 sm:grid-cols-[1.4fr_0.6fr] sm:p-8">
          <div>
            <div className="flex flex-wrap gap-2">
              <Chip tone="lime">Every service</Chip>
              <Chip tone="paper">{SUBJECTS.length} labs</Chip>
              <Chip tone="paper">Grades K–12</Chip>
              <Chip tone="blue">Free forever</Chip>
            </div>
            <h1 className="mt-4 text-[34px] font-black leading-[0.95] tracking-[-0.035em] sm:text-[42px]">
              One academy for
              <br />
              the whole week.
            </h1>
            <p className="mt-3 max-w-[470px] text-[14px] font-semibold leading-relaxed text-ink-soft">
              Lessons, practice, printing, records and the parent report in one place — no separate subscriptions for
              flashcards, worksheets or transcripts.
            </p>
          </div>
          <div className="flex items-end justify-center">
            <KipMascot mood="happy" className="w-[118px]" />
            <Sprout className="w-[96px]" />
          </div>
        </div>
      </Patch>

      <form role="search" className="flex flex-col gap-1.5" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="services-search" className="text-[12px] font-extrabold">
          Find a lab, a standard or a service
        </label>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1 sm:max-w-[440px]">
            <Input
              id="services-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Georgia, reading, worksheet…"
              autoComplete="off"
              aria-describedby="services-search-note"
            />
          </div>
          {searching ? (
            <Button size="sm" variant="paper" onClick={() => setQuery('')}>
              Clear
            </Button>
          ) : null}
        </div>
        <p id="services-search-note" className="text-[11px] font-semibold text-ink-faint">
          Matches a state or framework name and a lab or service as you type. The search runs on this device and nothing is sent.
        </p>
        <p role="status" aria-live="polite" className="min-h-4 text-[12px] font-extrabold">
          {status}
        </p>
      </form>

      {searching ? (
        <div className="flex flex-col gap-4">
          {total === 0 ? (
            <Patch flat className="p-5">
              <p className="text-[13.5px] font-extrabold">Nothing matches “{trimmed}”.</p>
              <p className="mt-1 text-[12px] font-semibold text-ink-soft">
                Try a state name, a lab such as math or reading, or a service such as worksheet or certificate.
              </p>
              <div className="mt-3 inline-flex">
                <Button size="sm" variant="paper" onClick={() => setQuery('')}>
                  Clear the search
                </Button>
              </div>
            </Patch>
          ) : (
            <>
              {matchedServices.length ? (
                <section aria-labelledby="services-matches">
                  <SectionTitle>
                    <span id="services-matches">Services</span>
                  </SectionTitle>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {matchedServices.map(({ service, tab: origin }) => (
                      <ServiceCard key={`${origin}-${service.title}`} service={service} origin={origin} />
                    ))}
                  </div>
                </section>
              ) : null}

              {matchedLabs.length ? (
                <section aria-labelledby="labs-matches">
                  <SectionTitle>
                    <span id="labs-matches">Labs</span>
                  </SectionTitle>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {matchedLabs.map((lab) => (
                      <Link key={lab.id} to={`/quest/${lab.id}`} className={buttonClass('paper', 'sm')}>
                        {lab.short}
                        <span className="text-[11px] font-bold text-ink-faint">{lab.grades}</span>
                      </Link>
                    ))}
                  </div>
                </section>
              ) : null}

              {matchedStandards.length ? (
                <section aria-labelledby="standards-matches">
                  <SectionTitle>
                    <span id="standards-matches">State standards</span>
                  </SectionTitle>
                  <p className="mt-1 text-[11.5px] font-semibold text-ink-soft">
                    Frameworks are names, not per-question codes. Open Parent → Settings to set yours.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {matchedStandards.map((standard) => (
                      <Link key={standard.code} to="/parent" className={buttonClass('paper', 'sm')}>
                        <span className="rounded-[6px] bg-ink px-1.5 py-0.5 text-[10px] font-extrabold text-paper">{standard.code}</span>
                        {standard.name}
                      </Link>
                    ))}
                  </div>
                </section>
              ) : null}
            </>
          )}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={tab === item.id}
                onClick={() => setTab(item.id)}
                className={cx(
                  'h-10 rounded-[12px] border-[2.5px] border-ink px-4 text-[13px] font-extrabold transition-colors',
                  tab === item.id ? 'bg-ink text-paper shadow-[3px_3px_0_var(--color-ink)]' : 'bg-card hover:bg-lime/40',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <TryQuestion />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((service) => (
              <ServiceCard key={service.title} service={service} />
            ))}
          </div>
        </>
      )}

      <Patch flat className="p-5 scroll-mt-4" id="coverage">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <SectionTitle>K-12 coverage, band by band</SectionTitle>
          <span className="text-[11px] font-bold text-ink-faint">Spans describe the question bank</span>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {GRADE_BANDS.map((band) => {
            const bandLabs = labsForBand(band.start, band.end)
            const shown = searching ? bandLabs.filter((lab) => matchesQuery(trimmed, labText(lab))) : bandLabs
            return (
              <div key={band.label} className="rounded-[13px] border-2 border-ink/15 bg-paper px-3 py-2.5">
                <p className="flex items-baseline justify-between text-[13px] font-black">
                  Grades {band.label}
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-faint">{shown.length} labs</span>
                </p>
                <p className="mt-1 text-[11.5px] font-semibold leading-relaxed text-ink-soft">
                  {shown.length ? shown.map((lab) => lab.short).join(' · ') : 'No lab in this band matches.'}
                </p>
              </div>
            )
          })}
        </div>
        <p className="mt-2 text-[10.5px] font-semibold text-ink-faint">
          Each lab shows the grades its bank covers and the grade it opens at. Questions are drawn for the learner's own band, and labs that start later say so.
        </p>
        <Link to="/curriculum" className={buttonClass('paper', 'sm', 'mt-3 inline-flex')}>
          Open the curriculum map
          <ArrowUpRight className="size-3.5" strokeWidth={3} />
        </Link>
      </Patch>

      <section className="rounded-[22px] border-[2.5px] border-ink bg-[#201f26] p-5 text-paper shadow-[5px_5px_0_var(--color-ink)] sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.22em] text-lime">Why families switch</p>
            <h2 className="mt-1.5 text-[24px] font-black leading-none tracking-[-0.03em] sm:text-[30px]">
              The same drills. Without the meter running.
            </h2>
          </div>
          <span className="rounded-full border-2 border-lime px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.12em] text-lime">
            $0 · no account
          </span>
        </div>
        <div className="mt-4 grid gap-2">
          <div className="hidden grid-cols-[1.1fr_1.2fr_1fr] gap-3 px-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-paper/60 sm:grid">
            <span>What matters</span>
            <span>Typical paid practice</span>
            <span className="text-lime">Aethera</span>
          </div>
          {COMPARE.map((row) => (
            <div
              key={row.claim}
              className="grid gap-2 rounded-[13px] border-2 border-paper/15 bg-paper/5 px-3 py-2.5 transition-colors hover:border-lime/50 sm:grid-cols-[1.1fr_1.2fr_1fr] sm:items-center sm:gap-3"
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

      <Patch className="flex flex-wrap items-center justify-between gap-3 bg-lime p-5">
        <div className="flex items-center gap-3">
          <Sparkles className="size-6 shrink-0" strokeWidth={2.8} />
          <p className="text-[13.5px] font-extrabold leading-tight">
            Add a lab, a worksheet or a flashcard round without another sign-up.
            <span className="block text-[12px] font-bold text-ink/70">Everything here is included in the free academy.</span>
          </p>
        </div>
        <Link to="/" className={buttonClass('ink', 'md')}>
          Open the academy
        </Link>
      </Patch>
    </div>
  )
}
