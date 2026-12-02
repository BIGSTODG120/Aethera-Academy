# Aethera Academy

A free K–12 practice academy. Thirteen labs — Math, Reading & Language, Science,
Social Studies, Health & Body, Communication & Debate, Money & Ownership, Cyber
Defense, AI Logic, Engineering & Making, Trades & Repair, Construction & Site and
Logistics & Trade — driven by a **20,000-question bank** whose questions are all
unique, banded to a grade (K–2, 3–5, 6–8, 9–12) and saved on the device.

Each lab opens at the grade where its questions start to make sense, and a quest
draws from the learner's own band. Labels name the framework a lab is mapped to;
the app does not claim per-question standard codes.

No accounts, no ads, no uploads, no server: progress lives in `localStorage`, and
the built app is served by a static Worker.

A product of **NYTHIS OBSIDIAN AI, INC**, released under AGPL-3.0.

## Play it now

**[Open Aethera Academy in your browser →](https://bigstodg120.github.io/Aethera-Academy/)**

The whole academy runs as a static site on GitHub Pages: no install, no account,
no download. It is the same build as this repository, so a parent can try the
20,000-question bank before cloning anything.

Every other way to run it, for anyone who prefers it:

- **Browser** — the link above, on any phone, tablet or laptop.
- **Download** — `Code → Download ZIP`, unzip, then open the folder and run the
  commands below.
- **Clone** — `git clone https://github.com/BIGSTODG120/Aethera-Academy.git`.
- **Your own host** — `bun run build` and serve `dist/client` from any static
  host, a CDN, or a Cloudflare Worker.
- **Offline** — the browser build keeps working after the first load; progress is
  stored on the device.

## Walkthrough

![Aethera Academy walkthrough: home, services, a real question answered, the family comparison](docs/walkthrough.gif)

The walkthrough is a real 16-second capture of the running app: the grade-banded home, the services page, a live question from the bank answered with its reasoning, the Practice tab and the family comparison.

## Screenshots

| Home | Services, one tab for everything |
| --- | --- |
| ![Home](docs/screenshots/home.png) | ![Services](docs/screenshots/services.png) |

| Try a real question, answered | A ten-question mission |
| --- | --- |
| ![A real question from the bank, marked and explained](docs/screenshots/question.png) | ![Quest](docs/screenshots/quest.png) |

| Progress ledger | Parent corner |
| --- | --- |
| ![Progress](docs/screenshots/progress.png) | ![Parent corner](docs/screenshots/parent.png) |

| Kip Coach | On a phone |
| --- | --- |
| ![Kip Coach session](docs/screenshots/coach.png) | ![Phone](docs/screenshots/mobile-home.png) |

## Run it

```sh
bun install
bun run dev        # http://localhost:5173
bun run build      # dist/client (assets) + dist/study/index.js (Worker)
bun run typecheck
bun test
bun run verify:bank
bun run scripts/audit-bank.ts   # uniqueness, option integrity, answer spread, supply
bun run audit:bands             # every question checked against its grade-band rules
```

The published copy at `/Aethera-Academy/` is built with `VITE_BASE=/Aethera-Academy/
bun run build`, which prefixes assets and the router basename for the GitHub Pages
sub-path; `.github/workflows/pages.yml` does that on every push to `main` and adds
a `404.html` copy of the shell so deep links resolve.

`verify:bank` asserts the bank is exactly 20,000 questions with 20,000 unique
prompts and ids, four options each, and the answer always present. The audit adds
supply per lab, answer-position balance and prompt-length checks.

## The question bank

`src/app/academy/bank/` builds the bank deterministically from enumerable
templates, so every device generates the identical set:

- `math.ts` — arithmetic, fractions, decimals, percentages, geometry, rates,
  averages, interest, order of operations, place value, parity.
- `early.ts` — hand-banded K–2 math: sums and differences to 20, doubles, tens,
  comparing, shapes, coins, o'clock, patterns and one-step stories.
- `advanced.ts` — hand-banded 9–12 math: linear equations, slope, functions,
  exponent laws, systems, quadratics, probability, statistics and growth.
- `reading.ts` — 145-word vocabulary bank in five question shapes, plurals,
  idioms, homophones, subject–verb agreement, capitalisation, punctuation,
  spelling, figurative language, comprehension and inference.
- `reading-advanced.ts` — tier-3 vocabulary and tone questions for 9–12.
- `science.ts` — speed, density, force, work, Ohm's law, momentum, power,
  pressure, acceleration, waves, temperature, unit conversion, plus planet,
  body-system, animal, chemistry, earth and method fact banks.
- `social.ts` — state capitals/abbreviations/nicknames, US regions, cities,
  60 countries (capital, continent, currency, language), landmarks, presidents,
  amendments, civics, economics, geography and time zones.
- `health.ts` — heart and breathing rates, sleep, hydration, growth, nutrition
  labels, food groups, nutrients, organs, body systems, hygiene, sun and
  medicine safety, immunity, teeth and bones, first aid and emergencies.
- `engineering.ts` — gear trains, levers, ramps, pulleys, series resistance,
  metric conversion, scale drawings, area and perimeter, robot loops, load
  capacity, simple machines, materials, bridges, blueprints, tool safety and the
  design loop.
- `future.ts` — money (interest, budgets, discounts, tax, wages, profit, coins),
  cyber (password strength, phishing lookalikes, scams, PII, malware) and AI
  (patterns, logic, token math, bias, deepfakes, prompt quality).
- `trades.ts` — board cuts, paint coverage, cable clips, pipe conversion, tile
  counts, lumber and labour costs, trim, tool/safety/fastener/material facts.
- `debate.ts` — claims and evidence, fallacies, speech structure, listening,
  negotiation, tone, speaking pace and real conversation scenarios.
- `construction.ts` / `logistics.ts` — the two industry labs: concrete, framing,
  drawings, inspections and site safety; pallets, routes, lead times, freight
  cost and customs.
- `extras.ts` / `extras2.ts` — the expansion wave. Numeric families for the
  existing labs plus the construction and logistics generators. Random families
  use a seeded PRNG; the second wave derives every parameter from the item index
  so each combination is used once and supply is predictable.
- `index.ts` — de-duplicates by prompt text, round-robins the thirteen subjects
  and trims to exactly 20,000.

## Missions and standards

Each quest is a **ten-question mission** with a worked explanation after every
answer, a timed session record and a rank-up on XP. The default standard set is
the **US national baseline** (CCSS + NGSS + CSTA); every one of the 50 states
plus DC can be selected in onboarding or in Parent → Settings, and each
question shows the grade band and framework it is mapped to. No per-question
standard codes are claimed.

## Kip Coach

`/coach` is a real tutoring session on the device, not a language model. It
greets the learner by name and grade band, shows one question at a time with
four options, checks the answer, and responds in conversation: empathy when a
child is frustrated, a three-step hint ladder, the full worked reasoning, a
similar question, a what-next recommendation, and answer checking for typed
responses. It names its own limit the way a teacher would - it stays inside the
academy, says so, and never invents a source. Nothing is uploaded; a child can
arrive from any quest through the "Ask Kip" strip and the subject carries over.

## Grades, ranks and the Field Kit

Profiles carry a grade band (K-2, 3-5, 6-8, 9-12) instead of an age range, and
every lab is labelled with the span its bank covers. Old age tracks migrate to
the matching band on load.

XP does two jobs. It sets a rank on a sixty-step ladder (`RANKS` in
`curriculum.ts`), and it earns tokens at one per 250 XP. Tokens buy Field Kit
cosmetics (`rewards.ts`): frames, pins, pennants, gear for Kip, avatar marks and
six name styles — no photos, no uploads. XP is lifetime and is never spent, so buying something cannot lower a rank;
nothing is purchased with money, timed or randomised. Equipped items appear on
Home next to the learner's name, and resetting progress keeps what was already
bought.

## Grade-matched questions

Grade bands are attached at the source, not guessed at render time. Reading
families carry hand-set bands (grammar and mechanics are K-2; tier-2 vocabulary
is 3-5; figurative language and inference are 6-8), science fact families are
3-5, and `bank/early.ts` generates a hand-banded K-2 math set (sums and
differences to 20, doubles, tens, comparing, shapes, coins, o'clock, patterns).
Everything else is scored from its own text in `bank/difficulty.ts` (number
size, operations, fractions and decimals, multi-step wording, advanced
vocabulary, passage length), with family floors so rounding can never become a
grade-12 question.

Labs open at a grade: K-2 has math, reading and health; science and social
studies open at grade 3; money, cyber and debate at grade 4; AI at 5; trades,
construction and logistics at 6. Home and the quest page say so plainly instead
of handing a five-year-old compound interest.

`bun run scripts/band-report.ts` prints the per-band supply matrix and sample
questions for inspection.

## Grade plan and certificate

`/plan` builds a twelve-week scope and sequence for the active grade band: three
phases (Explore, Build, Prove), two labs a week, a mission count and a check that
closes the week. It prints as a one-page plan.

`/certificate` prints a Letter-size record of work: learner name, grade band,
rank, work sampled per lab, streak and three signature lines. It states plainly
that it is a record of work, not a state credential.

## Play lab

Low-pressure ways to drill the same bank, under **Play** in the nav:

- **Flashcards** — twenty cards a round, flip to reveal the answer and worked
  reasoning, rate *again* or *got it*. Rehearsal only: it never touches the
  accuracy record.
- **Word builder** — a clue, scrambled letter tiles and a blank word frame.
  126 words. Hints fill the next correct letter; undo, clear and retry are free.
- **Worksheet studio** — the four print formats below.

Kip the Cyber-Fox reacts to answers (celebrate, wobble, thinking bulb) and
Sprout, the little green lifter, appears on perfect runs. Both are vector SVG
with CSS-only motion that respects `prefers-reduced-motion`, and print output
hides them.

## Worksheets and print settings

The worksheet studio has four formats, all drawn from the live bank:

- **Practice** — ten fresh questions with A–D bubbles, a work line and a
  page-2 answer key with explanations.
- **Tracing** — handwriting bands: a dark model, five gray guides and a blank
  cell, plus a digit strip. One page, no key.
- **Word builder** — eight clues with letter banks and blank frames, with a key
  page that leaves room to write each word twice.
- **Cut-out cards** — six dashed fold cards with the answer under the flap.

Sheets never repeat. `src/app/academy/sheets.ts` keeps a ledger in
`localStorage` (`aethera-academy/sheets/v1`): question ids already printed are
excluded from the next draw for that lab, so a question cannot appear on two
sheets until every question in the lab has been used once. Word-builder sheets
track their word lists the same way, and the studio shows the sheet number and
how many questions that lab has already sent to paper.

The layout follows the attached Print Quality Kit:

- US Letter, 0.5 in safe margin, 0.75 in binding edge, no bleed.
- Vector text and rules only — no raster art, so nothing softens at print DPI.
- Instructions and stems sized in points (10 pt stems, 8.5 pt options) so the
  printed sheet matches the screen.
- Print at Actual Size / 100%, economy mode off. Every lab is measured to keep
  page 1 under the 10 in printable height, so the answer key always starts on
  page 2.

## Services

`/services` is the single tab for everything included, grouped into Learn,
Practice, Track and Family & tutors — missions, the standards map, flashcards,
the word builder, the worksheet studio, the portfolio record, mastery bands, the
printable report, tutoring sessions, privacy and the free-forever promise. The
page also answers a real question from the bank, band pills included, so a
visitor can try the questions before making a profile, and closes with a
brand-free "why families switch" comparison of what a paid drill tool meters
against what stays free here.

Navigation is Home · Play · Services · Progress · Parent, the logo always
returns to the app home, and the footer links to the marketing page
(`/welcome`), which is also what a device without a profile lands on first.

## Learners and the parent corner

Several learners share one device. Each has their own name, grade band, XP,
streak, answer log and report; switching happens on Home or in Parent → Settings,
and the active learner's data is what every page shows. The store is at
`aethera-academy/v4` (`learners[]`, `activeId`, `pin`, `dailyGoal`); v3 and v2
vaults migrate into a single learner on first load.

Behind a 4-digit PIN (default 2026, changeable): week at a glance, today's
mission goal, focus-next recommendation, mastery table per lab, labs covered,
missed questions, the full work-sample log with lab/result filters,
quest time-on-task, CSV and JSON export, a printable portfolio report, learner
management, profile and standard editing, PIN change, and reset/delete controls.

## Where things are

- `src/app/academy/` — curriculum (subjects, ranks, grade bands), the bank, and
  the local-first progress store.
- `src/app/pages/` — Welcome, Home, Quest, Progress, Play, Flashcards,
  Builder, Parent, Worksheet, Coach, Rewards, Plan, Certificate, Trace, Art,
  Music, Projects and Session (the 20-minute block).
- `src/app/academy/bank/band-rules.ts` — the grade-band rules the bank and the
  audit share; a question that breaks its band's rules is lifted a band, never
  lowered.
- `src/app/academy/projects.ts` — the Learn & Build library, 36 household-only
  projects across four grade bands.
- `scripts/` — `audit-bank.ts`, `verify-bank.ts`, `band-report.ts` and
  `postbuild.mjs`.
- `src/app/components/KipMascot.tsx` — Kip's reaction states and Sprout.
- `src/app/academy/words.ts` — the word-builder deck (word + clue).
- `src/app/components/Crest.tsx` — the crest, wordmark lockup and Kip line art
  (all vector; `public/logo.svg` is the standalone lockup).
- `src/worker/` — a twelve-line static asset server; there is no API to call.

## Notes

The parent corner PIN is the demo value `2026`. Progress, work samples and the
printable worksheet are all local; the only network use is loading the app.
