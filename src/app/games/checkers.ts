// American checkers: men move and capture forward only, kings move both ways,
// captures are forced and a multiple jump is one move. The board is 64 cells in
// reading order from a8 (index 0) to h1 (index 63); only dark squares are used.

export type CheckersColor = 'r' | 'b'

export interface CheckersPiece {
  color: CheckersColor
  king: boolean
}

export interface CheckersState {
  board: (CheckersPiece | null)[]
  turn: CheckersColor
}

/** `path` lists each landing square in order; the last one is the final square. */
export interface CheckersMove {
  from: number
  path: number[]
  captures: number[]
}

const SIZE = 8
const rowOf = (index: number) => Math.floor(index / SIZE)
const colOf = (index: number) => index % SIZE
const inside = (row: number, col: number) => row >= 0 && row < SIZE && col >= 0 && col < SIZE
const playable = (index: number) => (rowOf(index) + colOf(index)) % 2 === 1

/** Red sits at the bottom and walks up the board; black sits at the top. */
const PROMOTION_ROW: Record<CheckersColor, number> = { r: 0, b: 7 }
const FORWARD: Record<CheckersColor, number> = { r: -1, b: 1 }
const DIAGONALS: [number, number][] = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
]

function directions(piece: CheckersPiece): [number, number][] {
  if (piece.king) return DIAGONALS
  const forward = FORWARD[piece.color]
  return [
    [forward, -1],
    [forward, 1],
  ]
}

export function initialCheckers(): CheckersState {
  const board: (CheckersPiece | null)[] = Array.from({ length: SIZE * SIZE }, () => null)
  for (let index = 0; index < board.length; index += 1) {
    if (!playable(index)) continue
    const row = rowOf(index)
    if (row < 3) board[index] = { color: 'b', king: false }
    else if (row > 4) board[index] = { color: 'r', king: false }
  }
  return { board, turn: 'r' }
}

/** Every jump chain from one square, each ending where no further jump exists. */
function captureSequences(
  board: (CheckersPiece | null)[],
  start: number,
  piece: CheckersPiece,
): { path: number[]; captures: number[] }[] {
  const found: { path: number[]; captures: number[] }[] = []

  const walk = (square: number, path: number[], captures: number[]) => {
    const dirs = directions(piece)
    let jumped = false
    for (const [dr, dc] of dirs) {
      const midRow = rowOf(square) + dr
      const midCol = colOf(square) + dc
      const landRow = rowOf(square) + dr * 2
      const landCol = colOf(square) + dc * 2
      if (!inside(landRow, landCol) || !inside(midRow, midCol)) continue
      const mid = midRow * SIZE + midCol
      const land = landRow * SIZE + landCol
      if (!playable(land) || board[land] || path.includes(land)) continue
      const victim = board[mid]
      if (!victim || victim.color === piece.color || captures.includes(mid)) continue

      jumped = true
      const nextPath = [...path, land]
      const nextCaptures = [...captures, mid]
      // A man that reaches the far row is crowned and the move ends there.
      const crowns = !piece.king && landRow === PROMOTION_ROW[piece.color]
      if (crowns) found.push({ path: nextPath, captures: nextCaptures })
      else walk(land, nextPath, nextCaptures)
    }
    if (!jumped && captures.length) found.push({ path, captures })
  }

  walk(start, [], [])
  return found
}

export function legalMoves(state: CheckersState): CheckersMove[] {
  const captures: CheckersMove[] = []
  const simple: CheckersMove[] = []

  for (let index = 0; index < state.board.length; index += 1) {
    const piece = state.board[index]
    if (!piece || piece.color !== state.turn) continue

    for (const sequence of captureSequences(state.board, index, piece)) {
      captures.push({ from: index, path: sequence.path, captures: sequence.captures })
    }

    for (const [dr, dc] of directions(piece)) {
      const row = rowOf(index) + dr
      const col = colOf(index) + dc
      if (!inside(row, col)) continue
      const to = row * SIZE + col
      if (!playable(to) || state.board[to]) continue
      simple.push({ from: index, path: [to], captures: [] })
    }
  }

  if (!captures.length) return simple
  // Only the longest available chain is legal.
  const longest = Math.max(...captures.map((move) => move.captures.length))
  return captures.filter((move) => move.captures.length === longest)
}

export function applyMove(state: CheckersState, move: CheckersMove): CheckersState {
  const piece = state.board[move.from]
  if (!piece || !move.path.length) return state

  const board = state.board.slice()
  for (const captured of move.captures) board[captured] = null
  board[move.from] = null

  const landing = move.path[move.path.length - 1]
  const king = piece.king || rowOf(landing) === PROMOTION_ROW[piece.color]
  board[landing] = { color: piece.color, king }

  return { board, turn: state.turn === 'r' ? 'b' : 'r' }
}

/**
 * The side that has just won, or null while the game is still on. Callers that
 * already have the legal moves can pass them in instead of generating them
 * twice; with no argument the position is read on its own.
 */
export function winner(
  state: CheckersState,
  moves: CheckersMove[] = legalMoves(state),
): CheckersColor | null {
  const reds = state.board.filter((piece) => piece?.color === 'r').length
  const blacks = state.board.filter((piece) => piece?.color === 'b').length
  if (!reds) return 'b'
  if (!blacks) return 'r'
  if (moves.length === 0) return state.turn === 'r' ? 'b' : 'r'
  return null
}

export function pieceCount(state: CheckersState, color: CheckersColor): number {
  return state.board.filter((piece) => piece?.color === color).length
}

const MAN = 100
const KING = 178

/** Score from the side to move's point of view: material, advancement, centre. */
function evaluate(state: CheckersState): number {
  let score = 0
  for (let index = 0; index < state.board.length; index += 1) {
    const piece = state.board[index]
    if (!piece) continue
    const row = rowOf(index)
    const col = colOf(index)
    const advance = piece.color === 'r' ? 7 - row : row
    const centre = 3.5 - Math.abs(3.5 - col)
    const value = piece.king ? KING : MAN + advance * 3 + centre
    score += piece.color === state.turn ? value : -value
  }
  return score
}

function search(state: CheckersState, depth: number, alpha: number, beta: number): number {
  const moves = legalMoves(state)
  // No move at all: the side to move has lost. Deeper in the tree means the
  // loss comes sooner, so make that score worse to keep the engine alive longer.
  if (!moves.length) return -100000 - depth
  if (depth === 0) return evaluate(state)

  let best = -Infinity
  for (const move of moves) {
    const value = -search(applyMove(state, move), depth - 1, -beta, -alpha)
    if (value > best) best = value
    if (value > alpha) alpha = value
    if (alpha >= beta) break
  }
  return best
}

/** Deterministic best move for the side to move, or null when it has none. */
export function bestMove(state: CheckersState, depth: number): CheckersMove | null {
  const moves = legalMoves(state)
  if (!moves.length) return null

  const ordered = [...moves].sort((a, b) => b.captures.length - a.captures.length)
  let best: CheckersMove | null = null
  let bestValue = -Infinity
  let alpha = -Infinity

  for (const move of ordered) {
    const value = -search(applyMove(state, move), depth - 1, -Infinity, -alpha)
    if (value > bestValue) {
      bestValue = value
      best = move
      alpha = value
    }
  }
  return best
}
