# Explanation and narration review

This pass follows the content review at commit 9c0b7ba. The two reported keys were correct: **Bring your notebook.** is a command, and a plain telling sentence usually ends with a period. The missing part was an explanation a learner could use.

## Teaching changes

Mission feedback now gives visible numbered steps. Kip's explicit explanation uses the current card's actual working or evidence; a simpler follow-up stays with that card. Ordinary hints continue to withhold the answer. Another example must share the skill and practice band, rather than merely the subject.

Reading examples explain sentence function, punctuation names, grammatical roles, word meaning in a sentence, and passage evidence. Arithmetic uses the actual quantities, decomposes operations where useful, and shows inverse checks. Other numerical families retain source equations and explain the method and units. Authored conceptual notes distinguish science facts, civic ideas, argument terms, materials, music and practical skills. Early examples use the situation rather than a universal best-material rule or answer echo.

The mechanical comparison covers **22,958 lab-pool rows, 22,897 distinct bank prompts, and 646 subject/family combinations**. Of 22,854 rows with unchanged prompt text, 21,600 explanations changed. Six answer strings changed: four passage summaries/conclusions were narrowed to reported observations; Truman's action is described as signing the Marshall Plan into law; factor of safety is defined as a capacity-to-design-load ratio. Another 104 prompt rows were qualified or reworded, including classroom password comparisons and material/machine assumptions. These are output counts, not counts of independently discovered factual defects. Per-lab/family accounting is in [explanation-coverage.json](explanation-coverage.json).

Further corrections include iron/steel rather than generic metal keys or coins in magnet examples; no heavy-sinks/light-floats rule; reflected moonlight; melting versus evaporation; age-specific sleep guidance; conditional material properties; observed AI loss versus an expected probability average; fall-protection systems rather than a harness-alone guarantee; assessed lifting help; vapor diffusion; and precise force, thermal-energy and adaptation wording. Public password samples are not presented as recommended passwords.

## Narration

Every speech path normalizes standalone fill-in underscores to **blank**, keeps identifier underscores literal, and names punctuation-only choices. Decimal and currency values remain together. Spoken boundaries map back to the original text, including after an expanded blank; options cannot restart the prompt highlight. Cancelling a queue prevents stale callbacks from restarting it. Narrator preference changes cancel the earlier reading.

Only browser-reported local voices are used. Opera on the review PC exposed Microsoft David, Mark and Zira, all U.S. English and local; no Natural voice appeared. Automatic Kip choice prefers suitable local Microsoft voices and Zira here, while preserving explicit local choices. Pace is band-adjusted. No cloud voice, unofficial adapter or paid voice service was added. See [voice-guide.md](voice-guide.md).

The Opera voice list was inspected through its UI. A browser sample was invoked, and a separate Windows Zira Desktop WAV was generated. The model could not evaluate audio input, and the fixture's polling overwrote playback status: neither subjective warmth nor browser playback completion is certified. Instrumented speech tests verify text and wiring, not audio quality.

## Verification and boundaries

Local gates: **413 unit tests in 54 files, 319,849 assertions, zero failures**; typecheck; bank size/integrity; grade-band and K-2 rules; complete export. The all-lab browser pass previewed **2,040 distinct cards** and submitted **960 answers** over all **48 open lab/band combinations**, without immediate repeats. It exercised all three word support sets, filtered exports, restore/rotation and narrow layouts. A focused browser regression checks both screenshot questions, the principal blank, spoken names and offsets, queue cancellation, desktop/mobile feedback and Kip's explicit/simpler explanation. Eight original Python route, announcement, print and curriculum gates passed locally.

The first full run found stale Services samples and a spelling-guard false positive for the valid U.S. word specialist. Samples were regenerated and the guard corrected with a regression. A route audit initially observed the lazy question library before its heading loaded; it now waits for visible route content while retaining the exact one-heading assertion. These failures are not relabelled as successful initial runs.

The first GitHub run stopped before deployment when its K-2 mission sampled the complex proper-name capitalization card containing Interstate 95. The twelve multi-part proper-name/title examples now explicitly belong to grades 3–5; K-2 retains its letter and sentence-mark tasks. A regression checks every card in that family. This was corrected in content placement rather than removing the gate or rerunning until a different random sample passed.

A second CI run timed out in the illustrated collection walk after its preceding studio scenarios passed. The unchanged full sequence and a separate 57-activity walk both passed locally; the CI-only timeout was not independently reproduced. The static collection checks now open and close a page for each activity, bounding retained page/history resources while preserving every heading, ink and region assertion. Failure logs include the URL and page text, and CI retains diagnostic artifacts. No unproven application defect is attributed to that timeout.

The next CI run passed the studio checks but found an unstable answer-button hit area near the end of the 960-answer mission sweep. This defect was reproduced locally: a pointer half a pixel inside the bottom edge made the button alternate vertically by 2 pixels each animation frame. Answer hover feedback now changes color and shadow without moving the clickable area. A browser regression samples 30 frames at that edge and requires a stationary target; normal clicks and all mission assertions remain in place.

The complete row/family scan is structural and compares authored output. Prior independent numerical/factual coverage is documented in [content-audit.md](content-audit.md). This pass adds targeted source review and regressions; **21,600 changed explanations do not equal 21,600 independent semantic verifications**. No full educator/standards certification is claimed. The length/answer-echo scanner is a triage aid, not a semantic oracle; correct brief spelling cues can remain candidates. Real assistive-technology hardware, every device/voice, physical printers and individual reading levels remain outside measured coverage.

Learner scores remain historical records. Reworded question IDs can appear as new practice; unchanged IDs continue rotating with the saved ledger. Academy sections, games, artwork, books and the whole-academy video remain. The video's original capture provenance is unchanged; it does not show this explanation update.

## References and reproduction

- [Explicit instruction: small steps, rationale and supported practice](https://www.readingrockets.org/topics/curriculum-and-instruction/articles/16-elements-explicit-instruction)
- [MDN: local and remote voices](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService), [Microsoft: supported voices](https://support.microsoft.com/en-us/accessibility/windows/narrator/appendix-a-supported-languages-and-voices)
- [CDC: sleep by age](https://www.cdc.gov/sleep/about/)
- [NASA: magnets and metals](https://nasaeclips.arc.nasa.gov/shared_assets/resources/magnets-and-metals-student-packet/NASA_Spotlite_Magnets_and_Metals_Interactive_Lesson_Plan_STUDENT_Packet508.pdf)
- [NIST: password creation](https://www.nist.gov/cybersecurity-and-privacy/how-do-i-create-good-password)
- [National Archives: Marshall Plan](https://www.archives.gov/milestone-documents/marshall-plan), [Peace Corps: history](https://www.peacecorps.gov/about-the-agency/history/)
- [OSHA: fall-protection systems](https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.140), [material handling](https://www.osha.gov/otm/section-7-ergonomics/chapter-1)
- [DOE: vapor barriers and diffusion](https://bsesc.energy.gov/energy-basics/vapor-barriers)

Run `bun test ./tests`, `bun run typecheck`, `bun run verify:bank`, `bun run audit:bank`, `bun run audit:bands`, `bun run audit:k2`, and `bun run audit:content`. Build before `node scripts/test-explanation-narration.cjs`, `node scripts/test-coach-help.cjs` and `node scripts/test-content-preview.cjs`. CI also runs the original route, announcement, print, curriculum and whole-academy gates before publication.
