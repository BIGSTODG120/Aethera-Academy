# Media production and presentation

The public README and social captions describe the product. Capture details, source attribution, publishing notes and QA belong here.

## Current capture

Run `node scripts/capture-product-media.cjs` after building the app. `PLAYWRIGHT_MODULE` and `CHROME_PATH` select installed browser tooling; `FFMPEG_PATH` selects a full FFmpeg executable. The script uses an isolated learner created through the normal welcome flow and completes a real Math mission before recording. It never opens the owner's saved learner records.

The video uses native 1920 × 1080 PNG frames from Chrome and a single H.264 encode at CRF16, with no resizing. The app is shown at a readable page zoom, with the pool view framed to include the table. Ready scenes are joined with clean cuts, removing loading transitions. The final MP4 is silent, captioned, and ready for browser playback. The linked README preview is a lossless PNG, rather than a small, limited-color animated GIF.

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

`node scripts/build-release-marketing.cjs` rebuilds the artwork and captions. The images use the original Aethera discovery illustration, the academy crest, and self-hosted Plus Jakarta Sans. The font license is retained in `docs/release-media/assets/FONT-LICENSE.txt`. No VSK characters or artwork are used.

Facebook image: 1080 × 1350. LinkedIn image: 1200 × 630. Suggested descriptive alt text: “Aethera Academy's illustrated discovery world beside the words Curiosity. In full color., with 14 subject labs, 67 illustrated pages and five games.”
