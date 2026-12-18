# Aethera Academy — the next three features

Written 2026-12-09 after a competitor pass. Pick 1 is built and checked (see
"Pick 1 — built" below). Picks 2 and 3 are still a plan.

Rules that still hold, and that each pick must keep:

- No accounts, no server, no analytics, no tracking.
- Every record stays in this browser's local storage.
- No new runtime dependency.
- Every claim in the README stays true.
- Never weaken a test, a band rule or a claim to make a check pass.

## What the competitors do

The table lists only mechanics with a primary source. "–" means the source did
not document it.

| Mechanic | Who does it | What it looks like |
|---|---|---|
| Daily quest list | ABCmouse, Khan Academy Kids | ABCmouse gives a Daily Learning Quest of about 10 activities and a party at 6. Khan Kids runs a daily path of 5–20 minutes that mixes subjects. |
| Streaks and daily goals | Duolingo, Kahoot | Duolingo counts any lesson toward the streak. Kahoot Math Missions runs daily and weekly streaks. |
| Mastery score | IXL, Prodigy | IXL runs a SmartScore from 0 to 100, with 80 proficient and 100 mastery. Prodigy calls a skill mastered at 7 correct answers in a row. |
| Spaced review | Duolingo, Anki | Duolingo's method paper documents spaced repetition. Anki fits its schedule from the on-device review log only. |
| Adaptive difficulty | Prodigy, IXL, DragonBox, Khan Kids | The next question follows the child's own record, not a fixed list. |
| Collections and pets | Prodigy, Khan Kids, ABCmouse | Items grow from work done, not from money. |
| Family chart | Kahoot, Duolingo | A leaderboard. These need a server or an account. |
| Read-aloud | Khan Kids, IXL, Epic | The app reads the question. Epic marks the word being read. |
| Parent report | IXL, Prodigy, Kahoot | A weekly summary, sent by email. |

Two facts from the research change what is worth building:

1. Spacing helps children, but the honest size in a real classroom is small.
   A meta-analysis puts the average at g = 0.20, not the lab figures. One
   classroom study found 177% more recall after one week of spacing, but that
   was one study.
2. Badges alone are weak. A 2024 meta-analysis found the effect of badges alone
   was not significant (g = 0.257, CI −0.133 to 0.648). Badges plus levels did
   better. So a new badge system is not one of the three picks.

## What this repo already has

Do not rebuild these:

- A streak, a daily goal (5–50 answers), XP, 60 ranks, tokens and the Field Kit.
- A review queue of every wrong answer, across all labs, with a 10-card round.
- `diagnose()`: trouble spots and a one-screen plan from the local log.
- Read-aloud with word highlighting, four narrators, per-device settings.
- A printable worksheet and certificate, a parent report, JSON/CSV export and
  restore, several learners on one device, offline install.

The gaps are: a plan for the day that is not a bare answer count; a mastery
view and a review schedule; and any kind of friendly competition.

## Pick 1 — Today's Three (a daily quest board)

**What it is.** One card on Home with three tasks for today. Each task has a
tick and a link. Example set:

1. Clear two cards from the review queue.
2. One mission in your weakest lab.
3. One right answer in a lab you have not opened in seven days.

The set is chosen from the date, the learner id and the local log. It is not
random per render, so a reload shows the same three.

**Why this one.** ABCmouse and Khan Kids both lead with a small daily list, not
a score. Duolingo's and Kahoot's habit loop is the same idea with a streak. The
app already has the streak; it has no list. A streak only says "you showed up".
A list says "here are three small things".

**Rules check.** Local only. No reminder can be sent when the app is closed,
because a reminder needs a server or a push service. The card must say "when
you open the app", not "we will remind you".

**Data.** One new field per learner:
`quest: { day: 'YYYY-MM-DD', ids: string[], count: Record<string, number> }`.
The ids are task ids from a small static list. `count` is the progress made
today. A vault without the field loads with an empty quest, and a new day
replaces the old one.

**Screens.** Home card (three rows, a tick, a link). No new route. The task
links go to routes that already exist (`/review`, `/quest/:lab`).

**Cost.** S. One module, one store field, one card, tests. No bank import, so
the entry chunk must not change.

**Kill criteria.** If choosing the three needs the bank or takes more than one
frame, stop and pick three fixed tasks instead. Do not import `bank/index.ts`.

**Pick 1 — built.** `src/app/academy/today.ts` holds the pure planner,
`src/app/components/TodayCard.tsx` draws it, and the vault stores the chosen
day. One correction to the plan above: a learner with an empty queue gets two
rows, not three, and the review row is fixed when the day starts, so a miss
made later in the day does not add a task. Copy says "up to three". The test
plan ran as written, with 15 unit tests instead of 8: the band gate, the
seven-day rule and the per-learner split each needed a case of their own.
A second correction: task 3 as written left a learner who had opened every lab
that week with one row, and the card promises two. The second task now falls
back to the lab with the fewest answers this week, and its copy says so
rather than claiming a week away. That case has its own test for every band.

## Pick 2 — Skill mastery and a review schedule

**What it is.** For each skill (the existing `family` on each answer), keep:

- `mastery`: 0–100.
- `attempts`, `correct`, `lastSeen`.
- `dueAt`: when the skill should next be practised.

Rules:

- A right answer moves mastery up by 8, to a maximum of 100. A miss moves it
  down by 12, to a minimum of 0.
- A right answer on a due card moves `dueAt` along the ladder 1, 3, 7, 16, 35
  days. The ladder stops at 35.
- A miss sets `dueAt` to tomorrow and returns the skill to the bottom of the
  ladder.
- Two right answers on the same day do not advance the ladder twice.

The review queue keeps every miss, but deals due cards first, then newest miss
first. Home shows "N skills due today". Progress shows a mastery bar per skill
next to the existing accuracy bar.

**Why this one.** IXL and Prodigy both give mastery a number the child can watch
grow, and Duolingo and Anki both schedule review instead of repeating at random.
The app already stores skill families on each answer, so the data is there and
unused. The queue is currently unscheduled: a miss from today and a miss from
three weeks ago sit in the same place.

**Rules check.** Computed from the local log and stored in the vault. Nothing
is sent. Mastery is a local practice score, not a grade and not a test result.
The copy must say "practice score on this device".

**Data.** `skills: Record<string, { mastery, attempts, correct, lastSeen, dueAt,
step }>` per learner. A vault without the field rebuilds nothing and starts
empty. Every number is coerced on load (NaN, negative, out of range).

**Screens.** A mastery list, either a new `/mastery` page or a section on
`/progress`. Home gets the "N due" chip. The review round reads the due order.

**Cost.** M. One pure module, a store field, a screen section, a change to the
review deck order, tests.

**Kill criteria.** If the mastery bar and accuracy bar disagree for the same
skill, the mastery model is wrong. Show one number, or rename the bar. Do not
ship two numbers that a parent cannot explain.

**Honest limit.** Do not claim that this raises scores. The classroom evidence
for spacing is small, and mastery here is a heuristic, not a validated measure.

## Pick 3 — Household Challenge

**What it is.** A five-question set for the day, the same five for every learner
on the device at the same grade band. Each learner gets one try. A small chart
shows today's result for each learner, and a tick when a learner finishes.
Nothing is timed.

**Why this one.** Kahoot and Duolingo both use a friendly leaderboard, and both
need a server or an account. This house already has several learners on one
device (the store has `learners[]`), so a chart can be built with no network and
no account. It is the one competitive mechanic the rules allow.

**Rules check.** No account, no server, no sharing outside the device. The copy
must say "on this device". The chart shows a score, not a loss. No streak can
break because of it, and it does not change XP or rank.

**Privacy and feelings.** A sibling can see a lower score. Make the challenge
optional, give every learner the same five questions, and show a finished
tick as clearly as a score. Do not show a "last place".

**Data.** Per learner: `challenge: { day, band, ids: string[], score, total,
finishedAt }`. A second open of the same day shows the finished result and
offers no replay for a score.

**Screens.** A new `/challenge` route, linked from Home. The bank is needed to
deal the five, so the route must be its own chunk, like a lab. Home must not
import it.

**Cost.** M. One route, one pure seed module, one store field, tests.

**Kill criteria.** If the same date and band do not give the same five ids on
two devices from the same build, the seed is wrong. Stop.

## Test plan

Every test below names the file and the assertion. A test that passes while the
feature is broken is not acceptable.

### Unit — `tests/today.test.ts` (new, about 8 tests)

1. The same date, learner id and log give the same three tasks.
2. A different date gives a different set, or at least a different first task.
3. Three tasks, no duplicate ids.
4. Every task id maps to a route that exists in `App.tsx`.
5. No task names a lab that the learner's band cannot open.
6. A learner with no answers gets two starter tasks (a mission and a lab that
   was never opened), and neither is "clear two review cards".
7. A task that is finished reads finished, and one that is not does not.
8. A corrupt stored `quest` (bad date, unknown ids, NaN count) loads as an
   empty quest and does not crash.

### Unit — `tests/mastery.test.ts` (new, about 10 tests)

1. A skill with no attempts has mastery 0 and no due date.
2. Five right answers in a row move mastery up by 8 each and stop at 100.
3. One miss drops mastery by 12 and never below 0.
4. A right answer moves the ladder 1 → 3 → 7 → 16 → 35 and stops at 35.
5. A miss returns the ladder to the first step and sets due tomorrow.
6. Two right answers in one day advance the ladder once.
7. `dueSkills()` returns only skills whose `dueAt` is at or before now, oldest
   first.
8. A skill with 1 attempt is never shown as mastered.
9. Mastery is an integer from 0 to 100 for any input, including NaN and a very
   large attempt count.
10. The same log gives the same mastery and due dates (deterministic).

### Unit — `tests/challenge.test.ts` (new, about 7 tests)

1. The same date and band give the same five ids, twice.
2. A different date gives a different set.
3. Five ids, no duplicates.
4. Every id's band matches the challenge band (use the band rules the bank is
   held to, not a copy).
5. A finished challenge cannot be replayed for a second score.
6. A score is the count of correct picks in the stored answer list, and it
   cannot exceed five.
7. A corrupt stored challenge (wrong band, more than five ids, NaN score) loads
   as no challenge.

### Store and records — `tests/store.test.ts`, `tests/records.test.ts`

- A v5 vault written before this build loads with empty quest, skills and
  challenge and does not lose a learner.
- Export then restore round-trips all three fields.
- A hand-edited file with `mastery: NaN` or an unknown task id is refused or
  coerced, and the rest of the record still loads.

### Build guards — `tests/chunk-graph.test.ts`, `tests/entry-budget.test.ts`

- Home and the Today card do not reach `bank/index.ts`.
- The challenge route does reach it, and is its own chunk.
- `bun run check:entry` stays green.

### Browser replay — `scripts/replay-today.py` (new)

Against the built copy, in Edge through Playwright:

1. A fresh learner sees three tasks on Home, not an empty card.
2. Clicking a task opens the route it names.
3. One answer ticks its task; a reload keeps the tick.
4. A second learner on the same device sees their own three, not the first's.
5. A challenge run: five questions, one score, the chart shows it, a reload
   shows the finished state and no replay button.
6. 0 px horizontal overflow at 360, and no console or page error.

Add the same script to `.github/workflows/pages.yml` after the review replay,
behind the same gate the other replays use (run only when the source ships the
route), so a deploy that breaks today's board turns the run red.

### Manual checks that stay manual

- Read the three cards with a screen reader. The board is new text on Home, and
  the last screen-reader pass never ran.
- One print check if the parent report gains a mastery line.

## Measurement plan

- `bun run check:entry` before and after. Home must stay at or below 400 KiB.
  Report the exact byte count, not a round number.
- Home ready time on the 4x CPU / Fast 3G profile before and after, with the
  existing harness. Three cold runs, median. If it moves by less than the run
  noise (about 45 ms on this machine), say so and do not claim a win.
- The first `/challenge` question, measured the same way as a lab's first
  question. Report it against the lab figure.
- `bun run build` must still assert one entry `index-*.js`.
- No new dependency: the lockfile must not change.

## Order of work

One commit each, in this order, pushed to `main` only after the local checks
pass:

1. **Today's Three.** Smallest, and it makes the other two reachable.
2. **Mastery and the review schedule.** It changes the review deck order, so it
   goes after the board that links to review.
3. **Household Challenge.** The only one that adds a route and a bank chunk.
4. **Docs and claims.** README (product words only), `docs/engineering.md`
   (engineering detail), and the working note `Aethera-Implemented-Features.txt`
   (what was run), which stays off the repository.

Before each push: `bun run typecheck`, `bun test ./tests`, `bun run check:entry`,
`bun run build` with `VITE_BASE=/Aethera-Academy/`.

## What we will not claim

- That any feature makes a child learn more. The evidence is mixed and small.
- That mastery is a grade, a test score or a standard.
- That the challenge is social, shared or online. It is one device.
- That the app sends reminders. It cannot without a server.
- A number from one run, or a timing without the profile named.

## What we skip, and why

| Competitor feature | Why not |
|---|---|
| Email or push weekly reports | Needs a server or a push service. The app prints instead. |
| Cloud sync and accounts | Breaks the first rule. Export and restore already move a record by file. |
| Online leaderboards | Needs a server. The household chart is the local version. |
| Badge wall | Evidence for badges alone is not significant, and the Field Kit already sells pins. |
| Adaptive difficulty targeting 80% success | The 85% rule comes from a machine-learning result, not from children in classrooms. `?focus=` already targets weak skills. Revisit if the log shows it is needed. |
| Speech-to-text reading practice | Microphone input is a privacy risk with children, and accuracy on young voices is poor. |

## Sources

- Streaks and effort: Aulagnon, Cristia, Cueto & Malamud, *Economics of
  Education Review* 109 (2025), doi 10.1016/j.econedurev.2025.102721;
  working paper https://www.nber.org/papers/w34173
- Habit formation takes about 66 days: Lally et al. 2010,
  https://onlinelibrary.wiley.com/doi/full/10.1002/ejsp.674
- Spacing in a classroom: Sobel, Cepeda et al. 2011,
  https://onlinelibrary.wiley.com/doi/full/10.1002/acp.1747
- Smaller real-classroom spacing effect: Kim et al., *Educational Psychology
  Review*, https://link.springer.com/article/10.1007/s10648-026-10225-5
- Badges alone: Zeng et al. 2024, *BJET*,
  https://bera-journals.onlinelibrary.wiley.com/doi/full/10.1111/bjet.13471
- IXL SmartScore: https://www.ixl.com/help-center/article/1272663/how_does_the_smartscore_work
- Prodigy mastery and parent report: https://www.prodigygame.com/main-en/parents
- ABCmouse Daily Learning Quest: https://support.abcmouse.com/hc/en-us/articles/34386578523287
- Khan Kids daily path: https://khankids.zendesk.com/hc/en-us/articles/360006764812
- Duolingo Method (spaced repetition): https://duolingo-papers.s3.amazonaws.com/reports/Duolingo_whitepaper_duolingo_method_2023.pdf
- Anki on-device scheduling: https://docs.ankiweb.net/deck-options.html
- Kahoot Math Missions streaks: https://support.kahoot.com/hc/en-us/articles/38885390391837-Math-Missions-How-to-play-and-progress
- Read-aloud with highlighting, effect size: Wood, Moxley, Tighe & Wagner 2018,
  https://journals.sagepub.com/doi/10.1177/0022219416688170
- Local storage limits: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
