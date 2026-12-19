// Top-down pool practice: cue plus a nine-ball diamond or fifteen-ball set,
// with no competitive rules engine beyond potting. Kept dependency-free so the physics can be
// unit-tested without a DOM.

export interface Ball {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  r: number
  color: string
  cue: boolean
  pocketed: boolean
}

export interface Table {
  w: number
  h: number
}

export interface Pocket {
  x: number
  y: number
}

export const TABLE_W = 900
export const TABLE_H = 450
export const BALL_R = 11
export const POCKET_R = 26
export const CUE_COLOR = '#f7f4e8'

export const BALL_COLORS = [
  '#e8b53a',
  '#2f6fdb',
  '#d94a3d',
  '#7b4bd1',
  '#e08a2e',
  '#2f9e6b',
  '#8b2f4a',
  '#1f2a44',
] as const

/** The rack's rows: nine object balls behind the cue ball. */
export const RACK_ROWS = [1, 2, 3, 2, 1] as const
/** Default rack size: the cue ball plus nine object balls. */
export const BALL_COUNT = 1 + RACK_ROWS.reduce((total, count) => total + count, 0)

export const DEFAULT_TABLE: Table = { w: TABLE_W, h: TABLE_H }

/** Friction is exponential in time, so a shot slows like a real cloth. */
const FRICTION = 1.7
/** Below this speed the ball is treated as stopped instead of crawling. */
const STOP_SPEED = 5
/** Energy kept on a cushion bounce. */
const CUSHION = 0.9
/** Longest physics substep; fast balls move well under one radius per step. */
const MAX_SUBSTEP = 1 / 240

export function pocketsFor(table: Table): Pocket[] {
  return [
    { x: 0, y: 0 },
    { x: table.w, y: 0 },
    { x: 0, y: table.h },
    { x: table.w, y: table.h },
    { x: table.w / 2, y: 0 },
    { x: table.w / 2, y: table.h },
  ]
}

/** Cue plus a nine-ball diamond or fifteen-ball triangle; default stays compatible. */
export type PoolRack = 'nine' | 'eight'

export function createRack(table: Table = DEFAULT_TABLE, rack: PoolRack = 'nine'): Ball[] {
  const gap = 0.6
  const stepX = (BALL_R * 2 + gap) * Math.cos(Math.PI / 6)
  const stepY = BALL_R * 2 + gap
  const apexX = table.w * 0.66
  const balls: Ball[] = [
    {
      id: 0,
      x: table.w * 0.25,
      y: table.h / 2,
      vx: 0,
      vy: 0,
      r: BALL_R,
      color: CUE_COLOR,
      cue: true,
      pocketed: false,
    },
  ]
  let id = 1
  const rows = rack === 'eight' ? [1, 2, 3, 4, 5] : RACK_ROWS
  rows.forEach((count, row) => {
    for (let i = 0; i < count; i += 1) {
      balls.push({
        id,
        x: apexX + row * stepX,
        y: table.h / 2 + (i - (count - 1) / 2) * stepY,
        vx: 0,
        vy: 0,
        r: BALL_R,
        color: BALL_COLORS[(id - 1) % BALL_COLORS.length],
        cue: false,
        pocketed: false,
      })
      id += 1
    }
  })
  if (rack === 'eight') {
    // The black eight belongs in the center of the triangle.
    const center = balls[5], eight = balls[8]
    ;[center.id, eight.id] = [eight.id, center.id]
    center.color = BALL_COLORS[(center.id - 1) % BALL_COLORS.length]
    eight.color = BALL_COLORS[(eight.id - 1) % BALL_COLORS.length]
  }
  return balls
}

/** Hits the cue ball; power is 0..1. */
export function strike(balls: Ball[], angle: number, power: number): void {
  if(!Number.isFinite(angle)||!Number.isFinite(power)||power<=0||isMoving(balls))return
  const cue = balls.find((ball) => ball.cue && !ball.pocketed)
  if (!cue) return
  const speed = 260 + 1500 * Math.max(0, Math.min(1, power))
  cue.vx = Math.cos(angle) * speed
  cue.vy = Math.sin(angle) * speed
}

export function isMoving(balls: Ball[]): boolean {
  return balls.some((ball) => !ball.pocketed && (ball.vx !== 0 || ball.vy !== 0))
}

/** Advances the table by dt seconds. Deterministic for the same input. */
export function step(balls: Ball[], table: Table, dt: number): void {
  if (!(dt > 0)||!Number.isFinite(dt)) return
  // The six pockets depend only on the table, so they are found once per step
  // rather than once per ball per substep.
  const pockets = pocketsFor(table)
  let remaining = dt
  // A guard keeps a huge dt (a background tab, a bad caller) from freezing.
  let guard = 4000
  while (remaining > 1e-6 && guard > 0) {
    const h = Math.min(MAX_SUBSTEP, remaining)
    substep(balls, table, pockets, h)
    remaining -= h
    guard -= 1
  }
}

/** Place a scratched cue on clear cloth without teleporting through another ball. */
export function respotCue(balls:Ball[],table:Table=DEFAULT_TABLE):boolean {
 const cue=balls.find(b=>b.cue);if(!cue||!cue.pocketed||isMoving(balls))return false
 const spots=[{x:table.w*.25,y:table.h/2}];for(let y=BALL_R+POCKET_R;y<table.h-BALL_R;y+=BALL_R*2+2)for(let x=BALL_R+POCKET_R;x<table.w-BALL_R;x+=BALL_R*2+2)spots.push({x,y})
 const spot=spots.find(p=>pocketsFor(table).every(h=>Math.hypot(p.x-h.x,p.y-h.y)>POCKET_R+cue.r)&&balls.every(b=>b===cue||b.pocketed||Math.hypot(p.x-b.x,p.y-b.y)>=cue.r+b.r+1));if(!spot)return false
 Object.assign(cue,spot,{vx:0,vy:0,pocketed:false});return true
}

function substep(balls: Ball[], table: Table, pockets: Pocket[], dt: number): void {
  const damp = Math.exp(-FRICTION * dt)
  for (const ball of balls) {
    if (ball.pocketed) continue
    ball.vx *= damp
    ball.vy *= damp
    if (Math.hypot(ball.vx, ball.vy) < STOP_SPEED) {
      ball.vx = 0
      ball.vy = 0
    }
    ball.x += ball.vx * dt
    ball.y += ball.vy * dt
    cushion(ball, table)
  }

  for (let i = 0; i < balls.length; i += 1) {
    const one = balls[i]
    if (one.pocketed) continue
    for (let j = i + 1; j < balls.length; j += 1) {
      const two = balls[j]
      if (two.pocketed) continue
      collide(one, two)
    }
  }

  for (const ball of balls) {
    if (ball.pocketed) continue
    for (const pocket of pockets) {
      if (Math.hypot(ball.x - pocket.x, ball.y - pocket.y) <= POCKET_R) {
        ball.pocketed = true
        ball.vx = 0
        ball.vy = 0
        break
      }
    }
  }
}

function cushion(ball: Ball, table: Table): void {
  if (ball.x - ball.r < 0) {
    ball.x = ball.r
    ball.vx = Math.abs(ball.vx) * CUSHION
  } else if (ball.x + ball.r > table.w) {
    ball.x = table.w - ball.r
    ball.vx = -Math.abs(ball.vx) * CUSHION
  }
  if (ball.y - ball.r < 0) {
    ball.y = ball.r
    ball.vy = Math.abs(ball.vy) * CUSHION
  } else if (ball.y + ball.r > table.h) {
    ball.y = table.h - ball.r
    ball.vy = -Math.abs(ball.vy) * CUSHION
  }
}

/** Equal-mass elastic collision: the normal components swap, so no energy is added. */
function collide(one: Ball, two: Ball): void {
  let dx = two.x - one.x
  let dy = two.y - one.y
  let dist = Math.hypot(dx, dy)
  const min = one.r + two.r
  if (dist >= min) return
  if (dist === 0) {
    dx = 1
    dy = 0
    dist = 1
  }
  const nx = dx / dist
  const ny = dy / dist
  const overlap = min - dist
  one.x -= (nx * overlap) / 2
  one.y -= (ny * overlap) / 2
  two.x += (nx * overlap) / 2
  two.y += (ny * overlap) / 2
  const oneNormal = one.vx * nx + one.vy * ny
  const twoNormal = two.vx * nx + two.vy * ny
  if (oneNormal - twoNormal <= 0) return
  one.vx += (twoNormal - oneNormal) * nx
  one.vy += (twoNormal - oneNormal) * ny
  two.vx += (oneNormal - twoNormal) * nx
  two.vy += (oneNormal - twoNormal) * ny
}

/** First object-ball contact or cushion reached by the cue center along an aim ray. */
export function aimContact(balls: Ball[], angle: number, table: Table = DEFAULT_TABLE) {
  const cue = balls.find(ball => ball.cue && !ball.pocketed)
  if (!cue || !Number.isFinite(angle)) return null
  const dx = Math.cos(angle), dy = Math.sin(angle)
  let distance = Infinity
  for (const [delta, direction] of [[table.w-cue.r-cue.x, dx], [cue.r-cue.x, dx], [table.h-cue.r-cue.y, dy], [cue.r-cue.y, dy]]) {
    if (Math.abs(direction) > 1e-9 && delta/direction > 0) distance = Math.min(distance, delta/direction)
  }
  let target: Ball | null = null
  for (const ball of balls) {
    if (ball.cue || ball.pocketed) continue
    const ox = ball.x-cue.x, oy = ball.y-cue.y, along = ox*dx+oy*dy, side = ox*dy-oy*dx, radius=cue.r+ball.r
    if (along <= 0 || Math.abs(side) > radius) continue
    const hit = along-Math.sqrt(Math.max(0,radius*radius-side*side))
    if (hit >= 0 && hit < distance) { distance=hit; target=ball }
  }
  if (!Number.isFinite(distance)) return null
  return { x:cue.x+dx*distance, y:cue.y+dy*distance, distance, target }
}
