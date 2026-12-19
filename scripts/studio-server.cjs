// Local preview only. Production still uses the existing static Pages/Worker build.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
function createStudioServer({root=path.resolve('dist/client'),base=''}={}) {
 root=path.resolve(root);const prefix=base.replace(/\/$/,'');
 const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.mp3':'audio/mpeg','.mp4':'video/mp4','.pdf':'application/pdf','.webmanifest':'application/manifest+json'};
 return http.createServer((req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
  let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400);res.end();return}
  if(prefix){if(pathname!==prefix&&!pathname.startsWith(prefix+'/')){res.writeHead(404);res.end();return}pathname=pathname.slice(prefix.length)||'/'}
  const relative=pathname.replace(/^\/+/,''),file=path.resolve(root,relative),inside=path.relative(root,file);
  if(inside.startsWith('..')||path.isAbsolute(inside)||relative.split(/[\\/]/).some(part=>part.startsWith('.'))){res.writeHead(404);res.end();return}
  let target=file;
  if(!fs.existsSync(target)||!fs.statSync(target).isFile()){
   if(path.extname(relative)){res.writeHead(404);res.end();return}
   target=path.join(root,'index.html');
  }
  if(!fs.existsSync(target)){res.writeHead(503);res.end('Build the academy before starting its preview.');return}
  res.setHeader('Content-Type',mime[path.extname(target)]||'application/octet-stream');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-cache');
  if(req.method==='HEAD'){res.end();return}
  const stream=fs.createReadStream(target);stream.on('error',()=>{res.destroy()});stream.pipe(res);
 });
}
module.exports={createStudioServer};
if(require.main===module){const args=process.argv.slice(2),get=(flag,fallback)=>args.includes(flag)?args[args.indexOf(flag)+1]:fallback;const port=Number(get('--port','5190'));if(!Number.isInteger(port)||port<1024||port>65535)throw new Error('Use a local port from 1024 to 65535.');const base=get('--base','');const server=createStudioServer({base});server.listen(port,'127.0.0.1',()=>process.stdout.write(`Aethera Explorer Studio: http://127.0.0.1:${port}${base}/color-learn\n`));}
