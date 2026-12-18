// A dependency-free chess move engine; repetition/fifty-move claims are not tracked.
//
// Board layout matches FEN order: index 0 is a8, index 7 is h8, index 56 is a1
// and index 63 is h1. White pawns therefore move toward lower indices.
//
// Pieces are plain objects and every transition returns a new state, so the UI
// can keep a history without cloning anything by hand.

export type Color = 'w' | 'b'
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k'

export interface Piece {
  color: Color
  type: PieceType
}

export interface Castling {
  wk: boolean
  wq: boolean
  bk: boolean
  bq: boolean
}

export interface ChessState {
  board: (Piece | null)[]
  turn: Color
  castling: Castling
  /** En-passant target square: the square a pawn skipped over. */
  ep: number | null
}

export interface ChessMove {
  from: number
  to: number
  promo?: PieceType
  castle?: 'k' | 'q'
  ep?: boolean
}

export type GameStatus = 'playing' | 'checkmate' | 'stalemate' | 'draw'

const rowOf = (square: number) => square >> 3
const colOf = (square: number) => square & 7
const at = (row: number, col: number) => row * 8 + col
const onBoard = (row: number, col: number) => row >= 0 && row < 8 && col >= 0 && col < 8
const other = (color: Color): Color => (color === 'w' ? 'b' : 'w')

const BEFORE: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r']
const PROMOTIONS: PieceType[] = ['q', 'r', 'b', 'n']

const KNIGHT_STEPS: [number, number][] = [
  [-2, -1],
  [-2, 1],
  [-1, -2],
  [-1, 2],
  [1, -2],
  [1, 2],
  [2, -1],
  [2, 1],
]

const KING_STEPS: [number, number][] = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
]

const ORTHO: [number, number][] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
]

const DIAG: [number, number][] = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
]

/** The opening position: white to move, all four castling rights. */
export function initialChess(): ChessState {
  const board: (Piece | null)[] = Array<Piece | null>(64).fill(null)
  for (let col = 0; col < 8; col += 1) {
    board[at(0, col)] = { color: 'b', type: BEFORE[col] }
    board[at(1, col)] = { color: 'b', type: 'p' }
    board[at(6, col)] = { color: 'w', type: 'p' }
    board[at(7, col)] = { color: 'w', type: BEFORE[col] }
  }
  return { board, turn: 'w', castling: { wk: true, wq: true, bk: true, bq: true }, ep: null }
}

function isAttacked(board: (Piece | null)[], target: number, by: Color): boolean {
  const row = rowOf(target)
  const col = colOf(target)

  // A pawn of `by` attacks diagonally forward, so it stands one row behind the
  // target from its own point of view.
  const pawnRow = row + (by === 'w' ? 1 : -1)
  for (const step of [-1, 1]) {
    const piece = onBoard(pawnRow, col + step) ? board[at(pawnRow, col + step)] : null
    if (piece && piece.color === by && piece.type === 'p') return true
  }

  for (const [dRow, dCol] of KNIGHT_STEPS) {
    const r = row + dRow
    const c = col + dCol
    if (!onBoard(r, c)) continue
    const piece = board[at(r, c)]
    if (piece && piece.color === by && piece.type === 'n') return true
  }

  for (const [dRow, dCol] of KING_STEPS) {
    const r = row + dRow
    const c = col + dCol
    if (!onBoard(r, c)) continue
    const piece = board[at(r, c)]
    if (piece && piece.color === by && piece.type === 'k') return true
  }

  for (const [dRow, dCol] of ORTHO) {
    for (let r = row + dRow, c = col + dCol; onBoard(r, c); r += dRow, c += dCol) {
      const piece = board[at(r, c)]
      if (!piece) continue
      if (piece.color === by && (piece.type === 'r' || piece.type === 'q')) return true
      break
    }
  }

  for (const [dRow, dCol] of DIAG) {
    for (let r = row + dRow, c = col + dCol; onBoard(r, c); r += dRow, c += dCol) {
      const piece = board[at(r, c)]
      if (!piece) continue
      if (piece.color === by && (piece.type === 'b' || piece.type === 'q')) return true
      break
    }
  }

  return false
}

function pushPawn(moves: ChessMove[], from: number, to: number, promoting: boolean) {
  if (promoting) {
    for (const promo of PROMOTIONS) moves.push({ from, to, promo })
  } else {
    moves.push({ from, to })
  }
}

function pseudoMoves(state: ChessState): ChessMove[] {
  const { board, turn } = state
  const moves: ChessMove[] = []

  for (let square = 0; square < 64; square += 1) {
    const piece = board[square]
    if (!piece || piece.color !== turn) continue

    const row = rowOf(square)
    const col = colOf(square)

    if (piece.type === 'p') {
      const forward = piece.color === 'w' ? -1 : 1
      const homeRow = piece.color === 'w' ? 6 : 1
      const lastRow = piece.color === 'w' ? 0 : 7

      const oneRow = row + forward
      if (onBoard(oneRow, col) && !board[at(oneRow, col)]) {
        pushPawn(moves, square, at(oneRow, col), oneRow === lastRow)
        const twoRow = row + forward * 2
        if (row === homeRow && !board[at(twoRow, col)]) moves.push({ from: square, to: at(twoRow, col) })
      }

      for (const step of [-1, 1]) {
        const capRow = row + forward
        const capCol = col + step
        if (!onBoard(capRow, capCol)) continue
        const target = at(capRow, capCol)
        const victim = board[target]
        if (victim && victim.color !== piece.color) pushPawn(moves, square, target, capRow === lastRow)
        else if (!victim && state.ep === target) moves.push({ from: square, to: target, ep: true })
      }
      continue
    }

    if (piece.type === 'n' || piece.type === 'k') {
      const steps = piece.type === 'n' ? KNIGHT_STEPS : KING_STEPS
      for (const [dRow, dCol] of steps) {
        const r = row + dRow
        const c = col + dCol
        if (!onBoard(r, c)) continue
        const target = at(r, c)
        const victim = board[target]
        if (!victim || victim.color !== piece.color) moves.push({ from: square, to: target })
      }
      continue
    }

    const dirs = piece.type === 'b' ? DIAG : piece.type === 'r' ? ORTHO : [...ORTHO, ...DIAG]
    for (const [dRow, dCol] of dirs) {
      for (let r = row + dRow, c = col + dCol; onBoard(r, c); r += dRow, c += dCol) {
        const target = at(r, c)
        const victim = board[target]
        if (!victim) {
          moves.push({ from: square, to: target })
          continue
        }
        if (victim.color !== piece.color) moves.push({ from: square, to: target })
        break
      }
    }
  }

  // Castling: rights, empty path, and the king may not start, pass through or
  // land on an attacked square.
  const enemy = other(turn)
  const home = turn === 'w' ? 60 : 4
  const king = board[home]
  if (king && king.color === turn && king.type === 'k' && !isAttacked(board, home, enemy)) {
    const kingside = turn === 'w' ? state.castling.wk : state.castling.bk
    const kingsideRook = board[home + 3]
    if (
      kingside &&
      kingsideRook &&
      kingsideRook.color === turn &&
      kingsideRook.type === 'r' &&
      !board[home + 1] &&
      !board[home + 2] &&
      !isAttacked(board, home + 1, enemy) &&
      !isAttacked(board, home + 2, enemy)
    ) {
      moves.push({ from: home, to: home + 2, castle: 'k' })
    }

    const queenside = turn === 'w' ? state.castling.wq : state.castling.bq
    const queensideRook = board[home - 4]
    if (
      queenside &&
      queensideRook &&
      queensideRook.color === turn &&
      queensideRook.type === 'r' &&
      !board[home - 1] &&
      !board[home - 2] &&
      !board[home - 3] &&
      !isAttacked(board, home - 1, enemy) &&
      !isAttacked(board, home - 2, enemy)
    ) {
      moves.push({ from: home, to: home - 2, castle: 'q' })
    }
  }

  return moves
}

/** Every move that is legal right now: no move may leave the mover's king in check. */
export function legalMoves(state: ChessState): ChessMove[] {
  return pseudoMoves(state).filter((move) => {
    const next = applyMove(state, move)
    const king = next.board.findIndex((piece) => piece?.color === state.turn && piece.type === 'k')
    return king < 0 || !isAttacked(next.board, king, other(state.turn))
  })
}

export function applyMove(state: ChessState, move: ChessMove): ChessState {
  const piece = state.board[move.from]
  if (!piece) return state

  const board = state.board.slice()
  const castling = { ...state.castling }
  let ep: number | null = null

  board[move.from] = null
  if (move.ep) {
    // The captured pawn stands beside the moving pawn, not on the target square.
    board[at(rowOf(move.from), colOf(move.to))] = null
  }
  board[move.to] = move.promo ? { color: piece.color, type: move.promo } : piece

  if (move.castle === 'k') {
    board[move.to + 1] = null
    board[move.to - 1] = { color: piece.color, type: 'r' }
  } else if (move.castle === 'q') {
    board[move.to - 2] = null
    board[move.to + 1] = { color: piece.color, type: 'r' }
  }

  if (piece.type === 'p' && Math.abs(move.to - move.from) === 16) {
    ep = (move.from + move.to) / 2
  }

  if (piece.type === 'k') {
    if (piece.color === 'w') {
      castling.wk = false
      castling.wq = false
    } else {
      castling.bk = false
      castling.bq = false
    }
  }
  if (piece.type === 'r') {
    if (move.from === 63) castling.wk = false
    if (move.from === 56) castling.wq = false
    if (move.from === 7) castling.bk = false
    if (move.from === 0) castling.bq = false
  }
  // A rook captured on its home square also ends that side's right.
  if (move.to === 63) castling.wk = false
  if (move.to === 56) castling.wq = false
  if (move.to === 7) castling.bk = false
  if (move.to === 0) castling.bq = false

  return { board, turn: other(state.turn), castling, ep }
}

export function inCheck(state: ChessState, color: Color): boolean {
  const king = state.board.findIndex((piece) => piece?.color === color && piece.type === 'k')
  return king >= 0 && isAttacked(state.board, king, other(color))
}

export function status(state: ChessState): GameStatus {
  if(insufficientMaterial(state))return 'draw'
  if (legalMoves(state).length > 0) return 'playing'
  return inCheck(state, state.turn) ? 'checkmate' : 'stalemate'
}

/** Unambiguous dead positions: bare kings, or a single bishop/knight plus kings. */
export function insufficientMaterial(state:ChessState):boolean {
 const nonKings=state.board.filter((piece):piece is Piece=>piece!==null&&piece.type!=='k')
 return nonKings.length===0||(nonKings.length===1&&(nonKings[0].type==='b'||nonKings[0].type==='n'))
}

// ---------------------------------------------------------------- the engine

const VALUE: Record<PieceType, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 }
const MATE = 1_000_000

/** Material plus small positional nudges, from white's point of view. */
function evaluate(board: (Piece | null)[]): number {
  let score = 0
  for (let square = 0; square < 64; square += 1) {
    const piece = board[square]
    if (!piece) continue
    const row = rowOf(square)
    const col = colOf(square)
    let bonus = 0
    if (piece.type === 'p') {
      bonus = (piece.color === 'w' ? 6 - row : row - 1) * 4
    } else if (piece.type === 'n' || piece.type === 'b') {
      bonus = Math.round((3.5 - (Math.abs(row - 3.5) + Math.abs(col - 3.5)) / 2) * 6)
    } else if (piece.type === 'q') {
      bonus = Math.round(3.5 - (Math.abs(row - 3.5) + Math.abs(col - 3.5)) / 2)
    }
    score += (piece.color === 'w' ? 1 : -1) * (VALUE[piece.type] + bonus)
  }
  return score
}

function ordered(state: ChessState, moves: ChessMove[]): ChessMove[] {
  const value = (move: ChessMove) => {
    const victim = state.board[move.to]
    return (victim ? VALUE[victim.type] : 0) + (move.promo === 'q' ? 800 : 0)
  }
  return [...moves].sort((a, b) => value(b) - value(a) || a.from - b.from || a.to - b.to)
}

function search(state: ChessState, depth: number, alpha: number, beta: number, ply: number): number {
  const moves = legalMoves(state)
  if (moves.length === 0) return inCheck(state, state.turn) ? -MATE + ply : 0
  if (depth === 0) return evaluate(state.board) * (state.turn === 'w' ? 1 : -1)

  let best = -Infinity
  let bound = alpha
  for (const move of ordered(state, moves)) {
    const score = -search(applyMove(state, move), depth - 1, -beta, -bound, ply + 1)
    if (score > best) best = score
    if (best > bound) bound = best
    if (bound >= beta) break
  }
  return best
}

/**
 * The deterministic best move for the side to move, searched `depth` plies
 * ahead. Depth 2 replies in a few milliseconds; depth 3 is still instant.
 */
export function bestMove(state: ChessState, depth: number): ChessMove | null {
  const moves = legalMoves(state)
  if (moves.length === 0) return null

  let best = moves[0]
  let bestScore = -Infinity
  let alpha = -Infinity
  for (const move of ordered(state, moves)) {
    const score = -search(applyMove(state, move), depth - 1, -Infinity, -alpha, 1)
    if (score > bestScore) {
      bestScore = score
      best = move
    }
    if (score > alpha) alpha = score
  }
  return best
}
