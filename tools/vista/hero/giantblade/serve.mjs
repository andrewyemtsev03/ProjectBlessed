// The game's own fight page (WebGPU, the serpent's field, the game's camera) with the giant's cut on top. Nothing in game/ is changed.
//   node tools/vista/hero/giantblade/serve.mjs        prints an address. Click or Space: the cut, toward the cursor. 1 2 3: quick, middle, heavy. W A S D: walk. V: from near by. T: a quarter of the speed
import {createServer} from 'node:http';import {readFileSync,createReadStream,statSync} from 'node:fs';import {extname,resolve,sep} from 'node:path';import {fileURLToPath} from 'node:url';
const path=n=>fileURLToPath(new URL(n,import.meta.url)),game=path('../../../../game/'),own={'/blade/page.js':'page.js','/blade/cut.js':'cut.js','/blade/hull.json':'hull.json'};
const mime={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.wasm':'application/wasm','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.avif':'image/avif','.woff2':'font/woff2'};
export const PAGE='/vista/gpu-fight.html?enemy=serpent&shot&rate=0&dpr=1&tier=High';
export async function serve(port=0){const s=createServer((req,res)=>{const n=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(n==='/')return res.writeHead(302,{Location:PAGE}).end();const f=own[n]?path(own[n]):resolve(game,'.'+n);if(!own[n]&&!f.startsWith(resolve(game)+sep))return res.writeHead(403).end();if(!statSync(f,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');
  if(n==='/vista/gpu-fight.html')return res.end(readFileSync(f,'utf8').replace('</body>','<script type="module" src="/blade/page.js"></script></body>'));createReadStream(f).on('error',()=>res.destroy()).pipe(res)});
 await new Promise((ok,no)=>s.on('error',no).listen(port,'127.0.0.1',ok));return{url:'http://127.0.0.1:'+s.address().port,close(){s.closeAllConnections();s.close()}}}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log((await serve()).url);
