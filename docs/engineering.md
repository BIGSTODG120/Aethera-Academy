# How Aethera Academy is built and checked

The product page is the root [README](../README.md). This is the engineering
companion: how to run the app, how the 22,897-question bank is assembled, where
the code lives, and what a deploy has to prove before it is called shipped.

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
bun run time:mission            # first-mission timing in Edge; BASE_URL, RUNS, CPU, NET (see below)
bun run time:services           # the Services demo at 4x CPU / Fast 3G (see below)
bun run check:print             # renders the printable pages to Letter PDFs (see below)
bun run replay:labs             # all 14 labs to the results screen; BASE_URL (see below)
bun run replay:review           # a review round from fresh misses; BASE_URL (see below)
bun run replay:today            # Home's daily board, its tick and two learners; BASE_URL
bun run replay:games            # the game room, one move in each game; BASE_URL (see below)
bun run replay:session          # the 20-minute block, a reload, two learners; BASE_URL (see below)
bun run replay:cta              # every call to action is one link and one Tab stop; BASE_URL (see below)
bun run replay:curriculum       # four bands, both links, ten K-2 questions in each lab; BASE_URL (see below)
bun run replay:save             # a refused write warns, saves a record file, keeps playing; BASE_URL
bun run replay:new              # /mastery and /challenge: five answers, one try, the chart; BASE_URL
bun run shots:readme            # re-takes the Home, mastery and challenge README shots (see below)
bun run time:curriculum         # throttled map timing (4x CPU, Fast 3G); built copy, no BASE_URL needed
```

The published copy at `/Aethera-Academy/` is built with `VITE_BASE=/Aethera-Academy/
bun run build`, which prefixes assets and the router basename for the GitHub Pages
sub-path; `.github/workflows/pages.yml` does that on every push to `main`. The build job also runs `verify:bank`, `audit:bank`, `audit:bands` and
`audit:k2` before it builds, and plays the curriculum map with
`scripts/replay-curriculum.py` against the built copy before the artifact is
uploaded, so a wrong count, a question in the wrong band or a map that does not
add up fails the run instead of shipping. That replay walks the four bands,
follows both links and plays a K-2 mission in every lab that opens there. Two
more replays run on the built copy: `scripts/replay-save-warning.py` makes only
the vault write fail and requires the warning, a record file and a playable
mission, and `scripts/replay-new-pages.py` lists the mastery skills, follows a
Practise link into a mission and answers all five challenge questions.

The build itself writes the `404.html` copy of the shell that deep links resolve to
(`scripts/postbuild.mjs`), and the workflow checks it is there instead of copying
it a second time. After publishing it loads the live page with
`scripts/verify-live.py` and fails the run if it does not render or does not serve
the `index-*.js` hash that build just produced.
It then plays all fourteen labs on that same page with `scripts/replay-labs.py`,
so a deploy that breaks a lab turns the run red instead of leaving the all-labs
claim silently false.
It then replays the curriculum map on that page with `scripts/replay-curriculum.py`
— the four band counts against the card headers, the totals line, the three links
and ten K-2 questions in each of the nine labs that open there — so the published
copy has to add up, not only the built copy.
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

## Screenshots

`scripts/shoot-readme.py` seeds one learner (Maya, grades 6–8, 120 answers,
106 right, 6,925 XP, six blocks and a streak), loads the built copy and writes
sixteen gallery screens: Home, mastery, challenge, review queue, mission,
answered question, the 20-minute block, progress, parent corner, certificate,
the curriculum map (which prints the bank counts), Services twice, the worksheet
at two scroll positions and Home at phone width. Every screen that prints the
bank size is in that list, so a grown bank cannot leave an old count in the
README. The
seed runs once per browser context, so missions played for the review shot stay
in the vault. Re-run it after a change to any of those pages, or the gallery
shows a build that no longer exists.

`scripts/shoot-walkthrough.py` records the README video: home, Play, a mission,
Trace, Art, Music, the block, progress, the parent corner and the certificate
at 1440×900. Playwright writes WebM; the docstring carries the ffmpeg command
that turns it into `docs/walkthrough.gif` (1000 px, 10 fps, about 6 MB).

## Mastery, the challenge and a refused save

`src/app/academy/mastery.ts` turns the answer log already in the vault into a
0–100 practice score per skill and a due date on a 1/3/7/16/35-day ladder. It
stores nothing new: `/mastery` is a view of the log, so an older vault shows the
same numbers and a hand-edited log cannot leave a stale score behind. A right
answer adds 8, a miss takes 12 off, and a miss sets the next review to tomorrow.

`src/app/academy/challenge.ts` seeds the same five questions for a date and band
and keeps each learner's round under `aethera-academy/challenge/v1`, beside the
vault like the game room. `/challenge` deals them once, shows a chart for every
learner on the device, and writes no XP, answer, session or streak.

`src/app/components/SaveWarning.tsx` appears when `persistVault()` returns false:
a full store, a private window or a locked profile. It names the risk and offers
the record-set file from `ExportAll`, the one copy that outlives the device. The
warning stays until a write succeeds.

`verify:bank` asserts the bank holds 22,897 questions — every distinct prompt
the 14 labs build — with unique prompts and ids, four options each, and the
answer always present. `tests/quests.test.ts` counts the same number from the
pools, so the published size cannot drift from the content. The script compares
the pools with the bank, not the bank with its own constant, and fails when a
prompt a lab can deal is missing: the old 20,000 cap passed a size check that
only read `BANK_SIZE`. The audit repeats that pool-to-bank check per lab, adds
supply per lab, answer-position balance and prompt-length checks, and fails on
the same mismatch.

`time:mission` needs Python 3 with Playwright (`python -m pip install playwright`,
then `python -m playwright install chromium`). With no `BASE_URL` it serves the
built copy in `dist/client` itself on a free loopback port, so run `bun run
build` first; it then loads the app in a fresh profile, clicks the Math card on
Home and reports the shell paint, the one-time bank build task and the time to
question 1. `BASE_URL` times something else instead (`bun run dev` on
`http://127.0.0.1:5173`, or the deployed build) and `RUNS` sets the number of
cold profiles: `BASE_URL=https://bigstodg120.github.io/Aethera-Academy bun run
time:mission`.

`time:services` uses the same setup and the same built copy. It times `/services`
under 4x CPU throttling and Fast 3G, in a fresh context per run, and reports the
Services heading, the demo question, the JavaScript bytes the page fetched and
the main-thread tasks. `RUNS`, `CPU` and `NET=none` change the profile.
`check:print` opens the worksheet studio and the certificate, writes each to a
PDF and checks the pages are Letter size (612 x 792 pt) and not blank. It does
not open the print dialogue, so paper output stays unchecked.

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
requires that board again, and measures the hub and all three boards at 360 px. It
exits 1 on a missing card or reply, any horizontal overflow, a console error from
the app or a failed asset request (the 404 that a deep link's own document answers
with is expected):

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
- `early.ts` — hand-banded K–2 math: sums and differences within 10, doubles,
  tens, comparing, shapes, coins, o'clock, patterns and one-step stories. The
  band rule keeps K–2 arithmetic inside ten, because the band includes
  kindergarten; sums to 20 used to be generated here and then ranked up into
  3–5 as "1 + 13", which is neither kindergarten work nor grade-4 work.
- `k2-depth.ts` — hand-written K–2 families for the labs that were thin at the
  bottom: counting on, skip counting, halves, shape corners, coin sums, number
  words, counting dots, ordering, even and odd, real-world shapes, attribute
  comparison, a missing number on a line, animal sounds and homes, senses,
  weather, seasons, sinking and floating, magnetism, light, melting and
  freezing, body coverings, how animals move, science tools, community helpers,
  the tools of a job, goods and services, days, months, town and country, then
  and now, road signs, voting, map ideas and directions, rhymes, opposites,
  beginning sounds, the alphabet, word counts, end marks, plurals, safety,
  germs, body parts, movement, first aid, sun safety, food choices, feelings,
  food groups, saving, instruments, materials and building. Every item is
  hand-banded and reads at a five-to-eight-year-old level.
- `coverage.ts` — per-lab, per-band coverage for the curriculum map: it walks a
  lab's own pool, reads each question's band from that lab's band map, and
  tallies its skill. Counts are therefore the same questions a mission can be
  dealt, and a test compares the totals against the pool. The 14 pools hold
  22,958 questions in all; the bank counts 22,897, because 61 prompts are
  written in two labs. The map prints both numbers, so a parent can add them up.
- `coverage-table.ts` — generated by `scripts/build-coverage.ts` on every build
  (the `prebuild` hook). The map reads this instead of counting, because
  counting sixteen thousand questions in the first render kept the page blank
  for 9.7 s on a throttled tablet. `tests/coverage.test.ts` compares the table
  with a fresh `coverageFor()` run, so it cannot drift from the bank.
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
- `index.ts` — de-duplicates by prompt text across labs and keeps every other
  question the labs build: 22,958 pool questions become 22,897 distinct
  prompts, because 61 prompts are written in two labs (simple interest in math
  and money, speed in math and science, coin names in math and money). The old
  round-robin cut stopped at 20,000 and silently left 2,096 math questions out
  of the bank even though missions dealt them; that cap is gone. It also drops
  arithmetic no band can hold (a single-digit plus a teen is too big for K–2
  and too small for 3–5), and it builds **one lab's pool at a time**: a first
  mission used to assemble all fourteen generators and the whole bank before
  drawing a card.

### Band ceilings

Ranking alone assigns a band by difficulty, which is not the same as belonging
in it. With a few hundred state-capital items in the bank, ranking still parks
some of them in 9–12, so high school gets grade-3 trivia and the complaint that
"every band is the same bank with bigger numbers" is exactly right.
`bank/band-rules.ts` therefore carries **ceilings**: a template may not sit above
the band it belongs to. State capitals and postal abbreviations stop at 3–5;
heart-rate and breathing arithmetic stops at 6–8; animal sounds stop at K–2.
Ceilings can only lower a band, never raise one, so they cannot put harder
content in front of a younger child.

`bun run audit:bands` now also counts **families spread over three or more
bands** — one template wearing three band labels — and lists them in
`docs/band-audit.md`. A family in all four bands fails the audit the same way a
K–2 violation does. Ten families still sit in three bands (AI patterns, music
meter, trade cut lists and a few others); the list is the debt register, and the
report prints it every run.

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

## Read aloud, technically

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
six name styles — no photos, no uploads. XP is lifetime and is never spent, so
buying something cannot lower a rank; nothing is purchased with money, timed or
randomised. Equipped items appear on Home next to the learner's name, and
resetting progress keeps what was already bought.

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

## Worksheets and the print ledger

The worksheet studio has four formats, all drawn from the live bank: practice
(ten questions, A–D bubbles, a work line, a page-2 key with explanations),
tracing (handwriting bands, one page, no key), word builder (eight clues with
letter banks and a key page) and cut-out cards (six dashed fold cards with the
answer under the flap).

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

## Game room internals

Chess enforces the full rule set (castling, en passant, four-way promotion,
check, checkmate and stalemate) and answers with a two-ply search; checkers uses
compulsory captures, maximal capture chains and kings with a five-ply search;
pool is a solo practice table with real cushions, six pockets and friction.
Nothing in the game room touches the vault: no XP, no answers, no session, so a
game can never move the mission record or the parent report. A game left mid-play
comes back where it stopped: the room keeps it in `aethera-academy/games/v1`, a
key of its own that no mission, report or export reads, filed under the active
learner so two children on one device each come back to their own board.
Removing a learner drops their board, and Restart starts a new game.

The rules engines are plain TypeScript in `src/app/games/` and carry their own
tests (including perft counts for chess), so a rules regression fails `bun test`
rather than showing up on a board.

## Learners and the local vault

Several learners share one device. Each has their own name, grade band, XP,
streak, answer log, review queue, saved game and paused block; switching happens
on Home or in Parent → Settings, and the active learner's data is what every
page shows. The store is at `aethera-academy/v5` (`learners[]`, `activeId`,
`pin`, `dailyGoal`); v4's learner list and the v3 and v2 vaults migrate on first
load, and the old keys are removed once the new vault is written.

The parent corner writes the active learner as JSON, which is the restore file,
and as CSV, which is a spreadsheet for the portfolio folder. `learnerFromRecord()`
refuses anything without the v5 marker and a named child, then runs the same
coercion a stored vault gets, so a hand-edited file cannot put a NaN score, an
unknown lab or a reward that does not exist on the report. The restore panel
sits on the Welcome screen (no PIN: a cleared device has no record to protect)
and in Parent → Settings → This device; it replaces the learner with that name
or adds the record as a new learner, and drops that learner's paused block and
saved game so neither resumes on top of a different history.

## Today's Three

Home opens with a small board for the day. It is a plan, not a score, and it
holds at most three rows:

- clear one or two cards from the review queue (one when only one is queued);
- finish one mission in the lab that needs it most;
- get one right answer in a lab that has been left alone: never opened, or
  not opened for a week;
- or, when every lab was opened this week, one right answer in the lab with the
  fewest answers this week, so the board still holds two rows.

`src/app/academy/today.ts` chooses the board from the answers, the review
count and the session log already in the vault. It is pure and deterministic:
the weakest practised lab (at least three answers, lowest accuracy, then most
attempts) gets the mission; the lab whose last answer is oldest — or that was
never opened — gets the single question, and never the same lab as the mission;
a lab the band does not open is never named. When no lab is a week away, that
second task goes to the lab with the fewest answers this week (then the one
left alone longest), and `staleReason` is `least`. `todayRows` turns that into
“One of your quietest labs this week.”, so the row never claims a week away it
did not measure. Every band opens at least nine labs, and a test holds that
each one still gets two rows when all nine were used this week. The vault stores only
`{ day, focus, stale, staleReason, reviewNeed, cleared }` per learner, so the
tasks cannot drift while a child is halfway through one.

The board rolls over on the next answer, on the next Home visit, and on a
minute tick, so a tab left open past midnight does not keep yesterday's ticks.
`cleared` rises in `recordAnswer` when a right answer removes a card from the
queue, because the queue itself only keeps what is left. A tick is read from
the record: a mission ticks when a session for that lab is logged today, and
the single-question row ticks when a right answer for that lab is logged today.

A vault written before this build loads with an empty board; a board with no
real day is dropped, an unknown lab becomes null, and the count is clamped
(0–200), so a hand-edited file cannot draw a task that was never earned. Export
and restore carry the board with the rest of the record.

Home reads `today.ts` and nothing else that is heavy: the module does not
reach `bank/index.ts`, and `tests/chunk-graph.test.ts` holds that. The entry
went from 350,204 to 352,448 bytes; the budget guard still passes.

## What loads when

Home is in the entry chunk; every other page is its own chunk, imported lazily
in `src/app/App.tsx` and fetched the first time it is opened. Two boundaries
cover the wait: one in `App` for `/welcome`, and one inside the shell around the
`Outlet`, so the header, the nav and the streak stay put while the next page
downloads. `components/PageLoading.tsx` is the fallback and only appears after
150 ms, so a cached page never flashes it; it announces itself with
`role="status"`.

The split that mattered was the question bank, which is ~390 kB and used to sit
in the entry:

- `academy/quests.ts` holds `buildQuest`, `buildFocusedQuest` and
  `buildReviewQuest` plus the bank they draw from. Pages import the builders
  from here; `curriculum.ts` keeps the subjects, ranks, bands and labels and no
  longer imports the bank at all.
- `academy/bank/target.ts` is the published `BANK_SIZE`, so a page can print
  the headline number without building the bank.
- `academy/sheet-ledger.ts` is the worksheet ledger storage. The vault clears
  that ledger on a reset; with the storage inside `sheets.ts` the store pulled
  the sheet builder (and the bank) into the entry just to remove a key.

`scripts/postbuild.mjs` walks `dist/client` for the precache list, so every page
chunk is cached on the device by the worker after load and a deep link still
opens offline. The Pages workflow hashes `assets/index-*.js` and now fails the
build if that glob matches more than one file, so the deployed-bundle check
cannot quietly compare a page chunk instead of the entry.

The split has a ceiling, because neither of the two accidents that put the bank
in the entry looked wrong at the call site. `scripts/check-entry-budget.mjs`
runs inside `bun run build` (so the Pages job cannot skip it) and fails above
400 KiB, roughly 50 KiB over the entry as it stands. On failure it walks the
static imports from `src/main.tsx`, stops at dynamic ones so a `React.lazy`
page is not mistaken for eager code, and prints each chain that reaches
`academy/bank/index.ts`, marking the edge to cut — the deepest module on the
chain that a shell module imports directly. The sheet-ledger regression is
exactly what it names: `store.tsx -> ./sheets -> ./quests -> ./bank`. Importing
`bank/core` for a shuffle or `bank/target` for the published size is fine and
is never reported; only the module that assembles the bank is.

`tests/entry-budget.test.ts` holds that explanation to the app. It copies the
real `src` and `index.html` into a temp folder, adds a fake entry chunk of the
size the test needs, and appends the old `import './sheets'` to `store.tsx`, so
the guard runs its real code path against the real graph: the test fails if the
chain, the numbers or the marked edge change, and it also checks the clean copy
still passes.

The Services page carries the try-a-question demo, and that demo used to call
`buildQuest`, so opening `/services` fetched `quests.ts` and with it the 390 kB
bank before the page could paint. It now reads `academy/sample-questions.ts`: 36
real math questions per band, drawn from the same pool a mission uses by
`scripts/build-samples.ts` in the prebuild, with a fixed seed so a rebuild writes
the same file. Two tests protect it. `tests/sample-questions.test.ts` fails if a
sample is not a real pool question, or if the table and a rebuild disagree;
`tests/chunk-graph.test.ts` walks the same eager imports the guard walks and
fails if Services or the demo can reach `academy/bank/index.ts` again.

Measured with `bun run time:services` (Edge, headless, 4x CPU and Fast 3G, three
cold runs against the local build): the demo went from 4,871 ms to 4,289 ms, the
JavaScript the page fetched from 819 kB to 456 kB, and main-thread long tasks
from 8 to 5. The Services chunk itself grew from 20,034 to 44,094 bytes, because
it now carries the sample table instead of importing the 390 kB chunk.

## Where things are

- `src/app/academy/` — curriculum (subjects, ranks, grade bands), the bank,
  coverage (lab × band × skill counts for the map), and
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
- `src/app/academy/projects.ts` — the Learn & Build library, 36 household-only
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
  share, `import-graph.mjs` (the eager import walk the guard and the chunk test
  share), `check-entry-budget.mjs` (the entry chunk's ceiling and the import
  chain to the bank when it is broken), `build-samples.ts` (the demo's sample
  table), `time-services.py` and `check-print.py`, `check-trace-add.py` and
  `postbuild.mjs` (which also stamps the offline worker with its build id and
  the list of files to keep).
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

The full record of what was built, what was measured and what remains unchecked
is in a working note, `Aethera-Implemented-Features.txt`. That note is kept off
this repository, like the product brief; it is not part of the app or its docs.
