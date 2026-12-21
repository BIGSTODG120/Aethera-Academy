# Question content and grade-band review

The school-speech question incorrectly rejected **principal** and taught **principle** as correct. That was a content defect. Passing structural tests had not established educational correctness. This release corrects that family and the other concrete findings below.

## What changed

- Corrected seven swapped commonly confused-word keys and rewrote their reasons. Bare “old” and “log” now explicitly ask for an opposite or a rhyme.
- Removed ambiguous word-use blanks and false noun antonyms. Sentence clues identify the intended sense; subject–verb questions specify present tense; standard alternate plurals are not marked wrong. Capitalization exercises now preserve meaningful case differences.
- Corrected tile-area calculations, temperature/pressure rounding directions, force/concentration wording, overlapping animal traits, misleading geography/history/language claims, medical-safety wording, compound-meter counting, cadence definitions, MFA advice and invalid logical/fallacy examples.
- Preserved meaningful numeric input precision (for example 0.012); rounded answers state their precision. Non-finite numeric inputs fail immediately.
- Replaced quota-based grade promotion with authored task/family bands. Added 70 Social Studies evidence/map/table/timeline/source tasks, 40 senior health-literacy tasks, 40 senior money tasks,200 applied senior future-skill tasks and 102 senior cyber/debate tasks. All open bands have at least 40 published questions; bands are broad practice ranges, not individual assessment or full standards coverage.
- Added 72 high-frequency words in three support sets. Learn the spelling and read a sentence, then try eight words at a time. Older learners can choose review without being assigned a kindergarten curriculum.
- Added the searchable question library, page answer reveal and filtered JSON download. The complete bank has **22,897 distinct prompts**; the fourteen lab pools hold 22,958 rows because 61 prompts also teach in another lab. No cap is used to force the published bank to match a headline.
- Added a compact per-learner rotation ledger beyond the 600-answer detail log. It survives normal save/restore, favors unseen in-band cards and uses the oldest last-seen cards after a finite pool is exhausted. Missions balance source families where supply permits; focused skill practice intentionally repeats a skill.
- Changed framework labels to identify a selected reference rather than imply verified per-question state-standard mappings. Preserved the existing academy sections, artwork, games, media and learner records. Historical answer logs remain records of what the app graded at the time; this release does not retroactively recompute past XP.

## Verification and its boundaries

The complete-bank export scans every published row for structural integrity and cross-lab key discrepancies. The 61 differently formatted/worded duplicate-pool answers were reviewed as equivalent (for example 75 versus $75); unreviewed discrepancies fail the export. This is not an automated semantic oracle.

| Lab | Independent calculations or authored-source review | Browser previews |
|---|---|---:|
| Math | 3,380 independently recomputed rows | 160 |
| Reading & Language | 152 authored entries reviewed, plus vocabulary families and targeted regressions | 160 |
| Science | 1,646 core calculations; additional early-science factual checks | 160 |
| Social Studies | 150 state facts, 60 language rows, 70 original evidence tasks | 160 |
| Health & Body | 181 stated-rate calculations and 40 senior-literacy tasks | 160 |
| Money & Ownership | 1,610 calculations plus 40 senior scenarios (20 further numeric checks) | 160 |
| Cyber Defense | 170 reviewed source-table scenarios and 48 applied numeric cases | 120 |
| AI Logic | 240 existing calculations and 40 senior tasks | 120 |
| Engineering & Making | 932 existing calculations and 40 senior tasks | 160 |
| Trades & Repair | 306 existing calculations and 40 senior tasks | 120 |
| Communication & Debate | 280 source-table entries, 94 calculations and 54 added tasks | 160 |
| Construction & Site | 805 existing calculations and 40 senior tasks | 120 |
| Logistics & Trade | 624 existing calculations and 40 senior tasks | 120 |
| Music | 235 independently counted rhythms/intervals and theory review | 160 |

The independent calculation checks derive expected values from stated quantities and equations, rather than reading the generator's answer as truth. Counts above can overlap across lab pools and must not be summed into a claim that every factual statement was independently verified. Source review and browser agreement checks provide different evidence.

- 401 unit tests in 53 files; 250,883 assertions; zero failures.
- 2040 distinct browser previews across 14 labs, at least 100 per lab, spanning all open bands.
- 960 real UI answer submissions: two ten-question missions in each of 48 open lab/band combinations, with no immediate repeats. These clicks test functionality using the source key; they are not independent factual checks.
- All three word sets completed, next-set rotation, filtered download, search/no-results, restored rotation memory and 360/390/768-pixel layouts checked.
- Typecheck, whole-bank size/integrity audit, grade-boundary audit and early-band audit passed. Senior prompts over 220 characters retain needed assumptions; they are layout/readability review items, not automatically invalid questions.

A formal independent educator review of every row, fine-grained grade assessment and standards-by-standard certification have not been performed. Legal filing rules, physical devices/printers and assistive-technology hardware are outside this content review. Existing broad curriculum and historical media should not be read as proof of those checks.

## Reproduce

`bun test ./tests`; `bun run verify:bank`; `bun run audit:bank`; `bun run audit:bands`; `bun run audit:k2`; `bun run audit:content`; `bun run test:content`. Build first for browser checks. The export writes the complete bank, a deterministic 100-per-lab sample and coverage summary under ignored `artifacts/content-audit/`. Public access is through `/question-library` and `/word-practice`.

## Selected independent references

- [MLA: principal and principle](https://style.mla.org/principle-and-principal/)
- [Common Core: common high-frequency words](https://www.thecorestandards.org/ELA-Literacy/RF/K/3/c/) and [UFLI word instruction](https://ufli.education.ufl.edu/resources/teaching-resources/instructional-activities/irregular-and-high-frequency-words/)
- [Reading Rockets: high-frequency words with phonics](https://www.readingrockets.org/topics/phonics-and-decoding/articles/new-model-teaching-high-frequency-words)
- [NIST temperature conversions](https://www.nist.gov/pml/owm/si-units-temperature)
- [Census reference regions](https://www2.census.gov/geo/pdfs/maps-data/maps/reference/us_regdiv.pdf) and [National Archives: Emancipation Proclamation](https://www.archives.gov/milestone-documents/emancipation-proclamation)
- [South African Government language context](https://www.gov.za/about-sa/south-africa-glance)
- [AAD sunscreen guidance](https://www.aad.org/public/everyday-care/sun-protection/shade-clothing-sunscreen/how-to-apply-sunscreen) and [U.S. Fire Administration cooking safety](https://www.usfa.fema.gov/prevention/home-fires/prevent-fires/cooking/)
- [FDA health-fraud education](https://www.fda.gov/drugs/emergency-preparedness-drugs/how-spot-health-fraud) and [HHS consumer health-app privacy](https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/cell-phone-hipaa/index.html)
- [Puget Sound cadence requirements](https://musictheory.pugetsound.edu/mt21c/PerfectAuthenticCadence.html)
