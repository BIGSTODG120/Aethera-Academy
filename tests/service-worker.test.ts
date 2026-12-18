import {test,expect} from 'bun:test'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

test('offline installation bounds fetch plus cache-write work and finishes every asset before activation',async()=>{
 const handlers:Record<string,(event:any)=>void>={},values=new Map<string,Response>(),requested:string[]=[]
 let active=0,peak=0,skipped=false,installation:Promise<void>|undefined
 const delay=()=>new Promise(resolve=>setTimeout(resolve,2))
 const cache={put:async(url:string,response:Response)=>{await delay();values.set(url,response);active--},match:async(request:Request|string)=>values.get(typeof request==='string'?request:request.url)}
 const shell='https://academy.test/Aethera-Academy/',assets=Array.from({length:40},(_,i)=>'/Aethera-Academy/assets/'+i+'.js')
 const self={location:new URL(shell+'sw.js'),__AETHERA__:{build:'fixture',precache:[...assets,assets[0]]},addEventListener:(name:string,fn:any)=>handlers[name]=fn,skipWaiting:async()=>{expect(active).toBe(0);expect(values.size).toBe(41);skipped=true},clients:{claim:async()=>{}}}
 runInNewContext(readFileSync('public/sw.js','utf8'),{self,URL,Request,Response,caches:{open:async()=>cache},fetch:async(request:Request)=>{active++;peak=Math.max(peak,active);requested.push(request.url);await delay();return new Response('cached '+request.url)}})
 handlers.install({waitUntil:(value:Promise<void>)=>installation=value});await installation
 expect(peak).toBe(6);expect(requested).toHaveLength(41);expect(new Set(requested).size).toBe(41);expect(skipped).toBe(true)
 let delivered:Promise<Response>|undefined
 handlers.fetch({request:new Request(shell+'assets/39.js'),respondWith:(response:Promise<Response>)=>delivered=response})
 expect(await (await delivered!).text()).toBe('cached '+shell+'assets/39.js')
})


test('the public tour and video bypass the app cache without replacing its offline shell',async()=>{
 const handlers:Record<string,(event:any)=>void>={},values=new Map<string,Response>();let fetches=0;
 const shell='https://academy.test/Aethera-Academy/';values.set(shell,new Response('academy shell'));
 const self={location:new URL(shell+'sw.js'),__AETHERA__:{build:'tour-fixture',precache:[]},addEventListener:(name:string,fn:any)=>handlers[name]=fn};
 runInNewContext(readFileSync('public/sw.js','utf8'),{self,URL,Request,Response,caches:{open:async()=>({put:async(key:string,response:Response)=>values.set(key,response),match:async()=>values.get(shell)})},fetch:async()=>{fetches++;return new Response('academy network shell')}});
 for(const route of ['tour/','tour/index.html','tour/expanded-walkthrough.mp4','tour/walkthrough-poster.png']){let intercepted=false;handlers.fetch({request:{method:'GET',url:shell+route,mode:route.endsWith('/')?'navigate':'cors'},respondWith:()=>intercepted=true});expect(intercepted).toBe(false)}
 expect(fetches).toBe(0);expect(await values.get(shell)!.clone().text()).toBe('academy shell');
 let response:Promise<Response>|undefined;handlers.fetch({request:{method:'GET',url:shell+'games',mode:'navigate'},respondWith:(result:Promise<Response>)=>response=result});
 expect(await (await response!).text()).toBe('academy network shell');expect(fetches).toBe(1);expect(await values.get(shell)!.text()).toBe('academy network shell');
})
