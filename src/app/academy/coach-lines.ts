// Hand-written lines for Kip Coach. Keeping them out of the page means the
// tutor logic stays readable and every line can be reviewed for tone, accuracy
// and US spelling without scrolling through JSX.

/** Wholesome, academy-adjacent jokes. No punchline depends on a put-down. */
export const JOKES = [
  'Why was the equal sign so humble? It knew it was not greater or less than anyone else.',
  'What do you call a fish with no eyes? A fsh. Spelling matters.',
  'Why did the pencil break up with the eraser? It felt rubbed the wrong way.',
  'Why did the zero refuse to join the number line? It had nothing to add.',
  'What did the circle say to the triangle? You are so well rounded.',
]

/** Two practical tips per lab, short enough for a child to hold in mind. */
export const TIPS: Record<string, [string, string]> = {
  math: [
    'Try the same numbers with a friendlier pair first. If the method works small, it works big.',
    'Estimate before you calculate, then check whether your exact answer is close to the estimate.',
  ],
  reading: [
    'Read the question first, then hunt for the one sentence in the passage that answers it.',
    'Say the answer out loud before you pick it. If it sounds wrong, it usually is.',
  ],
  science: [
    'Ask what is changing and what is staying the same. That pair is usually the whole question.',
    'A good observation says what you saw, not what you expected to see.',
  ],
  social: [
    'Find the place on a map before the story. Geography explains a lot of history.',
    'Ask who made the rule and who has to follow it. That is most of civics.',
  ],
  health: [
    'Pick the answer that helps the body now and still helps it tomorrow.',
    'Sleep, water, food and movement come before any clever trick.',
  ],
  money: [
    'Write the money going out before the money coming in. The gap is the answer.',
    'A percent is only ever a fraction of something. Name the something first.',
  ],
  cyber: [
    'If a message wants you to hurry, stop. Urgency is the oldest trick there is.',
    'A password you can say out loud as a phrase is easier to keep and harder to guess.',
  ],
  ai: [
    'Ask what data the pattern came from before you trust the pattern.',
    'A confident answer is not the same as a correct one. Check the evidence.',
  ],
  debate: [
    'Say the other side fairly first. Then your answer sounds like thinking, not noise.',
    'One clear reason beats five loud ones.',
  ],
  engineering: [
    'Find the weakest point on purpose, then make that part stronger.',
    'Measure twice. The second measurement is the one that saves the build.',
  ],
  music: [
    'Count out loud before you play. The beat is easier to keep than to find again.',
    'Clap the rhythm first, then play it. Your hands follow your voice.',
  ],
  trades: [
    'The right tool makes the job shorter and your hands safer.',
    'Check the measurement against the drawing before you cut anything.',
  ],
  construction: [
    'Level and square first. Everything after that depends on those two.',
    'A drawing you can read is safer than a guess you can explain.',
  ],
  logistics: [
    'Draw the route before the load. Distance and time are different questions.',
    'Count the whole trip, not just the drive.',
  ],
}

export const GENERIC_TIPS = [
  'Read the question twice: once for the story, once for the numbers.',
  'Say what the question is asking before you look at the options.',
]

const FALLBACK_TIPS: [string, string] = [GENERIC_TIPS[0], GENERIC_TIPS[1]]

export function tipsFor(subjectId: string): [string, string] {
  return TIPS[subjectId] ?? FALLBACK_TIPS
}

/**
 * Hints that name the mistake behind the option a child actually chose. The
 * bank builds wrong options from real slips (one off, place value, the two
 * numbers added instead of multiplied), so the chosen distractor can be read
 * back and named without a model, a key or a network call.
 *
 * Every line ends in a question and none of them contains the answer.
 */
export const DISTRACTOR_LINES = {
  'off-by-one': 'one step off — count the last step again: did you include it once, or twice?',
  'place-value': 'a place-value slip — one column moved a whole place too far. Line the digits up and add that column again?',
  'decimal-point': 'a decimal point in the wrong spot — where does the point belong in the numbers you were given?',
  doubled: 'double the right value — did one quantity get counted twice?',
  halved: 'half of the right value — which step did you leave out?',
  'sum-for-product': 'the two numbers added — how many groups are there, and how many in each group?',
  'product-for-sum': 'the two numbers multiplied — nothing here asks for groups. What does “altogether” mean for these two numbers?',
  'reversed-subtraction': 'the smaller number minus the larger one — which number is being taken away from which?',
  'added-instead-of-subtracted': 'the two numbers added — a word like “left” or “away” asks for the opposite move. Which one?',
  'used-the-whole': 'the whole amount before the percent is taken — what is the percent doing to that whole?',
  'used-the-percent': 'the percent itself, not the part of the whole — what is that percent of?',
  'area-as-perimeter': 'the distance around the shape — this one asks what fits inside. Which two sides do you multiply?',
  'perimeter-as-area': 'the space inside the shape — this one walks the edge. How many sides are there, and how long is each?',
  sign: 'the right size with the wrong sign — which direction is the change going, up or down?',
  rounded: 'a rounded value — the question asks for the exact one. What did the rounding drop?',
  'near-miss': 'close but not exact — rerun that last step without rounding: what changes?',
  'numeric-other': 'a number from some other step — which step in your working produced it, and is that the step the question asks for?',
  'word-choice': 'a word that has to fit the sentence — read the sentence with it in place. Does it mean what the question needs?',
} as const

export type MistakeKind = keyof typeof DISTRACTOR_LINES

const has = (text: string, pattern: RegExp) => pattern.test(text)

function asNumber(text: string): number | null {
  const raw = text.trim().replace(/,/g, '').replace(/^\$/, '')
  const fraction = raw.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/)
  if (fraction) {
    const value = Number(fraction[1]) / Number(fraction[2])
    return Number.isFinite(value) ? value : null
  }
  const plain = raw.match(/^(-?\d+(?:\.\d+)?)(?:\s*[a-z%°]+[a-z0-9/°²³]*)?$/i)
  if (!plain) return null
  const value = Number(plain[1])
  return Number.isFinite(value) ? value : null
}

const close = (a: number, b: number) => Math.abs(a - b) < 1e-9

/**
 * Name the slip that turns the right answer into the chosen one. Numeric
 * distractors are read against the question's own numbers; a word option is
 * read against the sentence it has to fit.
 */
export function mistakeKind(question: { prompt: string; answer: string }, picked: string): MistakeKind {
  const answer = asNumber(question.answer)
  const chosen = asNumber(picked)
  if (answer === null || chosen === null || close(answer, chosen)) return 'word-choice'

  const prompt = question.prompt
  const diff = chosen - answer

  if (close(Math.abs(diff), 1)) return 'off-by-one'

  const rect = prompt.match(
    /(\d+(?:\.\d+)?)\s*(?:cm|m|mm|in|ft)?\s*(?:wide|long)[^.\n]*?(\d+(?:\.\d+)?)\s*(?:cm|m|mm|in|ft)?\s*(?:tall|high|deep)/i,
  ) ?? prompt.match(/(\d+(?:\.\d+)?)\s*(?:cm|m|mm|in|ft)?\s*by\s*(\d+(?:\.\d+)?)\s*(?:cm|m|mm|in|ft)/i)
  if (rect) {
    const width = Number(rect[1])
    const height = Number(rect[2])
    if (has(prompt, /\barea\b/i) && close(chosen, 2 * (width + height))) return 'area-as-perimeter'
    if (has(prompt, /\bperimeter\b/i) && close(chosen, width * height)) return 'perimeter-as-area'
  }

  const percent = prompt.match(/(\d+(?:\.\d+)?)\s*%\s*of\s*\$?(\d+(?:\.\d+)?)/i)
  if (percent) {
    const rate = Number(percent[1])
    const whole = Number(percent[2])
    if (close(chosen, whole)) return 'used-the-whole'
    if (close(chosen, rate)) return 'used-the-percent'
  }

  const times = prompt.match(/(\d+(?:\.\d+)?)\s*[×x*]\s*(\d+(?:\.\d+)?)/i)
  if (times) {
    const a = Number(times[1])
    const b = Number(times[2])
    if (close(chosen, a + b)) return 'sum-for-product'
  }

  const plus = prompt.match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/)
  if (plus) {
    const a = Number(plus[1])
    const b = Number(plus[2])
    if (close(chosen, a * b)) return 'product-for-sum'
  }

  const minus = prompt.match(/(\d+(?:\.\d+)?)\s*[−-]\s*(\d+(?:\.\d+)?)/)
  if (minus) {
    const a = Number(minus[1])
    const b = Number(minus[2])
    if (close(chosen, b - a) && !close(a, b)) return 'reversed-subtraction'
    if (close(chosen, a + b)) return 'added-instead-of-subtracted'
  }

  if (answer !== 0 && (close(chosen, answer * 10) || close(chosen, answer / 10))) return 'decimal-point'
  if (close(chosen, answer * 2)) return 'doubled'
  if (answer !== 0 && close(chosen, answer / 2)) return 'halved'
  if (close(chosen, -answer)) return 'sign'
  if (close(Math.abs(diff), 10) || close(Math.abs(diff), 100) || close(Math.abs(diff), 1000)) return 'place-value'

  const relative = Math.abs(diff) / Math.abs(answer || 1)
  if (relative <= 0.05) return 'rounded'
  if (relative <= 0.15) return 'near-miss'
  return 'numeric-other'
}

/** The line Kip says after a wrong option: names the slip, asks the next question. */
export function distractorHint(question: { prompt: string; answer: string }, picked: string): string {
  const kind = mistakeKind(question, picked)
  return kind === 'word-choice'
    ? `You picked “${picked}”. ${DISTRACTOR_LINES[kind]}`
    : `You picked ${picked} — that is ${DISTRACTOR_LINES[kind]}`
}

/** The first sentence of a worked explanation, on one line. */
export function firstSentence(text: string): string {
  const first = text.split(/(?<=\.)\s/)[0] ?? text
  return first.replace(/\s+/g, ' ').trim()
}

/** The opening push, used whenever there is no chosen option to name yet. */
export const openingStep = (prompt: string) =>
  `Read it once more: “${prompt}” Which numbers matter, and what is the question asking you to find?`

/** The question's own reasoning with the answer taken out, so a hint never hands it over. */
export function blankOut(text: string, answer: string): string {
  let out = text
  for (const variant of new Set([answer.trim(), answer.trim().replace(/^\$/, ''), answer.trim().replace(/,/g, '')])) {
    if (!variant) continue
    const escaped = variant.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    out = out.replace(new RegExp(`(?<![\\w.])${escaped}(?![\\w])`, 'g'), '____')
  }
  return out
}

export interface HintContext {
  /** Ladder step, 1 to 3. */
  step: number
  /** The option the child actually chose, when there is one in the log. */
  picked?: string | null
}

/**
 * The three-step ladder as one pure function: 1 names the chosen mistake, 2
 * blanks the answer in the question's own idea, 3 blanks it in the whole chain.
 * Every step asks a question; none of them prints the answer.
 */
export function hintLadder(
  question: { prompt: string; answer: string; explanation: string },
  context: HintContext,
): string {
  const wrong = context.picked ?? null
  if (context.step <= 1) {
    return wrong ? `Hint 1 — ${distractorHint(question, wrong)}` : `Hint 1 — ${openingStep(question.prompt)}`
  }
  if (context.step === 2) {
    const lead = wrong ? `You picked ${wrong}, so start there. ` : ''
    return `Hint 2 — ${lead}The idea, with the answer blanked: ${blankOut(firstSentence(question.explanation), question.answer)} What goes in the blank?`
  }
  return `Hint 3 — the whole chain, answer blanked: ${blankOut(question.explanation, question.answer)} Fill the blanks yourself, then choose the card.`
}
