import { describe, test, expect } from 'bun:test'
import { cleanForSpeech, narrationChunks, speechTextMap, pickVoice, speechChunks, spokenOptions } from '../src/app/academy/voice'
import { labQuestions, SUBJECT_IDS, bandOf } from '../src/app/academy/bank'
import { explainedAnswer, explanationSteps, hintLadder } from '../src/app/academy/coach-lines'
import { teachingExplanation } from '../src/app/academy/bank/teaching'
import { draft } from '../src/app/academy/bank/core'

describe('spoken text means what the learner sees', () => {
  test('all speaker paths name blanks while identifiers stay literal', () => {
    expect(cleanForSpeech('The school ___ gave a speech.')).toBe('The school blank gave a speech.')
    expect(cleanForSpeech('Fill _: __ ___.')).toBe('Fill blank: blank blank.')
    expect(cleanForSpeech('snake_case and __init__')).not.toContain('blank')
    expect(cleanForSpeech('snake_case')).toBe('snake underscore case')
    expect(narrationChunks(['Read the ___ aloud.'])[0].text).toBe('Read the blank aloud.')
  })
  test('punctuation-only choices have audible names', () => {
    const q={options:['.','?','!','—']}
    expect(spokenOptions(q)).toBe('Number 1: period. Number 2: question mark. Number 3: exclamation point. Number 4: dash.')
    expect(cleanForSpeech('’')).toBe('apostrophe')
    expect(cleanForSpeech('“ ”')).toBe('quotation marks')
  })
  test('decimal/currency precision and negative signs survive chunking', () => {
    expect(cleanForSpeech('0.012 × -5 = -0.06')).toBe('0.012 times minus 5 equals minus 0.06')
    expect(speechChunks('It costs $2.50. The change is $0.25.').map(x=>x.text)).toEqual(['It costs $2.50.','The change is $0.25.'])
    expect(cleanForSpeech('3/4 − 1/4')).toBe('3 over 4 minus 1 over 4')
    expect(cleanForSpeech('3 * 4 = 12')).toBe('3 times 4 equals 12')
    expect(cleanForSpeech('x ≤ 3')).toBe('x less than or equal to 3')
  })
  test('read-along maps expanded words to original written positions', () => {
    const raw='The school ___ gave a speech.', m=speechTextMap(raw)
    expect(m.offsets[m.text.indexOf('blank')]).toBe(raw.indexOf('_'))
    expect(m.offsets[m.text.indexOf('gave')]).toBe(raw.indexOf('gave'))
    const chunks=narrationChunks([raw,'Number 1: principal.'])
    expect(chunks[1].start).toBeGreaterThan(raw.length)
    const spaced='  Read\n   this ___.', mapped=speechTextMap(spaced)
    expect(mapped.offsets[mapped.text.indexOf('this')]).toBe(spaced.indexOf('this'))
  })
  test('the local Microsoft preference preserves valid explicit choices and excludes remote defaults', () => {
    const voice=(name:string,localService=true)=>({name,localService,lang:'en-US',voiceURI:name}) as SpeechSynthesisVoice
    const voices=[voice('Microsoft David'),voice('Microsoft Zira Desktop'),voice('Microsoft Aria Online (Natural)',false)]
    expect(pickVoice(voices,null)?.name).toBe('Microsoft Zira Desktop')
    expect(pickVoice(voices,'Microsoft David')?.name).toBe('Microsoft David')
    expect(pickVoice(voices,'Microsoft Aria Online (Natural)')?.localService).toBe(true)
    expect(pickVoice([voices[2]],null)).toBeNull()
  })
})

describe('teaching reasons support the choice', () => {
  test('complex proper-name capitalization stays out of the earliest practice band', () => {
    const cards=labQuestions('reading').filter(q=>q.family==='cap')
    expect(cards.length).toBe(12)
    for(const q of cards)expect(bandOf(q)).toBe('3-5')
    expect(labQuestions('reading').filter(q=>bandOf(q)==='K-2'&&['k2-alphabet','punc'].includes(q.family??'')).length).toBeGreaterThan(0)
  })
  test('the screenshot sentence types explain function, not just punctuation', () => {
    const q=labQuestions('reading').find(q=>q.prompt.includes('What type of sentence')&&q.prompt.includes('Bring your notebook'))!
    expect(q.answer).toBe('Command');expect(q.explanation).toContain('listener to do an action')
    expect(q.explanation).toContain('does not need an exclamation point')
    expect(explainedAnswer(q)).toContain('\n1.');expect(explainedAnswer(q)).toContain('\n2.')
    expect(hintLadder(q,{step:1,gradeBand:'K-2'})).not.toMatch(/is a command|answer is/i)
  })
  test('the period explanation names the mark and contrasts an asking sentence', () => {
    const q=labQuestions('reading').find(q=>q.family==='punc'&&q.answer==='.')!
    expect(q.explanation).toContain('period');expect(q.explanation).toContain('telling sentence')
    expect(q.explanation).toContain('question mark');expect(q.explanation).not.toContain('mark is correct here')
    expect(explanationSteps(q).length).toBeGreaterThan(1)
  })
  test('worked calculations actually decompose the stated values', () => {
    const add=teachingExplanation('math',draft('x-add:case','What is 218 + 329?','547',['1','2','3'],'218 + 329 = 547.'))
    expect(add).toContain('218 + 320 = 538');expect(add).toContain('add 9')
    const mul=teachingExplanation('math',draft('x-mul:case','What is 36 × 4?','144',['1','2','3'],'36 × 4 = 144.'))
    expect(mul).toContain('30 × 4 = 120');expect(mul).toContain('6 × 4 = 24')
    const zero=teachingExplanation('math',draft('mul:zero','What is 0 × 4?','0',['1','2','3'],'0.'))
    expect(zero).not.toContain('÷ 0')
  })
  test('observed loss is explained as error counts times costs, not a probability average', () => {
    for(const q of labQuestions('ai').filter(q=>q.family==='senior-ai-loss')) {
      expect(q.explanation).toContain('observed total loss')
      expect(q.explanation).toContain('error count')
      expect(q.explanation).not.toContain('weights each modeled outcome by its probability')
    }
  })
  test('newly found explanations do not teach the magnetic-metal or heavy-sinks myths', () => {
    for(const q of labQuestions('science').filter(q=>q.family==='k2-magnet')){
      expect(q.explanation).toContain('does not attract every metal')
      if(q.answer==='It sticks to the magnet')expect(q.prompt).toMatch(/iron|steel/)
    }
    expect(labQuestions('money').find(q=>q.prompt.includes('picture is on a one-dollar'))?.explanation).not.toContain('worth more')
    expect(labQuestions('health').find(q=>q.prompt.includes('ages six to twelve'))?.answer).toBe('About 9 to 12 hours')
  })
  test('all lab rows retain nonempty source-backed teaching with no undefined substitutions', () => {
    for(const subject of SUBJECT_IDS)for(const q of labQuestions(subject)){
      expect(q.explanation.length).toBeGreaterThan(10)
      expect(q.explanation).not.toMatch(/\bundefined\b|\bNaN\b/)
      expect(explanationSteps(q).length).toBeGreaterThan(0)
    }
  })
})
