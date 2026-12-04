import { useEffect, useRef, useState } from 'react'

import { Button, Chip, Meter } from '../components/ui'
import {
  createRack,
  isMoving,
  POCKET_R,
  pocketsFor,
  step,
  strike,
  TABLE_H,
  TABLE_W,
  type Ball,
  type Table,
} from './pool'
import { readGame, savedPool, writeGame, type PoolSave } from './resume'

const TABLE: Table = { w: TABLE_W, h: TABLE_H }
const FELT = '#1e6b4a'
const RAIL = '#201f26'

function cueBall(balls: Ball[]): Ball | undefined {
  return balls.find((ball) => ball.cue)
}

/** The saved rack with its spots applied, or a fresh rack when there is none. */
function rackFrom(save: PoolSave | null): Ball[] {
  const balls = createRack(TABLE)
  save?.positions.forEach((spot, index) => {
    const ball = balls[index]
    if (!ball) return
    ball.x = spot.x
    ball.y = spot.y
    ball.vx = 0
    ball.vy = 0
    ball.pocketed = spot.pocketed
  })
  return balls
}

function drawTable(ctx: CanvasRenderingContext2D, balls: Ball[], aim: { x: number; y: number } | null, power: number) {
  ctx.clearRect(0, 0, TABLE_W, TABLE_H)
  ctx.fillStyle = RAIL
  ctx.fillRect(0, 0, TABLE_W, TABLE_H)
  const rail = 9
  ctx.fillStyle = FELT
  ctx.fillRect(rail, rail, TABLE_W - rail * 2, TABLE_H - rail * 2)
  ctx.strokeStyle = 'rgba(247,244,232,0.18)'
  ctx.lineWidth = 2
  ctx.strokeRect(rail + 1, rail + 1, TABLE_W - rail * 2 - 2, TABLE_H - rail * 2 - 2)

  for (const pocket of pocketsFor(TABLE)) {
    ctx.beginPath()
    ctx.arc(pocket.x, pocket.y, POCKET_R, 0, Math.PI * 2)
    ctx.fillStyle = '#0c0d11'
    ctx.fill()
    ctx.strokeStyle = 'rgba(247,244,232,0.22)'
    ctx.lineWidth = 3
    ctx.stroke()
  }

  const cue = cueBall(balls)
  if (cue && !cue.pocketed && aim && !isMoving(balls)) {
    const angle = Math.atan2(aim.y - cue.y, aim.x - cue.x)
    const reach = 30 + power * 150
    ctx.save()
    ctx.setLineDash([7, 7])
    ctx.strokeStyle = 'rgba(247,244,232,0.85)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cue.x, cue.y)
    ctx.lineTo(cue.x + Math.cos(angle) * reach, cue.y + Math.sin(angle) * reach)
    ctx.stroke()
    ctx.restore()
  }

  for (const ball of balls) {
    if (ball.pocketed) continue
    ctx.beginPath()
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(0,0,0,0.28)'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(ball.x - 1, ball.y - 1, ball.r, 0, Math.PI * 2)
    ctx.fillStyle = ball.color
    ctx.fill()
    ctx.strokeStyle = '#15161a'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(ball.x - ball.r * 0.3, ball.y - ball.r * 0.35, ball.r * 0.32, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.fill()
    if (!ball.cue) {
      ctx.fillStyle = '#15161a'
      ctx.font = '700 10px "Plus Jakarta Sans", system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(ball.id), ball.x, ball.y + 0.5)
    }
  }
}

/** A practice table: drag from the cue ball to aim and set power, release to shoot. */
export function PoolTable({ learner = null }: { learner?: string | null }) {
  // A rack left mid-play comes back where it stopped, for this learner only:
  // the save is the game room's own key, never the vault.
  const [start] = useState(() => readGame(learner, 'pool', savedPool))
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const ballsRef = useRef<Ball[]>(rackFrom(start))
  const aimRef = useRef<{ x: number; y: number } | null>(null)
  const powerRef = useRef(0)
  const draggingRef = useRef(false)
  const shotsRef = useRef(start?.shots ?? 0)
  const [power, setPower] = useState(0)
  const [potted, setPotted] = useState(
    () => start?.positions.filter((spot, index) => index > 0 && spot.pocketed).length ?? 0,
  )
  const [shots, setShots] = useState(shotsRef.current)
  const [scratch, setScratch] = useState(() => start?.positions[0]?.pocketed ?? false)

  const savePool = () => {
    writeGame(learner, 'pool', {
      shots: shotsRef.current,
      positions: ballsRef.current.map((ball) => ({ x: ball.x, y: ball.y, pocketed: ball.pocketed })),
    })
  }

  // Leaving the page mid-rack keeps the shot count and where the balls are.
  useEffect(() => () => savePool(), [])

  const restart = () => {
    ballsRef.current = createRack(TABLE)
    aimRef.current = null
    powerRef.current = 0
    draggingRef.current = false
    shotsRef.current = 0
    setPower(0)
    setPotted(0)
    setShots(0)
    setScratch(false)
    savePool()
  }

  const respot = () => {
    const cue = cueBall(ballsRef.current)
    if (!cue) return
    cue.x = TABLE.w * 0.25
    cue.y = TABLE.h / 2
    cue.vx = 0
    cue.vy = 0
    cue.pocketed = false
    setScratch(false)
    savePool()
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let frameId = 0
    let last = performance.now()
    let lastPotted = 0
    let lastScratch = false
    let wasMoving = false

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      step(ballsRef.current, TABLE, dt)
      const nextPotted = ballsRef.current.filter((ball) => !ball.cue && ball.pocketed).length
      if (nextPotted !== lastPotted) {
        lastPotted = nextPotted
        setPotted(nextPotted)
      }
      const nextScratch = cueBall(ballsRef.current)?.pocketed ?? false
      if (nextScratch !== lastScratch) {
        lastScratch = nextScratch
        setScratch(nextScratch)
      }
      // The rack is written down once the balls come to rest, so the next visit
      // resumes a still table rather than one mid-roll.
      const moving = isMoving(ballsRef.current)
      if (wasMoving && !moving) savePool()
      wasMoving = moving
      drawTable(ctx, ballsRef.current, aimRef.current, powerRef.current)
      frameId = requestAnimationFrame(frame)
    }
    frameId = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(frameId)
  }, [])

  const aimAt = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    const cue = cueBall(ballsRef.current)
    if (!canvas || !cue) return
    const rect = canvas.getBoundingClientRect()
    if (rect.width === 0) return
    const x = ((event.clientX - rect.left) / rect.width) * TABLE_W
    const y = ((event.clientY - rect.top) / rect.height) * TABLE_H
    aimRef.current = { x, y }
    const next = Math.max(0, Math.min(1, (Math.hypot(x - cue.x, y - cue.y) - 14) / 260))
    powerRef.current = next
    setPower(next)
  }

  const onPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const cue = cueBall(ballsRef.current)
    if (!cue || cue.pocketed || isMoving(ballsRef.current)) return
    event.currentTarget.setPointerCapture(event.pointerId)
    draggingRef.current = true
    aimAt(event)
  }

  const onPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return
    aimAt(event)
  }

  const onPointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return
    draggingRef.current = false
    const cue = cueBall(ballsRef.current)
    const aim = aimRef.current
    const strength = powerRef.current
    if (cue && aim && strength > 0.03) {
      strike(ballsRef.current, Math.atan2(aim.y - cue.y, aim.x - cue.x), strength)
      shotsRef.current += 1
      setShots(shotsRef.current)
      // Written at the strike too, so leaving mid-roll keeps the shot count.
      savePool()
    }
    aimRef.current = null
    powerRef.current = 0
    setPower(0)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const cleared = potted === 9

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Chip tone="lime">Potted {potted}/9</Chip>
        <Chip tone="paper">
          {shots} {shots === 1 ? 'shot' : 'shots'}
        </Chip>
        {scratch && <Chip tone="berry">Cue ball potted</Chip>}
        <span className="ml-auto flex flex-wrap gap-2">
          {scratch && (
            <Button size="sm" variant="lime" onClick={respot}>
              Re-spot cue
            </Button>
          )}
          <Button size="sm" variant="paper" onClick={restart}>
            Restart rack
          </Button>
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={TABLE_W}
        height={TABLE_H}
        className="w-full max-w-full touch-none rounded-[16px] border-[2.5px] border-ink"
        style={{ aspectRatio: `${TABLE_W} / ${TABLE_H}`, touchAction: 'none' }}
        role="application"
        aria-label="Pool practice table. Drag from the cue ball to aim and set the power, then release to shoot."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />

      <div className="flex items-center gap-3">
        <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-soft">Power</span>
        <Meter value={power * 100} tone="clay" className="flex-1" />
        <span className="w-9 text-right text-[12px] font-black tabular-nums">{Math.round(power * 100)}</span>
      </div>

      <p className="text-[11.5px] font-semibold leading-relaxed text-ink-faint">
        {cleared
          ? `Rack cleared in ${shots} ${shots === 1 ? 'shot' : 'shots'}. Restart for another.`
          : 'Drag from the cue ball toward the shot and pull further for more power; release to shoot. Nine object balls, six pockets, no timer.'}
      </p>
    </div>
  )
}
