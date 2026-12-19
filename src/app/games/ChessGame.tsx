import './game-room.css'
import { Crown, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { Button } from '../components/ui'
import { cx } from '../lib/cx'
import {
  applyMove,
  bestMove,
  inCheck,
  insufficientMaterial,
  initialChess,
  legalMoves,
  type ChessMove,
  type ChessState,
  type Color,
  type PieceType,
} from './chess'
import { readGame, savedChess, writeGame } from './resume'

const GLYPH: Record<Color, Record<PieceType, string>> = {
  w: { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' },
  b: { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' },
}

const NAME: Record<PieceType, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
}

const FILES = 'abcdefgh'
const squareName = (square: number) => `${FILES[square % 8]}${8 - Math.floor(square / 8)}`

function describe(over: boolean, check: boolean, yourTurn: boolean): string {
  if (over) {
    if (!check) return 'Stalemate — a draw.'
    return yourTurn ? 'Checkmate — Kip wins this one.' : 'Checkmate — you win!'
  }
  if (check) return yourTurn ? 'Check — your king is in danger.' : 'Check — Kip is in danger.'
  return yourTurn ? 'Your move.' : 'Kip is thinking…'
}

/** The learner whose board this is; null only draws a board with no save. */
export function ChessGame({ learner = null }: { learner?: string | null }) {
  // A game left mid-play comes back where it stopped, for this learner only:
  // the save is the game room's own key, never the vault.
  const [state, setState] = useState<ChessState>(() => readGame(learner, 'chess', savedChess) ?? initialChess())
  const [focusSquare,setFocusSquare]=useState(52)
  const [selected, setSelected] = useState<number | null>(null)
  const [last, setLast] = useState<ChessMove | null>(null)

  const moves = useMemo(() => legalMoves(state), [state])
  const dead = insufficientMaterial(state)
  const over = moves.length === 0 || dead
  const check = inCheck(state, state.turn)
  const yourTurn = state.turn === 'w'

  useEffect(() => {
    writeGame(learner, 'chess', state)
  }, [learner, state])

  useEffect(() => {
    if (state.turn !== 'b' || over) return
    // A short pause so the child sees their own move land before Kip answers.
    const timer = window.setTimeout(() => {
      const reply = bestMove(state, 2)
      if (!reply) return
      setState(applyMove(state, reply))
      setLast(reply)
    }, 280)
    return () => window.clearTimeout(timer)
  }, [state, over])

  const targets = selected === null ? [] : moves.filter((move) => move.from === selected).map((move) => move.to)
  const checkedKing = check ? state.board.findIndex((piece) => piece?.color === state.turn && piece.type === 'k') : -1

  const choose = (square: number) => {
    if (!yourTurn || over) return

    if (selected !== null) {
      const options = moves.filter((move) => move.from === selected && move.to === square)
      if (options.length > 0) {
        const move = options.find((option) => option.promo === 'q') ?? options[0]
        setState(applyMove(state, move))
        setLast(move)
        setSelected(null)
        return
      }
    }

    const piece = state.board[square]
    setSelected(piece && piece.color === 'w' ? square : null)
  }

  const restart = () => {
    setState(initialChess())
    setSelected(null)
    setLast(null)
  }

  const statusText = dead?'Draw — neither side has mating material.':describe(over, check, yourTurn)

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-[8px] border-2 border-ink bg-lime px-2 py-0.5 text-[10.5px] font-extrabold uppercase tracking-[0.1em]">
            <Crown className="size-3" strokeWidth={3} />
            You · white
          </span>
          <span className="rounded-[8px] border-2 border-ink bg-ink px-2 py-0.5 text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-paper">
            Kip · black
          </span>
        </div>
        <Button size="sm" variant="paper" onClick={restart}>
          <RotateCcw className="size-3.5" strokeWidth={3} />
          Restart
        </Button>
      </div>

      <div
        role="grid"
        aria-label="Chess board, white at the bottom"
        className="chess-board game-board grid aspect-square w-[min(100%,420px)] grid-cols-8 overflow-hidden rounded-[16px] border-[2.5px] border-ink shadow-[5px_5px_0_var(--color-ink)]"
      >
        {state.board.map((piece, square) => {
          const dark = (Math.floor(square / 8) + (square % 8)) % 2 === 1
          const isTarget = targets.includes(square)
          const capture = isTarget && piece !== null && piece.color === 'b'
          const isLast = last !== null && (last.from === square || last.to === square)

          return (
            <button
              key={square}
              type="button"
              role="gridcell"
              tabIndex={focusSquare===square?0:-1}
              onFocus={()=>setFocusSquare(square)}
              onKeyDown={event=>{const delta:Record<string,number>={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8};if(!(event.key in delta))return;event.preventDefault();const buttons=Array.from(event.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>('button'));const position=buttons.indexOf(event.currentTarget);buttons[Math.max(0,Math.min(buttons.length-1,position+delta[event.key]))]?.focus()}}
              onClick={() => choose(square)}
              aria-label={`${squareName(square)}, ${
                piece ? `${piece.color === 'w' ? 'white' : 'black'} ${NAME[piece.type]}` : 'empty'
              }`}
              aria-pressed={selected === square}
              className={cx(
                'relative flex touch-manipulation items-center justify-center outline-none',
                dark ? 'bg-[#7d9a63]' : 'bg-[#f2e7cf]',
                selected === square && 'outline outline-4 -outline-offset-4 outline-blue',
                'focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-ink',
              )}
            >
              {isLast && <span className="pointer-events-none absolute inset-0 bg-lime/45" aria-hidden />}
              {square === checkedKing && (
                <span className="pointer-events-none absolute inset-0 ring-4 ring-inset ring-berry" aria-hidden />
              )}
              {piece && (
                <span
                  aria-hidden
                  className={cx(
                    'chess-piece relative select-none leading-none',
                    piece.color === 'w' ? 'text-[#fffdf6] drop-shadow-[0_2px_0_rgba(20,22,26,0.5)]' : 'text-[#191b22]',
                  )}
                  style={{ fontSize: 'clamp(17px, 7vw, 34px)' }}
                >
                  {GLYPH[piece.color][piece.type]}
                </span>
              )}
              {isTarget && !capture && (
                <span className="pointer-events-none absolute size-[22%] rounded-full bg-ink/40" aria-hidden />
              )}
              {capture && (
                <span className="pointer-events-none absolute inset-[6%] rounded-full border-4 border-ink/55" aria-hidden />
              )}
            </button>
          )
        })}
      </div>

      <p
        aria-live="polite"
        className={cx(
          'text-center text-[13px] font-extrabold',
          over ? 'text-ink' : check ? 'text-berry' : 'text-ink-soft',
        )}
      >
        {statusText}
      </p>
      <p className="max-w-[420px] text-center text-[11px] font-semibold leading-relaxed text-ink-faint">
        Tap one of your pieces, then a lit square. A pawn that reaches the last rank becomes a queen. Nothing here is
        timed and nothing leaves this device.
      </p>
    </div>
  )
}
