import {expect,test} from 'bun:test'
import {initialChess,insufficientMaterial,status,type ChessState,type PieceType} from '../src/app/games/chess'
function position(type?:PieceType):ChessState{const s=initialChess();s.board=Array(64).fill(null);s.board[0]={color:'b',type:'k'};s.board[63]={color:'w',type:'k'};s.castling={wk:false,wq:false,bk:false,bq:false};if(type)s.board[45]={color:'w',type};return s}
test('bare kings and a single minor piece cannot continue a non-mating game',()=>{for(const type of [undefined,'b','n'] as const){const s=position(type);expect(insufficientMaterial(s)).toBe(true);expect(status(s)).toBe('draw')}})
test('mating pieces and multiple minor pieces are not falsely declared dead',()=>{for(const type of ['p','r','q'] as const)expect(insufficientMaterial(position(type))).toBe(false);const s=position('b');s.board[46]={color:'w',type:'n'};expect(insufficientMaterial(s)).toBe(false);expect(insufficientMaterial(initialChess())).toBe(false)})
