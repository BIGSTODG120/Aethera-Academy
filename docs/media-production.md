# Media production and presentation

The public README and social captions describe the product. Capture details, source attribution, publishing notes and QA belong here.

## Current capture

Run `node scripts/capture-product-media.cjs` after building the app. `PLAYWRIGHT_MODULE` and `CHROME_PATH` select installed browser tooling; `FFMPEG_PATH` selects a full FFmpeg executable. The script uses an isolated learner created through the normal welcome flow and completes 140 real questions across all 14 labs before recording. It never opens the owner's saved learner records.

The video uses native 1920 × 1080 PNG frames from Chrome and a single H.264 encode at CRF16, with no resizing. The app is shown at a readable page zoom, with the pool view framed to include the table. Ready scenes are joined with clean cuts, removing loading transitions. The final MP4 is captioned and includes the same local music track selected by the app’s note-icon control, at its actual app volume. The track is mixed continuously over the scene cuts with short fades and AAC audio. This does not record microphone input, narrator voices or game effects. The script verifies unclipped audio levels and the audio stream as well as decoding all video frames. The linked README preview is a lossless PNG, rather than a small, limited-color animated GIF.

Still images wait for visible images, fonts and entrance animations. Only visible images are decoded; offscreen lazy images are left alone. Phone captures show one 390 × 844 viewport at double pixel density. Desktop stills use double pixel density. The README gives the images explicit display widths and never pairs a desktop image with a full-page phone capture.

Outputs:

- `docs/expanded-walkthrough.mp4`
- `docs/walkthrough-poster.png`
- `docs/readme/*.png`
- `artifacts/color-learn/product-media/capture-report.json` (local QA)
- `artifacts/color-learn/product-media/contact.jpg` (local QA)

The script checks native frame dimensions, decodes the finished video, compares a static scene against its lossless source with SSIM, and records media size and duration in docs/media-manifest.json. Run bun run check:product to check the README assets, copy, phone captures and paper-image contrast before publishing. Visual review remains necessary: those measures do not prove every app flow is defect-free.

## Social artwork

The editable Facebook and LinkedIn layouts are in `docs/release-media/`, beside their PNG exports. The captions in `SOCIAL_POSTS.md` contain only the copy to publish. No social account has been posted to by this workflow.

`node scripts/build-release-marketing.cjs` rebuilds the artwork and captions. The images use real app screenshots across academic, creative, game, progress and family views, the academy crest, and self-hosted Plus Jakarta Sans. The font license is retained in `docs/release-media/assets/FONT-LICENSE.txt`. No VSK characters or artwork are used.

Facebook image: 1080 × 1350. LinkedIn image: 1200 × 630. Suggested descriptive alt text: “One academy. A thousand little sparks. Actual Aethera academic, creative and game screens with 14 labs, 36 hands-on projects and five games.”

## Original voxel scenes

`render-voxel-media.cjs` renders the original code-native scenes in `voxel-worlds.html` into local 1920 × 1080 MP4s and WebP posters. Three is isolated build tooling and is not added to the app runtime. The clips are silent; the cards coordinate the existing global academy music control. Motion is explicit and pauses out of view. Reduced-motion mode keeps a still poster and does not download a clip. No supplied college/demo footage is used.

To reproduce the voxel media, install `three@0.180.0` in an isolated tooling directory with `npm install --prefix <tooling-directory> --ignore-scripts --no-audit --no-fund three@0.180.0`. Point `THREE_MODULE_DIR` at that directory’s `node_modules/three`, select `FFMPEG_PATH`, then run `node scripts/render-voxel-media.cjs`. Keep the tooling directory outside the app and Git. Rendering uses installed Playwright/Chromium through the same QA runtime described above.

## Motion polish

The original earned SVG practice tile is always visible inside the progress card. Its stack contains up to sixteen blocks, one per recorded answer today; Play/Pause controls presentation only. Ground columns move together; the orb and flag move independently. Offscreen and hidden documents pause the tile. Changing to reduced motion clears playback intent, and snapshot mode stays still. The two local scenes now include moving perimeter tiles, levitating construction blocks, a moving bridge model and more visible character gestures. All loops remain eight seconds and use the existing global music setting.

Sticker Pond adds Calm/Lively impulse strength and a Burst button/Space shortcut, within the existing 160-piece limit. Action buttons and settings occupy separate rows. Reduced-motion and unavailable-WebGL modes provide a still Remix action. These controls belong to the existing cards and Sticker Pond page, keeping global navigation unchanged.

Run `node scripts/test-motion-polish.cjs` to compare actual transforms and rendered canvas pixels across Play, Pause and reduced-motion changes, and check 360px layout. The walkthrough explains each academy section, includes the visible earned tile and demonstrates Lively sticker motion and a burst. Captions belong to the recording, not the app.
