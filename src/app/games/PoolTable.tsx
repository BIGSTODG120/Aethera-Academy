import { useEffect, useRef, useState } from 'react'
import { Button, Chip, Meter } from '../components/ui'
import {
  createRack,
  respotCue,
  isMoving,
  POCKET_R,
  pocketsFor,
  step,
  strike,
  TABLE_H,
  TABLE_W,
  type Ball,
  type Table,
} from './pool'
import { readGame, savedPool, writeGame, type PoolSave } from './resume'
const TABLE: Table = { w: TABLE_W, h: TABLE_H }
const FELT = '#1e6b4a'
const RAIL = '#201f26'
function cueBall(balls: Ball[]): Ball | undefined {
  return balls.find((ball) => ball.cue)
}
/** The saved rack with its spots applied, or a fresh rack when there is none. */
function rackFrom(save: PoolSave | null): Ball[] {
  const balls = createRack(TABLE)
  save?.positions.forEach((spot, index) => {
    const ball = balls[index]
    if (!ball) return
    ball.x = spot.x
    ball.y = spot.y
    ball.vx = 0
    ball.vy = 0
    ball.pocketed = spot.pocketed
  })
  return balls
}
function drawTable(ctx: CanvasRenderingContext2D, balls: Ball[], aim: { x: number; y: number } | null, power: number) {
  ctx.clearRect(0, 0, TABLE_W, TABLE_H)
  ctx.fillStyle = RAIL
  ctx.fillRect(0, 0, TABLE_W, TABLE_H)
  const rail = 9
  ctx.fillStyle = FELT
  ctx.fillRect(rail, rail, TABLE_W - rail * 2, TABLE_H - rail * 2)
  ctx.strokeStyle = 'rgba(247,244,232,0.18)'
  ctx.lineWidth = 2
  ctx.strokeRect(rail + 1, rail + 1, TABLE_W - rail * 2 - 2, TABLE_H - rail * 2 - 2)
  // Rail sights and a faint head string help judge angles without concealing balls.
  ctx.fillStyle='rgba(247,244,232,0.65)'
  for(const fraction of [.125,.25,.375,.625,.75,.875]){for(const y of [4,TABLE_H-4]){ctx.beginPath();ctx.arc(TABLE_W*fraction,y,1.8,0,Math.PI*2);ctx.fill()}}
  ctx.save();ctx.strokeStyle='rgba(247,244,232,0.12)';ctx.setLineDash([4,7]);ctx.beginPath();ctx.moveTo(TABLE_W*.25,rail+14);ctx.lineTo(TABLE_W*.25,TABLE_H-rail-14);ctx.stroke();ctx.restore()
  for (const pocket of pocketsFor(TABLE)) {
    ctx.beginPath()
    ctx.arc(pocket.x, pocket.y, POCKET_R, 0, Math.PI * 2)
    ctx.fillStyle = '#0c0d11'
    ctx.fill()
    ctx.strokeStyle = 'rgba(247,244,232,0.22)'
    ctx.lineWidth = 3
    ctx.stroke()
  }
  const cue = cueBall(balls)
  if (cue && !cue.pocketed && aim && !isMoving(balls)) {
    const angle = Math.atan2(aim.y - cue.y, aim.x - cue.x)
    const reach = 30 + power * 150
    ctx.save()
    ctx.setLineDash([7, 7])
    ctx.strokeStyle = 'rgba(247,244,232,0.85)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cue.x, cue.y)
    ctx.lineTo(cue.x + Math.cos(angle) * reach, cue.y + Math.sin(angle) * reach)
    ctx.stroke()
    ctx.restore()
  }
  for (const ball of balls) {
    if (ball.pocketed) continue
    ctx.beginPath()
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(0,0,0,0.28)'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(ball.x - 1, ball.y - 1, ball.r, 0, Math.PI * 2)
    ctx.fillStyle = ball.color
    ctx.fill()
    ctx.strokeStyle = '#15161a'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(ball.x - ball.r * 0.3, ball.y - ball.r * 0.35, ball.r * 0.32, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.fill()
    if (!ball.cue) {
      ctx.beginPath()
      ctx.arc(ball.x,ball.y,ball.r*.57,0,Math.PI*2)
      ctx.fillStyle='#fffdf6'
      ctx.fill()
      ctx.fillStyle = '#15161a'
      ctx.font = '800 9px "Plus Jakarta Sans", system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(ball.id), ball.x, ball.y + 0.5)
    }
  }
}
/** A practice table with pointer and keyboard controls; idle tables stop animating. */
export function PoolTable({ learner = null }: { learner?: string | null }) {
 const [start]=useState(()=>readGame(learner,'pool',savedPool)),canvasRef=useRef<HTMLCanvasElement|null>(null),ballsRef=useRef<Ball[]>(rackFrom(start)),aimRef=useRef<{x:number;y:number}|null>(null),powerRef=useRef(0),draggingRef=useRef(false),activePointerRef=useRef<number|null>(null),shotsRef=useRef(start?.shots??0),wakeRef=useRef<()=>void>(()=>{});
 const [power,setPower]=useState(0),[potted,setPotted]=useState(start?.positions.filter((s,i)=>i>0&&s.pocketed).length??0),[shots,setShots]=useState(shotsRef.current),[scratch,setScratch]=useState(start?.positions[0]?.pocketed??false),[moving,setMoving]=useState(false),[angle,setAngle]=useState(0),[strength,setStrength]=useState(55),[instant,setInstant]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [message,setMessage]=useState('Aim on the table, or use the direction and power controls below.');
 const savePool=()=>writeGame(learner,'pool',{shots:shotsRef.current,positions:ballsRef.current.map(b=>({x:b.x,y:b.y,pocketed:b.pocketed}))});
 useEffect(()=>()=>savePool(),[]);
 function cancelAim(){draggingRef.current=false;activePointerRef.current=null;aimRef.current=null;powerRef.current=0;setPower(0);wakeRef.current()}
 function restart(){ballsRef.current=createRack(TABLE);cancelAim();shotsRef.current=0;setShots(0);setPotted(0);setScratch(false);setMoving(false);setMessage('A fresh rack is ready.');savePool();wakeRef.current()}
 function respot(){if(respotCue(ballsRef.current,TABLE)){setScratch(false);setMessage('Cue ball placed on clear cloth.');savePool();wakeRef.current()}}
 function shoot(direction:number,amount:number){if(isMoving(ballsRef.current)||cueBall(ballsRef.current)?.pocketed||potted===9)return;strike(ballsRef.current,direction,amount);shotsRef.current++;setShots(shotsRef.current);if(instant){step(ballsRef.current,TABLE,12);setMessage('Shot settled. Choose your next angle.')}else setMessage('Balls are rolling. Controls return when they stop.');savePool();wakeRef.current()}
 useEffect(()=>{
  const canvas=canvasRef.current,ctx=canvas?.getContext('2d');if(!canvas||!ctx)return;let frameId=0,last=performance.now(),wasMoving=false;
  const frame=(now:number)=>{frameId=0;step(ballsRef.current,TABLE,Math.min(.05,Math.max(0,(now-last)/1000)));last=now;const rolling=isMoving(ballsRef.current);setMoving(v=>v===rolling?v:rolling);setPotted(ballsRef.current.filter(b=>!b.cue&&b.pocketed).length);setScratch(cueBall(ballsRef.current)?.pocketed??false);if(wasMoving&&!rolling){savePool();setMessage('Table at rest. Choose your next shot.')}wasMoving=rolling;drawTable(ctx,ballsRef.current,aimRef.current,powerRef.current);if(rolling||draggingRef.current)frameId=requestAnimationFrame(frame)};
  wakeRef.current=()=>{if(!frameId){last=performance.now();frameId=requestAnimationFrame(frame)}};wakeRef.current();return()=>{cancelAnimationFrame(frameId);wakeRef.current=()=>{}};
 },[]);
 function aimAt(event:React.PointerEvent<HTMLCanvasElement>){const cue=cueBall(ballsRef.current),canvas=canvasRef.current;if(!cue||!canvas)return;const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const x=(event.clientX-r.left)/r.width*TABLE_W,y=(event.clientY-r.top)/r.height*TABLE_H;aimRef.current={x,y};const p=Math.max(0,Math.min(1,(Math.hypot(x-cue.x,y-cue.y)-14)/260));powerRef.current=p;setPower(p);setAngle((Math.atan2(y-cue.y,x-cue.x)*180/Math.PI+360)%360);wakeRef.current()}
 function down(event:React.PointerEvent<HTMLCanvasElement>){if(event.button!==0||!event.isPrimary||scratch||isMoving(ballsRef.current)||potted===9)return;event.preventDefault();event.currentTarget.setPointerCapture(event.pointerId);draggingRef.current=true;activePointerRef.current=event.pointerId;aimAt(event)}
 function up(event:React.PointerEvent<HTMLCanvasElement>){if(!draggingRef.current||activePointerRef.current!==event.pointerId)return;const aim=aimRef.current,cue=cueBall(ballsRef.current),p=powerRef.current;cancelAim();if(aim&&cue&&p>.03)shoot(Math.atan2(aim.y-cue.y,aim.x-cue.x),p);if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId)}
 function canceled(event:React.PointerEvent<HTMLCanvasElement>){if(activePointerRef.current!==event.pointerId)return;cancelAim();if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId)}
 const cleared=potted===9;
 return <div className="flex flex-col gap-4"><div className="flex flex-wrap items-center gap-2"><Chip tone="lime">Potted {potted}/9</Chip><Chip tone="paper">{shots} {shots===1?'shot':'shots'}</Chip>{scratch&&<Chip tone="berry">Cue ball potted</Chip>}<span className="ml-auto flex flex-wrap gap-2">{scratch&&<Button size="sm" variant="lime" disabled={moving} onClick={respot}>Re-spot cue</Button>}<Button size="sm" variant="paper" onClick={restart}>Restart rack</Button></span></div>
 <canvas ref={canvasRef} width={TABLE_W} height={TABLE_H} className="w-full max-w-full touch-none rounded-[16px] border-[2.5px] border-ink" style={{aspectRatio:`${TABLE_W} / ${TABLE_H}`,touchAction:'none'}} role="img" aria-label="Pool practice table. Drag toward your target to aim and release to shoot; equivalent direction, power and Shoot controls follow." onPointerDown={down} onPointerMove={e=>{if(draggingRef.current&&activePointerRef.current===e.pointerId)aimAt(e)}} onPointerUp={up} onPointerCancel={canceled}/>
 <div className="flex items-center gap-3"><span className="text-[10px] font-extrabold uppercase tracking-wide">Drag power</span><Meter value={power*100} tone="clay" className="flex-1"/><span className="w-9 text-right text-[12px] font-black">{Math.round(power*100)}%</span></div>
 <fieldset className="grid gap-4 rounded-[16px] border-2 border-ink bg-paper p-4 sm:grid-cols-2"><legend className="px-2 text-[12px] font-extrabold">Aim without dragging</legend><label className="flex flex-col gap-2 text-[12px] font-bold">Direction: {Math.round(angle)}°<input aria-label="Shot direction" type="range" min="0" max="359" step="1" value={Math.round(angle)} disabled={moving||scratch||cleared} onChange={e=>{const a=Number(e.target.value);setAngle(a);const cue=cueBall(ballsRef.current);if(cue){aimRef.current={x:cue.x+Math.cos(a*Math.PI/180)*150,y:cue.y+Math.sin(a*Math.PI/180)*150};powerRef.current=strength/100;wakeRef.current()}}}/><span className="text-[10px] text-ink-soft">0° right · 90° down · 180° left · 270° up</span></label><label className="flex flex-col gap-2 text-[12px] font-bold">Shot power: {strength}%<input aria-label="Shot power" type="range" min="10" max="100" step="5" value={strength} disabled={moving||scratch||cleared} onChange={e=>setStrength(Number(e.target.value))}/></label><label className="flex min-h-11 items-center gap-2 text-[12px] font-bold"><input type="checkbox" checked={instant} disabled={moving} onChange={e=>setInstant(e.target.checked)}/>Settle shots instantly</label><Button variant="lime" disabled={moving||scratch||cleared} onClick={()=>{cancelAim();shoot(angle*Math.PI/180,strength/100)}}>Shoot cue ball</Button></fieldset>
 <p role="status" className="rounded-[12px] border-2 border-ink bg-card p-4 text-[12px] font-semibold">{cleared?`Rack cleared in ${shots} shots. Restart for another.`:scratch?'Scratch. Wait for the balls to stop, then re-spot the cue.':message}</p><p className="text-[11px] font-semibold text-ink-soft">Solo potting practice, not competitive nine-ball rules. No timer or XP. Instant settling defaults on when your device requests reduced motion. The table stops its animation loop while idle.</p></div>
}
