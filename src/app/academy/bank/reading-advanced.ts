import { vocabularyReason } from './teaching'
// High-school reading: tier-3 vocabulary in four shapes, plus tone and
// rhetorical purpose. Hand-banded 9-12 so the top band is not empty.

import { draft, type Draft } from './core'
import { distinctReadingOptions } from './reading'

const BAND = '9-12' as const

type Word = [word: string, meaning: string, synonym: string, antonym: string, sentence: string]

const WORDS: Word[] = [
  ['ubiquitous', 'present everywhere', 'omnipresent', 'rare', 'Smartphones are ___ in modern cities.'],
  ['pragmatic', 'practical rather than idealistic', 'practical', 'idealistic', 'She took a ___ approach to the budget.'],
  ['ambiguous', 'open to more than one meaning', 'unclear', 'explicit', 'The contract’s wording was ___.'],
  ['meticulous', 'extremely careful about detail', 'thorough', 'careless', 'He kept ___ notes of every trial.'],
  ['resilient', 'able to recover quickly', 'adaptable', 'fragile', 'The community proved ___ after the flood.'],
  ['candid', 'honest and direct', 'forthright', 'evasive', 'Her ___ reply surprised the panel.'],
  ['tenacious', 'holding on firmly', 'persistent', 'yielding', 'A ___ researcher kept testing the hypothesis.'],
  ['prudent', 'showing careful judgment', 'cautious', 'reckless', 'It was ___ to save part of each payment.'],
  ['arbitrary', 'based on random choice', 'random', 'reasoned', 'The cutoff date felt ___.'],
  ['coherent', 'logical and consistent', 'consistent', 'confused', 'The essay needed a more ___ argument.'],
  ['advocate', 'to publicly support', 'champion', 'oppose', 'Doctors ___ regular exercise.'],
  ['mitigate', 'to make less severe', 'lessen', 'worsen', 'Trees ___ the heat of a city street.'],
  ['substantiate', 'to support with evidence', 'verify', 'disprove', 'The report could not ___ its claim.'],
  ['undermine', 'to weaken gradually', 'erode', 'strengthen', 'Constant delays ___ public trust.'],
  ['concede', 'to admit as true', 'acknowledge', 'deny', 'He had to ___ that the plan had failed.'],
  ['infer', 'to conclude from evidence', 'deduce', 'guess', 'Readers ___ the motive from small details.'],
  ['scrutinize', 'to examine closely', 'inspect', 'skim', 'Auditors ___ every receipt.'],
  ['consolidate', 'to combine into one', 'merge', 'separate', 'The teams ___ their findings.'],
  ['innovate', 'to introduce something new', 'pioneer', 'imitate', 'Small firms often ___ faster than large ones.'],
  ['deteriorate', 'to become worse', 'decline', 'improve', 'The roads ___ after years of frost.'],
  ['biased', 'unfairly favoring one side', 'partial', 'impartial', 'A ___ sample skews the survey.'],
  ['empirical', 'based on observation', 'observed', 'theoretical', 'The claim needs ___ evidence.'],
  ['nuance', 'a subtle difference', 'subtlety', 'simplification', 'The translation lost the ___ of the original.'],
  ['rhetoric', 'the art of persuasive language', 'persuasion', 'plain speech', 'The speech relied on stirring ___.'],
  ['credible', 'believable and trustworthy', 'reliable', 'doubtful', 'The witness gave a ___ account.'],
  ['prevalent', 'widespread in a place or time', 'common', 'uncommon', 'The practice was ___ in the 1800s.'],
  ['redundant', 'no longer needed', 'superfluous', 'essential', 'The second warning was ___.'],
  ['concise', 'brief but complete', 'succinct', 'wordy', 'A ___ summary fits on one card.'],
  ['impartial', 'treating all sides equally', 'neutral', 'biased', 'A judge must stay ___.'],
  ['profound', 'very deep or far-reaching', 'deep', 'shallow', 'The discovery had a ___ effect on medicine.'],
]

const TONES: [string, string][] = [
  ['“Wonderful,” she said, staring at the flat tire. ', 'Sarcastic'],
  ['The old photographs smelled of cedar and summer. ', 'Nostalgic'],
  ['Submit the form by noon or the application will not be reviewed. ', 'Urgent'],
  ['The river rises 0.4 meters each spring, according to the gauge record. ', 'Objective'],
  ['How dare they close the only library in town! ', 'Indignant'],
  ['Perhaps we should consider what the other side has said. ', 'Tentative'],
  ['The little boat bobbed bravely against the gray sea. ', 'Sympathetic'],
  ['Three hundred tickets sold in the first hour alone. ', 'Matter-of-fact'],
]

const TONE_REASONS: Record<string,string> = {
  Sarcastic: '“Wonderful” is positive in isolation, but a flat tire is an unwelcome problem. The contrast suggests she means the opposite of the praise: sarcasm.',
  Nostalgic: 'The old photographs and sensory memories of cedar and summer look back to an earlier time. Those remembered details suggest nostalgia rather than a neutral report.',
  Urgent: 'The noon deadline and consequence of missing it create time pressure. Those specific cues make the tone urgent, rather than merely friendly advice.',
  Objective: 'The sentence gives a measurement and identifies the gauge record as its source. It reports evidence without an emotional judgment, supporting an objective tone.',
  Indignant: '“How dare they” expresses anger at something the speaker sees as unfair. The threatened loss of the only library gives that anger a specific cause.',
  Tentative: '“Perhaps” and “consider” leave room for discussion instead of insisting on a conclusion. These qualifying words make the suggestion tentative.',
  Sympathetic: 'Calling the boat “little” and saying it moves “bravely” against the gray sea encourages concern for its struggle. That wording suggests sympathy; tone is inferred from these cues.',
  'Matter-of-fact': 'The sentence reports a ticket count and time interval without an explicit personal judgment. “Alone” emphasizes the count, but the main wording remains a direct factual report.',
}

/** Middle-grade academic vocabulary: the words a 6-8 reader meets in science
 * and social studies text, banded 6-8 so that band is not nearly empty. */
const MIDDLE_WORDS: Word[] = [
  ['analyze', 'to break something into parts and study them', 'examine', 'ignore', 'Scientists ___ the sample before drawing a conclusion.'],
  ['contrast', 'to show how two things differ', 'differentiate', 'equate', 'The essay will ___ the two plans.'],
  ['evidence', 'facts that support a claim', 'proof', 'guess', 'The report cites ___ from three studies.'],
  ['relevant', 'closely connected to the topic', 'related', 'unrelated', 'Only ___ details belong in the summary.'],
  ['paraphrase', 'to restate in your own words', 'reword', 'quote', '___ the paragraph instead of copying it.'],
  ['summarize', 'to state the main points briefly', 'condense', 'expand', '___ the chapter in three sentences.'],
  ['emphasize', 'to give special importance to', 'stress', 'downplay', 'Diagrams ___ the water cycle.'],
  ['convey', 'to communicate an idea', 'communicate', 'conceal', 'The chart must ___ the trend clearly.'],
  ['sequence', 'the order in which things happen', 'order', 'randomness', 'List the steps in the correct ___.'],
  ['claim', 'a statement presented as true', 'assertion', 'denial', 'Support the ___ with two details.'],
  ['interpret', 'to explain the meaning of something', 'explain', 'misread', 'How do you ___ the final stanza?'],
  ['sufficient', 'enough for the purpose', 'adequate', 'insufficient', 'The sample was not ___ to prove the point.'],
  ['precise', 'exact and clearly stated', 'exact', 'vague', 'Use a ___ number, not "some".'],
  ['structure', 'the way parts are arranged', 'arrangement', 'disorder', 'The text ___ moves from problem to solution.'],
  ['connotation', 'the feeling a word carries', 'undertone', 'literal meaning', 'The word "cheap" has a negative ___.'],
  ['cite', 'to name the source of information', 'reference', 'plagiarize', 'Remember to ___ the article.'],
  ['develop', 'to build an idea in detail', 'elaborate', 'abandon', 'Writers ___ the argument across two paragraphs.'],
  ['counterargument', 'an argument against another argument', 'objection', 'agreement', 'Answer the ___ before concluding.'],
  ['objective', 'based on facts, not feelings', 'factual', 'biased', 'A lab report should stay ___.'],
  ['tone', 'the writer’s attitude toward the subject', 'attitude', 'neutrality', 'The ___ shifts from hopeful to resigned.'],
]

export function middleReading(): Draft[] {
  const out: Draft[] = []
  const meanings = MIDDLE_WORDS.map((entry) => entry[1])
  const synonyms = MIDDLE_WORDS.map((entry) => entry[2])
  const antonyms = MIDDLE_WORDS.map((entry) => entry[3])
  const lexicon = MIDDLE_WORDS.map((entry) => entry[0])
  const BAND_MIDDLE = '6-8' as const

  for (const [word, meaning, synonym, antonym, sentence] of MIDDLE_WORDS) {
    out.push({ ...draft(`mid-def:${word}`, `What does “${word}” mean?`, meaning, meanings, vocabularyReason(word, meaning, sentence)), band: BAND_MIDDLE })
    out.push({ ...draft(`mid-syn:${word}`, `Which word is closest to “${word}” meaning “${meaning}”?`, synonym, distinctReadingOptions(synonym, synonyms), vocabularyReason(word, meaning, sentence, 'synonym', synonym)), band: BAND_MIDDLE })
    if (!['analyze', 'evidence', 'paraphrase', 'sequence', 'interpret', 'connotation', 'cite', 'develop', 'counterargument', 'tone'].includes(word)) out.push({ ...draft(`mid-ant:${word}`, `Which word is the opposite of “${word}”?`, antonym, distinctReadingOptions(antonym, antonyms), vocabularyReason(word, meaning, sentence, 'opposite', antonym)), band: BAND_MIDDLE })
    out.push({ ...draft(`mid-fill:${word}`, `Choose the word meaning “${meaning}”: ${sentence}`, word, distinctReadingOptions(word, lexicon), vocabularyReason(word, meaning, sentence, 'fill')), band: BAND_MIDDLE })
  }
  return out
}

export function advancedReading(): Draft[] {
  const out: Draft[] = []
  const meanings = WORDS.map((entry) => entry[1])
  const synonyms = WORDS.map((entry) => entry[2])
  const antonyms = WORDS.map((entry) => entry[3])
  const lexicon = WORDS.map((entry) => entry[0])

  for (const [word, meaning, synonym, antonym, sentence] of WORDS) {
    out.push({ ...draft(`adv-def:${word}`, `What does “${word}” mean?`, meaning, meanings, vocabularyReason(word, meaning, sentence)), band: BAND })
    out.push({ ...draft(`adv-syn:${word}`, `Which word is closest to “${word}” meaning “${meaning}”?`, synonym, distinctReadingOptions(synonym, synonyms), vocabularyReason(word, meaning, sentence, 'synonym', synonym)), band: BAND })
    if (!['infer', 'nuance', 'rhetoric', 'empirical'].includes(word)) out.push({ ...draft(`adv-ant:${word}`, `Which word is the opposite of “${word}”?`, antonym, distinctReadingOptions(antonym, antonyms), vocabularyReason(word, meaning, sentence, 'opposite', antonym)), band: BAND })
    out.push({ ...draft(`adv-fill:${word}`, `Choose the word meaning “${meaning}”: ${sentence}`, word, distinctReadingOptions(word, lexicon), vocabularyReason(word, meaning, sentence, 'fill')), band: BAND })
  }

  for (const [line, tone] of TONES) {
    out.push({
      ...draft(
        `adv-tone:${line.slice(0, 20)}`,
        `What is the tone of this sentence? ${line}`,
        tone,
        ['Sarcastic', 'Nostalgic', 'Urgent', 'Objective', 'Indignant', 'Tentative', 'Sympathetic', 'Matter-of-fact'].filter((entry) => entry !== tone && !(['Objective', 'Matter-of-fact'].includes(tone) && ['Objective', 'Matter-of-fact'].includes(entry))),
        TONE_REASONS[tone],
      ),
      band: BAND,
    })
  }

  return out
}
