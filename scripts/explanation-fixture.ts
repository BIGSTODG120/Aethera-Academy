import {labQuestions, bandOf} from '../src/app/academy/bank'
const reading=labQuestions('reading')
const rows=[
  reading.find(q=>q.family==='sentence-type'&&q.prompt.includes('Bring your notebook')) ?? reading.find(q=>q.prompt.includes('What type of sentence')&&q.prompt.includes('Bring your notebook')),
  reading.find(q=>q.family==='punc'&&q.answer==='.'),
  reading.find(q=>q.prompt.includes('The school ___ gave a speech')),
]
if(rows.some(q=>!q))throw Error('Reported explanation fixture missing')
process.stdout.write(JSON.stringify(rows.map(q=>({target:q!,band:bandOf(q!),history:reading.filter(r=>bandOf(r)===bandOf(q!)&&r.prompt!==q!.prompt).map((r,i)=>({id:'synthetic-'+i,questionId:r.id,subject:r.subject,prompt:r.prompt,correct:true,xp:0,at:100000+i}))}))))
