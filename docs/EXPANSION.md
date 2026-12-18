# Aethera Academy expansion verification

December 18, 2026. Implemented in the existing app and tested with isolated synthetic learners.

## Fixes and additions

- Art Studio's ten existing choices now open ten distinct full scenes. Source outlines survive brush/eraser; saved Kip reopens and prints Kip after Rocket. Old saved illustrations retain their own geometry.
- Trace checks one complete model after an explicit Check. Number corrections keep earlier valid digits. Learner tracing can be erased without damaging source ink.
- Unsupported drawing edits preserve the previous valid work and recovery. Printing freezes the selected source and saved colors; Letter/A4 use native page geometry.
- The library's corner label stays inside the hero. “Kip and kite” makes the K–2 sound task concrete. Writing guides now align to actual x-height and include a descender guide.
- Coach hints follow subject, grade band and task. Counting help no longer talks about rounding; rephrasing and ordinary hints do not disclose the numerical answer. Explicit Explain remains available.
- Worksheet Studio raises tiny printed labels to at least 8 pt, keeps all four modes at their intended page counts, and wraps the word-key row on phones.
- Word Builder cycles after its 126-word deck; the duplicate CIRCUIT is now the distinct word SWITCH. Flashcards ignores held-key repeats and names its lab selector; global shortcuts ignore editable content.
- Game Room adds Memory Match and Pattern Detective. Pool rejects canceled/secondary-pointer shots, supports keyboard aiming/power, safely re-spots scratches, and stops idle animation. Chess recognizes proven dead-material positions; casual-rule limits remain stated.
- Music stops queued audio on mode changes, replay, edits, mute, hiding and unmount. Beat timing, timed rests and key-repeat recording are corrected. The 8/16-step composer is included in validated learner backup/restore/reset/delete.
- Play groups tools by activity. Kip/Sprout reactions are replayable and finite. Reduced-motion removes mascot animation. Band-safe Home recommendations and mobile Coach controls retain their earlier fixes.
- Sticker Pond is optional: explicit Start/Pause/Reset/Stir, child-friendly original stickers, a 160-piece cap, bounded pixel density, offscreen/hidden pause, and static reduced-motion/no-WebGL arrangements. It does not add global autoplay or external fonts.
- Offline installation now uses six download/cache workers, retains the full library before activation, and includes worker-source changes in the deterministic cache version.
- Product-tour requests bypass the app service worker cache, including video range requests, so the separate watch page cannot replace the offline app shell. The watch page refreshes any existing worker registration. A regression verifies bypassed tour requests and preserved normal academy navigation.
- The post-deployment review test now recognizes singular “1 miss still queued”; this was a parser failure, not lost review data.

## Observed validation

| Check | Observed result |
| --- | --- |
| TypeScript / units | PASS; staging 344 tests, 0 failures, 43 files |
| Bank, supply, grade-band and K–2 audits | PASS; 22,455 questions retained |
| Full route sweep | PASS; 379 checks, 48 routes, 60 distinct Math prompts over six missions, zero runtime errors |
| Learning studio | 23 browser groups; all 57 activities opened, 140 questions played across 14 labs |
| Art Studio / capacity | Four scene/save/print groups; 500/501-stroke and 50,000-point recovery boundaries |
| Expanded games | PASS; 13 browser groups, five games, phone/touch/keyboard and learner isolation |
| Music Lab | PASS; 9 browser groups, playback cancellation, timing, mute, export/restore/reset/delete |
| Sticker Pond | PASS; 7 browser groups, explicit start, capped particles, hidden/offscreen pause, reduced/no-WebGL fallback |
| Coach counting regression | PASS; 3 groups; wrong 20 on after 17 gets relevant help, ordinary hints withhold 18, Explain reveals it |
| Other controls | PASS; 5 groups;126 distinct words completed and word 127 opens, held-key behavior, 360px mascot controls, hero bounds |
| Native print geometry |138 learning +20 studio layouts, no checked margin violations |
| PDF technical preflight |29 PDFs/268 pages, plus 79-page handoff =30 PDFs/347 pages; no technical failures |
| Worksheet print quality |PASS; all 4 modes × 4 bands, 16 PDFs/24 pages; minimum 8 pt printed labels, no small-text warnings; word-key phone overflow repaired |
| PNG export |Actual 5100×6600 vector rerender at selected 600 PPI |
| Source rebuild / release guard |Exact catalog from shipped SVGs without originals/Potrace/API; stale PDF deliberately rejected; source/public/built private-file scan passes |
| Offline installation |PASS; six complete download/cache workers, all 277 assets cached before offline use; local first visit 1548 ms within unchanged 20 s check |
| Original Python browser gates |16/16 PASS after correcting the observed install bottleneck |
| Walkthrough |64.33s silent 1080p MP4; 1930 decoded frames; 9 fresh screenshots; zero capture errors |

## Reproduce the checks

~~~sh
bun run typecheck
bun test ./tests
bun run verify:bank
bun run audit:bank
bun run audit:bands
bun run audit:k2
bun run color-learn:source
bun run build
node scripts/test-color-learn.cjs
node scripts/test-art-studio-expansion.cjs
node scripts/test-studio-capacity.cjs
node scripts/test-app-polish.cjs
node scripts/test-whole-app.cjs
node scripts/test-games-expanded.cjs
node scripts/test-music-lab.cjs
node scripts/test-stickers.cjs
node scripts/test-coach-help.cjs
node scripts/test-play-regressions.cjs
node scripts/test-cache-stamp.mjs
node scripts/test-worksheet-quality.cjs
python scripts/color-learn/preflight.py
node scripts/check-release-safety.mjs --built
~~~

Node browser checks use installed Playwright and Chromium/Chrome; PLAYWRIGHT_MODULE and CHROME_PATH select an installed runtime. Python checks need Python Playwright. The optional scripts/run-browser-check.py selects CHROME_PATH while running the original script unchanged. Set VITE_BASE=/Aethera-Academy/ for the hosted build, then TEST_BASE=/Aethera-Academy for the new browser suites. Run node scripts/test-color-learn-base.cjs after that build. Use an isolated browser/test profile: tests exercise record deletion and restore.

Original Python gates: replay-review, replay-games, replay-today, replay-session, replay-restore, replay-curriculum, replay-save-warning, replay-new-pages, check-english, check-announce, check-install, check-print, replay-cta, audit-app, check-social, check-screens. GitHub runs these plus the new Node gates. Source and generated print publications must stay in sync; rebuild the four native PDFs after changing page text or guides.

## Media and handoff

[Current product walkthrough](https://bigstodg120.github.io/Aethera-Academy/tour/), [sharp preview](walkthrough-poster.png), and 9 bounded screenshots in docs/readme. Captured from the tested application build 5e44e0ec5e87; public product copy is separated from engineering and publishing notes. [Facebook/LinkedIn images, editable HTML and post copy](release-media/SOCIAL_POSTS.md) are prepared; nothing was posted. [Illustration and print implementation](color-learn/README.md).

The owner's ignored handoff folder receives exactly five files: the continuation prompt, implemented specification, lossless source/art JSON,79-page printable proof, and verified report. Git excludes learner records, environment files, keys, backups, dependencies and local originals.

## Practical limits

Worksheet Studio’s small-text warnings are repaired. The regenerated worksheet, illustrated and combined 79-page proofs have no such warnings. Physical printers, actual Safari/iOS/Android hardware, screen readers, hardware audio latency and subjective listening quality were not tested. Music checks inspect real WebAudio scheduling, not a listening evaluation. Sticker tests use software WebGL and emulated fallbacks. Chess is casual play without repetition/50-move history tracking. A secret-pattern scan is not a security certification. The lazy ColorLearn chunk has an advisory size warning; the main entry remains below its 400 KiB budget. Full offline artwork and native downloads total about 190 MB and require the first cache installation to finish.

All 67 native illustrations and Letter sheets were visually reviewed in the prior illustrated release, plus 13 A4 samples. This revision also visually checks the updated K–2 task, descender guides, hero layouts, new controls, social artwork and representative walkthrough frames. Technical counts do not establish artistic quality. Native image_gen originals were 1122×1402; smooth traced vectors and 600 PPI exports do not recreate missing source detail. No VSK characters or copied artwork are used.
