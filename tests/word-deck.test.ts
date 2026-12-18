import {test,expect} from 'bun:test'
import {BUILD_WORDS} from '../src/app/academy/words'

test('Word Builder offers126distinct spellings rather than duplicate CIRCUIT entries',()=>{
 expect(BUILD_WORDS).toHaveLength(126)
 expect(new Set(BUILD_WORDS.map(entry=>entry.word.trim().toUpperCase())).size).toBe(126)
 expect(BUILD_WORDS.find(entry=>entry.word==='SWITCH')?.clue).toBe('A part that opens or closes an electric circuit.')
})
