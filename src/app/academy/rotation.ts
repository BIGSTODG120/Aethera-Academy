// Which questions a learner has already answered, so a new mission can deal
// fresh ones instead of the same ten again.
//
// The answer log is already on the device and already survives a reload, a
// restore and a move to a new tablet, so rotation needs no new saved field.
// The match is on the prompt, not the row id: a log row carries a unique suffix
// and an older record may carry no question id at all, while the prompt is what
// the child actually saw. A prompt answered once is not dealt again until the
// band runs out; then the oldest answers come back first, so a later turn still
// has ten cards and the newest answers stay out of sight longest.

/** The part of a logged answer rotation needs. */
export interface SeenAnswer {
  /** Unique per answer, not the question: one question can be logged twice. */
  id: string
  /** The bank question, when the record carries it. */
  questionId?: string
  subject: string
  prompt?: string
  at: number
}

/** How the bank compares two prompts: case and spacing do not matter. */
export function promptKey(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim()
}

/**
 * Prompts this learner has answered in one lab, oldest first. The newest
 * `limit` are enough to keep a full turn fresh many times over, and a cap keeps
 * the list cheap to pass around.
 */
export function seenPrompts(answers: readonly SeenAnswer[], subject?: string, limit = 600): string[] {
  return answers
    .filter((answer) => !subject || answer.subject === subject)
    .filter((answer) => typeof answer.prompt === 'string' && answer.prompt.trim().length > 0)
    .slice()
    .sort((left, right) => left.at - right.at)
    .slice(-limit)
    .map((answer) => promptKey(answer.prompt as string))
}

/** Question ids this learner has answered in one lab, oldest first. */
export function seenIds(answers: readonly SeenAnswer[], subject?: string, limit = 600): string[] {
  return answers
    .filter((answer) => !subject || answer.subject === subject)
    .slice()
    .sort((left, right) => left.at - right.at)
    .slice(-limit)
    .map((answer) => answer.questionId ?? answer.id)
}
