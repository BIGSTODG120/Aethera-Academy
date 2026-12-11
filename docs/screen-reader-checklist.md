# Screen-reader checklist

The app has been checked with axe-core and the keyboard, but nobody has listened
to it with a screen reader. This is the list to read out, in order, so that check
can be done by a person in about half an hour. **Until it is done, the docs must
not claim screen-reader support.**

## Setup

- Windows: NVDA, free from nvaccess.org, with Edge or Chrome.
- macOS: VoiceOver (Cmd-F5), with Safari or Chrome.
- Turn the app's own read-aloud off for the first pass (Parent → Settings →
  Voice), then repeat step 4 with it on.
- Seed a learner so the pages open: the app opens on Welcome with an empty vault.

## What to read, and what to expect

1. **Home.** Tab from the top. Expect: "Skip to content" first, then the nav,
   the streak and XP values read as words, then each lab card announced as a
   link with its lab name. Nothing repeats twice.
2. **A mission (`/quest/math`).** Expect the question and its four options read
   once, each option a button with its number and text. No unlabelled buttons.
3. **The verdict.** Pick an answer. Expect one announcement of right or wrong,
   and the reasoning read after it. **Listen for the same sentence twice** — the
   verdict sits in an `aria-live="polite"` region and the app can also speak it
   with narration on. Two readings is a defect, not a preference.
4. **With read-aloud on.** Repeat step 3. Expect either the screen reader or the
   app's voice, not both saying the same sentence at once.
5. **Parent corner pin (`/parent`).** Enter a wrong PIN. Expect the message read
   as an alert, once, and focus left where the error can be fixed.
6. **A finished mission.** Expect the celebration overlay to announce its result
   and to carry focus, and the close control to have a name.
7. **Services (`/services`).** Expect the demo question, its options and the
   "Try a real question" heading to read in a sensible order, and the band
   buttons to say which one is pressed.

## Recording the result

Write what was heard, per step, in the working note `Aethera-Implemented-Features.txt`
(kept off this repository), section 10
(NOT DONE / NOT VERIFIED), and remove the "nobody listened" line once every step
has been heard. Keep the wording narrow: a screen-reader pass is not a WCAG
audit, and NVDA plus VoiceOver is two readers, not every reader.

## Known risks to listen for

- The verdict may be spoken twice (step 3) when narration is on. The wiring is
  fixed: the live region only carries the verdict when narration is off, and
  `bun run check:announce` proves which channel speaks. Still listen for it —
  a reader can announce a mounted region that a script cannot hear.
- The celebration overlay may not move focus, so it could be read out of order.
- The demo's band buttons use `aria-pressed`; a reader should say "pressed", not
  just repeat the grade.
