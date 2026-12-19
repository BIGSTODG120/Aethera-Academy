export const MEMORY_SYMBOLS=['leaf','star','moon','flower','fish','sun','rocket','apple','bird','shell','tree','cloud','heart','key','gem','music','umbrella','sailboat','butterfly','cherry','mountain','snowflake','rainbow','turtle','camera','book','balloon','puzzle','robot','carrot','planet','acorn','whale','bee','drum','cup'] as const
export interface MemoryState {deck:string[];open:number[];matched:number[];turns:number}
export function shuffled<T>(items:readonly T[],random= Math.random):T[]{const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
export function newMemory(pairs=6,previous?:MemoryState):MemoryState{
 const size=[6,8,12].includes(pairs)?pairs:6,used=new Set(previous?.deck??[]),fresh=shuffled(MEMORY_SYMBOLS.filter(s=>!used.has(s))),others=shuffled(MEMORY_SYMBOLS.filter(s=>used.has(s)));const symbols=[...fresh,...others].slice(0,size);
 return {deck:shuffled([...symbols,...symbols]),open:[],matched:[],turns:0}
}
export function flipMemory(state:MemoryState,index:number):MemoryState{
 if(!Number.isInteger(index)||index<0||index>=state.deck.length||state.open.length===2||state.open.includes(index)||state.matched.includes(index))return state
 const open=[...state.open,index];if(open.length===1)return {...state,open}
 const turns=state.turns+1;return state.deck[open[0]]===state.deck[open[1]]?{...state,open:[],matched:[...state.matched,...open],turns}:{...state,open,turns}
}
const indices=(x:unknown,size:number):x is number[]=>Array.isArray(x)&&x.every(n=>Number.isInteger(n)&&n>=0&&n<size)&&new Set(x).size===x.length
export function savedMemory(value:unknown):value is MemoryState{
 if(!value||typeof value!=='object')return false;const s=value as MemoryState
 return Array.isArray(s.deck)&&[12,16,24].includes(s.deck.length)&&s.deck.every(x=>MEMORY_SYMBOLS.includes(x as typeof MEMORY_SYMBOLS[number]))&&new Set(s.deck).size===s.deck.length/2&&[...new Set(s.deck)].every(x=>s.deck.filter(v=>v===x).length===2)&&indices(s.open,s.deck.length)&&s.open.length<=2&&indices(s.matched,s.deck.length)&&s.matched.length%2===0&&s.open.every(i=>!s.matched.includes(i))&&MEMORY_SYMBOLS.every(x=>s.matched.filter(i=>s.deck[i]===x).length%2===0)&&Number.isSafeInteger(s.turns)&&s.turns>=s.matched.length/2&&(s.open.length<2||s.deck[s.open[0]]!==s.deck[s.open[1]])
}
export interface PatternPuzzle {sequence:readonly string[];options:readonly string[];answer:string;rule:string;family?:string}
export const PATTERNS:readonly PatternPuzzle[]=[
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
 ...Array.from({length:48},(_,i)=>{const step=i%8+2,start=Math.floor(i/8)*3+1,answer=String(start+step*4);return{family:'Number trails',sequence:Array.from({length:4},(_,n)=>String(start+n*step)),options:[String(start+step*4-1),answer,String(start+step*4+1)],answer,rule:'Add '+step+' each time.'}}),
 ...Array.from({length:16},(_,i)=>{const step=i%4+2,start: number=60+Math.floor(i/4)*7,answer=String(start-step*4);return{family:'Counting back',sequence:Array.from({length:4},(_,n)=>String(start-n*step)),options:[answer,String(start-step*4+step),String(start-step*4-1)],answer,rule:'Subtract '+step+' each time.'}}),
 ...[['🍎','🍋','🍇'],['🐟','🐢','🐦'],['🚀','⛵','🚲'],['🌸','🍃','🌻'],['🟦','🟨','🟥'],['↑','→','↓'],['small','medium','large'],['★','●','◆']].flatMap(group=>[
 {family:'Repeating groups',sequence:[...group,...group],options:group,answer:group[0],rule:'The three items repeat in the same order.'},
 {family:'Pairs and singles',sequence:[group[0],group[0],group[1],group[0],group[0],group[1]],options:group,answer:group[0],rule:'Two of the first item, then one of the second item. Repeat that group.'},
 {family:'Mirror steps',sequence:[group[0],group[1],group[2],group[1],group[0],group[1]],options:group,answer:group[2],rule:'Move forward through three items, then back to the first. Repeat the journey.'}
 ])
].filter((p,i,all)=>all.findIndex(other=>other.sequence.join('|')===p.sequence.join('|'))===i)
export interface PatternState {order:number[];round:number;choice:string|null;solved:number[]}
export function newPatterns(previous?:PatternState):PatternState{const old=new Set(previous?.order??[]),pool=shuffled(PATTERNS.map((_,i)=>i).filter(i=>!old.has(i))),families=new Set<string>(),selected:number[]=[];for(const i of pool){const family=PATTERNS[i].family??'Classic patterns';if(!families.has(family)){families.add(family);selected.push(i)}}const order=shuffled([...selected,...pool.filter(i=>!selected.includes(i))].slice(0,8));return {order,round:0,choice:null,solved:[]}}
export function savedPatterns(value:unknown):value is PatternState{
 if(!value||typeof value!=='object')return false;const s=value as PatternState
 return Array.isArray(s.order)&&s.order.length===8&&new Set(s.order).size===8&&s.order.every(n=>Number.isInteger(n)&&n>=0&&n<PATTERNS.length)&&Number.isInteger(s.round)&&s.round>=0&&s.round<=8&&Array.isArray(s.solved)&&s.solved.length===s.round&&s.solved.every(n=>Number.isInteger(n)&&n>=0&&n<s.round)&&new Set(s.solved).size===s.solved.length&&(s.choice===null||(s.round<8&&PATTERNS[s.order[s.round]].options.some(x=>x===s.choice)))
}
