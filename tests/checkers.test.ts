import { describe, expect, test } from 'bun:test'

import {
  applyMove,
  bestMove,
  initialCheckers,
  legalMoves,
  winner,
  type CheckersPiece,
  type CheckersState,
} from '../src/app/games/checkers'

const at = (row: number, col: number) => row * 8 + col

/** Builds a position from eight 8-character rows: `.` empty, r/R/b/B pieces. */
function position(rows: string[], turn: 'r' | 'b' = 'r'): CheckersState {
  const board: (CheckersPiece | null)[] = Array.from({ length: 64 }, () => null)
  rows.forEach((row, r) => {
    expect(row.length).toBe(8)
    for (let c = 0; c < 8; c += 1) {
      const mark = row[c]
      if (mark === '.') continue
      const color = mark.toLowerCase() === 'r' ? 'r' : 'b'
      board[at(r, c)] = { color, king: mark === mark.toUpperCase() }
    }
  })
  return { board, turn }
}

const emptyRows = () => Array.from({ length: 8 }, () => '........')

const landings = (moves: { path: number[] }[]) => moves.map((move) => move.path.at(-1)!)
const sorted = (values: number[]) => [...values].sort((a, b) => a - b)

describe('the opening position', () => {
  test('red has exactly seven legal opening moves', () => {
    const moves = legalMoves(initialCheckers())
    expect(moves.length).toBe(7)
    expect(moves.every((move) => move.captures.length === 0)).toBe(true)
    // Four men on the middle row; the two edge men have one square each.
    expect(sorted(landings(moves))).toEqual([at(4, 1), at(4, 1), at(4, 3), at(4, 3), at(4, 5), at(4, 5), at(4, 7)])
  })

  test('both sides start with twelve pieces', () => {
    const state = initialCheckers()
    expect(state.board.filter((piece) => piece?.color === 'r').length).toBe(12)
    expect(state.board.filter((piece) => piece?.color === 'b').length).toBe(12)
  })
})

describe('captures', () => {
  test('a capture is forced even when a quiet move exists', () => {
    const rows = emptyRows()
    rows[5] = '..r...r.'
    rows[4] = '...b....'
    const moves = legalMoves(position(rows))
    expect(moves.length).toBe(1)
    expect(moves[0].from).toBe(at(5, 2))
    expect(moves[0].captures).toEqual([at(4, 3)])
    expect(moves[0].path).toEqual([at(3, 4)])
  })

  test('a double jump is one move that removes both pieces', () => {
    const rows = emptyRows()
    rows[5] = '..r.....'
    rows[4] = '...b....'
    rows[2] = '.....b..'
    const state = position(rows)
    const moves = legalMoves(state)
    expect(moves.length).toBe(1)
    expect(moves[0].captures).toEqual([at(4, 3), at(2, 5)])
    expect(moves[0].path).toEqual([at(3, 4), at(1, 6)])

    const after = applyMove(state, moves[0])
    expect(after.board[at(5, 2)]).toBeNull()
    expect(after.board[at(4, 3)]).toBeNull()
    expect(after.board[at(2, 5)]).toBeNull()
    expect(after.board[at(1, 6)]).toEqual({ color: 'r', king: false })
    expect(after.turn).toBe('b')
  })

  test('only the longest chain is legal when two captures are available', () => {
    const rows = emptyRows()
    rows[5] = '..r.....'
    rows[4] = '.b.b....'
    rows[2] = '.....b..'
    const moves = legalMoves(position(rows))
    expect(moves.length).toBe(1)
    expect(moves[0].captures).toEqual([at(4, 3), at(2, 5)])
  })
})

describe('kings', () => {
  test('a man that ends a jump on the far row is crowned', () => {
    const rows = emptyRows()
    rows[2] = '.r......'
    rows[1] = '..b.....'
    const move = legalMoves(position(rows))[0]
    expect(move.captures).toEqual([at(1, 2)])
    expect(move.path).toEqual([at(0, 3)])
    expect(applyMove(position(rows), move).board[at(0, 3)]).toEqual({ color: 'r', king: true })
  })

  test('a king moves both ways', () => {
    const rows = emptyRows()
    rows[4] = '...R....'
    const moves = legalMoves(position(rows))
    expect(sorted(landings(moves))).toEqual(sorted([at(3, 2), at(3, 4), at(5, 2), at(5, 4)]))
  })

  test('a king can capture backwards', () => {
    const rows = emptyRows()
    rows[4] = '...R....'
    rows[3] = '..b.....'
    const moves = legalMoves(position(rows))
    expect(moves.length).toBe(1)
    expect(moves[0].captures).toEqual([at(3, 2)])
    expect(moves[0].path).toEqual([at(2, 1)])
  })
})

describe('the end of a game', () => {
  test('a side with no pieces has lost', () => {
    const rows = emptyRows()
    rows[7] = 'r.......'
    expect(winner(position(rows))).toBe('r')
  })

  test('a side that cannot move has lost', () => {
    const rows = emptyRows()
    rows[0] = '.b......'
    rows[1] = 'r.r.....'
    rows[2] = '...r....'
    expect(winner(position(rows, 'b'))).toBe('r')
  })

  test('a game in progress has no winner', () => {
    expect(winner(initialCheckers())).toBeNull()
  })
})

describe('the engine', () => {
  test('it takes a capture that is on offer', () => {
    const rows = emptyRows()
    rows[5] = '..r...r.'
    rows[4] = '...b....'
    const move = bestMove(position(rows), 4)
    expect(move?.captures).toEqual([at(4, 3)])
  })

  test('it answers the opening with one of its legal moves', () => {
    const state = initialCheckers()
    const move = bestMove(state, 4)
    expect(move).not.toBeNull()
    expect(legalMoves(state)).toContainEqual(move!)
  })

  test('it returns null when the side to move is stuck', () => {
    const rows = emptyRows()
    rows[0] = '.b......'
    rows[1] = 'r.r.....'
    rows[2] = '...r....'
    expect(bestMove(position(rows, 'b'), 2)).toBeNull()
  })
})
