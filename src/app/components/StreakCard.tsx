import { Pause, Play } from 'lucide-react'
import { useEffect, useState } from 'react'

import { computeRank } from '../academy/curriculum'
import { useDocumentVisible, useInView, usePrefersReducedMotion } from '../lib/motion'
import { VoxelVideoStreakCard } from './VoxelCards'

// A voxel "campus tile" streak card: a 4 x 4 isometric plate that gains one
// stacked block for every answer logged today, up to sixteen. The flag rides the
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

function Cube({ block, fresh, phase = 0 }: { block: Block; fresh?: boolean; phase?: number }) {
  const { sx, sy } = project(block.x, block.y, block.z)
  const top = TOPS[block.kind]
  const left = LEFT[block.kind]
  const right = RIGHT[block.kind]
  return (
    <g transform={`translate(${sx + 170} ${sy + 100})`}>
      <g className="practice-cube-core" style={{ animationDelay: `${phase * -.16}s` }}>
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

function EarnedPracticeTile({ today }: { today: number }) {
  const reduced = usePrefersReducedMotion(), documentVisible = useDocumentVisible()
  const { ref, inView } = useInView<HTMLElement>({ once: false, threshold: .15 })
  const [wanted, setWanted] = useState(false)
  const capture = ['capture', 'snapshot'].some(key => new URLSearchParams(window.location.search).get(key) === '1')
  useEffect(() => { if (reduced || capture) setWanted(false) }, [reduced, capture])
  const running = wanted && !reduced && !capture && documentVisible && inView
  const blocks = blocksFor(today), newest = blocks.find(block => block.fresh)
  const top = newest ? project(newest.x, newest.y, newest.z) : null
  return <section ref={ref} className="practice-tile" aria-label="Your earned practice tile" data-playing={running}>
    <div className="practice-tile-copy">
      <p className="voxel-eyebrow">YOUR EARNED PRACTICE TILE</p>
      <h3>{blocks.length} / 16 blocks built today.</h3>
      <p>Every answer adds a block. The ground can dance; your earned stack always follows your real practice.</p>
      <button type="button" disabled={reduced || capture} aria-label={wanted ? 'Pause practice tile motion' : 'Play practice tile motion'} aria-pressed={wanted && !reduced && !capture} onClick={() => setWanted(value => !value)}>{wanted && !reduced ? <Pause size={16}/> : <Play size={16}/>} {reduced || capture ? 'Still tile' : wanted ? 'Pause tile motion' : 'Move my tile'}</button>
    </div>
    <svg viewBox="0 -8 340 276" role="img" aria-label={`Voxel campus tile with ${blocks.length} blocks stacked from today's answers`}>
      <g className="practice-ground">{PLATE.map(tile => <Cube key={`plate-${tile.x}-${tile.y}-${tile.z}`} block={tile} phase={tile.x + tile.y * 4}/>)}</g>
      <g className="practice-earned">{blocks.map((block,i) => <Cube key={`block-${block.x}-${block.y}-${block.z}`} block={block} fresh={block.fresh} phase={i}/>)}</g>
      <g transform="translate(285 44)" opacity={blocks.length ? 1 : .5}><g className="practice-orb">
        <polygon points="0,-10 16,0 0,10 -16,0" fill="#35d8f0" stroke="var(--color-ink)" strokeWidth="2"/>
        <polygon points="-16,0 0,10 0,21 -16,11" fill="#1aa7c4" stroke="var(--color-ink)" strokeWidth="2"/>
        <polygon points="16,0 0,10 0,21 16,11" fill="#0f7f97" stroke="var(--color-ink)" strokeWidth="2"/>
      </g></g>
      {top && <g transform={`translate(${top.sx + 170} ${top.sy + 100})`}><rect x="-1.5" y="-52" width="3" height="52" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="1.6"/><polygon className="practice-flag" points="2,-48 30,-40 2,-32" fill="#b9ef52" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round"/></g>}
    </svg>
  </section>
}

export function StreakCard(props: { streak: number; xp: number; days: number; goal: number; today: number }) {
 const rank=computeRank(props.xp)
 return <VoxelVideoStreakCard streakDays={props.streak} levelNumber={rank.level} xp={props.xp} totalAnswers={props.days} today={props.today} goal={props.goal} practiceTile={<EarnedPracticeTile today={props.today}/>}/>
}
