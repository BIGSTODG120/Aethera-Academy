import {useEffect,useRef,useState} from 'react'
import {Play,Square,RotateCcw} from 'lucide-react'
import {Button,Patch,SectionTitle} from './ui'
import {DEFAULT_MELODY,MELODY_NOTES,melodyTimeline,resizeMelody,type MelodyDraft} from '../lib/melody'
import {useAcademy} from '../academy/store'
import {playNotes,stopAll,type Instrument} from '../lib/sound'
import {cx} from '../lib/cx'

export function MelodyStudio({active,instrument,soundOn,stopToken}:{active:boolean;instrument:Instrument;soundOn:boolean;stopToken:number}) {
 const {data,saveMelody,saveFailed}=useAcademy()
 const [draft,setDraft]=useState<MelodyDraft>(()=>data.melody??{version:1,steps:[...DEFAULT_MELODY],bpm:100})
 const [position,setPosition]=useState(-1),[playing,setPlaying]=useState(false)
 const timers=useRef<number[]>([])
 function stop(){timers.current.forEach(clearTimeout);timers.current=[];stopAll();setPlaying(false);setPosition(-1)}
 useEffect(()=>{saveMelody(draft)},[draft,saveMelody])
 useEffect(()=>{if(!active)stop();const hide=()=>{if(document.hidden)stop()};document.addEventListener('visibilitychange',hide);return()=>{document.removeEventListener('visibilitychange',hide);timers.current.forEach(clearTimeout);timers.current=[];stopAll()}},[active])
 useEffect(()=>{timers.current.forEach(clearTimeout);timers.current=[];setPlaying(false);setPosition(-1)},[instrument])
 useEffect(()=>{if(active)stop()},[stopToken])
 function play(){stop();const timeline=melodyTimeline(draft.steps,draft.bpm);playNotes(timeline.notes.map(n=>({...n,instrument,velocity:.75})));setPlaying(true);setPosition(0);draft.steps.forEach((_,i)=>timers.current.push(window.setTimeout(()=>setPosition(i),i*timeline.stepSeconds*1000)));timers.current.push(window.setTimeout(()=>{setPosition(-1);setPlaying(false)},timeline.duration*1000))}
 const hits=draft.steps.filter(s=>s!==null).length
 return <Patch flat className="p-5"><SectionTitle>Melody workshop</SectionTitle><p className="mt-2 max-w-[640px] text-[13px] font-semibold text-ink-soft">Write a phrase in C major. Every step lasts half a beat. A rest keeps that time silent; eight steps make one 4/4 bar.</p>
  <div className="mt-4 flex flex-wrap items-end gap-4"><label className="text-[12px] font-extrabold">Tempo (BPM)<select aria-label="Melody tempo" value={draft.bpm} onChange={e=>{stop();setDraft({...draft,bpm:Number(e.target.value)})}} className="ml-2 rounded-lg border-2 border-ink bg-card p-2">{[...new Set([60,80,100,120,140,160,draft.bpm])].sort((a,b)=>a-b).map(n=><option key={n} value={n}>{n}</option>)}</select></label><label className="text-[12px] font-extrabold">Phrase length<select aria-label="Melody phrase length" value={draft.steps.length} onChange={e=>{stop();setDraft({...draft,steps:resizeMelody(draft.steps,Number(e.target.value) as 8|16)})}} className="ml-2 rounded-lg border-2 border-ink bg-card p-2"><option value="8">1 bar / 8 steps</option><option value="16">2 bars / 16 steps</option></select></label></div>
  <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">{draft.steps.map((note,i)=><label key={i} data-melody-step={i} aria-current={position===i?'step':undefined} className={cx('flex min-w-0 flex-col gap-3 rounded-xl border-[2.5px] border-ink p-3',position===i?'bg-lime':note===null?'bg-paper':'bg-cyan/20')}><span className="text-[11px] font-extrabold">{Math.floor(i/8)+1}.{i%8+1} <span className="text-ink-soft">{i%2?'&':'beat '+(Math.floor(i%8/2)+1)}</span></span><select aria-label={'Melody step '+(i+1)} value={note??'rest'} onChange={e=>{stop();setDraft({...draft,steps:draft.steps.map((n,j)=>j===i?(e.target.value==='rest'?null:Number(e.target.value)):n)})}} className="min-h-11 w-full rounded-lg border-2 border-ink bg-card px-1 text-[12px] font-extrabold"><option value="rest">Rest</option>{MELODY_NOTES.map(n=><option value={n.midi} key={n.midi}>{n.name}</option>)}</select></label>)}</div>
  <div className="mt-5 flex flex-wrap gap-2"><Button variant="ink" onClick={play}><Play size={16}/>{playing?'Restart melody':'Play melody'}</Button><Button variant="paper" onClick={stop} disabled={!playing}><Square size={16}/>Stop melody</Button><Button variant="paper" onClick={()=>{stop();setDraft({...draft,steps:draft.steps.map(()=>null)})}}>Clear melody</Button><Button variant="paper" onClick={()=>{stop();setDraft({version:1,steps:[...DEFAULT_MELODY],bpm:100})}}><RotateCcw size={16}/>Reset melody</Button></div>
  <p className="mt-3 text-[12px] font-bold" role="status">{playing?'Playing '+draft.steps.length/8+' bar'+(draft.steps.length===8?'':'s')+' at '+draft.bpm+' BPM.':hits+' notes / '+(draft.steps.length-hits)+' rests. Ready to play.'} {!soundOn&&'Sound is off; follow the highlighted steps.'}</p><p className="mt-2 text-[11px] font-semibold text-ink-soft">{saveFailed?'This melody stays in this tab until saving succeeds; download your learner record before leaving.':'Your melody saves with this learner and is included in record backups.'} Changing a note, tempo or instrument stops playback. Creative practice does not change mission scores.</p>
 </Patch>
}
