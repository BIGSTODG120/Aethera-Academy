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
    'Read your choice in the whole sentence. Check its meaning and the clue, even when the words sound familiar.',
  ],
  science: [
    'Ask what is changing and what is staying the same. That pair is usually the whole question.',
    'A good observation says what you saw, not what you expected to see.',
  ],
  social: [
    'Find the place on a map before the story. Geography explains a lot of history.',
    'Ask who made a rule, who has to follow it, and what rights and responsibilities are involved.',
  ],
  health: [
    'Pick the answer that helps the body now and still helps it tomorrow.',
    'Sleep, water, food and movement come before any clever trick.',
  ],
  money: [
    'Label money coming in and money going out. Check whether the question asks for a cost, a balance, or a comparison.',
    'A percent is only ever a fraction of something. Name the something first.',
  ],
  cyber: [
    'If a message wants you to hurry, stop. Urgency is the oldest trick there is.',
    'Use a long, unique secret for each account. A trusted password manager can help; a familiar phrase or public example can still be predictable.',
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
  'Read the question twice: once for the situation, once for the clues that answer the task.',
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
export function distractorHint(question: TutorQuestion, picked: string, gradeBand?: string): string {
  const steps = scaffold(question, gradeBand)
  if (isSequence(question.prompt)) return `You picked “${picked}”. ${steps[0]}`
  const kind = mistakeKind(question, picked)
  // A matching arithmetic value can suggest a check; proximity alone does not
  // tell us that a child rounded, doubled, or misunderstood a decimal point.
  const supported = ['sum-for-product', 'product-for-sum', 'reversed-subtraction',
    'added-instead-of-subtracted', 'used-the-whole', 'used-the-percent', 'area-as-perimeter', 'perimeter-as-area']
  if (supported.includes(kind)) return `You picked ${picked}. That matches ${DISTRACTOR_LINES[kind]}`
  if (kind === 'off-by-one' && /\d\s*[+×x*−-]\s*\d/.test(question.prompt))
    return `You picked ${picked}, one step off this result. ${steps[0]}`
  return `You picked “${picked}”. ${steps[0]}`
}

export interface TutorQuestion {
  prompt: string
  answer: string
  explanation?: string
  subject?: string
  family?: string
}

const isSequence = (prompt: string) => /what number comes (?:just )?(?:before|after)\b|(?:number|count)[^\n]*\b(?:before|after)\s+\d/i.test(prompt)

/** Task directions, never a worked answer with a few characters removed. */
function scaffold(q: TutorQuestion, gradeBand?: string): [string, string, string] {
  const p=q.prompt, young=gradeBand==='K-2'
  if(q.subject==='reading' && /what type of sentence/i.test(p)) {
    const sentence=p.match(/“(.+?)”/)?.[1]??'the sentence'
    return [`Read “${sentence}”. Is it telling, asking, requesting an action, or showing a strong feeling?`,
      'Look at the job of the words before looking at the final mark. Does a listener need to reply with information, do an action, or simply hear what is said?',
      'Imagine someone saying the sentence to you. Decide what they want the listener to do, then match that job with a sentence-type choice. A final mark is a clue, not the whole test.']
  }
  if(q.subject==='reading' && /punctuation|which mark|end mark/i.test(p)) return [
    'Find the job the mark needs to do. Is the sentence telling, asking, showing a strong feeling, or joining parts?',
    'Read a calm telling sentence, then an asking sentence. Their words have different jobs. Which job is named in this question?',
    'Name each mark before comparing the choices. Match its job with the exact job requested; do not choose only because you recognize the shape.']
  if(q.subject==='reading' && /part of speech/i.test(p)) return [
    'Read the whole sentence and find the highlighted word. Does it name something, show an action, or describe another word?',
    'Find the word or idea that the highlighted word connects to. What extra information does it give?',
    'Choose a word class by its job in this sentence, not just by its spelling. The same spelling can do different jobs in different sentences.']
  if(q.subject==='reading' && /plural/i.test(p)) return [
    'Start with one of the thing, then imagine more than one. How would you say the whole phrase aloud?',
    'Some words add a normal ending, but others change inside or stay the same. Compare the choices with a phrase meaning more than one.',
    'Read each proposed form after a word such as two or many. Check that it is a real plural form for this noun, rather than adding an ending twice.']
  if(isSequence(p)) {
    const back=/\bbefore\b|\bbackward/i.test(p),direction=back?'back':'forward'
    return [`Start at the number in the question. Move just one step ${direction}. Where do you land?`,
      `Use a number line or counting objects. Keep your finger on the starting number, then move one place ${direction}. What number is there?`,
      `Say the counting numbers in order. Stop after one step ${direction}, and match where you stopped to an option. Which option fits?`]
  }
  if((!q.subject||q.subject==='math')&&/count by|skip.count|\bpattern\b|\bsequence\b|comes next/i.test(p)) return [
    'Look at the numbers already shown. What change takes you from one number to the next?',
    'Check whether the same change works between each neighboring pair. What rule could you repeat?',
    'Repeat the rule once more and write ____ for the next number. Does the whole pattern still follow that rule?']
  if(/\bround\b.*\bnearest\b|\bnearest\b.*\bten\b/i.test(p)) return [
    'Find the place you are rounding to. Which digit is immediately to its right?',
    'Locate the neighboring values at the requested place. Which one is closer to the given number?',
    'Write ____ for your rounded choice and compare the distances. Did you use the requested place?']
  if(/\d\s*\+\s*\d|\baltogether\b|\bin all\b/i.test(p)) return [
    young?'Make a group for each amount. How can you put the groups together?':'Identify the amounts being combined. Which operation joins them?',
    young?'Use counters or fingers and count each item once. How will you keep track?':'Line up matching place values, or split the amounts into parts. What is your first calculation?',
    'Write ____ for the total. Check by separating it into the original amounts. Does your choice fit?']
  if(/\d\s*[−-]\s*\d|\bhow many.*left\b|\btake away\b/i.test(p)) return [
    'Find the starting amount and the amount taken away. What stays?',
    young?'Make the starting group, then move away the items being taken. What could you count now?':'Subtract matching place values, regrouping when needed. What is your first step?',
    'Write ____ for what remains. Add the removed amount back to check. Does your choice fit?']
  if(/\d\s*[×x*]\s*\d|\bequal groups\b/i.test(p)) return [
    'Find the number of equal groups and the amount in each group. What is being repeated?',
    'Draw equal groups or an array. Add one group at a time. What total are you building?',
    'Write ____ for the total. Check that every group has been counted once. Which option matches your work?']
  if(/\bpercent|%|\bfraction|\bdecimal\b/i.test(p)) return [
    'Identify the whole and the part being asked about. What does each number represent?',
    'Draw equal parts or a place-value model before calculating. How does the requested part relate to the whole?',
    'Write ____ for the requested value, then check the size and units against the whole. Does your choice make sense?']
  if(/\barea|\bperimeter|\bshape|\bsides\b|\btriangle|\brectangle|\bcircle\b/i.test(p)&&(!q.subject||q.subject==='math')) return [
    'Trace the shape or sketch it. Are you finding an edge, an inside space, or a property?',
    'Mark the information you were given on your drawing. Which parts do you need to count or measure?',
    'Write ____ for the requested property or measure. Check each part of your drawing. Which option agrees?']
  const subject=q.subject??'math'
  const bySubject:Record<string,[string,string,string]>={
    math:['Name what you need to find. Which information in the question will help?', 'Draw a model or write one step, keeping the units beside the numbers. What can you work out first?', 'Write ____ for the value you need. Check it against the question and your working. Which option fits?'],
    reading:[young?'Say the words slowly. What sound or clue do you notice?':'Read the sentence or passage again. What clue addresses the question?', 'Compare each choice with the exact words or sounds in the question. Which choice has a clue supporting it?', 'Put your choice back into the sentence or question. Can you point to a clue that supports it?'],
    science:['Notice what the question asks you to observe or explain. What evidence is given?', 'Separate what is observed from what is guessed. Which choice agrees with the observations?', 'Test your choice against the evidence, one detail at a time. What supports it?'],
    social:['Find who, where, or when the question is about. What detail matters?', 'Look for a clue about the place, event, rule, or source. Which choices can that clue support?', 'Check your choice against the stated facts. What reason can you give?'],
    health:['Think about the situation and the person who needs help. What is a safe first step?', 'Compare the choices for safety and wellbeing. Which choice fits this situation?', 'Check whether your choice helps without adding a risk. Who could help if you are unsure?'],
    money:['Find what is being earned, spent, saved, or compared. What do the amounts mean?', 'Use tokens or a simple record to show what changes. What calculation or decision is needed?', 'Write ____ for the amount or choice. Check the units and whether the result fits the situation. What do you notice?'],
    cyber:['Pause and identify what information or action is being requested. Is anything private or unexpected?', 'Compare the choices for privacy and safety. How could the request be checked through a trusted route?', 'Imagine following each choice. Which protects the person and their information, and why?'],
    ai:['Identify the examples, pattern, or prediction in the question. What information is available?', 'Ask whether the examples represent the situation being tested. What might be missing?', 'Check a proposed choice against the stated examples and limits. What evidence supports it?'],
    debate:['Find the claim or question being discussed. What reason is offered?', 'Separate a reason from an opinion or an unsupported claim. Which choice addresses the actual issue?', 'Try explaining your choice fairly to someone who disagrees. What evidence supports it?'],
    engineering:['Name the problem and the design limits. What must the solution do?', 'Compare the choices against the same constraints. What could you observe in a safe model test?', 'Check your choice for function, evidence, and limits. What would show whether it works?'],
    music:['Listen to or read the pattern in the question. What repeats or changes?', 'Tap or mark the beats slowly before comparing the choices. What are you keeping track of?', 'Try your proposed pattern again and check it against the question. Which choice fits?'],
    trades:['Read the task and its safety conditions first. What needs to be checked?', 'Identify the tool, material, or measurement needed before work begins. Which choice fits?', 'Check your choice against the stated task and safe practice. Who should help with a real task?'],
    construction:['Read the plan or situation and identify the constraint. What needs to be checked first?', 'Compare the stated dimensions, materials, or safety conditions. Which choice respects them?', 'Check your choice against the plan rather than a guess. What evidence supports it?'],
    logistics:['Identify what must move, where it must go, and any limits. What is the goal?', 'Compare routes, order, capacity, or time using the information given. What should you calculate or check first?', 'Trace your chosen plan from start to finish. Does it meet every stated limit?'],
  }
  return bySubject[subject]??bySubject.math
}

export function rephraseQuestion(question:TutorQuestion,gradeBand?:string):string {
  return `In other words: ${scaffold(question,gradeBand)[0]}`
}

export function coachingTip(question:TutorQuestion,gradeBand?:string):string {
  return scaffold(question,gradeBand)[0]
}

/** The first sentence of a worked explanation, on one line. */
export function firstSentence(text: string): string {
  const first = text.split(/(?<=\.)\s/)[0] ?? text
  return first.replace(/\s+/g, ' ').trim()
}

/** Explicit explanations retain the bank's actual evidence and working. */
export function explanationSteps(q: TutorQuestion): string[] {
  const sequence = q.prompt.match(/(?:just )?(before|after)\s+(\d+)/i)
  if ((!q.subject || q.subject==='math') && sequence) {
    const n=Number(sequence[2]), before=sequence[1].toLowerCase()==='before'
    return [`Start at ${n}. “${before?'Before':'After'}” means move one counting step ${before?'backward':'forward'}.`,
      `That step is ${n} ${before?'−':'+'} 1 = ${q.answer}.`,
      `Check the order: ${before?q.answer:n}, ${before?n:q.answer}. The requested neighboring number is ${q.answer}.`]
  }
  const text=(q.explanation??'').trim()
  if(!text) return ['This card does not yet have a worked explanation. Ask a grown-up to review it with you.']
  const sentences=text.match(/.*?[.!?][”"')\]]*(?=\s|$)|.+$/g)??[text]
  const steps:string[]=[]
  for(const sentence of sentences){const s=sentence.trim();if(!s)continue
    if(steps.length&&/\b(?:U\.S\.|e\.g\.|i\.e\.|Dr\.|Mr\.|Jr\.)$/.test(steps[steps.length-1]))steps[steps.length-1]+=' '+s
    else steps.push(s)
  }
  return steps
}

export function explainedAnswer(q:TutorQuestion):string {
  return `Answer: ${q.answer}. Let’s work through the reason.\n${explanationSteps(q).map((step,i)=>`${i+1}. ${step}`).join('\n')}`
}

export function simplerExplanation(q:TutorQuestion):string {
  const steps=explanationSteps(q)
  return `In simpler words: ${steps.slice(0,2).join(' ')}${steps.slice(0,2).join(' ').includes(q.answer)?'':` This leads to ${q.answer}.`}`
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
  gradeBand?: string
}

/**
 * Three task-aware scaffolds. Explanations are deliberately not used: literal
 * redaction cannot catch number words, synonyms or equivalent expressions.
 */
export function hintLadder(
  question: TutorQuestion,
  context: HintContext,
): string {
  const wrong = context.picked ?? null,steps=scaffold(question,context.gradeBand)
  if (context.step <= 1) {
    return wrong ? `Hint 1 — ${distractorHint(question, wrong, context.gradeBand)}` : `Hint 1 — Read it once more. ${steps[0]}`
  }
  if (context.step === 2) {
    const lead = wrong ? `Your earlier choice was ${wrong}. Recheck the starting information in the question. ` : ''
    return `Hint 2 — ${lead}${steps[1]} Write ____ for what you need to find. What will you try?`
  }
  return `Hint 3 — ${steps[2]} Keep ____ in your working until you have checked your choice.`
}
