// Extra reading content for the cells that open thin: K-2 sound-and-word play,
// more middle-grade academic vocabulary and more tier-3 vocabulary.
//
// Every draft is hand-banded. The difficulty ranker splits a small pool across
// quartiles, so a pool of 98 questions cannot fill a band on its own; these
// sets say their level outright, and `liftBand` still checks each one.

import { draft, type Draft } from './core'
import { distinctReadingOptions } from './reading'

type Word = [word: string, meaning: string, synonym: string, antonym: string, sentence: string]

const EARLY = 'K-2' as const
const MIDDLE = '6-8' as const
const ADVANCED = '9-12' as const

// --------------------------------------------------------------------- K-2

/** word, its rhyme, three words that do not rhyme with it */
const RHYMES: [string, string, string, string, string][] = [
  ['cat', 'hat', 'dog', 'sun', 'bed'],
  ['dog', 'log', 'cat', 'pen', 'bug'],
  ['sun', 'run', 'log', 'cake', 'dish'],
  ['bed', 'red', 'hat', 'moon', 'sock'],
  ['top', 'mop', 'star', 'fish', 'hen'],
  ['hen', 'pen', 'boat', 'rug', 'tree'],
  ['pig', 'dig', 'mouse', 'chair', 'goat'],
  ['map', 'cap', 'ring', 'snow', 'nest'],
  ['bug', 'rug', 'lake', 'hand', 'king'],
  ['cake', 'lake', 'pig', 'top', 'bear'],
  ['star', 'car', 'bed', 'milk', 'goat'],
  ['tree', 'bee', 'cat', 'rock', 'spoon'],
  ['moon', 'spoon', 'hen', 'map', 'light'],
  ['fish', 'dish', 'cake', 'tree', 'wall'],
  ['goat', 'boat', 'pig', 'bed', 'rain'],
  ['mouse', 'house', 'sock', 'star', 'train'],
  ['bear', 'chair', 'bug', 'moon', 'dish'],
  ['light', 'night', 'map', 'hen', 'goat'],
  ['ball', 'wall', 'fish', 'bed', 'tree'],
  ['king', 'ring', 'cat', 'boat', 'snow'],
  ['sock', 'rock', 'lake', 'moon', 'hand'],
  ['train', 'rain', 'hen', 'star', 'dish'],
  ['snow', 'glow', 'cat', 'mop', 'tree'],
  ['blue', 'shoe', 'pig', 'bed', 'star'],
  ['hand', 'sand', 'moon', 'cake', 'log'],
  ['nest', 'west', 'fish', 'hat', 'ring'],
  ['milk', 'silk', 'goat', 'bug', 'train'],
  ['pen', 'ten', 'dog', 'cake', 'fish'],
  ['frog', 'log', 'sun', 'bed', 'star'],
  ['sheep', 'jeep', 'cat', 'moon', 'sock'],
]

/** word, a word that begins with the same sound, three that do not */
const SOUNDS: [string, string, string, string, string][] = [
  ['ball', 'bike', 'cat', 'sun', 'mop'],
  ['fish', 'fan', 'dog', 'cake', 'ring'],
  ['milk', 'man', 'hat', 'sun', 'pig'],
  ['sun', 'sock', 'bed', 'fish', 'tree'],
  ['cake', 'cat', 'moon', 'pig', 'hand'],
  ['dog', 'duck', 'sun', 'fish', 'king'],
  ['tree', 'top', 'bed', 'milk', 'star'],
  ['hat', 'hand', 'dog', 'cake', 'moon'],
  ['pig', 'pen', 'tree', 'sun', 'fish'],
  ['bed', 'bug', 'cat', 'mop', 'ring'],
  ['moon', 'map', 'fish', 'hat', 'pig'],
  ['star', 'snake', 'bed', 'cake', 'fish'],
  ['ring', 'rock', 'sun', 'milk', 'tree'],
  ['goat', 'game', 'pig', 'hat', 'moon'],
  ['lake', 'leaf', 'dog', 'cake', 'sun'],
  ['nest', 'net', 'fish', 'bed', 'ring'],
  ['rain', 'rope', 'cat', 'moon', 'pig'],
  ['book', 'bag', 'sun', 'hat', 'tree'],
  ['cup', 'corn', 'dog', 'fish', 'moon'],
  ['fox', 'five', 'pig', 'cake', 'bed'],
  ['van', 'vase', 'sun', 'hat', 'dog'],
  ['web', 'wing', 'cat', 'moon', 'fish'],
  ['zip', 'zebra', 'bed', 'tree', 'pig'],
  ['jam', 'juice', 'sun', 'cake', 'hat'],
  ['lion', 'lamp', 'dog', 'milk', 'star'],
  ['queen', 'quiet', 'pig', 'fish', 'bed'],
]

/** word, its opposite, three words that are not its opposite */
const OPPOSITES: [string, string, string, string, string][] = [
  ['big', 'small', 'tall', 'wide', 'heavy'],
  ['hot', 'cold', 'warm', 'dry', 'soft'],
  ['up', 'down', 'over', 'near', 'fast'],
  ['fast', 'slow', 'quick', 'loud', 'high'],
  ['happy', 'sad', 'glad', 'calm', 'kind'],
  ['day', 'night', 'noon', 'week', 'sun'],
  ['open', 'closed', 'wide', 'empty', 'new'],
  ['loud', 'quiet', 'sharp', 'high', 'strong'],
  ['wet', 'dry', 'damp', 'cold', 'soft'],
  ['full', 'empty', 'heavy', 'wide', 'open'],
  ['young', 'old', 'tall', 'fast', 'kind'],
  ['hard', 'soft', 'rough', 'heavy', 'thick'],
  ['clean', 'dirty', 'shiny', 'new', 'wet'],
  ['begin', 'end', 'start', 'jump', 'wait'],
  ['buy', 'sell', 'keep', 'pay', 'count'],
  ['push', 'pull', 'lift', 'hold', 'turn'],
  ['above', 'below', 'beside', 'behind', 'across'],
  ['early', 'late', 'soon', 'quick', 'first'],
  ['win', 'lose', 'play', 'try', 'score'],
  ['first', 'last', 'next', 'second', 'third'],
  ['near', 'far', 'close', 'left', 'high'],
  ['tall', 'short', 'wide', 'thin', 'long'],
  ['thick', 'thin', 'wide', 'flat', 'long'],
  ['brave', 'afraid', 'bold', 'strong', 'proud'],
]

/** singular, plural, three wrong forms */
const PLURALS: [string, string, string, string, string][] = [
  ['cat', 'cats', 'cates', 'catz', 'cat'],
  ['dog', 'dogs', 'doges', 'dogz', 'dog'],
  ['box', 'boxes', 'boxs', 'boxies', 'box'],
  ['bus', 'buses', 'buss', 'busies', 'bus'],
  ['baby', 'babies', 'babys', 'babyes', 'baby'],
  ['city', 'cities', 'citys', 'cityes', 'city'],
  ['dish', 'dishes', 'dishs', 'dishies', 'dish'],
  ['fox', 'foxes', 'foxs', 'foxies', 'fox'],
  ['pen', 'pens', 'pense', 'penes', 'pen'],
  ['cup', 'cups', 'cupes', 'cupps', 'cup'],
  ['hat', 'hats', 'hates', 'haties', 'hat'],
  ['tree', 'trees', 'treees', 'treeses', 'tree'],
  ['book', 'books', 'bookes', 'bookies', 'book'],
  ['ring', 'rings', 'ringes', 'ringies', 'ring'],
  ['star', 'stars', 'stares', 'starries', 'star'],
  ['train', 'trains', 'trainies', 'trainss', 'train'],
  ['cake', 'cakes', 'cakees', 'cakies', 'cake'],
  ['hand', 'hands', 'handes', 'handies', 'hand'],
]

/** sentence without its end mark, the mark it needs */
const END_MARKS: [string, string][] = [
  ['I like cake', '.'],
  ['Do you like cake', '?'],
  ['Watch out for that car', '!'],
  ['We went to the park', '.'],
  ['Can you help me', '?'],
  ['What a big dog', '!'],
  ['The sky is blue', '.'],
  ['Where is my hat', '?'],
  ['We ate lunch', '.'],
  ['How old are you', '?'],
  ['That is a huge truck', '!'],
  ['My name is Ana', '.'],
]

export function earlyReadingExtra(): Draft[] {
  const out: Draft[] = []

  for (const [word, rhyme, a, b, c] of RHYMES) {
    out.push({
      ...draft(
        `k2-rhyme:${word}`,
        `Which word rhymes with “${word}”?`,
        rhyme,
        [a, b, c],
        `“${rhyme}” ends with the same sound as “${word}”.`,
      ),
      band: EARLY,
    })
  }

  for (const [word, same, a, b, c] of SOUNDS) {
    out.push({
      ...draft(
        `k2-sound:${word}`,
        `Which word starts with the same sound as “${word}”?`,
        same,
        [a, b, c],
        `“${same}” begins with the same sound as “${word}”.`,
      ),
      band: EARLY,
    })
  }

  for (const [word, opposite, a, b, c] of OPPOSITES) {
    out.push({
      ...draft(
        `k2-opposite:${word}`,
        `Which word means the opposite of “${word}”?`,
        opposite,
        [a, b, c],
        `“${opposite}” means the opposite of “${word}”.`,
      ),
      band: EARLY,
    })
  }

  for (const [word, plural, a, b, c] of PLURALS) {
    out.push({
      ...draft(
        `k2-plural-extra:${word}`,
        `What is the plural of “${word}”?`,
        plural,
        [a, b, c],
        `One ${word}, two ${plural}.`,
      ),
      band: EARLY,
    })
  }

  for (const [sentence, mark] of END_MARKS) {
    out.push({
      ...draft(
        `k2-mark:${sentence}`,
        `Which mark belongs at the end of this sentence: “${sentence}”`,
        mark,
        ['.', '?', '!', ','].filter((option) => option !== mark),
        `“${sentence}${mark}” takes ${mark === '.' ? 'a period' : mark === '?' ? 'a question mark' : 'an exclamation mark'}.`,
      ),
      band: EARLY,
    })
  }

  return out
}

// -------------------------------------------------------------------- 6-8

/** Middle-grade words a 6-8 reader meets in science and social studies. */
const MIDDLE_WORDS: Word[] = [
  ['apparent', 'easy to see or understand', 'evident', 'hidden', 'The reason for the delay was ___.'],
  ['approximate', 'close to the real number', 'estimated', 'exact', 'Give an ___ cost, not the final one.'],
  ['attribute', 'to name the cause of something', 'credit', 'ignore', 'Historians ___ the fire to a dropped lamp.'],
  ['clarify', 'to make something easier to understand', 'explain', 'confuse', 'Please ___ the second step.'],
  ['complex', 'made of many connected parts', 'complicated', 'simple', 'A cell is a ___ system.'],
  ['emerge', 'to come into view', 'appear', 'vanish', 'New facts ___ as the study continues.'],
  ['adequate', 'enough for what is needed', 'sufficient', 'insufficient', 'The shelter was ___ for the night.'],
  ['distinct', 'clearly different from the rest', 'separate', 'identical', 'The two species have ___ markings.'],
  ['elaborate', 'to add detail to an idea', 'expand', 'simplify', 'Can you ___ on that answer?'],
  ['establish', 'to show something is true', 'confirm', 'disprove', 'Two trials ___ the result.'],
  ['evaluate', 'to judge how good something is', 'assess', 'ignore', '___ the source before you cite it.'],
  ['assert', 'to state something firmly', 'declare', 'deny', 'The authors ___ that the law failed.'],
  ['illustrate', 'to show with an example', 'demonstrate', 'obscure', 'A map can ___ the pattern.'],
  ['imply', 'to suggest without saying directly', 'hint', 'state', 'The last lines ___ that she left.'],
  ['indicate', 'to point out or show', 'show', 'hide', 'The arrows ___ the flow of water.'],
  ['maintain', 'to keep something going', 'preserve', 'abandon', 'The teams ___ a steady pace.'],
  ['minor', 'small in importance', 'slight', 'major', 'A ___ error changed one date.'],
  ['modify', 'to change something a little', 'adjust', 'preserve', 'Engineers ___ the design after testing.'],
  ['obtain', 'to get something', 'acquire', 'lose', 'Scientists ___ samples from the lake.'],
  ['perceive', 'to notice or understand something', 'detect', 'overlook', 'We ___ a change in the tone.'],
  ['persist', 'to keep going despite difficulty', 'endure', 'stop', 'The problems ___ after the fix.'],
  ['primary', 'most important', 'main', 'secondary', 'Safety is our ___ concern.'],
  ['propose', 'to put an idea forward', 'suggest', 'withdraw', 'They ___ a new schedule.'],
  ['respond', 'to answer', 'reply', 'ignore', 'They ___ to the question with data.'],
  ['restrict', 'to keep within limits', 'limit', 'allow', 'The parks ___ campfires in summer.'],
  ['significant', 'important enough to matter', 'important', 'trivial', 'The study found a ___ difference.'],
  ['verify', 'to check that something is true', 'confirm', 'assume', '___ the total before you publish it.'],
  ['transform', 'to change completely', 'convert', 'preserve', 'Heat can ___ ice into water.'],
]

export function middleReadingExtra(): Draft[] {
  const out: Draft[] = []
  const meanings = MIDDLE_WORDS.map((entry) => entry[1])
  const synonyms = MIDDLE_WORDS.map((entry) => entry[2])
  const antonyms = MIDDLE_WORDS.map((entry) => entry[3])
  const lexicon = MIDDLE_WORDS.map((entry) => entry[0])

  for (const [word, meaning, synonym, antonym, sentence] of MIDDLE_WORDS) {
    out.push({
      ...draft(`mid2-def:${word}`, `What does “${word}” mean?`, meaning, meanings, `“${word}” means ${meaning}.`),
      band: MIDDLE,
    })
    out.push({
      ...draft(
        `mid2-syn:${word}`,
        `Which word is closest to “${word}” meaning “${meaning}”?`,
        synonym,
        distinctReadingOptions(synonym, synonyms),
        `“${synonym}” is closest to “${word}”.`,
      ),
      band: MIDDLE,
    })
    if (!['attribute', 'evaluate', 'imply', 'verify'].includes(word)) out.push({
      ...draft(
        `mid2-ant:${word}`,
        `Which word is the opposite of “${word}”?`,
        antonym,
        distinctReadingOptions(antonym, antonyms),
        `“${antonym}” is the opposite of “${word}”.`,
      ),
      band: MIDDLE,
    })
    out.push({ ...draft(`mid2-fill:${word}`, `Choose the word meaning “${meaning}”: ${sentence}`, word, distinctReadingOptions(word, lexicon), `Read the completed sentence: ${sentence.replace('___', sentence.startsWith('___') ? word[0].toUpperCase() + word.slice(1) : word)}`), band: MIDDLE })
  }

  return out
}

// ------------------------------------------------------------------- 9-12

/** Tier-3 words: the register of essays, reports and long-form journalism. */
const ADVANCED_WORDS: Word[] = [
  ['aberration', 'a departure from what is normal', 'anomaly', 'norm', 'The warm week was an ___ for January.'],
  ['austere', 'plain and severe in style', 'stark', 'ornate', 'The ___ hall had no paintings.'],
  ['benevolent', 'kind and generous', 'charitable', 'cruel', 'A ___ donor paid for the library.'],
  ['complacent', 'too satisfied to keep trying', 'smug', 'vigilant', 'Success made the team ___.'],
  ['condone', 'to accept behavior that is wrong', 'excuse', 'condemn', 'The board will not ___ cheating.'],
  ['culminate', 'to reach a final point', 'peak', 'begin', 'The festival will ___ in a concert.'],
  ['cursory', 'done quickly with little attention', 'hasty', 'thorough', 'A ___ look missed the second error.'],
  ['delineate', 'to describe something precisely', 'outline', 'blur', 'The reports ___ each step of the process.'],
  ['disparage', 'to speak of something as worthless', 'denigrate', 'praise', 'Do not ___ work you have not read.'],
  ['eclectic', 'drawn from many different sources', 'varied', 'uniform', 'The playlist is an ___ mix of styles.'],
  ['exacerbate', 'to make a problem worse', 'worsen', 'relieve', 'Late buses ___ the morning delay.'],
  ['fervent', 'showing intense feeling', 'ardent', 'indifferent', 'She is a ___ supporter of the park.'],
  ['immutable', 'unable to be changed', 'fixed', 'changeable', 'The deadline is ___.'],
  ['incongruous', 'out of place', 'mismatched', 'fitting', 'The modern tower looked ___ beside the cabins.'],
  ['lucid', 'clear and easy to follow', 'intelligible', 'murky', 'The chapter gives a ___ explanation.'],
  ['negligible', 'too small to matter', 'insignificant', 'substantial', 'The price difference was ___.'],
  ['ostensible', 'stated but not necessarily true', 'supposed', 'actual', 'The ___ reason was safety.'],
  ['pernicious', 'harmful in a gradual way', 'destructive', 'harmless', 'The rumor had a ___ effect on trust.'],
  ['reticent', 'unwilling to speak freely', 'reserved', 'talkative', 'The witness was ___ at first.'],
  ['vindicate', 'to clear of blame', 'exonerate', 'accuse', 'The recordings ___ the driver.'],
]

export function advancedReadingExtra(): Draft[] {
  const out: Draft[] = []
  const meanings = ADVANCED_WORDS.map((entry) => entry[1])
  const synonyms = ADVANCED_WORDS.map((entry) => entry[2])
  const antonyms = ADVANCED_WORDS.map((entry) => entry[3])
  const lexicon = ADVANCED_WORDS.map((entry) => entry[0])

  for (const [word, meaning, synonym, antonym, sentence] of ADVANCED_WORDS) {
    out.push({
      ...draft(`adv2-def:${word}`, `What does “${word}” mean?`, meaning, meanings, `“${word}” means ${meaning}.`),
      band: ADVANCED,
    })
    out.push({
      ...draft(
        `adv2-syn:${word}`,
        `Which word is closest to “${word}” meaning “${meaning}”?`,
        synonym,
        distinctReadingOptions(synonym, synonyms),
        `“${synonym}” is closest to “${word}”.`,
      ),
      band: ADVANCED,
    })
    out.push({
      ...draft(
        `adv2-ant:${word}`,
        `Which word is the opposite of “${word}”?`,
        antonym,
        distinctReadingOptions(antonym, antonyms),
        `“${antonym}” is the opposite of “${word}”.`,
      ),
      band: ADVANCED,
    })
    out.push({ ...draft(`adv2-fill:${word}`, `Choose the word meaning “${meaning}”: ${sentence}`, word, distinctReadingOptions(word, lexicon), `Read the completed sentence: ${sentence.replace('___', sentence.startsWith('___') ? word[0].toUpperCase() + word.slice(1) : word)}`), band: ADVANCED })
  }

  return out
}
