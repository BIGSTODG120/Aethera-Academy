# Aethera Academy: illustrated Color & Learn

Implemented December 17, 2026, contentVersion 2026-12-17.1. This extends the existing academy; it preserves the 22,897-question bank, 14 labs, v5 learner records, Art, Trace, Worksheet and Certificate.

## Complete collection

57 distinct illustrated activities cover all 14 academy subjects in EACH grade band. K–2 has 15 activities; the other bands have 14 each. Each book has a different setting, story arc and sequence of focal actions. Covers reuse a representative illustration from their own book; activity illustrations are distinct.

| Book | Band | Activities | Master PDF pages |
| --- | --- | --- | --- |
| Kip's Discovery Picnic | K-2 | 15 | 1–18 |
| The Community Fair | 3-5 | 14 | 19–35 |
| The River District | 6-8 | 14 | 36–52 |
| Tomorrow's Campus | 9-12 | 14 | 53–69 |

Both native masters contain 69 pages: 4 covers, 57 activities and 8 helper-key pages. Subjects: Math, Reading & Language, Science, Social Studies, Health & Body, Money & Ownership, Cyber Defense, AI Logic, Communication & Debate, Music, Engineering & Making, Trades & Repair, Construction & Site, Logistics & Trade. The 3–5 cyber activity remains grade 4+; its AI activity remains grade 5. K–2 foundation activities do not unlock older mission labs or invent standards alignments.

Young books feature original Aethera fox/Sprout concepts; secondary books feature original diverse students in mature editorial scenes. No Venus Star Kids characters or illustrations were copied. Each activity has a real setting, focal action, closed coloring areas, separately typeset learning task, trace model and explanatory teaching key. Numerical tasks specify exact data rather than relying on generated object counts. Creative completion records participation, without mission XP or mastery claims.

## Artwork and print contract

Illustrations were made with built-in image_gen; exact prompts are in scripts/color-learn/illustration-prompts.json. Recorded native originals are 1122 × 1402 pixels, retained locally in ignored artifacts. Build-time Potrace 2.1.8 traces them into smooth Bézier ink and closed color regions. Tracing preserves composition and does not restore absent source detail. There are 25,894 selectable regions. Public art is self-contained SVG without scripts, images or remote references. The protected ink overlays learner marks; erasing removes learner brush/trace marks while preserving the illustration. Small white islands stay white.

| Setting | Value |
| --- | --- |
| Letter | 612 × 792 pt / 8.5 × 11 in |
| Native A4 | 595.275591 × 841.889764 pt / 210 × 297 mm |
| Safety | ≥0.5 in outer margins; ≥0.75 in binding margin |
| Tracing | 54 pt cap-to-baseline; 0.75 pt guides; 1.2 pt model stroke |
| Activity questions | 12 pt, separately typeset and wrapped |
| Artwork | Variable-weight vector contours derived from native originals |
| PNG | Vector rerender at 600 PPI (5100 × 6600) or 300 PPI (2550 × 3300) |
| Legacy raster | Original pixels, footprint capped to honest native 300 PPI |
| Driver | Matching paper, Actual Size/100%, single-sided, headers/footers off |

A4 has its own sheet dimensions and extended writing area. Decorative illustrated rulers are not calibrated measuring tools. PDF fonts are embedded in the tested Chrome output. Physical printer behavior still requires a paper proof. A 600-PPI export is a vector rerender, not a claim that the generated originals were native 600 PPI.

## Routes and behavior

| Route | Behavior |
| --- | --- |
| /color-learn | Four books, 57 cards, both master downloads, search and subject/band/type/suitability filters |
| /color-learn/activity/:id | Pointer/keyboard region coloring, selected-area contour, brush/eraser/trace, shapes/stamps, undo/redo, field note, save/gallery/completion, SVG/PNG, blank/colored printing |
| /color-learn/book/:id | Ordered activities, native paper, optional cover and paginated teaching keys |
| /color-learn/build | Learner-owned selection/order, band override, title, cover/key, actual page count |
| /color-learn/print | Frozen saved-source preview and print sheets without app chrome |
| /art | Ten newly illustrated scenes, thumbnail chooser, native 10-page PDF downloads, free drawing and saved-gallery identity |
| /trace | Cumulative pencil lifts; explicit whole-model Check; number correction preserves prior digits |

Original bug repairs remain: eraser/brush cannot destroy source outlines; the three strokes of A count as one Check; saved Kip opens and prints Kip after Rocket was selected. Existing Home/Play/Services/Worksheet navigation reaches the new library. No visible release/edition badges or placeholder activities are used.

## Data and source architecture

src/app/creative contains catalog.ts/content.json, model.ts, storage.ts, assets.ts, svg.tsx, workspace.tsx, legacy.ts and print.tsx. External SVGs load lazily through the existing base URL; pending loads are cached. SvgArt is memoized during pointer movement. Selection contours are UI-only and excluded from export/print.

CreativeDocument schemaVersion 1 stores contentVersion, learner identity, source page, title, vector strokes, region colors, field note, timestamp and optional completion/raster data. New draft ids include the source version. Existing 2026-12-16.3 drawings resolve against archived-content.json so old marks retain their geometry. A saved-drawing/current-activity switch preserves both documents. Unknown source versions are rejected rather than applying marks to unrelated art. Print snapshots retain their selected source.

Learner-scoped IndexedDB integrates with the v5 record export/restore/delete flow. Validation bounds tools, colors, coordinates, stroke/point counts, titles and imports; SVG uses a restrictive element/attribute allowlist. Save/quota errors keep work in the tab and offer retry/recovery. Imported recovery opens as a copy. Browser origins store separate data; use record export/restore to transfer between localhost and a deployed site.

## Rebuild and verify

Use existing Bun/Node, Python with Pillow/pypdf/pypdfium2, and installed Playwright/Chrome. PLAYWRIGHT_MODULE and CHROME_PATH may point to installed runtimes. No new app/runtime dependency was added. Rebuilding the shipped SVGs needs no image API, credentials or Potrace installation:

~~~sh
bun run color-learn:source
bun run typecheck
bun test ./tests
bun run build
bun run test:studio
bun run color-learn:preflight
bun run test:cache
bun run verify:bank
bun run audit:bank
bun run audit:bands
bun run audit:k2
~~~

Edit scripts/color-learn/storyboards.json for authored content, then run color-learn:source. build-illustrated.cjs reuses shipped SVGs; native PNG conversion is only needed for changed illustrations, with POTRACE_MODULE pointing to pinned 2.1.8. render-books.cjs writes both masters and publication.json hashes; audit-illustrations.cjs checks all 138 native layouts. color-learn:print rebuilds PDFs from the canonical catalog/SVGs. Old sparse-art generators are guarded against overwriting the new catalog. Release checks reject incomplete subject coverage or stale catalog/art/PDF bytes. postbuild.mjs fingerprints stable-name PDFs and illustrations for cache updates. Test evidence stays in ignored artifacts/color-learn.

Test the /Aethera-Academy/ build separately with VITE_BASE=/Aethera-Academy/ and test:studio:base, then restore the root build. check:release --built checks source/public/build patterns and private filenames; it is not a security certification. Offline installation caches the complete artwork and masters and therefore uses substantial device storage (about 190 MB (181 MiB) for both illustrated collections and native downloads).

The user authorized committing and pushing this expansion; file 05 records the final remote outcome. Physical printing, real Safari/iOS/Android hardware and assistive-technology testing remain outside the verified scope. Worksheet Studio now uses printed labels of at least 8 pt; all 16 mode/band cases passed without small-text warnings. Vite reports an advisory size warning for the lazy ColorLearn chunk; the main entry stays within its existing 400 KiB budget.

## Art Studio and app polish

All ten Art Studio identities now have distinct detailed scenes: The crest, Kip the Cyber-Fox, Sprout lifting, Delivery truck, Bridge, House frame, Simple circuit, Rocket, Star badge and Ringed planet. These add 4,933 regions to the 25,894 learning regions (30,827 total). studio-content.json owns their layouts; studio-storyboards.json, studio-sources.json and build-art-studio.cjs retain source provenance and reproduce them from shipped SVGs. Old legacyActivity geometry remains available as classicLegacyActivity for saved 2026-12-16.3 work. Gallery source switching uses a separate current draft id, preserving the saved copy.

The app offers 69-page learning masters and separate 10-page Art Studio masters in Letter/A4. File 04 combines the 69 learning sheets and 10 Art Studio sheets into one 79-page Letter proof. Rebuild native PDFs from source rather than copying this combined proof over an individual app download.

Home/Play now feature real artwork and direct library/build/studio links. Home recommendations respect the currently selected grade band even when older history contains now-locked labs. Coach has a visible three-step introduction and corrected mobile More/Fewer controls. Kip and Sprout reactions are finite (finished within 2.4 seconds in the source-component proof), with connected Sprout lifting geometry and reduced-motion rules.

The library and book builder use lazy/async 420px WebP previews. In the same isolated 1440×1100 initial-viewport measurement, image requests changed from 61 SVGs/82,949,725 decoded asset bytes to 10 WebPs/787,966 bytes. This excludes offline precaching and does not measure overall page-load speed. Full vectors remain the drawing/print originals.

Unsupported edits are validated before document/history replacement: 501st strokes or more than 50,000 points are refused while the last supported drawing remains recoverable. Export, clear and undo remain usable.

Additional checks: node scripts/test-art-studio-expansion.cjs; node scripts/test-studio-capacity.cjs; node scripts/test-app-polish.cjs; node scripts/test-whole-app.cjs. The whole-app Node audit needs Python only for the standard-library built_copy server (PYTHON_PATH may name its executable), while the original Python browser scripts need Python Playwright. GitHub Pages CI installs isolated Node Playwright 1.62.1 and runs the illustrated/native-layout, offline, subpath and whole-app checks.

## Expanded academy revision

- Original voxel maker islands now appear in Home's real-progress card and Play's story card. Clips start only on request; Play/Pause, offscreen/hidden pause, global note-icon music coordination, reduced-motion posters and failed-video fallback are verified. Streak, XP, level and totals come from the learner record, with no demo progress. The original earned practice tile remains available.
- The daily board now updates the quiet-lab detail after an attempt or completion, instead of continuing to claim the lab was never opened. A regression covers wrong/correct/today versus historical evidence.
- Home leads with the academy welcome; its coloring feature appears once after the daily board. All original README sections and the complete academy gallery are retained, with fresh bounded phone images and new feature screenshots.
- Pool now has nine-ball and 15-ball solo practice racks, three wood cue finishes, shaded solids/stripes, a first-contact guide and sharper canvas. Saved rack mode survives reopening and scratches re-spot safely. This is potting practice, not competitive eight-ball rules or a spin simulation.
- Memory offers 6/8/12-pair boards from 36 objects and excludes the previous collection on reset. Pattern Detective draws eight puzzles from 99 unique patterns, excludes the previous collection and includes at least five rule families. Chess/checkers have square tactile boards and roving keyboard focus; checkers pieces remain round under global corner styling.
- Sticker Pond adds four mixes, ripple/fountain/swirl interactions, and a genuine paused ring arrangement. Reduced-motion and no-WebGL modes retain static mixing/ring controls; no background animation starts without consent.
- Parent draft fields and destructive confirmations reset when the active learner changes. Progress no longer recommends a now-closed lab after a band change, and focused quests fill only from the selected band. Services accurately describes four narrator choices; Parent and Awards filters communicate selection.
- Art Studio's ten existing choices now open ten distinct full scenes. Source outlines survive brush/eraser; saved Kip reopens and prints Kip after Rocket. Old saved illustrations retain their own geometry.
- Trace checks one complete model after an explicit Check. Number corrections keep earlier valid digits. Learner tracing can be erased without damaging source ink.
- Unsupported drawing edits preserve the previous valid work and recovery. Printing freezes the selected source and saved colors; Letter/A4 use native page geometry.
- The library's corner label stays inside the hero. “Kip and kite” makes the K–2 sound task concrete. Writing guides now align to actual x-height and include a descender guide.
- Coach hints follow subject, grade band and task. Counting help no longer talks about rounding; rephrasing and ordinary hints do not disclose the numerical answer. Explicit Explain remains available.
- Worksheet Studio raises tiny printed labels to at least 8 pt, keeps all four modes at their intended page counts, and wraps the word-key row on phones.
- Word Builder cycles after its 126-word deck; the duplicate CIRCUIT is now the distinct word SWITCH. Flashcards ignores held-key repeats and names its lab selector; global shortcuts ignore editable content.
- Game Room adds Memory Match and Pattern Detective. Pool rejects canceled/secondary-pointer shots, supports keyboard aiming/power, safely re-spots scratches, and stops idle animation. Chess recognizes proven dead-material positions; casual-rule limits remain stated.
- Melody migration now removes an old local draft only after that exact tune is saved in the learner vault. Unrelated saves preserve late drafts; explicit reset/delete removes their intended copies. The previous GitHub migration timeout exposed this real data-loss race; a unit and browser regression cover it.
- Music stops queued audio on mode changes, replay, edits, mute, hiding and unmount. Beat timing, timed rests and key-repeat recording are corrected. The 8/16-step composer is included in validated learner backup/restore/reset/delete.
- Play groups tools by activity. Kip/Sprout reactions are replayable and finite. Reduced-motion removes mascot animation. Band-safe Home recommendations and mobile Coach controls retain their earlier fixes.
- Sticker Pond is optional: explicit Start/Pause/Reset/Stir, child-friendly original stickers, a 160-piece cap, bounded pixel density, offscreen/hidden pause, and static reduced-motion/no-WebGL arrangements. It does not add global autoplay or external fonts.
- Offline installation now uses six download/cache workers, retains the full library before activation, and includes worker-source changes in the deterministic cache version.
- Product-tour requests bypass the app service worker cache, including video range requests, so the separate watch page cannot replace the offline app shell. The watch page refreshes any existing worker registration. A regression verifies bypassed tour requests and preserved normal academy navigation.
- The post-deployment review test now recognizes singular “1 miss still queued”; this was a parser failure, not lost review data.

The tracing model retains54pt cap height; its x-height is derived from GLYPH_METRICS and a separate descender guide shows the bottom of g/j/q/y. See [current verification](../EXPANSION.md), media and reproducible checks.

## Final motion and presentation pass

The original earned practice tile is always visible inside Home's progress card; there is no dropdown. Its actual recorded answers determine the stack, up to sixteen blocks. Play/Pause moves the ground, orb and flag without changing earned progress. Video islands now have moving perimeter tiles, levitating construction blocks, a moving bridge model and larger character gestures. Both clips remain local eight-second 1080p loops with explicit controls and the existing academy music setting.

Sticker Pond adds Calm/Lively energy and a bounded Burst action, available by button or Space when the pond has focus. Actions and settings occupy separate rows. Reduced-motion and no-WebGL modes keep still mixing/remixing and ring arrangements. The page retains its 160-piece limit, explicit Start/Pause, reset and offscreen/hidden pause. New controls stay in their existing Home/Play/Sticker locations; no extra global tab is needed.

Observed QA: 6 motion/browser groups passed, including changing SVG transforms, Pause freezing, offscreen behavior, reduced-motion changes, snapshot mode, rendered pond pixel changes, keyboard burst, still remix, 360px controls and print styling. The existing voxel suite additionally plays ten real answers and checks ten earned blocks. Native decoded video comparisons measured 7.9% / 8.4% changed pixels at two seconds; each loop seam is smaller than that interior movement. These measures demonstrate motion, not subjective artistic certification.

The new 169.43s walkthrough has 36 actual-app scenes, explanatory captions, native 1920×1080 lossless source frames, a single H.264 encode and the academy note-icon music track at its app volume. Static-scene SSIM: 0.994315; audio: -23.2dB mean / -6.8dB peak. It covers academics, future skills, Coach, review, projects, plans, tracing, creative labs, games, music, stickers, progress, mastery, Parent, Awards, Services, curriculum and certificates. A print-only CSS correction followed capture; on-screen composition is unchanged. All original 21 README sections and the full 45-image gallery remain; only the new-feature descriptions and current media were refreshed.

Facebook 1080×1350 and LinkedIn 1200×630 images, editable HTML and ready-to-post whole-academy copy are in docs/release-media. No social account was posted to. The existing 79-page vector proof and all four native illustrated PDFs are retained unchanged. Physical printers, real mobile/GPU hardware, screen readers and subjective listening quality remain outside this automated check.

Recheck with node scripts/test-motion-polish.cjs, node scripts/test-voxel-cards.cjs, node scripts/test-sticker-expansion.cjs, node scripts/test-stickers.cjs and bun run check:product, alongside the existing academy release gates. The deployment workflow includes the new motion check.
