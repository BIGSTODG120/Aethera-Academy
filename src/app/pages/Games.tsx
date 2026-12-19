import '../games/game-room.css'
import { ArrowLeft, ArrowUpRight, CircleDot, Crown, Gamepad2, Sparkles, Target, Brain, Search } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router'

import { useAcademy } from '../academy/store'
import { KipMascot, Sprout } from '../components/KipMascot'
import { buttonClass, Chip, Patch, SectionTitle } from '../components/ui'
import { CheckersGame } from '../games/CheckersGame'
import { ChessGame } from '../games/ChessGame'
import { PoolTable } from '../games/PoolTable'
import { MemoryMatch } from '../games/MemoryMatch'
import { PatternDetective } from '../games/PatternDetective'
import { MEMORY_SYMBOLS, PATTERNS } from '../games/brain-games'

interface Game {
  id: 'chess' | 'checkers' | 'pool' | 'memory' | 'patterns'
  title: string
  icon: typeof Crown
  tone: string
  light?: boolean
  meta: string
  blurb: string
  detail: string
}

const GAMES: Game[] = [
  {
    id: 'chess',
    title: 'Chess',
    icon: Crown,
    tone: 'bg-ink',
    light: true,
    meta: 'You play white',
    blurb: 'Plan a move against Kip with clear move guides. Castling, en passant, queen promotion, check and checkmate are included.',
    detail: 'Click a piece, then a lit square. Promotion queens automatically. No clock. Stalemate and bare/single-minor-piece draws end automatically; repetition and fifty-move claims are not tracked.',
  },
  {
    id: 'checkers',
    title: 'Checkers',
    icon: Target,
    tone: 'bg-clay',
    meta: 'You play red',
    blurb: 'Find your next jump against Kip. Forced captures, double jumps and kings that can move backward.',
    detail: 'Captures are compulsory: when a jump is on the board, quiet moves are not offered. Reach the far row to be crowned.',
  },
  {
    id: 'pool',
    title: 'Pool',
    icon: CircleDot,
    tone: 'bg-blue',
    light: true,
    meta: 'Solo practice',
    blurb: 'Choose a nine-ball or full fifteen-ball rack. Aim with a wooden cue, practice your power and angle, and choose instant settling for less motion.',
    detail: 'Drag toward your target and release to shoot, or set direction and power below. After a scratch, wait for the balls to stop and re-spot the cue on clear cloth.',
  },
  {id:'memory',title:'Memory Match',icon:Brain,tone:'bg-lime',meta:'6, 8 or 12 pairs',blurb:`${MEMORY_SYMBOLS.length} pictures, three board sizes. New boards bring fresh objects and new places to remember. Take as many turns as you like.`,detail:'Choose two cards. A match stays uncovered; for a mismatch, study the pictures then turn them back when you are ready. No countdown.'},
  {id:'patterns',title:'Pattern Detective',icon:Search,tone:'bg-berry',meta:'Find the next step',blurb:`${PATTERNS.length} distinct puzzles with pictures, sizes, directions and number trails. Eight new discoveries per collection, with clear rules and unlimited tries.`,detail:'Study the sequence, choose what comes next and discover its rule. A wrong guess is another clue. Your collection keeps its place when you leave.'},
]

export function Games() {
  const { game } = useParams()
  const { activeId } = useAcademy()
  const chosen = GAMES.find((item) => item.id === game)

  if (game && !chosen) return <Navigate to="/games" replace />

  if (chosen) {
    return (
      <div className="flex flex-col gap-4">
        <Link to="/games" className={buttonClass('paper', 'sm', 'w-fit')}>
          <ArrowLeft className="size-4" strokeWidth={3} />
          Game room
        </Link>
        <Patch className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex flex-wrap gap-2">
                <Chip tone="lime">{chosen.meta}</Chip>
                <Chip tone="paper">No clock</Chip>
              </div>
              <h1 className="mt-2 text-[30px] font-black leading-none tracking-[-0.035em] sm:text-[36px]">{chosen.title}</h1>
            </div>
            <Sparkles className="size-6 shrink-0 text-ink-faint" strokeWidth={2.6} />
          </div>
          <p className="mt-2 max-w-[560px] text-[13px] font-semibold leading-relaxed text-ink-soft">{chosen.detail}</p>
          {/* Switching learner mid-game remounts the board, so the next child
              reads their own save instead of the previous child's board. */}
          <div className="mt-5" key={activeId ?? 'no-learner'}>
            {chosen.id === 'chess' ? (
              <ChessGame learner={activeId} />
            ) : chosen.id === 'checkers' ? (
              <CheckersGame learner={activeId} />
            ) : chosen.id === 'memory' ? <MemoryMatch learner={activeId} /> : chosen.id === 'patterns' ? <PatternDetective learner={activeId} /> : (
              <PoolTable learner={activeId} />
            )}
          </div>
        </Patch>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <Patch className="relative overflow-hidden p-0">
        <div className="absolute -right-10 -top-10 size-44 rounded-full bg-clay/25 blur-2xl" aria-hidden />
        <div className="absolute -bottom-12 left-1/4 size-40 rounded-full bg-blue/20 blur-2xl" aria-hidden />
        <div className="relative grid items-center gap-4 p-6 sm:grid-cols-[1.4fr_0.6fr] sm:p-8">
          <div>
            <div className="flex flex-wrap gap-2">
              <Chip tone="lime">Game room</Chip>
              <Chip tone="paper">5 playable games</Chip>
              <Chip tone="blue">Offline</Chip>
            </div>
            <h1 className="mt-4 text-[34px] font-black leading-[0.95] tracking-[-0.035em] sm:text-[42px]">
              Sharpen up
              <br />
              between missions.
            </h1>
            <p className="mt-3 max-w-[450px] text-[14px] font-semibold leading-relaxed text-ink-soft">
              Chess and checkers against Kip, pool practice, picture pairs and pattern puzzles — no clock, no
              account, nothing sent anywhere. A game you leave keeps its place on this device until you restart it.
              The games are for the fun of it: they add no XP and never touch your mission record.
            </p>
          </div>
          <div className="flex items-end justify-center gap-1">
            <KipMascot mood="happy" className="w-[118px]" />
            <Sprout className="w-[96px]" />
          </div>
        </div>
      </Patch>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GAMES.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.id}
              to={`/games/${item.id}`}
              className="group flex flex-col overflow-hidden rounded-[20px] border-[2.5px] border-ink bg-card shadow-[5px_5px_0_var(--color-ink)] transition-transform duration-150 hover:-translate-y-1 hover:shadow-[7px_7px_0_var(--color-ink)]"
            >
              <div className={`flex items-center justify-between border-b-[2.5px] border-ink px-4 py-2.5 ${item.tone}`}>
                <span
                  className={`flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.14em] ${item.light ? 'text-white' : ''}`}
                >
                  <Icon className="size-3.5" strokeWidth={3} />
                  {item.meta}
                </span>
                <ArrowUpRight className={`size-4 ${item.light ? 'text-white' : ''}`} strokeWidth={3} />
              </div>
              <div className={`game-preview game-preview-${item.id}`} aria-hidden="true">{(item.id==='chess'?['♞','♔','♜']:item.id==='checkers'?['●','♛','●']:item.id==='pool'?['1','8','9']:item.id==='memory'?['🍎','🚀','🍎']:['●','◆','★','?']).map((v,i)=><span key={i}>{v}</span>)}</div>
              <div className="flex flex-1 flex-col p-4">
                <h2 className="text-[19px] font-black leading-tight tracking-[-0.02em]">{item.title}</h2>
                <p className="mt-1.5 flex-1 text-[12.5px] font-semibold leading-relaxed text-ink-soft">{item.blurb}</p>
                <span className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-[7px] border-2 border-ink bg-paper px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em]">
                  <Gamepad2 className="size-3" strokeWidth={3} />
                  Play in the browser
                </span>
              </div>
            </Link>
          )
        })}
      </div>

      <Patch flat className="p-5">
        <SectionTitle>Why games sit beside the labs</SectionTitle>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            ['01 · Think ahead', 'Chess and checkers are planning practice: turn a move over before you make it.'],
            ['02 · Notice the rule', 'Read the offered moves and feedback. Find matching pairs, continue a pattern, or compare angles on the table.'],
            ['03 · No pressure', 'No timer, no streak to protect, no XP at stake. Leave mid-game and nothing is lost.'],
          ].map(([title, body]) => (
            <div key={title} className="rounded-[14px] border-[2.5px] border-ink bg-paper p-3.5">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-faint">{title}</p>
              <p className="mt-1.5 text-[13px] font-semibold leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </Patch>
    </div>
  )
}
