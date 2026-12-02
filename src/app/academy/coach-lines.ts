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
