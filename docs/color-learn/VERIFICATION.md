# Illustrated publication verification

Current expanded-app checks are in [the release report](../EXPANSION.md).

| Check | Observed result |
| --- | --- |
| TypeScript / units | PASS; staging 355 tests, 0 failures, 45 files |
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
| Offline installation |PASS; six complete download/cache workers, all 286 assets cached before offline use; local first visit 1299 ms within unchanged 20 s check |
| Original Python browser gates |16/16 PASS after correcting the observed install bottleneck |
| Voxel controls and real progress |PASS;7 groups, explicit motion, actual earned XP/streak, global music, responsive controls, reduced motion and failed-video fallback |
| New pool and game variety |PASS;6 pool groups;PASS;5 variety groups, including a complete 12-pair solve |
| Learner and family regressions |PASS;4 browser groups plus grade-band and daily-board units |
| Sticker mixes and interactions |PASS;5 new groups in addition to the existing seven |
| Walkthrough |127.38s captioned 1080p MP4 with academy background music; 3821 decoded frames; 11 fresh screenshots; zero capture errors |

The collection has57 learning activities across four books and ten Art Studio scenes:67 distinct original illustrations,30,827 selectable coloring regions,69 learning sheets and10 studio sheets in each native paper format. The final combined Letter handoff has 79 pages. ContentVersion2026-12-17.1 retains existing geometry compatibility; this revision updates educational wording and tracing guides.

Worksheet Studio’s small-text warnings are repaired. The regenerated worksheet, illustrated and combined 79-page proofs have no such warnings. Physical printers, actual Safari/iOS/Android hardware, screen readers, hardware audio latency and subjective listening quality were not tested. Music checks inspect real WebAudio scheduling. The walkthrough also contains the actual note-icon music track at its app volume, mixed continuously over cuts, with measured unclipped AAC audio; it does not record narrator voices or game effects. Sticker tests use software WebGL and emulated fallbacks. Chess is casual play without repetition/50-move history tracking. A secret-pattern scan is not a security certification. The lazy ColorLearn chunk has an advisory size warning; the main entry remains below its 400 KiB budget. Full offline artwork and native downloads total about 190 MB and require the first cache installation to finish.

All 67 native illustrations and Letter sheets were visually reviewed in the prior illustrated release, plus 13 A4 samples. This revision also visually checks the updated K–2 task, descender guides, hero layouts, new controls, social artwork and representative walkthrough frames. Technical counts do not establish artistic quality. Native image_gen originals were 1122×1402; smooth traced vectors and 600 PPI exports do not recreate missing source detail. No VSK characters or copied artwork are used.
