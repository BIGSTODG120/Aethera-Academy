export const MEMORY_SYMBOLS=['leaf','star','moon','flower','fish','sun'] as const
export interface MemoryState {deck:string[];open:number[];matched:number[];turns:number}
export function shuffled<T>(items:readonly T[],random= Math.random):T[]{const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
export function newMemory():MemoryState{return {deck:shuffled([...MEMORY_SYMBOLS,...MEMORY_SYMBOLS]),open:[],matched:[],turns:0}}
export function flipMemory(state:MemoryState,index:number):MemoryState{
 if(!Number.isInteger(index)||index<0||index>=state.deck.length||state.open.length===2||state.open.includes(index)||state.matched.includes(index))return state
 const open=[...state.open,index];if(open.length===1)return {...state,open}
 const turns=state.turns+1;return state.deck[open[0]]===state.deck[open[1]]?{...state,open:[],matched:[...state.matched,...open],turns}:{...state,open,turns}
}
const indices=(x:unknown):x is number[]=>Array.isArray(x)&&x.every(n=>Number.isInteger(n)&&n>=0&&n<12)&&new Set(x).size===x.length
export function savedMemory(value:unknown):value is MemoryState{
 if(!value||typeof value!=='object')return false;const s=value as MemoryState
 return Array.isArray(s.deck)&&s.deck.length===12&&MEMORY_SYMBOLS.every(x=>s.deck.filter(v=>v===x).length===2)&&indices(s.open)&&s.open.length<=2&&indices(s.matched)&&s.matched.length%2===0&&s.open.every(i=>!s.matched.includes(i))&&MEMORY_SYMBOLS.every(x=>s.matched.filter(i=>s.deck[i]===x).length%2===0)&&Number.isSafeInteger(s.turns)&&s.turns>=0
}
export const PATTERNS=[
 {sequence:['2','4','6','8'],options:['9','10','12'],answer:'10',rule:'Add 2 each time.'},
 {sequence:['○','△','○','△'],options:['○','□','△'],answer:'○',rule:'Circle and triangle repeat as a pair.'},
 {sequence:['5','10','15','20'],options:['21','30','25'],answer:'25',rule:'Add 5 each time.'},
 {sequence:['□','□','○','□','□','○'],options:['○','□','△'],answer:'□',rule:'Two squares, then one circle: the group repeats.'},
 {sequence:['20','17','14','11'],options:['8','9','7'],answer:'8',rule:'Subtract 3 each time.'},
 {sequence:['1','2','4','8'],options:['10','12','16'],answer:'16',rule:'Double the previous number.'},
 {sequence:['△','○','□','△','○'],options:['△','□','○'],answer:'□',rule:'Triangle, circle, square repeat in that order.'},
 {sequence:['1','4','7','10'],options:['11','13','14'],answer:'13',rule:'Add 3 each time.'},
 {sequence:['32','16','8','4'],options:['0','1','2'],answer:'2',rule:'Halve the previous number.'},
 {sequence:['1','3','6','10'],options:['14','15','16'],answer:'15',rule:'Add 2, then 3, then 4, then 5.'},
 {sequence:['3','6','12','24'],options:['30','36','48'],answer:'48',rule:'Double the previous number.'},
 {sequence:['○','△','△','○','△','△'],options:['○','△','□'],answer:'○',rule:'One circle followed by two triangles repeats.'},
] as const
export interface PatternState {order:number[];round:number;choice:string|null;solved:number[]}
export function newPatterns():PatternState{return {order:shuffled(PATTERNS.map((_,i)=>i)).slice(0,8),round:0,choice:null,solved:[]}}
export function savedPatterns(value:unknown):value is PatternState{
 if(!value||typeof value!=='object')return false;const s=value as PatternState
 return Array.isArray(s.order)&&s.order.length===8&&new Set(s.order).size===8&&s.order.every(n=>Number.isInteger(n)&&n>=0&&n<PATTERNS.length)&&Number.isInteger(s.round)&&s.round>=0&&s.round<=8&&Array.isArray(s.solved)&&s.solved.every(n=>Number.isInteger(n)&&n>=0&&n<s.round)&&new Set(s.solved).size===s.solved.length&&(s.choice===null||(s.round<8&&PATTERNS[s.order[s.round]].options.some(x=>x===s.choice)))
}
