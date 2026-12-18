import {describe,test,expect} from 'bun:test'
import {labQuestions,QUESTION_BAND} from '../src/app/academy/bank'
import {SUBJECTS} from '../src/app/academy/curriculum'
import {coachingTip,distractorHint,hintLadder,rephraseQuestion} from '../src/app/academy/coach-lines'

describe('Coach help preserves the learner task',()=>{
 const after={prompt:'What number comes just after 17?',answer:'18',explanation:'The answer is eighteen (18), which is 17 + 1.',subject:'math'}
 test('the reported 17→20 error receives a single forward step, not invented rounding',()=>{
  const hint=distractorHint(after,'20','K-2')
  expect(hint).toContain('20');expect(hint).toContain('one step forward');expect(hint).not.toMatch(/round|decimal|operation|18|eighteen/i)
 })
 test('all three count hints, rephrase and tip keep numeric and word answers hidden',()=>{
  const help=[1,2,3].map(step=>hintLadder(after,{step,picked:'20',gradeBand:'K-2'}))
  help.push(rephraseQuestion(after,'K-2'),coachingTip(after,'K-2'))
  for(const line of help){expect(line).not.toMatch(/18|eighteen|the answer is/i);expect(line).toMatch(/forward|number line|counting numbers/)}
  expect(help[1]).toContain('starting information in the question')
  expect(help[1]).not.toContain('so start there')
 })
 test('before means backward, not a rounded near miss',()=>{
  const q={...after,prompt:'What number comes just before 17?',answer:'16'}
  expect(distractorHint(q,'20','K-2')).toContain('one step back')
  expect(rephraseQuestion(q,'K-2')).not.toContain('forward')
 })
 test('distance alone does not diagnose rounding in other exact tasks',()=>{
  const q={prompt:'How many tiles are needed?',answer:'100',subject:'math'}
  expect(distractorHint(q,'98')).not.toMatch(/round|decimal|doubled|halved/i)
 })
 test('skip counting uses the stated pattern rather than a single-number step',()=>{
  const q={prompt:'Count by 2s: 2, 4, 6, ___. What comes next?',answer:'8',subject:'math'}
  expect(coachingTip(q,'K-2')).toContain('change')
  expect(distractorHint(q,'7','K-2')).not.toContain('one step forward')
  expect(rephraseQuestion(q,'K-2')).not.toContain('8')
 })
 test('a factual science choice receives evidence help rather than sentence grammar',()=>{
  const q={prompt:'Which material conducts electricity?',answer:'Copper',subject:'science'}
  expect(distractorHint(q,'Wood','3-5')).toContain('evidence')
  expect(distractorHint(q,'Wood','3-5')).not.toMatch(/fits the sentence|Copper/i)
 })
 test('every lab has its own scaffold and never reuses a worked-answer explanation',()=>{
  const subjects=['math','reading','science','social','health','money','cyber','ai','debate','engineering','music','trades','construction','logistics']
  const first=new Set<string>()
  for(const subject of subjects){
   const q={subject,prompt:'Consider this situation. Which choice fits?',answer:'HIDDEN_FINAL_CHOICE',explanation:'WORKED_SECRET: HIDDEN_FINAL_CHOICE is correct.'}
   first.add(coachingTip(q,'6-8'))
   for(const step of [1,2,3])expect(hintLadder(q,{step,gradeBand:'6-8'})).not.toMatch(/HIDDEN_FINAL_CHOICE|WORKED_SECRET/)
   expect(rephraseQuestion(q,'6-8')).not.toMatch(/HIDDEN_FINAL_CHOICE|WORKED_SECRET/)
  }
  expect(first.size).toBe(14)
 })
 test('all bank questions retain numerical answers behind all ordinary scaffold steps',()=>{
  const failures:string[]=[];let checked=0
  for(const q of SUBJECTS.flatMap(subject=>labQuestions(subject.id))){
   if(!/^-?\$?[\d,]+(?:\.\d+)?$/.test(q.answer.trim()))continue
   const token=q.answer.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),pattern=new RegExp(`(?<![\\w.$])${token}(?![\\w%.,])`)
   const help=[rephraseQuestion(q,QUESTION_BAND[q.id]),coachingTip(q,QUESTION_BAND[q.id]),...[1,2,3].map(step=>hintLadder(q,{step,gradeBand:QUESTION_BAND[q.id]}).replace(/^Hint \d — /,''))]
   for(const line of help){checked++;if(pattern.test(line))failures.push(q.id+': '+line)}
  }
  expect(checked).toBeGreaterThan(10000);expect(failures.slice(0,5)).toEqual([]);expect(failures).toHaveLength(0)
 })
})
