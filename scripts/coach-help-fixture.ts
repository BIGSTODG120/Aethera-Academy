// Synthetic history leaves only the reported counting question unseen.
import {labQuestions,QUESTION_BAND} from '../src/app/academy/bank'
const pool=labQuestions('math')
const target=pool.find(q=>q.prompt==='What number comes just after 17?'&&QUESTION_BAND[q.id]==='K-2')
if(!target)throw Error('Counting regression question missing')
const history=pool.filter(q=>QUESTION_BAND[q.id]==='K-2'&&q.prompt!==target.prompt).map((q,i)=>({id:'synthetic-'+i,subject:q.subject,prompt:q.prompt,correct:true,xp:0,at:Date.now()-100000-i}))
process.stdout.write(JSON.stringify({target,history}))
