import { useEffect,useState } from 'react'
import { Link } from 'react-router'
import { useAcademy } from '../academy/store'
import { listDocuments } from '../creative/storage'
import type { CreativeDocument } from '../creative/model'
import { Patch,SectionTitle } from './ui'
export function CreativeProgress() {
 const {activeId}=useAcademy();const [items,setItems]=useState<CreativeDocument[]>([]);const [error,setError]=useState('')
 useEffect(()=>{let live=true;void listDocuments(activeId!).then(ds=>{if(live)setItems(Array.from(new Map(ds.filter(d=>d.completedAt&&d.pageId?.startsWith('aethera-')&&!d.id.includes(':print:')&&!d.id.includes(':gallery:')).sort((a,b)=>a.completedAt!-b.completedAt!).map(d=>[d.pageId,d])).values()).sort((a,b)=>b.completedAt!-a.completedAt!))}).catch(()=>{if(live)setError('Studio records could not be read on this device.')});return()=>{live=false}},[activeId])
 return <Patch className="no-print p-5"><SectionTitle>Color & Learn / saved participation</SectionTitle><p className="mt-2 text-[12px]">{items.length} activities marked complete. Participation is separate from question scores and XP.</p>{error&&<p role="alert">{error}</p>}<ul className="mt-3 grid gap-2 sm:grid-cols-2">{items.slice(0,8).map(d=><li key={d.id} className="text-[12px]"><Link className="underline" to={`/color-learn/activity/${d.pageId}`}>{d.title}</Link><span className="ml-2 text-ink-faint">{new Date(d.completedAt!).toLocaleDateString()}</span></li>)}</ul><Link to="/color-learn" className="mt-3 inline-block text-[12px] font-bold underline">Open the explorer library</Link></Patch>
}
