export type MelodyStep = number | null
export const MELODY_NOTES = [{midi:60,name:'C4'},{midi:62,name:'D4'},{midi:64,name:'E4'},{midi:65,name:'F4'},{midi:67,name:'G4'},{midi:69,name:'A4'},{midi:71,name:'B4'},{midi:72,name:'C5'}] as const
export const DEFAULT_MELODY: MelodyStep[] = [60,64,67,null,69,67,64,null]
export interface MelodyDraft {version:1;steps:MelodyStep[];bpm:number}
export function validMelody(raw:unknown):MelodyDraft|null {
 if(!raw||typeof raw!=='object')return null
 const v=raw as MelodyDraft
 return v.version===1&&Array.isArray(v.steps)&&[8,16].includes(v.steps.length)&&v.steps.every(s=>s===null||MELODY_NOTES.some(n=>n.midi===s))&&Number.isInteger(v.bpm)&&v.bpm>=60&&v.bpm<=160?{version:1,steps:[...v.steps],bpm:v.bpm}:null
}
export function melodyTimeline(steps:MelodyStep[],bpm:number) {
 const stepSeconds=30/Math.max(60,Math.min(160,bpm))
 return {stepSeconds,duration:steps.length*stepSeconds,notes:steps.flatMap((midi,index)=>midi===null?[]:[{f:440*Math.pow(2,(midi-69)/12),at:index*stepSeconds,d:stepSeconds*.82}])}
}
export function resizeMelody(steps:MelodyStep[],length:8|16):MelodyStep[] {return Array.from({length},(_,i)=>steps[i]??null)}
