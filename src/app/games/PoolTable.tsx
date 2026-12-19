import { useEffect, useRef, useState } from 'react'
import { Button, Chip, Meter } from '../components/ui'
import {
  createRack,
  aimContact,
  type PoolRack,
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
function cueBall(balls: Ball[]): Ball | undefined {
  return balls.find((ball) => ball.cue)
}
/** The saved rack with its spots applied, or a fresh rack when there is none. */
function rackFrom(save: PoolSave | null): Ball[] {
  const balls = createRack(TABLE, save?.rack ?? 'nine')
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
type CueFinish = 'maple' | 'walnut' | 'midnight'
const CUES = { maple: ['#dbad69','#64412b'], walnut: ['#ae764a','#39271f'], midnight: ['#d4b279','#29466b'] } as const
function drawTable(ctx: CanvasRenderingContext2D, balls: Ball[], angle: number, power: number, finish: CueFinish) {
  ctx.clearRect(0,0,TABLE_W,TABLE_H)
  const wood=ctx.createLinearGradient(0,0,0,TABLE_H)
  wood.addColorStop(0,'#9f7049');wood.addColorStop(.45,'#49322b');wood.addColorStop(1,'#b07b4a')
  ctx.fillStyle=wood;ctx.fillRect(0,0,TABLE_W,TABLE_H)
  ctx.fillStyle=FELT;ctx.fillRect(10,10,TABLE_W-20,TABLE_H-20)
  const cloth=ctx.createRadialGradient(TABLE_W*.45,TABLE_H*.35,20,TABLE_W*.5,TABLE_H*.5,TABLE_W*.65)
  cloth.addColorStop(0,'#258268');cloth.addColorStop(1,'#104739');ctx.fillStyle=cloth;ctx.fillRect(13,13,TABLE_W-26,TABLE_H-26)
  ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1;ctx.strokeRect(13.5,13.5,TABLE_W-27,TABLE_H-27)
  ctx.strokeStyle='rgba(0,0,0,.025)';ctx.lineWidth=.5
  for(let y=16;y<TABLE_H-14;y+=4){ctx.beginPath();ctx.moveTo(14,y);ctx.lineTo(TABLE_W-14,y);ctx.stroke()}
  ctx.fillStyle='#e8ce92'
  for(const fraction of [.125,.25,.375,.625,.75,.875])for(const y of [5,TABLE_H-5]){const x=TABLE_W*fraction;ctx.beginPath();ctx.moveTo(x,y-2);ctx.lineTo(x+3,y);ctx.lineTo(x,y+2);ctx.lineTo(x-3,y);ctx.closePath();ctx.fill()}
  for(const x of [5,TABLE_W-5])for(const fraction of [.25,.5,.75]){ctx.beginPath();ctx.arc(x,TABLE_H*fraction,2,0,Math.PI*2);ctx.fill()}
  ctx.save();ctx.strokeStyle='rgba(255,255,255,.12)';ctx.setLineDash([3,7]);ctx.beginPath();ctx.moveTo(TABLE_W*.25,28);ctx.lineTo(TABLE_W*.25,TABLE_H-28);ctx.stroke();ctx.restore()
  for(const x of [TABLE_W*.25,TABLE_W*.66]){ctx.beginPath();ctx.arc(x,TABLE_H/2,2,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,.3)';ctx.fill()}
  for(const pocket of pocketsFor(TABLE)){
    ctx.beginPath();ctx.arc(pocket.x,pocket.y,POCKET_R+3,0,Math.PI*2);ctx.fillStyle='#b69666';ctx.fill()
    ctx.beginPath();ctx.arc(pocket.x,pocket.y,POCKET_R,0,Math.PI*2);ctx.fillStyle='#080e10';ctx.fill()
    ctx.strokeStyle='#2e241e';ctx.lineWidth=3;ctx.stroke()
  }
  const cue=cueBall(balls)
  if(cue&&!cue.pocketed&&!isMoving(balls)){
    const contact=aimContact(balls,angle,TABLE)
    if(contact){ctx.save();ctx.setLineDash([5,7]);ctx.strokeStyle='rgba(255,253,236,.65)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(cue.x,cue.y);ctx.lineTo(contact.x,contact.y);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(contact.x,contact.y,cue.r,0,Math.PI*2);ctx.strokeStyle='rgba(255,253,236,.65)';ctx.stroke()
      if(contact.target){const a=Math.atan2(contact.target.y-contact.y,contact.target.x-contact.x);ctx.beginPath();ctx.moveTo(contact.target.x,contact.target.y);ctx.lineTo(contact.target.x+Math.cos(a)*66,contact.target.y+Math.sin(a)*66);ctx.strokeStyle='#baf04b';ctx.stroke()}ctx.restore()}
    ctx.save();ctx.translate(cue.x,cue.y);ctx.rotate(angle);ctx.translate(-cue.r-7-power*24,0)
    const [shaft,butt]=CUES[finish];const grain=ctx.createLinearGradient(-210,-5,-210,5);grain.addColorStop(0,'#4a3429');grain.addColorStop(.35,shaft);grain.addColorStop(.7,'#f6dfb0');grain.addColorStop(1,shaft)
    ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=5;ctx.shadowOffsetY=3;ctx.beginPath();ctx.moveTo(-218,-4.5);ctx.lineTo(-4,-1.7);ctx.lineTo(-4,1.7);ctx.lineTo(-218,4.5);ctx.closePath();ctx.fillStyle=grain;ctx.fill();ctx.shadowColor='transparent';ctx.fillStyle=butt;ctx.fillRect(-215,-4,-150+215,8)
    ctx.strokeStyle='rgba(255,255,255,.32)';ctx.lineWidth=.7;for(let x=-206;x<-155;x+=5){ctx.beginPath();ctx.moveTo(x,-3.5);ctx.lineTo(x+3,3.5);ctx.stroke()}
    ctx.fillStyle='#e7ddc8';ctx.fillRect(-10,-1.9,6,3.8);ctx.fillStyle='#37c9dc';ctx.fillRect(-4,-2,3,4);ctx.fillStyle='#151c21';ctx.fillRect(-219,-4.6,4,9.2);ctx.restore()
  }
  for(const ball of balls){if(ball.pocketed)continue
    ctx.beginPath();ctx.ellipse(ball.x+2,ball.y+4,ball.r+1,ball.r*.8,0,0,Math.PI*2);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fill()
    ctx.save();ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.clip();ctx.fillStyle=ball.id>8?'#fff9e9':ball.color;ctx.fillRect(ball.x-ball.r,ball.y-ball.r,ball.r*2,ball.r*2)
    if(ball.id>8){ctx.fillStyle=ball.color;ctx.fillRect(ball.x-ball.r,ball.y-ball.r*.53,ball.r*2,ball.r*1.06)}
    const shine=ctx.createRadialGradient(ball.x-ball.r*.38,ball.y-ball.r*.42,0,ball.x,ball.y,ball.r*1.3);shine.addColorStop(0,'rgba(255,255,255,.65)');shine.addColorStop(.45,'rgba(255,255,255,.02)');shine.addColorStop(1,'rgba(0,0,0,.65)');ctx.fillStyle=shine;ctx.fillRect(ball.x-ball.r,ball.y-ball.r,ball.r*2,ball.r*2);ctx.restore()
    ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.strokeStyle='#11292a';ctx.lineWidth=1;ctx.stroke()
    if(!ball.cue){ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r*.51,0,Math.PI*2);ctx.fillStyle='#fffdf6';ctx.fill();ctx.fillStyle='#15161a';ctx.font='800 9px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(ball.id),ball.x,ball.y+.4)}
  }
}
/** A practice table with pointer and keyboard controls; idle tables stop animating. */
export function PoolTable({ learner = null }: { learner?: string | null }) {
 const [start]=useState(()=>readGame(learner,'pool',savedPool)),canvasRef=useRef<HTMLCanvasElement|null>(null),ballsRef=useRef<Ball[]>(rackFrom(start)),aimRef=useRef<{x:number;y:number}|null>(null),powerRef=useRef(0),draggingRef=useRef(false),activePointerRef=useRef<number|null>(null),shotsRef=useRef(start?.shots??0),wakeRef=useRef<()=>void>(()=>{});
 const [rack,setRack]=useState<PoolRack>(start?.rack??'nine'),rackRef=useRef<PoolRack>(start?.rack??'nine'),angleRef=useRef(0),finishRef=useRef<CueFinish>('maple');
 const [finish,setFinish]=useState<CueFinish>('maple');
 const [power,setPower]=useState(0),[potted,setPotted]=useState(start?.positions.filter((s,i)=>i>0&&s.pocketed).length??0),[shots,setShots]=useState(shotsRef.current),[scratch,setScratch]=useState(start?.positions[0]?.pocketed??false),[moving,setMoving]=useState(false),[angle,setAngle]=useState(0),[strength,setStrength]=useState(55),[instant,setInstant]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [message,setMessage]=useState('Aim on the table, or use the direction and power controls below.');
 const savePool=()=>writeGame(learner,'pool',{rack:rackRef.current,shots:shotsRef.current,positions:ballsRef.current.map(b=>({x:b.x,y:b.y,pocketed:b.pocketed}))});
 useEffect(()=>()=>savePool(),[]);
 function cancelAim(){draggingRef.current=false;activePointerRef.current=null;aimRef.current=null;powerRef.current=0;setPower(0);wakeRef.current()}
 function restart(next:PoolRack=rackRef.current){rackRef.current=next;setRack(next);ballsRef.current=createRack(TABLE,next);cancelAim();shotsRef.current=0;setShots(0);setPotted(0);setScratch(false);setMoving(false);setMessage('A fresh rack is ready.');savePool();wakeRef.current()}
 function respot(){if(respotCue(ballsRef.current,TABLE)){setScratch(false);setMessage('Cue ball placed on clear cloth.');savePool();wakeRef.current()}}
 function shoot(direction:number,amount:number){if(isMoving(ballsRef.current)||cueBall(ballsRef.current)?.pocketed||potted===(rackRef.current==='eight'?15:9))return;strike(ballsRef.current,direction,amount);shotsRef.current++;setShots(shotsRef.current);if(instant){step(ballsRef.current,TABLE,12);setMessage('Shot settled. Choose your next angle.')}else setMessage('Balls are rolling. Controls return when they stop.');savePool();wakeRef.current()}
 useEffect(()=>{
  const canvas=canvasRef.current,ctx=canvas?.getContext('2d');if(!canvas||!ctx)return;ctx.setTransform(2,0,0,2,0,0);let frameId=0,last=performance.now(),wasMoving=false;
  const frame=(now:number)=>{frameId=0;step(ballsRef.current,TABLE,Math.min(.05,Math.max(0,(now-last)/1000)));last=now;const rolling=isMoving(ballsRef.current);setMoving(v=>v===rolling?v:rolling);setPotted(ballsRef.current.filter(b=>!b.cue&&b.pocketed).length);setScratch(cueBall(ballsRef.current)?.pocketed??false);if(wasMoving&&!rolling){savePool();setMessage('Table at rest. Choose your next shot.')}wasMoving=rolling;drawTable(ctx,ballsRef.current,angleRef.current,powerRef.current,finishRef.current);if(rolling||draggingRef.current)frameId=requestAnimationFrame(frame)};
  wakeRef.current=()=>{if(!frameId){last=performance.now();frameId=requestAnimationFrame(frame)}};wakeRef.current();return()=>{cancelAnimationFrame(frameId);wakeRef.current=()=>{}};
 },[]);
 function aimAt(event:React.PointerEvent<HTMLCanvasElement>){const cue=cueBall(ballsRef.current),canvas=canvasRef.current;if(!cue||!canvas)return;const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const x=(event.clientX-r.left)/r.width*TABLE_W,y=(event.clientY-r.top)/r.height*TABLE_H;aimRef.current={x,y};const p=Math.max(0,Math.min(1,(Math.hypot(x-cue.x,y-cue.y)-14)/260));powerRef.current=p;setPower(p);angleRef.current=Math.atan2(y-cue.y,x-cue.x);setAngle((angleRef.current*180/Math.PI+360)%360);wakeRef.current()}
 function down(event:React.PointerEvent<HTMLCanvasElement>){if(event.button!==0||!event.isPrimary||scratch||isMoving(ballsRef.current)||potted===(rackRef.current==='eight'?15:9))return;event.preventDefault();event.currentTarget.setPointerCapture(event.pointerId);draggingRef.current=true;activePointerRef.current=event.pointerId;aimAt(event)}
 function up(event:React.PointerEvent<HTMLCanvasElement>){if(!draggingRef.current||activePointerRef.current!==event.pointerId)return;const aim=aimRef.current,cue=cueBall(ballsRef.current),p=powerRef.current;cancelAim();if(aim&&cue&&p>.03)shoot(Math.atan2(aim.y-cue.y,aim.x-cue.x),p);if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId)}
 function canceled(event:React.PointerEvent<HTMLCanvasElement>){if(activePointerRef.current!==event.pointerId)return;cancelAim();if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId)}
 const cleared=potted===(rackRef.current==='eight'?15:9);
 return <div className="flex flex-col gap-4"><div className="grid gap-3 rounded-[16px] border-2 border-ink bg-[#18283a] p-4 text-paper sm:grid-cols-2"><label className="flex flex-col gap-1 text-[12px] font-extrabold">Rack style<select aria-label="Rack style" value={rack} disabled={moving} onChange={e=>restart(e.target.value as PoolRack)} className="min-h-11 rounded-lg border-2 border-paper/30 bg-[#23394e] px-3 text-paper"><option value="nine">9-ball diamond</option><option value="eight">8-ball practice · 15 balls</option></select></label><label className="flex flex-col gap-1 text-[12px] font-extrabold">Cue finish<select aria-label="Cue finish" value={finish} onChange={e=>{const next=e.target.value as CueFinish;setFinish(next);finishRef.current=next;wakeRef.current()}} className="min-h-11 rounded-lg border-2 border-paper/30 bg-[#23394e] px-3 text-paper"><option value="maple">Classic maple</option><option value="walnut">Warm walnut</option><option value="midnight">Midnight blue</option></select></label><p className="text-[11px] leading-relaxed text-paper/80 sm:col-span-2">Pick a rack and a cue. The dotted line shows first contact; the green line suggests the object ball’s direction. Changing rack style starts a fresh table.</p></div><div className="flex flex-wrap items-center gap-2"><Chip tone="lime">Potted {potted}/{rack==='eight'?15:9}</Chip><Chip tone="paper">{shots} {shots===1?'shot':'shots'}</Chip>{scratch&&<Chip tone="berry">Cue ball potted</Chip>}<span className="ml-auto flex flex-wrap gap-2">{scratch&&<Button size="sm" variant="lime" disabled={moving} onClick={respot}>Re-spot cue</Button>}<Button size="sm" variant="paper" onClick={()=>restart()}>Restart rack</Button></span></div>
 <canvas ref={canvasRef} width={TABLE_W*2} height={TABLE_H*2} className="w-full max-w-full touch-none rounded-[16px] border-[2.5px] border-ink" style={{aspectRatio:`${TABLE_W} / ${TABLE_H}`,touchAction:'none'}} role="img" aria-label="Pool practice table. Drag toward your target to aim and release to shoot; equivalent direction, power and Shoot controls follow." onPointerDown={down} onPointerMove={e=>{if(draggingRef.current&&activePointerRef.current===e.pointerId)aimAt(e)}} onPointerUp={up} onPointerCancel={canceled}/>
 <div className="flex items-center gap-3"><span className="text-[10px] font-extrabold uppercase tracking-wide">Drag power</span><Meter value={power*100} tone="clay" className="flex-1"/><span className="w-9 text-right text-[12px] font-black">{Math.round(power*100)}%</span></div>
 <fieldset className="grid gap-4 rounded-[16px] border-2 border-ink bg-paper p-4 sm:grid-cols-2"><legend className="px-2 text-[12px] font-extrabold">Aim without dragging</legend><label className="flex flex-col gap-2 text-[12px] font-bold">Direction: {Math.round(angle)}°<input aria-label="Shot direction" type="range" min="0" max="359" step="1" value={Math.round(angle)} disabled={moving||scratch||cleared} onChange={e=>{const a=Number(e.target.value);setAngle(a);angleRef.current=a*Math.PI/180;const cue=cueBall(ballsRef.current);if(cue){aimRef.current={x:cue.x+Math.cos(a*Math.PI/180)*150,y:cue.y+Math.sin(a*Math.PI/180)*150};powerRef.current=strength/100;wakeRef.current()}}}/><span className="text-[10px] text-ink-soft">0° right · 90° down · 180° left · 270° up</span></label><label className="flex flex-col gap-2 text-[12px] font-bold">Shot power: {strength}%<input aria-label="Shot power" type="range" min="10" max="100" step="5" value={strength} disabled={moving||scratch||cleared} onChange={e=>{setStrength(Number(e.target.value));powerRef.current=Number(e.target.value)/100;wakeRef.current()}}/></label><label className="flex min-h-11 items-center gap-2 text-[12px] font-bold"><input type="checkbox" checked={instant} disabled={moving} onChange={e=>setInstant(e.target.checked)}/>Settle shots instantly</label><Button variant="lime" disabled={moving||scratch||cleared} onClick={()=>{cancelAim();shoot(angle*Math.PI/180,strength/100)}}>Shoot cue ball</Button></fieldset>
 <p role="status" className="rounded-[12px] border-2 border-ink bg-card p-4 text-[12px] font-semibold">{cleared?`Rack cleared in ${shots} shots. Restart for another.`:scratch?'Scratch. Wait for the balls to stop, then re-spot the cue.':message}</p><p className="text-[11px] font-semibold text-ink-soft">Solo potting practice: choose any object ball, including the eight. No turns, fouls or competitive eight-ball/nine-ball rules. No timer or XP. Instant settling defaults on when your device requests reduced motion. The table stops its animation loop while idle.</p></div>
}
