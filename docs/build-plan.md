# Aethera Academy — Build Plan

The next feature plan, from the competitor pass of 2026-12-09, is
`docs/next-features.md`. This file stays the ranked list of older work.

A ranked, self-contained expansion plan for this repo. Written against commit
`e2eec6a` on `main`. Ranking is value ÷ cost: what most improves the thing
this repo actually is (a free K–12 practice bank plus print studio) for the least
work.

Start with **#1 (CI gate)**. Everything else lands on a repo whose tests never
gate a deploy.

## Repo snapshot (verified 2026-12-04)

- **14 labs**: math, reading, science, social, health, money, cyber, ai, debate,
  music, engineering, trades, construction, logistics.
- **22,455 questions** across **4 grade bands** (K-2, 3-5, 6-8, 9-12),
  **4 print formats**, **22 routes**, **16 test files**, **13 package scripts**.
- Commands: `bun run dev`, `build`, `typecheck`, `test`, `verify:bank`,
  `audit:bank`, `audit:bands`, plus `check:trace`.
- Current state: `bun run verify:bank` prints **BANK OK**; `bun run audit:bands`
  reports **0 violations, 0 thin pools** (its floor is 40 per lab per band).
- Print layout: Letter, 0.5 in margin, 0.75 in binding edge, 10 pt stems /
  8.5 pt options, `break-after: page` before the key. Measured: the tallest
  practice sheet is **9.28 in** (cyber), so page 1 fits the 10 in bound today.
- Hard constraints from the README: **no accounts, no server, no tracking**;
  on-device only; vector print art; every README claim must stay true.

## Pool sizes today (`audit:bands`)

`subject: K-2 / 3-5 / 6-8 / 9-12`

| Lab | K-2 | 3-5 | 6-8 | 9-12 |
|---|---|---|---|---|
| math | 252 | 2743 | 1743 | 1139 |
| reading | 250 | 1078 | 214 | 208 |
| science | 189 | 1634 | 911 | 932 |
| social | 180 | 370 | **183** | 153 |
| health | 50 | 391 | 318 | 123 |
| money | 172 | 1145 | 662 | 661 |
| cyber | – | 252 | 200 | 200 |
| ai | – | 352 | 176 | 176 |
| debate | 201 | 222 | 200 | 233 |
| music | 170 | 211 | 285 | 234 |
| engineering | 182 | 488 | 335 | 331 |
| trades | – | 277 | 138 | 138 |
| construction | – | 452 | 298 | 250 |
| logistics | – | 377 | 188 | 188 |

Dashes are labs that do not open at K-2 by design (`grades: 4-12`/`5-12`/
`6-12`). Reading, cyber and debate clear the 200 floor in every band they open.
The five K-2 cells named as the next content job—math, science, money,
engineering and social—now hold 252, 189, 172, 182 and 180. Science and social
are a few short of 200 and money 28 short; everything else in a band the lab
opens is at or above the floor except social 6-8 (183) and health 9-12 (123).

## Ranked expansions

### 1. Gate deploys on typecheck + tests (CI) ✓ done

**Why:** the Pages workflow used to run `bun install --frozen-lockfile` then
`bun run build` and deploy straight to `main`. Neither `bun run typecheck` nor
`bun test ./tests` ran anywhere in CI, so a type error or a broken bank rule
shipped silently.

**Scope:** steps in `.github/workflows/pages.yml` before the build, plus the
count and map checks. No new dependency.

**Done.** The build job runs `bun run typecheck` and `bun test ./tests`, then
`bun run verify:bank` and `bun run audit:bank`: a bank that is not 22,455,
repeats a prompt or id, loses an answer option or falls below supply fails there.
After the build it plays the curriculum map with
`python scripts/replay-curriculum.py` against the built copy, so a band tile
that differs from its cards, a totals line that does not reconcile with 22,530
and 22,455, or a K-2 prompt outside the band rules fails before the artifact is
uploaded.

**Verify:** `bun run typecheck && bun test ./tests && bun run verify:bank &&
bun run audit:bank && python scripts/replay-curriculum.py`.

### 2. Fill the thin upper-band pools ✓ done

**Why:** repeats are the most visible failure of a practice product: a 6–8 learner
in reading had 96 questions, a 9–12 learner in cyber had 48, and debate was 41–65
at every band. A single 10-question mission in reading 6–8 consumed 10% of the
bank.

**Scope:** add questions to the thinnest cells first: reading 6-8 (96) and 9-12
(128), cyber 9-12 (48), debate all four (41/65/53/51), social K-2/6-8/9-12, math
K-2, science K-2. Each lab's questions live in `src/app/academy/bank/*.ts`;
hand-set `band` only when the difficulty ranker would place a question wrongly.

**Done for reading, cyber and debate.** Every band those three labs open now
holds ≥200 questions (reading 220/1078/214/208, cyber –/252/200/200, debate
201/222/200/233). The new sets are `bank/reading-extra.ts`, `bank/cyber-extra.ts`
and `bank/debate-extra.ts`, all hand-banded: a 200-question pool split by
quartile still put a breach-response question in front of a ten-year-old. The
1,405 new questions are funded by shrinking the over-full 3-5 math drills
(`mul` 551→126, `area`/`perim` untouched, `fradd` 220→84, `order` 169→81, and
so on): math falls from 5,305 to 3,882 while every math cell outside K-2 stays
above 1,100. `tests/bands.test.ts` now asserts the 200 floor for these three labs
alongside the existing 40-question safety floor.

**Done when:** every cell a lab opens at holds **≥ 200** questions,
`bun run audit:bands` still reports 0 violations, and `bun run verify:bank`
still prints `BANK OK`.

**Verify:** `bun run audit:bands`, `bun run verify:bank`, `bun test ./tests` (the
bank walk must stay green).

**Guardrails:** no duplicate prompt text per lab, four options with one answer,
non-empty explanation, keep hand-set bands inside the rules in
`bank/band-rules.ts`.

**Closed this pass:** the K-2 bands of math, science, money, engineering and
social, which were the thinnest content in the app. Math went 151 → 252,
science 58 → 189, money 44 → 172, engineering 43 → 182 and social 41 → 180, all
hand-written for a five-to-eight-year-old in five separate draft files
(`bank/k2-*-more.ts`), each checked against the K-2 band rules before it joined
the bank.

**Still open:** science and social K-2 (189, 180), money K-2 (172), social 6-8
(183) and health 9-12 (123) are below the 200 floor.

### 3. Offline / installable PWA ✓ done

**Why:** the pitch is on-device, no accounts, no tracking, yet the app needs the
network on every launch: no manifest, no service worker. A kid on a school tablet
or a bus loses it. This is the most distinctive missing feature and fits the
stated philosophy exactly.

**Scope:** `public/manifest.webmanifest` (name, icons from `logo.svg` plus a
192/512 icon set, `display: standalone`, `theme_color: #f6f2e7`), a small precache
service worker for the app shell plus `dist/client` assets, registration in
`src/main.tsx`, and a manifest `<link>` in `index.html` (which already sets
`theme-color`).

**Done when:** after one online visit, the app loads, runs a mission and prints a
sheet with the network off; Lighthouse reports "installable"; the service worker
never caches non-GET traffic (there is none today, keep it that way).

**Verify:** build, serve `dist/client` over `vite preview`, load once, switch
DevTools offline, reload, run one quest.

**Guardrails:** no new runtime dependency (`vite-plugin-pwa` is optional but is a
dev dependency; a hand-rolled ~40-line worker avoids it), never cache stale HTML
for the SPA fallback, bump the cache version on deploy.

**Done.** No dependency was added. `public/manifest.webmanifest` is
`display: standalone` on `#f6f2e7` with relative `start_url`/`scope` and three
PNG icons (192, 512, maskable 512) drawn from the favicon's mark;
`public/sw.js` precaches the shell plus every built asset, goes to the network
first on a page load so a deploy lands at once, serves hashed assets from the
cache, and returns early for anything that is not a GET or is not same-origin.
`src/main.tsx` registers it under `import.meta.env.BASE_URL` and only in a
build, so the dev server never serves its own modules from a cache.
`scripts/postbuild.mjs` stamps a hash of the build and the full file list into
the worker, so each deploy activates a new cache and deletes the old one.
Verified with `VITE_BASE=/Aethera-Academy/ bun run build` served as GitHub Pages
serves it: the precache list carries the sub-path, the worker activates at
scope `/Aethera-Academy/`, and with the server stopped a reload, a deep link to
`/quest/math` and a scored question all still worked. Lighthouse was not run.

### 4. Test the sheet ledger (`tests/sheets.test.ts`)

**Why:** the README promises "Sheets never repeat" — `src/app/academy/sheets.ts`
keeps an `aethera-academy/sheets/v1` ledger in `localStorage` that excludes
already-printed question ids — and it is the only promise no test covers (`tests/`
has audio, bands, decks, glyphs, quests, rewards, session).

**Scope:** a bun test with a fake `localStorage`: printing excludes ids, a lab
exhausts before any repeat, word-builder lists behave the same, and the version key
is read and written.

**Done when:** the test fails if the exclusion or the reset is removed.

**Verify:** `bun test ./tests/sheets.test.ts`.

### 5. Route-level error boundary ✓ done

**Why:** one throw inside a page (a bad bank question, a null profile field)
white-screens the whole app with no way back; the only `onerror` in the repo is an
image loader in `canvas.ts`.

**Scope:** one `ErrorBoundary` component around the routed view in the app shell,
with "Reload" and "Home" and a plain message; no Sentry, no network.

**Done when:** a route that throws renders the fallback while the nav and Home still
work.

**Verify:** temporarily throw in a page component, load it, remove the throw.

**Done.** `src/app/components/ErrorBoundary.tsx`, wrapped around the routed view
inside `Shell`, so the header, the nav and the way home survive. It names the
error, offers Reload and Home, and reports nothing anywhere. Verified by making
`/services` throw: the fallback rendered with the nav intact, then the throw was
removed and the page rendered again.

### 6. Print-layout guard (page 1 ≤ 10 in)

**Why:** the README says "Page 1 fits inside Letter's 10 in printable height",
measured at 9.28 in worst case, and nothing in the repo measures it. New questions
with long prompts could silently falsify it.

**Scope:** `scripts/check-print.ts` (Playwright) boots the built app, applies the
`@media print` rules plus a 720 px sheet with 24 px binding padding, and asserts
`.page-1` height ≤ 960 px for every lab × every format. Run it **nightly or on
demand**, not on every push: Playwright plus Chromium is a real dependency and CI
cost.

**Done when:** the script exits non-zero if any lab/format exceeds 960 px.

**Guardrails:** add Playwright only as a dev dependency; keep the check out of the
deploy job unless the CI minutes are accepted; do not weaken the README claim to
make it pass.

### 7. Accessibility and keyboard polish ✓ done

**Why:** parts already exist: `aria-live="polite"` in `TryQuestion`, `Coach`,
`Session`, `Trace`; `prefers-reduced-motion` in `styles.css` and `Services.tsx`;
Enter handlers in `Builder`, `Flashcards`, `Music`, `Quest`. Missing: a skip link,
`aria-current` on the nav, focus-visible styling, and consistent 1–4 answer keys
across the question surfaces.

**Scope:** skip-to-content link in `Shell.tsx`, `aria-current="page"` on active nav
items, one `focus-visible` ring style, and keyboard answer selection on
Quest/Session/TryQuestion.

**Done when:** every question surface is answerable with the keyboard alone and the
nav announces the current page.

**Done.** `Shell` has a "Skip to content" link that appears on keyboard focus and
`main` has `id="main"`. Active nav items already carried `aria-current="page"`
from the router, confirmed in the browser. `focus-visible` was already styled in
`styles.css`. The 20-minute block and the public try-a-question demo now answer
to 1–4 and Enter like a mission, so every question surface is keyboard-playable.
Header navigation moved to `lg` with the phone bar carrying everything below it,
which also removed the 640–890 px overflow measured on every route.

### 8. Search across standards and labs ✓ done

**Why:** `/services` holds the standards map for teachers; there is no way to
search "which lab covers this standard" or find a question by keyword.

**Scope:** a client-side filter over the existing standard/lab data; no index
service.

**Done when:** typing a standard code or a lab name narrows the map instantly.

**Done.** `/services` has a labelled search field that narrows the coverage cards,
the lab list and the state/framework list as the user types, with a live result
count, a Clear button and a "Nothing matches" panel. The matcher is
`src/app/academy/search.ts` (pure, every token must appear); `tests/search.test.ts`
covers a name, a state, case, extra spaces, an empty query, a nonsense query and
no mutation. Code was the plan's example, but the repo has no per-question standard
codes on purpose, so the page says frameworks are names and the search matches
names, labs and services.

### 9. Session and plan customization

**Why:** session length is fixed at 20 minutes (`SESSION_TOTAL_SECONDS = 1200`,
4 blocks) and the plan is a fixed 12 weeks with 2 labs per week. Teachers and
parents will want 10/20/30-minute sessions and a 6/12-week plan.

**Scope:** constants read from learner settings with today's values as defaults; no
new backend.

**Done when:** the existing defaults reproduce today's behaviour exactly, and the
choice persists in the v5 store.

### 10. Documentation hygiene for generated files

**Why:** `docs/band-audit.md` is generated by `bun run audit:bands` but is
committed, so every run dirties the tree. Readers cannot tell whether it is a
snapshot or a build artifact.

**Scope:** either generate it in CI only, or label it "generated — do not edit" in
the file and the README, with the refresh command beside it.

**Done when:** a fresh clone plus `audit:bands` either produces no diff or the diff
is expected.

## Jobs worth copying (from the app comparison)

A comparison of the strongest kids' apps. There is no single best kids' app;
the leaders each own a different job. Reproduced below, then mapped onto what
this repo can build with no server and no accounts. Labelled A–K so they can be
scheduled without renumbering the ranked list above.

| Job | Strongest examples | Mechanic worth learning from |
|---|---|---|
| Mastery and diagnosis | Khan Academy, IXL | Mastery levels, hints/rationales, real-time diagnostic, action plans, trouble-spot reports |
| Game-based math | Prodigy | RPG world, placement test, adaptive zone-of-proximal-development sequencing |
| Early literacy | Duolingo ABC, Khan Academy Kids | Systematic phonics, nine entry levels, tracing with guardrails, decodable stories, read-aloud |
| Reading volume | Epic | 40,000+ books, Read-to-Me narration with word highlighting, offline downloads |
| Visual math | ST Math | Visual models before symbols, spatial-temporal puzzles, animated feedback, mastery gates |
| Science inquiry | PhET | Manipulate variables, linked representations, make the invisible visible, guided challenge prompts |
| Classroom energy | Blooket, Gimkit, Kahoot | Many game modes, economies, teams, self-paced versus live play |
| Writing revision | Quill | Sentence combining, proofreading, five attempts, targeted skill feedback |
| Creation and coding | ScratchJr, Code.org | Icon blocks for pre-readers, sequencing and loops, open projects |
| Family visibility | Seesaw | Portfolios of real work, reflections, progress over time |
| AI tutoring | Khanmigo | Socratic hints grounded in the student's work |

### Ranked by value and cost

Value is what it does for a free K–12 practice bank with no server. Cost is
**S** = one file or small UI change with no bank content, **M** = new question
families or a new screen, **L** = a new dependency or a new renderer.

| Rank | Job | Value | Cost | Why it sits here |
|---|---|---|---|---|
| 1 | K. AI tutoring | high | S | every wrong answer in all 14 labs gets a hint that names that mistake: one data file plus the existing three-step ladder, no bank change, no network |
| 2 | A. Mastery and diagnosis | high | M | turns the `answers` log already in the store into a weak-standard action plan: no bank change, one `diagnose()` plus the Progress screen |
| 3 | E. Visual math | high (K-2) | M | K-2 math now holds 252 questions, so this is a teaching aid rather than a supply fix; models generated from the question's own numbers, but it needs bank changes |
| 4 | D. Reading volume | medium | S | read-aloud with word highlighting via `speechSynthesis`: no bank change, helps K-2 and accessibility |
| 5 | H. Writing revision | medium | M | sentence combining and proofreading families; bank changes under the bank-size rule |
| 6 | C. Early literacy | medium | M | one phonics order for K-2 reading; data work with no UI risk |
| 7 | J. Family visibility | medium | S–M | a `reflections` field plus a printable portfolio: small store change, one print page |
| 8 | B. Game-based math | medium | M | placement run replaces the profile's band guess; touches the store and Quest |
| 9 | F. Science inquiry | medium | M–L | SVG diagrams linked to a question's numbers: the most drawing work in the set |
| 10 | G. Classroom energy | medium | M | pass-and-play teams and coins, no server, timer-only modes |
| 11 | I. Creation and coding | low–medium | M | icon block sequencing inside engineering; no code execution |

**Build these two first: K, then A.** K is the highest leverage per line: it
improves every wrong answer in every lab without touching a single question.
A is the strongest job in the table and the only one that turns the 22,455
questions into targeted practice. D is the cheapest third if time remains.

### Where each lands here

**A. Mastery and diagnosis.** Already have: mastery bands, a three-step hint
ladder in `Coach.tsx`, an explanation after every answer, and `learner.answers`
in the store. Build: a `diagnose()` over `answers` that ranks the weakest
standards, a trouble-spot list and a one-screen action plan on `Progress.tsx`.
Done when: after one 10-question mission, Progress names the exact weak standard
and links to a mission for it, computed only from the local log. *Wave 5.*

**B. Game-based math.** Already have: XP, streak, 60 rank titles (`RANKS`) as
the RPG world. Build: a short placement run that sets the start band from answers
given, not from the profile guess, then serves the next question one band up
after three in a row. Done when: a new learner's band comes from the placement
run and persists in the v5 store. *Wave 5.*

**C. Early literacy.** Already have: vector tracing sheets with guardrails and
five reading question shapes. Build: one phonics order in the reading bank
(short vowels → blends → digraphs) for K-2, decodable one-line prompts, and a
read-aloud button using `speechSynthesis` (no dependency). Done when: K-2
reading questions follow one sequence and the button speaks the prompt. *Wave 5.*

**D. Reading volume.** Cannot host books offline or serve licensed text. Take
the two mechanics that fit: read-aloud with word highlighting via
`speechSynthesis` boundary events, and offline availability via expansion #3.
Done when: a spoken prompt highlights the word being read and the app runs
offline. *Wave 5.*

**Read-aloud shipped.** `src/app/academy/voice.ts` holds the pure text helpers
(symbol expansion, 220-character chunking, numbered/lettered option scripts,
per-band narrator tone) and `src/app/components/VoiceProvider.tsx` runs the
speech queue against the device's installed voices. Four narrators — Kip,
Sprout, Nova and Bramble — read the prompt, the options and the explanation on
Quest, the
20-minute block, Coach, Flashcards and the public try-a-question demo; Parent →
Settings picks the narrator and pace, picks among installed voices, tests one,
and turns auto-read on or off (off by default, per device). The prompt marks
the word the engine reports through `onboundary`, and browsers with no voice
hide the control instead of offering a dead button. `tests/voice.test.ts`
covers the helpers, the narrator voices and the highlight mapping (86 tests
total, including six vault-migration tests in `tests/store.test.ts` after a
review pass found that a v4 vault was wiped on first boot). Offline ships as
item 3.

**E. Visual math.** Already have: the K-2 math set in `bank/early-labs.ts`.
Build: SVG ten-frames, number lines and fraction bars generated from the
question's own numbers and shown before the symbols, one "what comes next"
pattern family, and animated feedback already implied by mastery gates. Done
when: the model is generated from the same numbers as the answer. *Wave 5, first.*

**F. Science inquiry.** Build: "what happens when X doubles" families in
`bank/science.ts`, a small SVG diagram (force arrows, circuit, food chain)
generated from the same numbers, and a three-step guided explanation. Done
when: a science diagram is generated from its own numbers and its explanation
walks three steps. *Wave 5.*

**G. Classroom energy.** Live play needs a server, which this repo forbids.
Take modes, teams and economies: pass-and-play teams on one device, coins from
correct answers on top of the existing XP economy, and a speed mode that only
changes the timer in `Session.tsx`. Done when: two players share one device in a
team round and the score splits per player. *Wave 5.*

**H. Writing revision.** Build: sentence-combining and proofreading families in
`bank/reading.ts` for 3-5 and 6-8, five attempts through the existing hint
ladder, and feedback that names the missed rule. Done when: a wrong combine
keeps the sentence intact and names the rule that broke. *Wave 5, first.*

**I. Creation and coding.** No code execution. Build: an unplugged
block-sequencing puzzle (order the steps, spot the loop) as engineering
families, icon-only for pre-readers; "open projects" already exist as `built`
and `buildNotes` in the store. Done when: the answer is a sequence of icon
blocks, not syntax. *Wave 5.*

**J. Family visibility.** Already have: `artworks`, `traces`, `built` and
`buildNotes` persist locally. Build: a `reflections` field (the Close block
already asks for one line) and a printable portfolio for the parent page. Done
when: a parent can print a term of work with the child's own reflections.
*Wave 5.*

**K. AI tutoring.** No model call (no server, no key). Ground the existing
three-step hint ladder in the child's actual answer: read the chosen distractor
from `learner.answers`, pick the matching line from `coach-lines.ts`, and ask
the next question instead of revealing the answer. Done when: a wrong answer
gets a hint that names that specific mistake. *Wave 5.*

### These still obey the bank rules

- Adding question families changes the bank count: either retire the same
  number of questions in the same lab and band, or change the README count and
  `scripts/verify-bank.ts` in the same commit.
- `bun run audit:bands` must stay at 0 violations, and no cell a lab opens at
  may drop below the 40-question floor.
- No new lab: I extends engineering, and C, D, F, H extend reading, science
  and the existing labs.

## Session handoff

The repo is the source of truth; the next chat needs nothing from this one.

**State at this file's last edit:** `bun run typecheck` and `bun test ./tests`
pass, `bun run verify:bank` prints `BANK OK`, `bun run audit:bands` reports
**0 violations and 0 thin pools**, and the tallest print sheet measures 9.28 in
against the 10 in bound.

**Shipped since:** item 1 (the Pages job now runs `bun run typecheck` and
`bun test ./tests` before the build), job K (the hint ladder reads the chosen
option from `learner.answers` and names that mistake; steps 2 and 3 blank the
answer instead of printing it), job A (`diagnose()` in
`src/app/academy/diagnose.ts`, trouble spots and a one-screen plan on
`/progress`, and a `?focus=` mission that deals from the weak skill), item 2
(the 200-question floor in reading, cyber and debate) and the read-aloud half
of job D (four narrators read every question surface, with word highlighting
and device-level voice settings; offline ships as item 3).

**Order of work:** 1) item 1, the CI gate (it protects everything after it);
2) job K; 3) job A. One commit each, pushed to `main`.

**Then:** visual math (E), then writing revision (H) and the rest of early
literacy (C). Read-aloud (the other half of D) and offline (item 3) are shipped.

**Running before every push:** `bun run typecheck`, `bun test ./tests`,
`bun run audit:bands` and `bun run verify:bank`.

### Prompt for the new chat

```text
Read README.md and docs/build-plan.md, then do three tasks in this order, one
commit each, pushing to main.

1. Item 1, the CI gate: add `bun run typecheck` and `bun test ./tests` steps to
   .github/workflows/pages.yml before the build, failing the job if either
   fails. Confirm both pass locally first, push, and check the workflow run on
   the new commit.

2. Job K (AI tutoring without a server): make the three-step hint ladder in
   src/app/pages/Coach.tsx use the child's actual wrong answer. Read the chosen
   distractor from learner.answers, pick the matching line from
   src/app/academy/coach-lines.ts, and ask the next question instead of
   revealing the answer. No network, no key, no model call. Done when a wrong
   answer gets a hint that names that specific mistake.

3. Job A (mastery and diagnosis): add a diagnose() over learner.answers that
   ranks the weakest standards, and show a trouble-spot list plus a one-screen
   action plan on src/app/pages/Progress.tsx. Done when, after a 10-question
   mission, Progress names the exact weak standard and links to a mission for
   it, computed only from the local log.

Constraints: no accounts, no server, no analytics, no tracking; no new lab; keep
the bank count and every README claim true; never weaken a test, a band rule
or a claim to make a check pass. Run `bun run typecheck`, `bun test ./tests`,
`bun run audit:bands` and `bun run verify:bank` before each push.
```
## Suggested waves

1. **Cheap, same session:** #1 CI gate, #4 sheet tests, #5 error boundary.
2. **Product depth:** #2 supply, then #3 PWA.
3. **Polish:** #7 a11y/keys, #8 search, #9 session options, #10 docs.
4. **When CI budget allows:** #6 print guard.
5. **Jobs worth copying (A–K above):** E and H first (new question families
   are the product's depth), then A, C, D, K (small UI and bank work), then B,
   F, J, G, I.

## Guardrails for every expansion

- No accounts, no server, no analytics, no tracking. Everything stays on-device.
- Keep the bank equal to every distinct prompt the labs build (22,455 now).
  A test counts it from the pools, so a change to the content changes the
  published number openly instead of leaving questions out;
  `bun run verify:bank` must print `BANK OK` after any bank change.
- `bun run audit:bands` must keep reporting **0 violations** (never let a
  question sit in a band its rules forbid, never let a lab's opening band drop
  below the 40-question floor).
- Print claims: Letter, 0.5 in margin, 0.75 in binding edge, no bleed, 10 pt /
  8.5 pt, answer key on page 2. If a change adds content to page 1, measure
  before keeping the README claim.
- Never weaken a test, a README claim or a band rule to make a check pass; fix
  the code or the content.

## Pitfalls learned in the last pass

- `git commit` after editing `README.md` with a Python script silently skipped it
  once because only deletions were staged: always `git add README.md` and re-read
  the remote copy.
- `README.md` has CRLF line endings: edit with byte-safe replacements on the
  exact strings.
- `docs/screenshots` is verified by path: any screenshot deleted must also be
  removed from the README.
- The GitHub repo About text ("13 labs") is a repo setting, not a file; changes
  need the GitHub UI.
