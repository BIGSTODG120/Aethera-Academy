import { Flame, Sparkles } from 'lucide-react'

import { computeRank } from '../academy/curriculum'

// A voxel "campus tile" streak card in the spirit of the attached reference:
// isometric blocks, a floating data cube, and hard numbers on the right.

interface Tile {
  x: number
  y: number
  z: number
  kind: 'grass' | 'dirt' | 'stone'
}

const TILES: Tile[] = [
  { x: 0, y: 0, z: 0, kind: 'grass' },
  { x: 1, y: 0, z: 0, kind: 'grass' },
  { x: 2, y: 0, z: 0, kind: 'grass' },
  { x: 3, y: 0, z: 0, kind: 'grass' },
  { x: 0, y: 1, z: 0, kind: 'grass' },
  { x: 1, y: 1, z: 0, kind: 'grass' },
  { x: 2, y: 1, z: 0, kind: 'grass' },
  { x: 3, y: 1, z: 0, kind: 'grass' },
  { x: 0, y: 0, z: -1, kind: 'dirt' },
  { x: 1, y: 0, z: -1, kind: 'dirt' },
  { x: 2, y: 0, z: -1, kind: 'dirt' },
  { x: 3, y: 0, z: -1, kind: 'dirt' },
  { x: 0, y: 1, z: -1, kind: 'dirt' },
  { x: 1, y: 1, z: -1, kind: 'dirt' },
  { x: 2, y: 1, z: -1, kind: 'dirt' },
  { x: 3, y: 1, z: -1, kind: 'dirt' },
  { x: 1, y: 1, z: 1, kind: 'stone' },
  { x: 2, y: 0, z: 1, kind: 'stone' },
]

const TOPS = { grass: '#b9ef52', dirt: '#a2714a', stone: '#cfd6db' }
const LEFT = { grass: '#86c02f', dirt: '#7d5334', stone: '#a7b1b8' }
const RIGHT = { grass: '#5f8f1f', dirt: '#5c3c26', stone: '#87919a' }

function project(x: number, y: number, z: number) {
  return { sx: (x - y) * 34, sy: (x + y) * 17 - z * 22 }
}

function TileShape({ tile }: { tile: Tile }) {
  const { sx, sy } = project(tile.x, tile.y, tile.z)
  const top = TOPS[tile.kind]
  const left = LEFT[tile.kind]
  const right = RIGHT[tile.kind]
  return (
    <g transform={`translate(${sx + 170} ${sy + 44})`}>
      <polygon points={`0,-17 34,0 0,17 -34,0`} fill={top} stroke="var(--color-ink)" strokeWidth="2.2" strokeLinejoin="round" />
      <polygon points={`-34,0 0,17 0,31 -34,14`} fill={left} stroke="var(--color-ink)" strokeWidth="2.2" strokeLinejoin="round" />
      <polygon points={`34,0 0,17 0,31 34,14`} fill={right} stroke="var(--color-ink)" strokeWidth="2.2" strokeLinejoin="round" />
    </g>
  )
}

export function StreakCard({ streak, xp, days, goal, today }: { streak: number; xp: number; days: number; goal: number; today: number }) {
  const rank = computeRank(xp)
  const progress = Math.min(100, Math.round((today / Math.max(1, goal)) * 100))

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
            Every answer stacks another block. Ten a day keeps the tile lit and the streak alive.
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

        <svg viewBox="0 0 340 210" className="mx-auto w-full max-w-[320px]" role="img" aria-label="Isometric voxel campus tile">
          <g opacity="0.9">
            {TILES.filter((tile) => tile.z === -1).map((tile) => (
              <TileShape key={`${tile.x}-${tile.y}-${tile.z}`} tile={tile} />
            ))}
            {TILES.filter((tile) => tile.z === 0).map((tile) => (
              <TileShape key={`${tile.x}-${tile.y}-${tile.z}`} tile={tile} />
            ))}
            {TILES.filter((tile) => tile.z === 1).map((tile) => (
              <TileShape key={`${tile.x}-${tile.y}-${tile.z}`} tile={tile} />
            ))}
          </g>

          {/* floating data cube */}
          <g transform="translate(250 52)">
            <polygon points="0,-13 22,0 0,13 -22,0" fill="#35d8f0" stroke="var(--color-ink)" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="-22,0 0,13 0,27 -22,14" fill="#1aa7c4" stroke="var(--color-ink)" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="22,0 0,13 0,27 22,14" fill="#0f7f97" stroke="var(--color-ink)" strokeWidth="2.4" strokeLinejoin="round" />
          </g>
          <g transform="translate(92 120)">
            <polygon points="0,-9 15,0 0,9 -15,0" fill="#f2a878" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="-15,0 0,9 0,19 -15,10" fill="#c67a45" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="15,0 0,9 0,19 15,10" fill="#9d5b30" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
          </g>

          {/* flag */}
          <g transform="translate(246 104)">
            <rect x="-1.5" y="0" width="3" height="44" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="1.6" />
            <polygon points="2,4 30,12 2,20" fill="#b9ef52" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round" />
          </g>
        </svg>
      </div>
    </section>
  )
}
