import './game-room.css'
import { Crown, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { Button, Chip } from '../components/ui'
import {
  applyMove,
  bestMove,
  initialCheckers,
  legalMoves,
  pieceCount,
  winner,
  type CheckersState,
} from './checkers'
import { readGame, savedCheckers, writeGame } from './resume'

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
const AI_DEPTH = 5

const squareName = (index: number) => `${FILES[index % 8]}${8 - Math.floor(index / 8)}`

/** The learner whose board this is; null only draws a board with no save. */
export function CheckersGame({ learner = null }: { learner?: string | null }) {
  // A game left mid-play comes back where it stopped, for this learner only:
  // the save is the game room's own key, never the vault.
  const [state, setState] = useState<CheckersState>(() => readGame(learner, 'checkers', savedCheckers) ?? initialCheckers())
  const [focusSquare,setFocusSquare]=useState(40)
  const [selected, setSelected] = useState<number | null>(null)

  const moves = useMemo(() => legalMoves(state), [state])
  const result = useMemo(() => winner(state, moves), [state, moves])
  // The engine answers on a timer, so "thinking" is just whose turn it is: while
  // it is black's turn and the game is on, Kip is about to move.
  const thinking = !result && state.turn === 'b'
  const mine = useMemo(
    () => (selected === null ? [] : moves.filter((move) => move.from === selected)),
    [moves, selected],
  )
  const targets = new Set(mine.map((move) => move.path[move.path.length - 1]))
  const redLeft = pieceCount(state, 'r')
  const blackLeft = pieceCount(state, 'b')

  useEffect(() => {
    writeGame(learner, 'checkers', state)
  }, [learner, state])

  // The engine answers on a timer so the board paints your move first.
  useEffect(() => {
    if (result || state.turn !== 'b') return
    const timer = window.setTimeout(() => {
      const move = bestMove(state, AI_DEPTH)
      if (move) setState(applyMove(state, move))
    }, 420)
    return () => window.clearTimeout(timer)
  }, [state, result])

  function play(index: number) {
    if (result || state.turn !== 'r') return
    const move = mine.find((candidate) => candidate.path[candidate.path.length - 1] === index)
    if (move) {
      setState(applyMove(state, move))
      setSelected(null)
      return
    }
    const piece = state.board[index]
    setSelected(piece && piece.color === 'r' ? index : null)
  }

  function restart() {
    setState(initialCheckers())
    setSelected(null)
  }

  // A move is one chain, so the count is the longest chain on offer from the
  // selected piece, not the sum of every chain it could have played.
  const youCaptured = mine.reduce((most, move) => Math.max(most, move.captures.length), 0)
  const status = result
    ? result === 'r'
      ? 'You win!'
      : 'Kip wins this one.'
    : thinking
      ? 'Kip is thinking…'
      : 'Your move'

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Chip tone={result ? (result === 'r' ? 'lime' : 'clay') : 'paper'}>{status}</Chip>
        <Chip tone="paper">
          You {redLeft} · Kip {blackLeft}
        </Chip>
        {youCaptured > 0 && !result && <Chip tone="lime">{youCaptured} to take</Chip>}
        <Button size="sm" variant="paper" className="ml-auto" onClick={restart}>
          <RotateCcw className="size-3.5" strokeWidth={3} />
          Restart
        </Button>
      </div>

      <p className="text-[12px] font-semibold leading-relaxed text-ink-soft">
        You are red at the bottom. Tap a piece, then a lit square. Jumping is compulsory — if a capture is on, it is
        the only move.
      </p>

      <div
        aria-label="Checkers board, red at the bottom"
        className="checkers-board game-board mx-auto grid w-full max-w-[420px] grid-cols-8 overflow-hidden rounded-[14px] border-[2.5px] border-ink shadow-[4px_4px_0_var(--color-ink)]"
      >
        {state.board.map((piece, index) => {
          const dark = (Math.floor(index / 8) + (index % 8)) % 2 === 1
          if (!dark) return <div key={index} className="aspect-square bg-[#f1e7d5]" aria-hidden />

          const isTarget = targets.has(index)
          const isSelected = selected === index
          const label = `${squareName(index)}${piece ? `, ${piece.color === 'r' ? 'red' : 'black'} ${piece.king ? 'king' : 'man'}` : ', empty'}${isTarget ? ', legal move' : ''}`

          return (
            <button
              key={index}
              type="button"
              tabIndex={focusSquare===index?0:-1}
              onFocus={()=>setFocusSquare(index)}
              onKeyDown={event=>{const delta:Record<string,number>={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4};if(!(event.key in delta))return;event.preventDefault();const buttons=Array.from(event.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>('button'));const position=buttons.indexOf(event.currentTarget);buttons[Math.max(0,Math.min(buttons.length-1,position+delta[event.key]))]?.focus()}}
              onClick={() => play(index)}
              aria-label={label}
              aria-pressed={isSelected}
              className={`relative grid aspect-square place-items-center border-0 ${isTarget ? 'bg-[#9cc47c]' : 'bg-[#4b6350]'} ${isSelected ? 'ring-[3px] ring-inset ring-ink' : ''}`}
            >
              {piece && (
                <span
                  className={`checker-piece grid size-[76%] place-items-center rounded-full border-[2px] ${
                    piece.color === 'r' ? 'border-ink bg-clay' : 'border-paper/70 bg-[#26252d]'
                  }`}
                >
                  {piece.king && (
                    <Crown
                      className={`size-[58%] ${piece.color === 'r' ? 'text-ink' : 'text-paper'}`}
                      strokeWidth={3}
                      aria-hidden
                    />
                  )}
                </span>
              )}
              {isTarget && !piece && <span className="absolute size-[26%] rounded-full bg-ink/30" aria-hidden />}
            </button>
          )
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        {status}. You have {redLeft} pieces, Kip has {blackLeft}.
      </p>

      {result && (
        <div
          className={`rounded-[14px] border-[2.5px] border-ink p-3 text-center ${result === 'r' ? 'bg-lime' : 'bg-clay'}`}
        >
          <p className="text-[15px] font-black">{result === 'r' ? 'You cleared the board!' : 'Kip cleared the board.'}</p>
          <p className="mt-0.5 text-[12px] font-semibold text-ink-soft">
            {result === 'r' ? 'Every one of Kip’s men is gone or stuck.' : 'Every one of your men is gone or stuck.'}
          </p>
          <Button size="sm" variant="ink" className="mt-2" onClick={restart}>
            <RotateCcw className="size-3.5" strokeWidth={3} />
            Play again
          </Button>
        </div>
      )}
    </div>
  )
}
