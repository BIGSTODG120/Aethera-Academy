import { Flame, Sparkles } from 'lucide-react'

import { computeRank } from '../academy/curriculum'
import { cx } from '../lib/cx'
import { VoxelVideoStreakCard } from './VoxelCards'

// A voxel "campus tile" streak card: a 4 x 4 isometric plate that gains one
// stacked block for every answer logged today. Ten answers (the daily goal)
// fill the first three layers; the newest block drops in and the flag rides the
// highest column. The art is generated from the same number the card reports,
// so it can never show a stack the learner did not earn.

type Kind = 'grass' | 'dirt' | 'stone' | 'sky'

interface Block {
  x: number
  y: number
  z: number
  kind: Kind
  /** Marks the block earned last, before the depth sort moves it. */
  fresh?: boolean
}

const CUBE = 22
const MAX_BLOCKS = 16
const SLOTS = [
  [1, 1],
  [2, 1],
  [2, 2],
  [1, 2],
] as const

const TOPS: Record<Kind, string> = { grass: '#b9ef52', dirt: '#a2714a', stone: '#cfd6db', sky: '#35d8f0' }
const LEFT: Record<Kind, string> = { grass: '#86c02f', dirt: '#7d5334', stone: '#a7b1b8', sky: '#1aa7c4' }
const RIGHT: Record<Kind, string> = { grass: '#5f8f1f', dirt: '#5c3c26', stone: '#87919a', sky: '#0f7f97' }

function project(x: number, y: number, z: number) {
  return { sx: (x - y) * 34, sy: (x + y) * 17 - z * CUBE }
}

function Cube({ block, fresh }: { block: Block; fresh?: boolean }) {
  const { sx, sy } = project(block.x, block.y, block.z)
  const top = TOPS[block.kind]
  const left = LEFT[block.kind]
  const right = RIGHT[block.kind]
  return (
    <g transform={`translate(${sx + 170} ${sy + 100})`}>
      <g className={cx(fresh && 'tile-drop')}>
        <polygon
          points="0,-17 34,0 0,17 -34,0"
          fill={top}
          stroke={fresh ? '#f6f2e7' : 'var(--color-ink)'}
          strokeWidth={fresh ? '2.8' : '2.2'}
          strokeLinejoin="round"
        />
        <polygon points="-34,0 0,17 0,39 -34,22" fill={left} stroke="var(--color-ink)" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="34,0 0,17 0,39 34,22" fill={right} stroke="var(--color-ink)" strokeWidth="2.2" strokeLinejoin="round" />
      </g>
    </g>
  )
}

const PLATE: Block[] = [
  ...Array.from({ length: 16 }, (_, index) => ({
    x: index % 4,
    y: Math.floor(index / 4),
    z: -1,
    kind: 'dirt' as Kind,
  })),
  ...Array.from({ length: 16 }, (_, index) => ({
    x: index % 4,
    y: Math.floor(index / 4),
    z: 0,
    kind: 'grass' as Kind,
  })),
].sort((a, b) => a.x + a.y - (b.x + b.y) || a.z - b.z)

/** The layer a block lands on: the first four answers are the ground floor. */
function kindForLevel(level: number): Kind {
  if (level >= 3) return 'sky'
  if (level === 2) return 'stone'
  return 'grass'
}

function blocksFor(today: number): Block[] {
  const count = Math.min(MAX_BLOCKS, Math.max(0, Math.floor(today)))
  return Array.from({ length: count }, (_, index) => {
    const [x, y] = SLOTS[index % SLOTS.length]
    const level = Math.floor(index / SLOTS.length) + 1
    return { x, y, z: level, kind: kindForLevel(level), fresh: index === count - 1 }
  }).sort((a, b) => a.x + a.y - (b.x + b.y) || a.z - b.z)
}

function EarnedPracticeTile({ streak, xp, days, goal, today }: { streak: number; xp: number; days: number; goal: number; today: number }) {
  const rank = computeRank(xp)
  const progress = Math.min(100, Math.round((today / Math.max(1, goal)) * 100))
  const blocks = blocksFor(today)
  const newest = blocks.find((block) => block.fresh)
  const top = newest ? project(newest.x, newest.y, newest.z) : null

  return (
    <section className="relative overflow-hidden rounded-[22px] border-[2.5px] border-ink bg-[#201f26] text-paper shadow-[6px_6px_0_var(--color-ink)]">
      <div className="pointer-events-none absolute inset-0 opacity-[0.16]" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,#b9ef52_0,transparent_55%),radial-gradient(circle_at_85%_80%,#35d8f0_0,transparent_45%)]" />
      </div>

      <div className="relative grid gap-4 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-6">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.24em] text-lime">
            <span className="inline-block size-1.5 rounded-full bg-lime" />
            Campus tile · live
          </p>
          <h2 className="mt-2 text-[26px] font-black leading-[0.98] tracking-[-0.03em] sm:text-[32px]">
            {streak > 0 ? `Day ${streak}.` : 'Light the first tile.'}
            <br />
            <span className="text-lime">{`${days} ${days === 1 ? 'question' : 'questions'} logged.`}</span>
          </h2>
          <p className="mt-2 max-w-[360px] text-[12.5px] font-semibold leading-relaxed text-paper/70">
            Every answer stacks another block. One answer marks a practice day; sixteen fill the tile.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-[10px] border-2 border-paper/25 bg-paper/10 px-2.5 py-1 text-[12px] font-extrabold tabular-nums">
              <Flame className="size-3.5 text-clay" strokeWidth={3} />
              {streak} day{streak === 1 ? '' : 's'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-[10px] border-2 border-paper/25 bg-paper/10 px-2.5 py-1 text-[12px] font-extrabold tabular-nums">
              <Sparkles className="size-3.5 text-lime" strokeWidth={3} />
              {xp} XP · level {rank.level}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-[10px] border-2 border-paper/25 bg-paper/10 px-2.5 py-1 text-[12px] font-extrabold tabular-nums">
              {blocks.length} block{blocks.length === 1 ? '' : 's'} stacked
            </span>
          </div>

          <div className="mt-4 max-w-[300px]">
            <div className="flex items-baseline justify-between text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-paper/60">
              <span>Today's mission</span>
              <span className="tabular-nums">
                {today}/{goal}
              </span>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full border-2 border-paper/30 bg-paper/10">
              <div className="h-full rounded-full bg-lime transition-[width] duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>

        <svg
          viewBox="0 0 340 260"
          className="mx-auto w-full max-w-[320px]"
          role="img"
          aria-label={`Voxel campus tile with ${blocks.length} block${blocks.length === 1 ? '' : 's'} stacked from today's answers`}
        >
          <g opacity="0.92">
            {PLATE.map((tile) => (
              <Cube key={`plate-${tile.x}-${tile.y}-${tile.z}`} block={tile} />
            ))}
            {blocks.map((block) => (
              <Cube key={`block-${block.x}-${block.y}-${block.z}`} block={block} fresh={block.fresh} />
            ))}
          </g>

          {/* floating data cube, the only thing on the tile that is not earned */}
          <g transform="translate(285 44)" opacity={blocks.length ? 1 : 0.5}>
            <polygon points="0,-10 16,0 0,10 -16,0" fill="#35d8f0" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="-16,0 0,10 0,21 -16,11" fill="#1aa7c4" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="16,0 0,10 0,21 16,11" fill="#0f7f97" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
          </g>

          {top && (
            <g transform={`translate(${top.sx + 170} ${top.sy + 100})`}>
              <rect x="-1.5" y="-52" width="3" height="52" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="1.6" />
              <polygon
                points="2,-48 30,-40 2,-32"
                fill="#b9ef52"
                stroke="var(--color-ink)"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>
          )}
        </svg>
      </div>
    </section>
  )
}

export function StreakCard(props: { streak: number; xp: number; days: number; goal: number; today: number }) {
 const rank=computeRank(props.xp)
 return <div><VoxelVideoStreakCard streakDays={props.streak} levelNumber={rank.level} xp={props.xp} totalAnswers={props.days} today={props.today} goal={props.goal}/><details className="voxel-earned-tile"><summary>See your practice tile</summary><EarnedPracticeTile {...props}/></details></div>
}
