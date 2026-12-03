import { describe, expect, test } from 'bun:test'

import {
  BALL_R,
  createRack,
  DEFAULT_TABLE,
  isMoving,
  POCKET_R,
  pocketsFor,
  step,
  strike,
  type Ball,
} from '../src/app/games/pool'

const ball = (id: number, x: number, y: number, vx = 0, vy = 0): Ball => ({
  id,
  x,
  y,
  vx,
  vy,
  r: BALL_R,
  color: '#000',
  cue: id === 0,
  pocketed: false,
})

const table = DEFAULT_TABLE

describe('a struck cue ball', () => {
  test('it travels, then friction brings it fully to rest', () => {
    const balls = createRack()
    const cue = balls[0]
    const start = cue.x
    strike(balls, 0, 0.6)
    expect(cue.vx).toBeGreaterThan(500)
    step(balls, table, 0.2)
    expect(cue.x).toBeGreaterThan(start + 40)
    expect(isMoving(balls)).toBe(true)
    step(balls, table, 25)
    expect(cue.vx).toBe(0)
    expect(cue.vy).toBe(0)
    expect(isMoving(balls)).toBe(false)
  })

  test('a shot into a cushion stays between the rails', () => {
    const balls = [ball(0, 200, table.h / 2, -900)]
    for (let i = 0; i < 120; i += 1) {
      step(balls, table, 0.05)
      expect(balls[0].x).toBeGreaterThanOrEqual(BALL_R - 1e-9)
      expect(balls[0].x).toBeLessThanOrEqual(table.w - BALL_R + 1e-9)
      expect(balls[0].y).toBeGreaterThanOrEqual(BALL_R - 1e-9)
      expect(balls[0].y).toBeLessThanOrEqual(table.h - BALL_R + 1e-9)
    }
  })
})

describe('two balls meeting', () => {
  test('a head-on hit passes the speed across and never overlaps', () => {
    const one = ball(0, 300, table.h / 2, 500)
    const two = ball(1, 300 + BALL_R * 2 + 1, table.h / 2)
    const balls = [one, two]
    step(balls, table, 0.05)
    expect(two.vx).toBeGreaterThan(380)
    expect(Math.abs(one.vx)).toBeLessThan(60)
    expect(Math.hypot(two.x - one.x, two.y - one.y)).toBeGreaterThanOrEqual(BALL_R * 2 - 0.01)
  })
})

describe('the pockets', () => {
  test('a ball rolled into a pocket is potted and stopped', () => {
    const pocket = pocketsFor(table)[4]
    const balls = [ball(1, pocket.x, pocket.y + 70, 0, -400)]
    step(balls, table, 0.3)
    expect(balls[0].pocketed).toBe(true)
    expect(balls[0].vx).toBe(0)
    expect(balls[0].vy).toBe(0)
    expect(pocket.x).toBe(table.w / 2)
    expect(POCKET_R).toBeGreaterThan(BALL_R)
  })

  test('six pockets sit on the rails, none in the middle of the cloth', () => {
    const pockets = pocketsFor(table)
    expect(pockets).toHaveLength(6)
    for (const pocket of pockets) {
      const onRail = pocket.x === 0 || pocket.x === table.w || pocket.y === 0 || pocket.y === table.h
      expect(onRail).toBe(true)
    }
  })
})

describe('the rack', () => {
  test('nine object balls and a cue, none overlapping, all inside', () => {
    const balls = createRack()
    expect(balls).toHaveLength(10)
    expect(balls.filter((b) => b.cue)).toHaveLength(1)
    for (let i = 0; i < balls.length; i += 1) {
      for (let j = i + 1; j < balls.length; j += 1) {
        const gap = Math.hypot(balls[i].x - balls[j].x, balls[i].y - balls[j].y)
        expect(gap).toBeGreaterThanOrEqual(BALL_R * 2 - 1e-9)
      }
      expect(balls[i].x).toBeGreaterThanOrEqual(BALL_R)
      expect(balls[i].x).toBeLessThanOrEqual(table.w - BALL_R)
      expect(balls[i].y).toBeGreaterThanOrEqual(BALL_R)
      expect(balls[i].y).toBeLessThanOrEqual(table.h - BALL_R)
    }
  })
})

describe('determinism', () => {
  test('the same shot on the same rack lands in the same place', () => {
    const first = createRack()
    const second = createRack()
    strike(first, 0.4, 0.9)
    strike(second, 0.4, 0.9)
    for (let i = 0; i < 120; i += 1) {
      step(first, table, 1 / 60)
      step(second, table, 1 / 60)
    }
    expect(first.map((b) => [b.x, b.y, b.vx, b.vy, b.pocketed])).toEqual(
      second.map((b) => [b.x, b.y, b.vx, b.vy, b.pocketed]),
    )
  })
})
