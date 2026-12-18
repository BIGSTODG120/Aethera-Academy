import { validBook, validDocument, type CreativeBook, type CreativeDocument } from './model'
let pending: Promise<IDBDatabase> | null = null
let writing = 0
function beginWrite() {
  writing += 1
  if (typeof document !== 'undefined') document.documentElement.dataset.creativeSaving = String(writing)
  return () => { writing -= 1; if(typeof document !== 'undefined') { if(writing) document.documentElement.dataset.creativeSaving=String(writing);else delete document.documentElement.dataset.creativeSaving } }
}
if(typeof window !== 'undefined') window.addEventListener('beforeunload',event=>{if(writing){event.preventDefault();event.returnValue=''}})
function database(): Promise<IDBDatabase> {
  if(!pending) pending=new Promise((resolve,reject)=>{
    if(typeof indexedDB==='undefined'){reject(new Error('This browser cannot keep studio work. Download a recovery file.'));return}
    const request=indexedDB.open('aethera-creative-v1',1)
    request.onupgradeneeded=()=>{for(const name of ['documents','books'])if(!request.result.objectStoreNames.contains(name))request.result.createObjectStore(name,{keyPath:'id'})}
    request.onsuccess=()=>{request.result.onversionchange=()=>{request.result.close();pending=null};resolve(request.result)}
    request.onerror=()=>{pending=null;reject(request.error??new Error('Studio storage could not open.'))}
    request.onblocked=()=>{pending=null;reject(new Error('Close another academy tab, then retry saving.'))}
  })
  return pending
}
async function read<T>(store:string, key?:string):Promise<T> {
  const db=await database()
  return new Promise((resolve,reject)=>{const tx=db.transaction(store,'readonly');const req=key===undefined?tx.objectStore(store).getAll():tx.objectStore(store).get(key);req.onsuccess=()=>resolve(req.result as T);req.onerror=()=>reject(req.error)})
}
async function write(store:string,values:unknown[]) {
  const finish=beginWrite()
  try {
    const db=await database()
    await new Promise<void>((resolve,reject)=>{const tx=db.transaction(store,'readwrite');for(const value of values)tx.objectStore(store).put(value);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error??new Error('Studio work could not be saved.'));tx.onabort=()=>reject(tx.error??new Error('Storage is full or unavailable. Download your work and retry.'))})
  } finally { finish() }
}
export async function getDocument(id:string,learnerId:string) {const v=validDocument(await read('documents',id));return v?.learnerId===learnerId?v:null}
export async function saveDocument(doc:CreativeDocument) {const valid=validDocument(doc);if(!valid)throw new Error('The drawing exceeds the supported size. Download a recovery file before continuing.');await write('documents',[valid])}
export async function listDocuments(learnerId:string) {return (await read<unknown[]>('documents')).map(validDocument).filter((d):d is CreativeDocument=>!!d&&d.learnerId===learnerId)}
export async function getBook(learnerId:string):Promise<CreativeBook> {return validBook(await read('books',`${learnerId}:custom`))??{schemaVersion:1,id:`${learnerId}:custom`,learnerId,title:'My field journal',pageIds:[],cover:true,key:false,paper:'letter'}}
export async function saveBook(book:CreativeBook) {const valid=validBook(book);if(!valid)throw new Error('That book could not be saved.');await write('books',[valid])}
export interface CreativeBackup {version:1;documents:CreativeDocument[];books:CreativeBook[]}
export async function exportCreative(ids:string[]):Promise<CreativeBackup> {
  const [docs,books]=await Promise.all([read<unknown[]>('documents'),read<unknown[]>('books')])
  return {version:1,documents:docs.map(validDocument).filter((d):d is CreativeDocument=>!!d&&ids.includes(d.learnerId)&&!d.id.includes(':print:')),books:books.map(validBook).filter((b):b is CreativeBook=>!!b&&ids.includes(b.learnerId))}
}
export function parseCreative(raw:unknown):CreativeBackup|null {
  if(raw===undefined)return {version:1,documents:[],books:[]}
  if(!raw||typeof raw!=='object')return null
  const v=raw as CreativeBackup
  if(v.version!==1||!Array.isArray(v.documents)||v.documents.length>1000||!Array.isArray(v.books)||v.books.length>100||v.documents.some(d=>!validDocument(d))||v.books.some(b=>!validBook(b)))return null
  return {version:1,documents:v.documents.map(d=>validDocument(d)!),books:v.books.map(b=>validBook(b)!)}
}
export async function importCreative(raw:CreativeBackup,identity:Record<string,string>) {
  const parsed=parseCreative(raw);if(!parsed)throw new Error('This studio backup is not supported.')
  const remap=(id:string,old:string,next:string)=>id.startsWith(old+':')?next+id.slice(old.length):`${next}:${id}`
  const docs=parsed.documents.filter(d=>identity[d.learnerId]).map(d=>({...d,id:remap(d.id,d.learnerId,identity[d.learnerId]),learnerId:identity[d.learnerId]}))
  const books=parsed.books.filter(b=>identity[b.learnerId]).map(b=>({...b,id:remap(b.id,b.learnerId,identity[b.learnerId]),learnerId:identity[b.learnerId]}))
  // One transaction covers documents and books so a failed import cannot leave half a creative backup.
  const db=await database();await new Promise<void>((resolve,reject)=>{const tx=db.transaction(['documents','books'],'readwrite');for(const d of docs)tx.objectStore('documents').put(d);for(const b of books)tx.objectStore('books').put(b);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error??new Error('Studio restore failed.'))})
}
export async function clearCreative(learnerId?:string) {
  const db=await database();const [docs,books]=await Promise.all([read<CreativeDocument[]>('documents'),read<CreativeBook[]>('books')]);await new Promise<void>((resolve,reject)=>{const tx=db.transaction(['documents','books'],'readwrite');for(const d of docs)if(!learnerId||d.learnerId===learnerId)tx.objectStore('documents').delete(d.id);for(const b of books)if(!learnerId||b.learnerId===learnerId)tx.objectStore('books').delete(b.id);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)})
}
