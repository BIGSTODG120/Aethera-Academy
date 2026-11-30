// Communication & debate: claims, evidence, fallacies, listening and the
// persuasion skills that stay valuable whatever the tools become.

import { draft, numeric, type Draft } from './core'

const FALLACIES: [string, string][] = [
  ['"Everyone believes it, so it must be true." Which fallacy is this?', 'Bandwagon'],
  ['"You are wrong because you are young." Which fallacy is this?', 'Ad hominem'],
  ['"If we allow this, everything will collapse." Which fallacy is this?', 'Slippery slope'],
  ['"It is either my plan or total failure." Which fallacy is this?', 'False dilemma'],
  ['"My opponent is a bad person, so his idea is bad." Which fallacy is this?', 'Ad hominem'],
  ['"This happened after that, so that caused it." Which fallacy is this?', 'False cause'],
  ['"You are not a doctor, so you cannot know anything about health." Which fallacy is this?', 'Appeal to authority (reversed)'],
  ['"A famous athlete says this cereal is healthy." Which fallacy is this?', 'Appeal to authority'],
  ['"If I do not get an A, my whole life is over." Which fallacy is this?', 'Catastrophizing'],
  ['"Either you agree with me or you hate learning." Which fallacy is this?', 'False dilemma'],
]

const FALLACY_POOL = ['Bandwagon', 'Ad hominem', 'Slippery slope', 'False dilemma', 'False cause', 'Appeal to authority', 'Catastrophizing', 'Straw man']

const STRUCTURE: [string, string][] = [
  ['What comes first in a formal debate speech?', 'State your claim clearly'],
  ['What must support a claim?', 'Relevant evidence'],
  ['What is a rebuttal?', 'A direct answer to the other side’s argument'],
  ['What should you do before you disagree?', 'Restate the other side fairly'],
  ['What is a counterargument?', 'The strongest point against your claim'],
  ['Why define terms at the start?', 'So both sides argue about the same thing'],
  ['What makes evidence strong?', 'It is specific, current and from a reliable source'],
  ['What is a warrant in an argument?', 'The link that explains why the evidence supports the claim'],
  ['What should a conclusion do?', 'Restate the claim and why the evidence wins'],
  ['What is the best response to a good point against you?', 'Concede it and explain why your claim still holds'],
]

const LISTENING: [string, string][] = [
  ['What is active listening?', 'Focusing fully and reflecting back what you heard'],
  ['What should you do while someone is speaking?', 'Wait before forming your reply'],
  ['What is paraphrasing?', 'Saying the idea back in your own words'],
  ['What does a clarifying question do?', 'It checks meaning instead of guessing'],
  ['What blocks listening?', 'Planning your answer while they talk'],
  ['What body language shows you are listening?', 'Facing them, eye contact, nodding'],
  ['What should you do if you missed a point?', 'Ask them to repeat or explain it'],
  ['What is the difference between hearing and listening?', 'Listening is hearing with attention'],
  ['What helps a shy speaker?', 'Give them time and ask open questions'],
  ['What is a good way to end a discussion?', 'Summarize what both sides agreed on'],
]

const VOCAB: [string, string][] = [
  ['What does "claim" mean in an argument?', 'The statement you want accepted'],
  ['What does "evidence" mean?', 'Facts or examples that support a claim'],
  ['What does "rebuttal" mean?', 'A reply that answers an opposing argument'],
  ['What does "concede" mean?', 'To admit a point is true'],
  ['What does "persuade" mean?', 'To move someone toward your view'],
  ['What does "credible" mean?', 'Believable and trustworthy'],
  ['What does "bias" mean?', 'A slant that favours one side'],
  ['What does "consensus" mean?', 'General agreement in a group'],
  ['What does "rhetoric" mean?', 'The art of speaking or writing persuasively'],
  ['What does "concise" mean?', 'Short and clear'],
  ['What does "relevance" mean?', 'A close connection to the point'],
  ['What does "anecdote" mean?', 'A short personal story'],
]

const VOCAB_POOL = ['The statement you want accepted', 'Facts that support a claim', 'A reply to an opposing argument', 'To admit a point is true', 'To move someone toward your view', 'Believable and trustworthy', 'A slant that favours one side', 'General agreement', 'The art of persuasion', 'Short and clear', 'A close connection to the point', 'A short personal story']

const TONE: [string, string][] = [
  ['How should you speak to a worried parent?', 'Calmly and with clear next steps'],
  ['How should you speak to a large audience?', 'Slower, louder, with pauses'],
  ['How should you write to a customer about a mistake?', 'Directly, apologetically and with a fix'],
  ['What tone wins a negotiation?', 'Firm but respectful'],
  ['How do you answer a hostile question?', 'Stay calm and answer the strongest part'],
  ['How should you give feedback to a teammate?', 'Specific, kind and about the work'],
  ['What makes a speech easy to follow?', 'One idea per section'],
  ['How should you handle being wrong in public?', 'Admit it quickly and correct it'],
  ['What should you do with filler words?', 'Pause instead of saying "um"'],
  ['How do you open a talk?', 'With a concrete example or question'],
]

const NEGOTIATION: [string, string][] = [
  ['What is the first step in a negotiation?', 'Understand what the other side needs'],
  ['What is a BATNA?', 'Your best alternative if no deal is reached'],
  ['What does "win-win" mean?', 'Both sides get something they value'],
  ['What should you do before naming a price?', 'Know your walk-away point'],
  ['What makes an offer credible?', 'A reason and a specific number'],
  ['What should you do when talks stall?', 'Ask what would make it work'],
  ['Why ask open questions in a deal?', 'They reveal priorities you can trade'],
  ['What is a trade-off?', 'Giving up one thing to gain another'],
  ['What ends a negotiation well?', 'A written summary both sides accept'],
  ['What should you never do in a negotiation?', 'Bluff about something you cannot deliver'],
]

const EVIDENCE: [string, string][] = [
  ['Which is stronger evidence: "My cousin says so" or a measured study?', 'A measured study'],
  ['Which is stronger: one story or a survey of 500 people?', 'A survey of 500 people'],
  ['Which is stronger: a 2019 source or a 2026 source on new technology?', 'A 2026 source'],
  ['Which is stronger: a screenshot with no source or a linked report?', 'A linked report'],
  ['Which is stronger: an anonymous post or a named expert with data?', 'A named expert with data'],
  ['Which is stronger: a rounded guess or an exact measurement?', 'An exact measurement'],
]

const SCENARIOS: [string, string][] = [
  ['Your friend says a free game is safe because it has lots of downloads. What do you ask?', 'Who made it, and what does it collect?'],
  ['A classmate says homework is pointless. What is the strongest reply?', 'Ask for evidence and offer your own'],
  ['A group cannot agree on a project topic. What is the best next step?', 'List criteria, then compare options'],
  ['Someone interrupts you in a discussion. What do you do?', 'Hold your point and invite theirs'],
  ['A teammate takes credit for your work. What is the best first move?', 'Talk to them privately with specifics'],
  ['You are losing a debate. What should you do?', 'Concede the weak point and defend your core'],
  ['A customer is angry about a late order. What do you say first?', 'Acknowledge the problem and give a time'],
]

export function buildDebate(): Draft[] {
  const out: Draft[] = []

  // Speaking pace: words = rate × minutes.
  for (const rate of [100, 110, 120, 130, 140, 150, 160]) {
    for (const minutes of [1, 2, 3, 4, 5]) {
      out.push(
        numeric(
          `pace:${rate}:${minutes}`,
          `A speaker talks at ${rate} words per minute. How many words in ${minutes} minute${minutes > 1 ? 's' : ''}?`,
          rate * minutes,
          [rate, -rate, 60, -30],
          `${rate} × ${minutes} = ${rate * minutes} words.`,
        ),
      )
    }
  }

  // Fitting words into a time limit.
  for (const words of [180, 240, 300, 360, 420, 480, 540, 600]) {
    for (const rate of [120, 150]) {
      out.push(
        numeric(
          `fit:${words}:${rate}`,
          `Your speech is ${words} words. At ${rate} words per minute, how many minutes does it take?`,
          Math.round((words / rate) * 10) / 10,
          [1, -1, 2, -2],
          `${words} ÷ ${rate} = ${Math.round((words / rate) * 10) / 10} minutes.`,
        ),
      )
    }
  }

  // Q&A time split.
  for (const total of [10, 15, 20, 30]) {
    for (const speakers of [2, 3, 4, 5]) {
      if (total % speakers !== 0) continue
      out.push(
        numeric(
          `qa:${total}:${speakers}`,
          `A panel has ${total} minutes for questions and ${speakers} speakers. How many minutes each if split evenly?`,
          total / speakers,
          [1, -1, 2, -2],
          `${total} ÷ ${speakers} = ${total / speakers} minutes each.`,
        ),
      )
    }
  }

  // Audience size math.
  for (const rows of [6, 8, 10, 12]) {
    for (const seats of [8, 10, 12, 15]) {
      out.push(
        numeric(
          `audience:${rows}:${seats}`,
          `A hall has ${rows} rows of ${seats} seats. How many people can watch a talk there?`,
          rows * seats,
          [rows, seats, 10, -10],
          `${rows} × ${seats} = ${rows * seats} seats.`,
        ),
      )
    }
  }

  const fallacies = FALLACY_POOL
  for (const [prompt, answer] of FALLACIES) {
    out.push(draft(`fallacy:${prompt}`, prompt, answer, fallacies, 'Name the pattern, not the person, so the argument can be tested.'))
  }
  for (const [prompt, answer] of STRUCTURE) {
    out.push(draft(`structure:${prompt}`, prompt, answer, STRUCTURE.map(([, value]) => value), 'Strong arguments follow a structure the audience can follow.'))
  }
  for (const [prompt, answer] of LISTENING) {
    out.push(draft(`listen:${prompt}`, prompt, answer, LISTENING.map(([, value]) => value), 'Listening is a skill you can practice, not a personality trait.'))
  }
  for (const [prompt, answer] of VOCAB) {
    out.push(draft(`vocab:${prompt}`, prompt, answer, VOCAB_POOL, 'Precise words make an argument easier to follow and harder to misread.'))
  }
  for (const [prompt, answer] of TONE) {
    out.push(draft(`tone:${prompt}`, prompt, answer, TONE.map(([, value]) => value), 'Tone decides whether people hear the message or just the mood.'))
  }
  for (const [prompt, answer] of NEGOTIATION) {
    out.push(draft(`negotiate:${prompt}`, prompt, answer, NEGOTIATION.map(([, value]) => value), 'Good deals begin with understanding, not with a number.'))
  }
  for (const [prompt, answer] of EVIDENCE) {
    out.push(draft(`evidence:${prompt}`, prompt, answer, EVIDENCE.map(([, value]) => value), 'Evidence quality decides whether a claim survives a question.'))
  }
  for (const [prompt, answer] of SCENARIOS) {
    out.push(draft(`scenario:${prompt}`, prompt, answer, SCENARIOS.map(([, value]) => value), 'In a real conversation, calm specifics beat volume.'))
  }

  return out
}
