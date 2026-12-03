import { describe, expect, test } from 'bun:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { ChessGame } from '../src/app/games/ChessGame'
import {
  applyMove,
  bestMove,
  inCheck,
  initialChess,
  legalMoves,
  status,
  type ChessState,
  type Color,
  type Piece,
  type PieceType,
} from '../src/app/games/chess'

const SQ = (name: string) => 'abcdefgh'.indexOf(name[0]) + (8 - Number(name[1])) * 8
const piece = (color: Color, type: PieceType): Piece => ({ color, type })

function boardOf(entries: Record<string, Piece>): (Piece | null)[] {
  const board: (Piece | null)[] = Array<Piece | null>(64).fill(null)
  for (const [name, value] of Object.entries(entries)) board[SQ(name)] = value
  return board
}

const boardOnly = (entries: Record<string, Piece>, turn: Color, ep: number | null = null): ChessState => ({
  board: boardOf(entries),
  turn,
  castling: { wk: false, wq: false, bk: false, bq: false },
  ep,
})

function play(state: ChessState, from: string, to: string): ChessState {
  const move = legalMoves(state).find((m) => m.from === SQ(from) && m.to === SQ(to))
  if (!move) throw new Error(`${from}${to} is not legal`)
  return applyMove(state, move)
}

function perft(state: ChessState, depth: number): number {
  if (depth === 0) return 1
  return legalMoves(state).reduce((total, move) => total + perft(applyMove(state, move), depth - 1), 0)
}

describe('the opening position', () => {
  test('white has exactly twenty legal moves', () => {
    expect(legalMoves(initialChess())).toHaveLength(20)
  })

  test('perft matches the known node counts to depth three', () => {
    expect(perft(initialChess(), 1)).toBe(20)
    expect(perft(initialChess(), 2)).toBe(400)
    expect(perft(initialChess(), 3)).toBe(8902)
  })

  test('a move returns a new state and leaves the old one alone', () => {
    const start = initialChess()
    const after = play(start, 'e2', 'e4')
    expect(after).not.toBe(start)
    expect(after.board[SQ('e2')]).toBeNull()
    expect(after.board[SQ('e4')]).toEqual(piece('w', 'p'))
    expect(start.board[SQ('e2')]).toEqual(piece('w', 'p'))
    expect(after.turn).toBe('b')
    expect(after.ep).toBe(SQ('e3'))
  })
})

describe('checkmate and stalemate', () => {
  test("fool's mate is check and the game is over", () => {
    let state = initialChess()
    state = play(state, 'f2', 'f3')
    state = play(state, 'e7', 'e5')
    state = play(state, 'g2', 'g4')

    const mate = legalMoves(state).find((m) => m.from === SQ('d8') && m.to === SQ('h4'))
    expect(mate).toBeDefined()
    state = applyMove(state, mate!)

    expect(inCheck(state, 'w')).toBe(true)
    expect(status(state)).toBe('checkmate')
    expect(legalMoves(state)).toHaveLength(0)
  })

  test('the engine finds the mate instead of a random queen move', () => {
    let state = initialChess()
    state = play(state, 'f2', 'f3')
    state = play(state, 'e7', 'e5')
    state = play(state, 'g2', 'g4')

    const move = bestMove(state, 2)
    expect(move).toEqual({ from: SQ('d8'), to: SQ('h4') })
    expect(status(applyMove(state, move!))).toBe('checkmate')
  })

  test('a king with no moves but no check is a stalemate, not a loss', () => {
    const state = boardOnly({ a8: piece('b', 'k'), c6: piece('w', 'k'), b6: piece('w', 'q') }, 'b')
    expect(inCheck(state, 'b')).toBe(false)
    expect(legalMoves(state)).toHaveLength(0)
    expect(status(state)).toBe('stalemate')
  })

  test('a pinned piece may not step off the line', () => {
    const state = boardOnly({ e1: piece('w', 'k'), e2: piece('w', 'r'), e8: piece('b', 'r'), a8: piece('b', 'k') }, 'w')
    const pinned = legalMoves(state).filter((m) => m.from === SQ('e2'))
    expect(pinned.length).toBeGreaterThan(0)
    expect(pinned.every((m) => m.to % 8 === 4)).toBe(true)
    expect(pinned.some((m) => m.to === SQ('e8'))).toBe(true)
  })
})

describe('castling', () => {
  const base = (overrides: Record<string, Piece> = {}): ChessState => ({
    board: boardOf({ e1: piece('w', 'k'), h1: piece('w', 'r'), e8: piece('b', 'k'), ...overrides }),
    turn: 'w',
    castling: { wk: true, wq: false, bk: false, bq: false },
    ep: null,
  })

  test('the king castles and the rook jumps to the other side', () => {
    const state = base()
    const castle = legalMoves(state).find((m) => m.castle === 'k')
    expect(castle).toEqual({ from: SQ('e1'), to: SQ('g1'), castle: 'k' })

    const after = applyMove(state, castle!)
    expect(after.board[SQ('g1')]).toEqual(piece('w', 'k'))
    expect(after.board[SQ('f1')]).toEqual(piece('w', 'r'))
    expect(after.board[SQ('h1')]).toBeNull()
    expect(after.castling.wk).toBe(false)
  })

  test('a piece in the path blocks it', () => {
    expect(legalMoves(base({ f1: piece('w', 'n') })).some((m) => m.castle === 'k')).toBe(false)
  })

  test('a square the king passes through under attack blocks it', () => {
    const state = base({ e8: piece('b', 'k'), f8: piece('b', 'r') })
    expect(legalMoves(state).some((m) => m.castle === 'k')).toBe(false)
  })

  test('moving the rook or the king gives up the right for good', () => {
    expect(play(base(), 'h1', 'h2').castling.wk).toBe(false)
    expect(play(base(), 'e1', 'e2').castling.wk).toBe(false)
  })
})

describe('the board', () => {
  test('it renders a full board and the opening pieces', () => {
    const html = renderToStaticMarkup(createElement(ChessGame))
    expect((html.match(/role="gridcell"/g) ?? []).length).toBe(64)
    expect(html).toContain('white pawn')
    expect(html).toContain('black king')
    expect(html).toContain('Your move.')
  })
})

describe('pawns', () => {
  test('en passant captures the pawn beside the target square', () => {
    const start = boardOnly({ e1: piece('w', 'k'), e8: piece('b', 'k'), e5: piece('w', 'p'), d7: piece('b', 'p') }, 'b')
    const afterDouble = play(start, 'd7', 'd5')
    expect(afterDouble.ep).toBe(SQ('d6'))

    const ep = legalMoves(afterDouble).find((m) => m.from === SQ('e5') && m.to === SQ('d6'))
    expect(ep?.ep).toBe(true)

    const captured = applyMove(afterDouble, ep!)
    expect(captured.board[SQ('d5')]).toBeNull()
    expect(captured.board[SQ('d6')]).toEqual(piece('w', 'p'))
  })

  test('a pawn reaching the last rank offers all four promotions', () => {
    const state = boardOnly({ e1: piece('w', 'k'), e8: piece('b', 'k'), a7: piece('w', 'p') }, 'w')
    const promos = legalMoves(state).filter((m) => m.from === SQ('a7') && m.to === SQ('a8'))
    expect(promos.map((m) => m.promo).sort()).toEqual(['b', 'n', 'q', 'r'])

    const knight = promos.find((m) => m.promo === 'n')!
    expect(applyMove(state, knight).board[SQ('a8')]).toEqual(piece('w', 'n'))
  })
})
