import {describe,expect,test} from 'bun:test'
import {aimContact,BALL_R,createRack,DEFAULT_TABLE,step,strike} from '../src/app/games/pool'
import {savedPool} from '../src/app/games/resume'

describe('expanded pool practice',()=>{
 test('fifteen numbered balls form a non-overlapping triangle with the eight in its center',()=>{
  const balls=createRack(DEFAULT_TABLE,'eight')
  expect(balls).toHaveLength(16)
  expect(new Set(balls.map(b=>b.id)).size).toBe(16)
  expect(balls[5].id).toBe(8)
  expect(balls[5].y).toBe(DEFAULT_TABLE.h/2)
  for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++)expect(Math.hypot(balls[i].x-balls[j].x,balls[i].y-balls[j].y)).toBeGreaterThanOrEqual(2*BALL_R-1e-8)
  strike(balls,0,.8);step(balls,DEFAULT_TABLE,12)
  expect(balls.every(b=>Number.isFinite(b.x)&&Number.isFinite(b.y)&&b.vx===0&&b.vy===0)).toBe(true)
 })
 test('the guide stops at the first contact and ignores potted balls',()=>{
  const balls=createRack();balls.forEach((b,i)=>b.pocketed=i>1)
  Object.assign(balls[0],{x:100,y:100});Object.assign(balls[1],{x:300,y:100})
  const contact=aimContact(balls,0)!
  expect(contact.target?.id).toBe(1);expect(contact.x).toBeCloseTo(278);expect(contact.y).toBeCloseTo(100)
  balls[1].pocketed=true
  const rail=aimContact(balls,0)!
  expect(rail.target).toBe(null);expect(rail.x).toBe(DEFAULT_TABLE.w-BALL_R)
  expect(aimContact(balls,NaN)).toBe(null)
 })
 test('old ten-position saves remain valid and rack shape must match its mode',()=>{
  const save=(rack:'nine'|'eight')=>({rack,shots:2,positions:createRack(DEFAULT_TABLE,rack).map(({x,y,pocketed})=>({x,y,pocketed}))})
  expect(savedPool(save('eight'))).toBe(true);expect(savedPool(save('nine'))).toBe(true)
  const old=save('nine');delete (old as {rack?:string}).rack;expect(savedPool(old)).toBe(true)
  expect(savedPool({...save('eight'),rack:'nine'})).toBe(false)
  expect(savedPool({...save('nine'),rack:'eight'})).toBe(false)
  expect(savedPool({...save('nine'),rack:'other'})).toBe(false)
 })
})
