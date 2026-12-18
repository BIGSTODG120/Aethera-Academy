import {describe,expect,test} from 'bun:test'
import {flipMemory,newMemory,savedMemory,newPatterns,savedPatterns,PATTERNS} from '../src/app/games/brain-games'
import {createRack,DEFAULT_TABLE,isMoving,respotCue,step,strike} from '../src/app/games/pool'
describe('untimed memory boards',()=>{
 test('a shuffled board has six exact pairs and starts covered',()=>{for(let i=0;i<30;i++){const s=newMemory();expect(savedMemory(s)).toBe(true);expect(s.deck).toHaveLength(12);expect(s.open).toEqual([])}})
 test('mismatch blocks a third card until explicitly turned back',()=>{let s=newMemory();s={...s,deck:['leaf','star','moon','flower','fish','sun','leaf','star','moon','flower','fish','sun']};s=flipMemory(flipMemory(s,0),1);expect(s.turns).toBe(1);expect(s.open).toEqual([0,1]);expect(flipMemory(s,2)).toBe(s);s={...s,open:[]};s=flipMemory(flipMemory(s,0),6);expect(s.matched).toEqual([0,6]);expect(s.open).toEqual([]);expect(s.turns).toBe(2);expect(flipMemory(s,6)).toBe(s)})
 test('recovery refuses broken decks, overlapping open/matched indices and invalid turn counts',()=>{const s=newMemory();expect(savedMemory({...s,deck:Array(12).fill('leaf')})).toBe(false);expect(savedMemory({...s,open:[0],matched:[0,1]})).toBe(false);expect(savedMemory({...s,turns:NaN})).toBe(false)})
})
describe('pattern collections',()=>{
 test('every collection has eight distinct valid puzzles and resumes at completion',()=>{for(let i=0;i<30;i++){const s=newPatterns();expect(savedPatterns(s)).toBe(true);expect(new Set(s.order).size).toBe(8);expect(savedPatterns({...s,round:8,solved:[0,1,2,3,4,5,6,7]})).toBe(true)}})
 test('every authored puzzle offers exactly one correct answer with a reasoning rule',()=>{for(const p of PATTERNS){expect(p.options.filter(x=>x===p.answer)).toHaveLength(1);expect(new Set(p.options).size).toBe(3);expect(p.rule.length).toBeGreaterThan(10)}})
 test('invalid options or round indices cannot enter saved games',()=>{const s=newPatterns();expect(savedPatterns({...s,choice:'unknown'})).toBe(false);expect(savedPatterns({...s,round:9})).toBe(false);expect(savedPatterns({...s,order:Array(8).fill(0)})).toBe(false)})
})
describe('pool controls protect table state',()=>{
 test('a scratched cue respots clear of an occupied starting position',()=>{const balls=createRack(),cue=balls[0];cue.pocketed=true;balls[1].x=cue.x;balls[1].y=cue.y;expect(respotCue(balls)).toBe(true);expect(cue.pocketed).toBe(false);for(const b of balls.slice(1))expect(Math.hypot(cue.x-b.x,cue.y-b.y)).toBeGreaterThan(cue.r+b.r)})
 test('cue stays in hand while object balls are rolling',()=>{const balls=createRack();balls[0].pocketed=true;balls[1].vx=20;expect(respotCue(balls)).toBe(false);expect(balls[0].pocketed).toBe(true)})
 test('invalid inputs and strikes during a roll do not corrupt a rack',()=>{const balls=createRack(),before=JSON.stringify(balls);strike(balls,NaN,.5);strike(balls,0,NaN);strike(balls,0,0);step(balls,DEFAULT_TABLE,Infinity);expect(JSON.stringify(balls)).toBe(before);strike(balls,0,.5);const vx=balls[0].vx;strike(balls,Math.PI,.8);expect(balls[0].vx).toBe(vx);step(balls,DEFAULT_TABLE,12);expect(isMoving(balls)).toBe(false);expect(balls.every(b=>Number.isFinite(b.x)&&Number.isFinite(b.y))).toBe(true)})
})
