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
| Worksheet print quality |PASS; all 4 modes × 4 bands, 16 PDFs/undefined pages; minimum 8 pt printed labels, no small-text warnings; word-key phone overflow repaired |
| PNG export |Actual 5100×6600 vector rerender at selected 600 PPI |
| Source rebuild / release guard |Exact catalog from shipped SVGs without originals/Potrace/API; stale PDF deliberately rejected; source/public/built private-file scan passes |
| Offline installation |PASS; six complete download/cache workers, all 286 assets cached before offline use; local first visit 1320 ms within unchanged 20 s check |
| Original Python browser gates |16/16 PASS after correcting the observed install bottleneck |
| Voxel controls and real progress |PASS;7 groups, explicit motion, actual earned XP/streak, global music, responsive controls, reduced motion and failed-video fallback |
| New pool and game variety |PASS;6 pool groups;PASS;5 variety groups, including a complete 12-pair solve |
| Learner and family regressions |PASS;4 browser groups plus grade-band and daily-board units |
| Sticker mixes and interactions |PASS;5 new groups in addition to the existing seven |
| Walkthrough |169.43s captioned 1080p MP4 with academy background music; 5083 decoded frames; 11 fresh screenshots; zero capture errors |

The collection has57 learning activities across four books and ten Art Studio scenes:67 distinct original illustrations,30,827 selectable coloring regions,69 learning sheets and10 studio sheets in each native paper format. The final combined Letter handoff has 79 pages. ContentVersion2026-12-17.1 retains existing geometry compatibility; this revision updates educational wording and tracing guides.

Worksheet Studio’s small-text warnings are repaired. The regenerated worksheet, illustrated and combined 79-page proofs have no such warnings. Physical printers, actual Safari/iOS/Android hardware, screen readers, hardware audio latency and subjective listening quality were not tested. Music checks inspect real WebAudio scheduling. The walkthrough also contains the actual note-icon music track at its app volume, mixed continuously over cuts, with measured unclipped AAC audio; it does not record narrator voices or game effects. Sticker tests use software WebGL and emulated fallbacks. Chess is casual play without repetition/50-move history tracking. A secret-pattern scan is not a security certification. The lazy ColorLearn chunk has an advisory size warning; the main entry remains below its 400 KiB budget. Full offline artwork and native downloads total about 190 MB and require the first cache installation to finish.

All 67 native illustrations and Letter sheets were visually reviewed in the prior illustrated release, plus 13 A4 samples. This revision also visually checks the updated K–2 task, descender guides, hero layouts, new controls, social artwork and representative walkthrough frames. Technical counts do not establish artistic quality. Native image_gen originals were 1122×1402; smooth traced vectors and 600 PPI exports do not recreate missing source detail. No VSK characters or copied artwork are used.

## Final motion and presentation pass

The original earned practice tile is always visible inside Home's progress card; there is no dropdown. Its actual recorded answers determine the stack, up to sixteen blocks. Play/Pause moves the ground, orb and flag without changing earned progress. Video islands now have moving perimeter tiles, levitating construction blocks, a moving bridge model and larger character gestures. Both clips remain local eight-second 1080p loops with explicit controls and the existing academy music setting.

Sticker Pond adds Calm/Lively energy and a bounded Burst action, available by button or Space when the pond has focus. Actions and settings occupy separate rows. Reduced-motion and no-WebGL modes keep still mixing/remixing and ring arrangements. The page retains its 160-piece limit, explicit Start/Pause, reset and offscreen/hidden pause. New controls stay in their existing Home/Play/Sticker locations; no extra global tab is needed.

Observed QA: 6 motion/browser groups passed, including changing SVG transforms, Pause freezing, offscreen behavior, reduced-motion changes, snapshot mode, rendered pond pixel changes, keyboard burst, still remix, 360px controls and print styling. The existing voxel suite additionally plays ten real answers and checks ten earned blocks. Native decoded video comparisons measured 7.9% / 8.4% changed pixels at two seconds; each loop seam is smaller than that interior movement. These measures demonstrate motion, not subjective artistic certification.

The new 169.43s walkthrough has 36 actual-app scenes, explanatory captions, native 1920×1080 lossless source frames, a single H.264 encode and the academy note-icon music track at its app volume. Static-scene SSIM: 0.994315; audio: -23.2dB mean / -6.8dB peak. It covers academics, future skills, Coach, review, projects, plans, tracing, creative labs, games, music, stickers, progress, mastery, Parent, Awards, Services, curriculum and certificates. A print-only CSS correction followed capture; on-screen composition is unchanged. All original 21 README sections and the full 45-image gallery remain; only the new-feature descriptions and current media were refreshed.

Facebook 1080×1350 and LinkedIn 1200×630 images, editable HTML and ready-to-post whole-academy copy are in docs/release-media. No social account was posted to. The existing 79-page vector proof and all four native illustrated PDFs are retained unchanged. Physical printers, real mobile/GPU hardware, screen readers and subjective listening quality remain outside this automated check.

Recheck with node scripts/test-motion-polish.cjs, node scripts/test-voxel-cards.cjs, node scripts/test-sticker-expansion.cjs, node scripts/test-stickers.cjs and bun run check:product, alongside the existing academy release gates. The deployment workflow includes the new motion check.
