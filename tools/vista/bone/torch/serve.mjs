// Local preview. Serve the game's fight page unmodified except for loading the demo.
import {createServer} from 'node:http';
import {readFileSync,createReadStream,statSync} from 'node:fs';
import {extname,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const path=name=>fileURLToPath(new URL(name,import.meta.url)),game=path('../../../../game/');
const demo='/vista/gpu-fight.html?enemy=serpent&shake=0&shot&rate=0&tier=Medium&dpr=1';
const mime={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.wasm':'application/wasm','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.avif':'image/avif','.woff2':'font/woff2'};
export async function serve(){
 const server=createServer((req,res)=>{
  const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(name==='/')return res.writeHead(302,{Location:demo}).end();
  const file=name==='/demo.js'?path('./demo.js'):name==='/wear.js'?path('../wear.js'):resolve(game,'.'+name);
  if(name!=='/demo.js'&&name!=='/wear.js'&&!file.startsWith(resolve(game)+sep))return res.writeHead(403).end();
  if(!statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();
  res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');
  if(name==='/vista/gpu-fight.html'){
   const html=readFileSync(file,'utf8');
   return res.end(html.replace('</body>', '<script type="module" src="/demo.js"></script></body>'));
  }
  createReadStream(file).on('error',()=>res.destroy()).pipe(res);
 });
 await new Promise((ok,no)=>server.on('error',no).listen(0,'127.0.0.1',ok));
 return {url:'http://127.0.0.1:'+server.address().port,close(){server.closeAllConnections();server.close()}};
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log((await serve()).url);
