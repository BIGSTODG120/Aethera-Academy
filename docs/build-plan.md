# Aethera Academy — Build Plan

A ranked, self-contained expansion plan for this repo. Written against commit
`e2eec6a` on `main`. Ranking is value ÷ cost: what most improves the thing
this repo actually is (a free K–12 practice bank plus print studio) for the least
work.

Start with **#1 (CI gate)**. Everything else lands on a repo whose tests never
gate a deploy.

## Repo snapshot (verified)

- **14 labs**: math, reading, science, social, health, money, cyber, ai, debate,
  music, engineering, trades, construction, logistics.
- **20,000 questions** across **4 grade bands** (K-2, 3-5, 6-8, 9-12),
  **4 print formats**, **18 pages**, **7 bun tests**, **9 bun scripts**.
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
| math | 151 | 2460 | 1555 | 1139 |
| reading | 98 | 1078 | **96** | 128 |
| science | 58 | 1732 | 874 | 936 |
| social | 41 | 381 | 197 | 202 |
| health | 210 | 210 | 210 | 209 |
| money | 44 | 1214 | 629 | 629 |
| cyber | – | 98 | 49 | **48** |
| ai | – | 352 | 176 | 176 |
| debate | 41 | 65 | 53 | 51 |
| music | 162 | 211 | 285 | 242 |
| engineering | 43 | 560 | 301 | 300 |
| trades | – | 277 | 138 | 138 |
| construction | – | 452 | 298 | 250 |
| logistics | – | 377 | 188 | 188 |

Dashes are labs that do not open at K-2 by design (`grades: 4-12`/`5-12`/
`6-12`). The bolded cells are the weak spots.

## Ranked expansions

### 1. Gate deploys on typecheck + tests (CI)

**Why:** the Pages workflow runs `bun install --frozen-lockfile` then
`bun run build` and deploys straight to `main`. Neither `bun run typecheck` nor
`bun test tests` runs anywhere in CI, so a type error or a broken bank rule ships
silently. Everything else on this list lands on a repo whose tests never gate a
deploy.

**Scope:** two steps in `.github/workflows/pages.yml` before the build
(`bun run typecheck`, `bun test tests`). No new dependency.

**Done when:** a deliberately broken type in a branch fails CI before deploy.

**Verify:** `bun run typecheck && bun test tests`, then push a scratch branch
with an error and confirm red.

### 2. Fill the thin upper-band pools

**Why:** repeats are the most visible failure of a practice product: a 6–8 learner
in reading has 96 questions, a 9–12 learner in cyber has 48, and debate is 41–65
at every band. A single 10-question mission in reading 6–8 consumes 10% of the
bank.

**Scope:** add questions to the thinnest cells first: reading 6-8 (96) and 9-12
(128), cyber 9-12 (48), debate all four (41/65/53/51), social K-2/6-8/9-12, math
K-2, science K-2. Each lab's questions live in `src/app/academy/bank/*.ts`;
hand-set `band` only when the difficulty ranker would place a question wrongly.

**Done when:** every cell a lab opens at holds **≥ 200** questions,
`bun run audit:bands` still reports 0 violations, and `bun run verify:bank`
still prints `BANK OK`.

**Verify:** `bun run audit:bands`, `bun run verify:bank`, `bun test tests` (the
bank walk must stay green).

**Guardrails:** no duplicate prompt text per lab, four options with one answer,
non-empty explanation, keep hand-set bands inside the rules in
`bank/band-rules.ts`.

### 3. Offline / installable PWA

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

### 4. Test the sheet ledger (`tests/sheets.test.ts`)

**Why:** the README promises "Sheets never repeat" — `src/app/academy/sheets.ts`
keeps an `aethera-academy/sheets/v1` ledger in `localStorage` that excludes
already-printed question ids — and it is the only promise no test covers (`tests/`
has audio, bands, decks, glyphs, quests, rewards, session).

**Scope:** a bun test with a fake `localStorage`: printing excludes ids, a lab
exhausts before any repeat, word-builder lists behave the same, and the version key
is read and written.

**Done when:** the test fails if the exclusion or the reset is removed.

**Verify:** `bun test tests/sheets.test.ts`.

### 5. Route-level error boundary

**Why:** one throw inside a page (a bad bank question, a null profile field)
white-screens the whole app with no way back; the only `onerror` in the repo is an
image loader in `canvas.ts`.

**Scope:** one `ErrorBoundary` component around the routed view in the app shell,
with "Reload" and "Home" and a plain message; no Sentry, no network.

**Done when:** a route that throws renders the fallback while the nav and Home still
work.

**Verify:** temporarily throw in a page component, load it, remove the throw.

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

### 7. Accessibility and keyboard polish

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

### 8. Search across standards and labs

**Why:** `/services` holds the standards map for teachers; there is no way to
search "which lab covers this standard" or find a question by keyword.

**Scope:** a client-side filter over the existing standard/lab data; no index
service.

**Done when:** typing a standard code or a lab name narrows the map instantly.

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

## Suggested waves

1. **Cheap, same session:** #1 CI gate, #4 sheet tests, #5 error boundary.
2. **Product depth:** #2 supply, then #3 PWA.
3. **Polish:** #7 a11y/keys, #8 search, #9 session options, #10 docs.
4. **When CI budget allows:** #6 print guard.

## Guardrails for every expansion

- No accounts, no server, no analytics, no tracking. Everything stays on-device.
- Keep the bank at exactly 20,000 unless the plan says otherwise;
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
