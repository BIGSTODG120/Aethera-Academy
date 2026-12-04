# AETHERA ACADEMY

**The academy that refuses the login screen.**

20,000 questions. 14 labs. Zero accounts. Zero ads. Zero uploads.

A free K–12 academy that runs in the browser, keeps the work on the device, and prints the page in front of you. No permission slip. No cloud profile. No "upgrade to keep learning."

**[Open Aethera Academy →](https://bigstodg120.github.io/Aethera-Academy/)**

## Read this first

Most learning software asks for an account before it teaches. Aethera asks for a name and a grade band. That is the whole onboarding.

The answer log, the streak, the artwork, the traced page, the parent report — all of it stays here. The app loads once. After that, it works without a network.

## No.

No login.
No ads.
No uploads.
No account database.
No subscription for the next lesson.
No public leaderboard.
No dashboard that tells a parent nothing.

## The work

A question is not a worksheet. It is a decision.

Every question gets four options and a worked explanation. A ten-question mission records the answer and when it was given, and shows the worked reasoning. Kip Coach stays on the device and walks the child through a hint ladder, a similar question and a next step.

Then the work leaves the screen: tracing letters, digits and numbers to 100; a real paint surface; a music room; 36 household-material builds; a 20-minute block; a printable worksheet; a one-page certificate.

## What is inside

- **14 labs:** Math, Reading & Language, Science, Social Studies, Health & Body, Money & Ownership, Cyber Defense, AI Logic, Communication & Debate, Music, Engineering & Making, Trades & Repair, Construction & Site, Logistics & Trade.
- **20,000 questions**, banded K–2 through 9–12.
- **Missions and momentum:** ten-question missions, XP, streaks, ranks, the Field Kit.
- **Cross-lab review queue:** every wrong answer from any lab lands in one queue on Home. A ten-card round works through them, mixed across the labs they came from, and a right answer clears its card.
- **Kip Coach:** an on-device tutor, not a cloud model.
- **Read aloud:** four narrators — Kip, Sprout, Nova and Bramble — read every question, option and reason with the device's own voices. The voice picker lists every voice installed on the device, natural ones first; `docs/voice-guide.md` shows how to add more for free, without the generic defaults.
- **The studios:** Trace, Art, Music, Learn & Build projects, the 20-minute Session.
- **The game room:** chess and checkers against Kip, plus a solo practice pool table — offline, untimed, no XP, and a game in progress kept on the device.
- **The print stack:** practice sheets, tracing, word builder, cut-out cards, certificates, the portfolio report.
- **The family corner:** local profiles, a PIN, work samples, a printable report.
- **Optional background music:** two looped tracks that ship with the build, off until a grown-up turns them on in the parent corner, with their own volume. Sources and licences are in `docs/music-credits.md`.

## Watch the walkthrough

A minute across the whole academy: home, the labs, Trace, Art, Music, Learn &
Build, the 20-minute session, progress, the parent corner and a one-page
certificate.

![Aethera Academy walkthrough](docs/walkthrough.gif)

## The proof wall

The work is the argument. Real screens, real print, no mockups.

| Home | Services |
| --- | --- |
| ![Home](docs/screenshots/home.png) | ![Services](docs/screenshots/services.png) |

| A real question, answered | A ten-question mission |
| --- | --- |
| ![A real question from the bank, marked and explained](docs/screenshots/question.png) | ![Quest](docs/screenshots/quest.png) |

| Progress ledger | Parent corner |
| --- | --- |
| ![Progress](docs/screenshots/progress.png) | ![Parent corner](docs/screenshots/parent.png) |

| Kip Coach | On a phone |
| --- | --- |
| ![Kip Coach session](docs/screenshots/coach.png) | ![Phone](docs/screenshots/mobile-home.png) |

### The showcase

The labs, the studios, the plans and the family corner, captured from the
running app.

| Core and practical skills | The 20-minute learning block |
| --- | --- |
| ![Core and practical skills](docs/screenshots/core-skills.png) | ![The 20-minute learning block](docs/screenshots/session-block.png) |

| Trace Lab | Art Studio |
| --- | --- |
| ![Trace Lab](docs/screenshots/trace-lab.png) | ![Art Studio](docs/screenshots/art-studio.png) |

| Music Lab | Learn & Build |
| --- | --- |
| ![Music Lab](docs/screenshots/music-lab.png) | ![Learn & Build](docs/screenshots/learn-build.png) |

| Project Spotlight | Learning missions |
| --- | --- |
| ![Project Spotlight](docs/screenshots/project-spotlight.png) | ![Learning missions](docs/screenshots/missions.png) |

| Practice and print | Grade plans |
| --- | --- |
| ![Practice and print](docs/screenshots/practice-print.png) | ![Grade plans](docs/screenshots/grade-plans.png) |

| One academy |
| --- |
| ![One academy](docs/screenshots/one-academy.png) |

## Take it

No app store. No account. No sign-up.

**[Open the academy →](https://bigstodg120.github.io/Aethera-Academy/)**

- **Browser** — the link above, on any phone, tablet or laptop.
- **Download** — `Code → Download ZIP`, unzip, then run the commands below.
- **Clone** — `git clone https://github.com/BIGSTODG120/Aethera-Academy.git`.
- **Your own host** — `bun run build`, then serve `dist/client` from any static host, CDN, or Cloudflare Worker.
- **Offline** — the built copy is an installable app: one online visit, then the service worker keeps the
  shell, the fonts and every asset on the device. It opens, runs a mission and shows its print pages with
  the network off, and *Add to Home Screen* puts it on a tablet like any other app. Progress stays on the device.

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
bun run time:mission            # first-mission timing in Edge; BASE_URL, RUNS (see below)
bun run replay:labs             # all 14 labs to the results screen; BASE_URL (see below)
bun run replay:review           # a review round from fresh misses; BASE_URL (see below)
bun run replay:games            # the game room, one move in each game; BASE_URL (see below)
bun run replay:session          # the 20-minute block, a reload, two learners; BASE_URL (see below)
bun run replay:cta              # every call to action is one link and one Tab stop; BASE_URL (see below)
```

The published copy at `/Aethera-Academy/` is built with `VITE_BASE=/Aethera-Academy/
bun run build`, which prefixes assets and the router basename for the GitHub Pages
sub-path; `.github/workflows/pages.yml` does that on every push to `main`. The
build itself writes the `404.html` copy of the shell that deep links resolve to
(`scripts/postbuild.mjs`), and the workflow checks it is there instead of copying
it a second time. After publishing it loads the live page with
`scripts/verify-live.py` and fails the run if it does not render or does not serve
the `index-*.js` hash that build just produced.
It then plays all fourteen labs on that same page with `scripts/replay-labs.py`,
so a deploy that breaks a lab turns the run red instead of leaving the all-labs
claim silently false.
It then plays a review round built from fresh misses with `scripts/replay-review.py`,
so a deploy that breaks `/review` turns the run red the same way.
It then plays the game room with `scripts/replay-games.py` — the hub, one move in
each game, the resume after leaving and after a reload, and the 360 px fit — so a
deploy that breaks `/games` turns the run red too.
It then replays the 20-minute block with `scripts/replay-session.py` — the reload,
the per-learner saves and the close's minutes — and walks every call to action on
the Play and Services pages with `scripts/replay-cta.py`, so a deploy that loses
either turns the run red as well.
The review, game-room and 20-minute-block steps are skipped when the checked-out
source no longer ships the page and its route, so a revert of any of them does not
leave every later deploy red.

`verify:bank` asserts the bank is exactly 20,000 questions with 20,000 unique
prompts and ids, four options each, and the answer always present. The audit adds
supply per lab, answer-position balance and prompt-length checks.

`time:mission` needs Python 3 with Playwright (`python -m pip install playwright`,
then `python -m playwright install chromium`). With no `BASE_URL` it serves the
built copy in `dist/client` itself on a free loopback port, so run `bun run
build` first; it then loads the app in a fresh profile, clicks the Math card on
Home and reports the shell paint, the one-time bank build task and the time to
question 1. `BASE_URL` times something else instead (`bun run dev` on
`http://127.0.0.1:5173`, or the deployed build) and `RUNS` sets the number of
cold profiles: `BASE_URL=https://bigstodg120.github.io/Aethera-Academy bun run
time:mission`.

`replay:labs` takes the same options — with no `BASE_URL` it serves the
built `dist/client` copy itself, and `BASE_URL` points it at the dev server or
the deployed build — and plays all fourteen labs at the 9–12 band, ten answers
each, checking that every lab reaches its results screen and that the run logs
no console or page error. Against the deployed copy it reports `played: 14 / 14`
and exits 1 on any lab that fails:

```sh
BASE_URL=https://bigstodg120.github.io/Aethera-Academy bun run replay:labs
```

`replay:review` takes the same options. It plays Math and Reading on a fresh
profile so the misses are real, opens the queue card on Home, answers every card
with the answer its lab round revealed, and requires each card to clear and the
results screen, the vault and Home to agree; it waits out a publish that still
serves the previous shell, and exits 1 if the queue or the round is broken:

```sh
BASE_URL=https://bigstodg120.github.io/Aethera-Academy bun run replay:review
```

`replay:games` takes the same options. It opens the hub and every game as a direct
link, so the `404.html` fallback is part of the run, plays e2–e4 in chess and a red
man in checkers, waits for Kip to answer each, drags one pool shot, leaves each
game and comes back to require the same board, reloads the chess page and
requires that board again, and measures the hub and all three boards at 360 px. It exits 1 on a missing card or reply, any
horizontal overflow, a console error from the app or a failed asset request (the
404 that a deep link's own document answers with is expected):

```sh
BASE_URL=https://bigstodg120.github.io/Aethera-Academy bun run replay:games
```

`replay:session` takes the same options. It starts a block, reloads mid-block and
requires the same deck and card, switches the active learner to a second one and
back to prove each child keeps their own block, then seeds a learner already at
the close, taps a feeling and requires the close's seconds and all four blocks in
the record:

```sh
BASE_URL=https://bigstodg120.github.io/Aethera-Academy bun run replay:session
```

`replay:cta` walks every page the Play and Services tabs lead to and requires no
button inside a link on any of them, then proves on Play that the primary call to
action is reached by one Tab press as a link, opens on Enter, and kept the height
the button used to have; the three busiest pages must still fit 360 px:

```sh
BASE_URL=https://bigstodg120.github.io/Aethera-Academy bun run replay:cta
```

## The question bank

`src/app/academy/bank/` builds the bank deterministically from enumerable
templates, so every device generates the identical set:

- `math.ts` — arithmetic, fractions, decimals, percentages, geometry, rates,
  averages, interest, order of operations, place value, parity.
- `early.ts` — hand-banded K–2 math: sums and differences to 20, doubles, tens,
  comparing, shapes, coins, o'clock, patterns and one-step stories.
- `advanced.ts` — hand-banded 9–12 math: linear equations, slope, functions,
  exponent laws, systems, quadratics, probability, statistics and growth.
- `reading.ts` — 143-word vocabulary bank in five question shapes, plurals,
  idioms, homophones, subject–verb agreement, capitalisation, punctuation,
  spelling, figurative language, comprehension and inference.
- `reading-advanced.ts` — tier-3 vocabulary and tone questions for 9–12.
- `reading-extra.ts` — hand-banded K–2 word play (rhymes, sounds, opposites,
  plurals, end marks) plus more 6–8 and 9–12 vocabulary.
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
- `cyber-extra.ts` — hand-banded cyber safety for grades 3–5, 6–8 and 9–12:
  passwords, sign-ins, phishing, privacy, backups, access and incident response.
- `trades.ts` — board cuts, paint coverage, cable clips, pipe conversion, tile
  counts, lumber and labour costs, trim, tool/safety/fastener/material facts.
- `debate.ts` — claims and evidence, fallacies, speech structure, listening,
  negotiation, tone, speaking pace and real conversation scenarios.
- `debate-extra.ts` — hand-banded turn-taking and group talk for K–2 and 3–5,
  argument structure for 6–8, and cross-examination and rhetoric for 9–12.
- `music.ts` — beat counting, note and rest values, instrument families,
  dynamics, tempo and rhythm word problems.
- `extras.ts` / `extras2.ts` — the expansion wave. Numeric families for the
  existing labs, plus `constructionExtras()` and `logisticsExtras()`: concrete,
  framing, drawings, inspections and site safety; pallets, routes, lead times,
  freight cost and customs. Random families use a seeded PRNG; the second wave
  derives every parameter from the item index so each combination is used once
  and supply is predictable.
- `index.ts` — de-duplicates by prompt text, round-robins the subjects and
  trims to exactly 20,000.

## Missions and standards

Each quest is a **ten-question mission** with a worked explanation after every
answer, a timed session record and a rank-up on XP. The default standard set is
the **US national baseline** (CCSS + NGSS + CSTA); every one of the 50 states
plus DC can be selected in onboarding or in Parent → Settings, and each
question shows the grade band and framework it is mapped to. No per-question
standard codes are claimed.

## Diagnosis and trouble spots

`/progress` ranks the weakest skills from the answer log on this device: a
trouble-spot list with the skill, the lab, the framework label and the score, then
a one-screen plan that links straight to a ten-question mission dealt from the
weakest skill. Reading, adding, fractions and every other skill come from the
question's own bank family, so the diagnosis names a real part of the bank rather
than a guessed standard code. Nothing is uploaded, and the plan is computed only
from answers already logged here.

## Kip Coach

`/coach` is a real tutoring session on the device, not a language model. It
greets the learner by name and grade band, shows one question at a time with
four options, checks the answer, and responds in conversation: empathy when a
child is frustrated, a three-step hint ladder that names the mistake behind the
option the child actually chose (the answer stays blanked until they ask), the
full worked reasoning, a similar question, a what-next recommendation, and
answer checking for typed responses. It names its own limit the way a teacher
would - it stays inside the academy, says so, and never invents a source.
Nothing is uploaded; a child can arrive from any quest through the "Ask Kip"
strip and the subject carries over.

## Read aloud

Four narrators can read the academy to a child who cannot read it yet.

- **Every question surface has a listen button:** missions, the 20-minute
  block, Kip Coach, flashcards, and the public try-a-question demo.
- **Four narrators.** Kip is warm and steady, Sprout is slower and higher for
  the newest readers, Nova is bright and quick, and Bramble is low and
  storybook-slow. Each one claims a different installed voice, so they do not
  all come out as one voice with a different speed. The parent corner picks
  between them, tests the voice and can pin one specific device voice.
- **The whole item, not just the stem.** The options are read with their
  numbers or letters, and after an answer the reason is read too, so a child
  who cannot decode the explanation still hears why.
- **A word lights up as it is spoken**, driven by the speech engine's own
  boundary events rather than a guessed timer. Browsers that report no
  boundaries simply show no highlight.
- **Pace follows the band:** K-2 is read at 0.8x the base pace, 3-5 at 0.88x,
  6-8 at 0.95x and 9-12 at 1.0x, with Slow, Steady and Quick on top.
- **Auto-read is off until asked for.** Turn it on from Home or Parent →
  Settings and every new question, its options and its reason are spoken.
  The choice is per device, stored in the same local vault as the sound
  setting.
- **Nothing is recorded or uploaded.** The browser's installed voices speak;
  there is no microphone permission, no audio file, no cloud voice and no key.
  Browsers without speech voices hide the button, and the settings say why.

Long prompts are chunked under 220 characters and queued, so a long question
is not cut off, and a new question cancels the previous read instead of talking
over it. The text is the bank's own prompt, option and explanation; the voice
adds no words.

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

Labs open at a grade: math, reading, science, social studies, health, money,
debate, music and engineering open from K-2; cyber opens at grade 4, AI at 5,
and trades, construction and logistics at grade 6. Home and the quest page say
so plainly instead of handing a five-year-old compound interest.

`bun run scripts/band-report.ts` prints the per-band supply matrix and sample
questions for inspection.

## Grade plan and certificate

`/plan` builds a twelve-week scope and sequence for the active grade band: three
phases (Explore, Build, Prove), two labs a week, a mission count and a check that
closes the week. It prints as a one-page plan.

`/certificate` prints a Letter-size record of work: learner name, grade band,
rank, work sampled for up to five labs, streak and three signature lines. It states plainly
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
- Print at Actual Size / 100%, economy mode off. Page 1 fits inside Letter's
  10 in printable height, and `break-after: page` starts the answer key on
  page 2.

## Game room

`/games` sits beside the Play lab and is the one place in the academy with no
questions: chess and checkers against Kip, plus a pool table to clear on your
own. Chess enforces the full rule set (castling, en passant, four-way promotion,
check, checkmate and stalemate) and answers with a two-ply search; checkers uses
compulsory captures, maximal capture chains and kings with a five-ply search;
pool is a solo practice table with real cushions, six pockets and friction.
Nothing in the game room touches the vault: no XP, no answers, no session, so a
game can never move the mission record or the parent report. A game left mid-play
comes back where it stopped: the room keeps it in `aethera-academy/games/v1`, a key
of its own that no mission, report or export reads, filed under the active learner so
two children on one device each come back to their own board. Removing a learner
drops their board, and Restart starts a new game.
The rules engines are plain TypeScript in `src/app/games/` and carry their own
tests (including perft counts for chess), so a rules regression fails `bun test`
rather than showing up on a board. The browser claims above — including the resume after leaving and after a full
reload — are re-run by `bun run replay:games`.

## Services

`/services` is the single tab for everything included, grouped into Learn,
Practice, Track and Family & tutors — missions, the standards map, flashcards,
the word builder, the worksheet studio, the portfolio record, mastery bands, the
printable report, tutoring sessions, privacy and the free-forever promise. The
page also answers a real question from the bank, band pills included, so a
visitor can try the questions before making a profile, and closes with a
brand-free "why families switch" comparison of what a paid drill tool meters
against what stays free here.

Navigation is Home · Play · Awards · Services · Progress · Parent, the logo always
returns to the app home, and the footer links to the marketing page
(`/welcome`), which is also what a device without a profile lands on first.

## Learners and the parent corner

Several learners share one device. Each has their own name, grade band, XP,
streak, answer log and report; switching happens on Home or in Parent → Settings,
and the active learner's data is what every page shows. The store is at
`aethera-academy/v5` (`learners[]`, `activeId`, `pin`, `dailyGoal`); v4's
learner list and the v3 and v2 vaults migrate on first load.

Behind a 4-digit PIN (default 2026, changeable): week at a glance, today's
mission goal, focus-next recommendation, mastery table per lab, labs covered,
missed questions, the full work-sample log with lab/result filters,
quest time-on-task, CSV and JSON export, a printable portfolio report, learner
management, profile and standard editing, PIN change, and reset/delete controls.

## Where things are

- `src/app/academy/` — curriculum (subjects, ranks, grade bands), the bank, and
  the local-first progress store.
- `src/app/pages/` — Welcome, Home, Quest, Review (the cross-lab queue),
  Progress, Play, Flashcards, Builder, Parent, Worksheet, Coach, Rewards, Plan,
  Certificate, Trace, Art, Music, Projects, Session (the 20-minute block),
  Services and Games (the game room).
- `src/app/academy/bank/band-rules.ts` — the grade-band rules the bank and the
  audit share; a question that breaks its band's rules is lifted a band, never
  lowered.
- `src/app/academy/voice.ts` — the read-aloud helpers (speech text,
  narrator tone, chunking, option scripts) and their tests; the speech engine
  is `src/app/components/VoiceProvider.tsx`.
- `src/app/games/` — the three game-room rules engines (chess, checkers,
  pool physics) and their board components; no DOM or storage in the engines.
- `src/app/academy/projects.ts` — the Learn &amp; Build library, 36 household-only
  projects across four grade bands.
- `docs/build-plan.md` — the ranked expansion plan. Its first three items
  (the CI gate, jobs K and A) have shipped; the remaining jobs, the verified
  counts, the A–K value/cost ranking and a ready prompt are still there.
- `scripts/` — `audit-bank.ts`, `verify-bank.ts`, `band-report.ts`, the
  `time-first-mission.py` timing harness, `replay-labs.py` (all fourteen labs to
  the results screen), `replay-review.py` (a review round from fresh misses),
  `replay-games.py` (the game room's moves, a reload resume and its 360 px fit),
  `replay-session.py` (the 20-minute block's reload and per-learner saves),
  `replay-cta.py` (one link, one Tab stop, per call to action),
  `verify-live.py` (the post-deploy check), the
  `academy_vault.py` seed and `built_copy.py` local server the browser scripts
  share, `check-trace-add.py` and `postbuild.mjs` (which also stamps the offline
  worker with its build id and the list of files to keep).
- `public/manifest.webmanifest`, `public/icon-192.png`, `public/icon-512.png`,
  `public/icon-maskable-512.png` — the install metadata and icons.
- `src/app/academy/music.ts` — the background tracks, their credits and licences, and the stored music preference; the player is `src/app/components/MusicProvider.tsx`.
- `docs/voice-guide.md` — how to install more female and male voices on Windows, Mac, iPhone and Android, and which of them this app can actually see.
- `public/sw.js` — the offline worker, registered from `src/main.tsx` only in a
  built copy: page loads go to the network first, hashed assets come from the
  cache, and nothing but a GET is ever touched.
- `src/app/components/KipMascot.tsx` — Kip's reaction states and Sprout.
- `src/app/academy/words.ts` — the word-builder deck (word + clue).
- `src/app/components/Crest.tsx` — the crest, wordmark lockup and Kip line art
  (all vector; `public/logo.svg` is the standalone lockup).
- `src/worker/` — a thirteen-line static asset server; there is no API to call.

## Notes

The parent corner PIN is the demo value `2026`. Progress, work samples and the
printable worksheet are all local; the only network use is loading the app.
