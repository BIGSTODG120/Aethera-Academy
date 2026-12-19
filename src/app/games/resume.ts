// The game room keeps the game you are in the middle of on this device, per
// learner, so two children sharing one device each come back to their own
// board. This is deliberately not the vault: there is no XP, no answer and no
// session here, and nothing on this key is ever read by the mission record,
// Progress or the parent report.

import type { Castling, ChessState, Color, Piece, PieceType } from './chess'
import type { CheckersPiece, CheckersState } from './checkers'
import { BALL_COUNT, TABLE_H, TABLE_W } from './pool'

export type GameId = 'chess' | 'checkers' | 'pool' | 'memory' | 'patterns'

/** The room's own key, apart from the vault, so a reset of work is a reset of work. */
export const GAMES_STORAGE_KEY = 'aethera-academy/games/v1'

/** A pool rack as it is written down: where each ball sat, and how many shots. */
export interface PoolSave {
  rack?: 'nine' | 'eight'
  positions: { x: number; y: number; pocketed: boolean }[]
  shots: number
}

/** One learner's saved games, keyed by learner id. */
type Saved = Record<string, Partial<Record<GameId, unknown>>>

function readAll(): Saved {
  try {
    const raw = localStorage.getItem(GAMES_STORAGE_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Saved) : {}
  } catch {
    return {}
  }
}

/** One learner's games, ignoring anything stored under that id that is not one. */
function bucket(all: Saved, learnerId: string): Partial<Record<GameId, unknown>> {
  const value = all[learnerId]
  return value && typeof value === 'object' ? value : {}
}

/** The saved value for one game and learner, or null when there is none to trust. */
export function readGame<T>(learnerId: string | null, id: GameId, valid: (value: unknown) => value is T): T | null {
  if (!learnerId) return null
  const saved = bucket(readAll(), learnerId)[id]
  return valid(saved) ? saved : null
}

/** Best effort: a browser that refuses storage only means the game does not resume. */
export function writeGame(learnerId: string | null, id: GameId, value: unknown): void {
  if (!learnerId) return
  try {
    const all = readAll()
    all[learnerId] = { ...bucket(all, learnerId), [id]: value }
    localStorage.setItem(GAMES_STORAGE_KEY, JSON.stringify(all))
  } catch {
    // The game in front of the child still works; only resuming is lost.
  }
}

/** Drops every saved game, for a full reset. */
export function clearGames(): void {
  try {
    localStorage.removeItem(GAMES_STORAGE_KEY)
  } catch {
    // Nothing was stored, so there is nothing to drop.
  }
}

/** Drops one learner's games, so a removed learner leaves no board behind. */
export function clearLearnerGames(learnerId: string): void {
  try {
    const all = readAll()
    if (!(learnerId in all)) return
    delete all[learnerId]
    if (Object.keys(all).length === 0) localStorage.removeItem(GAMES_STORAGE_KEY)
    else localStorage.setItem(GAMES_STORAGE_KEY, JSON.stringify(all))
  } catch {
    // A save that cannot be read cannot be left behind either.
  }
}

const PIECES: PieceType[] = ['p', 'n', 'b', 'r', 'q', 'k']
const COLORS: Color[] = ['w', 'b']

const isColor = (value: unknown): value is Color => COLORS.includes(value as Color)

function isChessSquare(value: unknown): boolean {
  if (value === null) return true
  if (typeof value !== 'object') return false
  const piece = value as Partial<Piece>
  return isColor(piece.color) && PIECES.includes(piece.type as PieceType)
}

function isCastling(value: unknown): value is Castling {
  if (!value || typeof value !== 'object') return false
  const rights = value as Partial<Castling>
  return (
    typeof rights.wk === 'boolean' &&
    typeof rights.wq === 'boolean' &&
    typeof rights.bk === 'boolean' &&
    typeof rights.bq === 'boolean'
  )
}

/** A chess position this app could have produced: 64 squares and both kings. */
export function savedChess(value: unknown): value is ChessState {
  if (!value || typeof value !== 'object') return false
  const state = value as Partial<ChessState>
  if (!Array.isArray(state.board) || state.board.length !== 64 || !state.board.every(isChessSquare)) return false
  if (!isColor(state.turn)) return false
  if (!isCastling(state.castling)) return false
  const enPassant = state.ep
  if (enPassant !== null && !(Number.isInteger(enPassant) && (enPassant as number) >= 0 && (enPassant as number) < 64)) {
    return false
  }
  const kings = state.board.filter((square): square is Piece => square !== null && square.type === 'k')
  return kings.length === 2 && kings.filter((king) => king.color === 'w').length === 1
}

function isCheckersSquare(value: unknown): boolean {
  if (value === null) return true
  if (typeof value !== 'object') return false
  const piece = value as Partial<CheckersPiece>
  return (piece.color === 'r' || piece.color === 'b') && typeof piece.king === 'boolean'
}

/** A checkers position this app could have produced: 64 squares and a side to move. */
export function savedCheckers(value: unknown): value is CheckersState {
  if (!value || typeof value !== 'object') return false
  const state = value as Partial<CheckersState>
  return (
    Array.isArray(state.board) &&
    state.board.length === 64 &&
    state.board.every(isCheckersSquare) &&
    (state.turn === 'r' || state.turn === 'b')
  )
}

/** A rack this app could have produced: one spot per ball, inside the table. */
export function savedPool(value: unknown): value is PoolSave {
  if (!value || typeof value !== 'object') return false
  const save = value as Partial<PoolSave>
  if (save.rack !== undefined && save.rack !== 'nine' && save.rack !== 'eight') return false
    if (!Array.isArray(save.positions) || save.positions.length !== (save.rack === 'eight' ? 16 : BALL_COUNT)) return false
  if (!Number.isInteger(save.shots) || (save.shots as number) < 0) return false
  return save.positions.every((spot) => {
    if (!spot || typeof spot !== 'object') return false
    const { x, y, pocketed } = spot as Partial<PoolSave['positions'][number]>
    return (
      Number.isFinite(x) && Number.isFinite(y) && typeof pocketed === 'boolean' &&
      (x as number) >= 0 && (x as number) <= TABLE_W && (y as number) >= 0 && (y as number) <= TABLE_H
    )
  })
}
