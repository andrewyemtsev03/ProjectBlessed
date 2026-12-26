// Headless pictures of a model: node shot.mjs <node_modules dir> <model folder> <out folder> name.png:"m=x.glb&yaw=35&pitch=12&mode=lit|base|clay|claynm|wire" ...
import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';import {fileURLToPath} from 'url';
const [nm,dir,out,...jobs]=process.argv.slice(2);const {chromium}=createRequire(path.resolve(nm,'x.js'))('playwright-core');
const here=path.dirname(fileURLToPath(import.meta.url)),ty={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.glb':'model/gltf-binary'};
const sv=http.createServer((q,a)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=u.startsWith('/three/')?path.join(nm,'three',u.slice(7)):u.startsWith('/m/')?path.join(dir,u.slice(3)):path.join(here,u);
 fs.readFile(f,(e,d)=>{if(e){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':ty[path.extname(f)]||'application/octet-stream'});a.end(d)})}).listen(0,'127.0.0.1');
await new Promise(r=>sv.once('listening',r));const port=sv.address().port;fs.mkdirSync(out,{recursive:true});
const br=await chromium.launch({channel:'msedge',headless:true,args:['--mute-audio','--use-angle=d3d11']});
for(const j of jobs){const i=j.indexOf(':'),n=j.slice(0,i),q=j.slice(i+1),sz=new URLSearchParams(q).get('size')?.split('x').map(Number)||[1100,900];
 const p=await br.newPage({viewport:{width:sz[0],height:sz[1]}});p.on('pageerror',e=>console.log(n,'ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(n,m.text()));
 await p.goto(`http://127.0.0.1:${port}/viewer.html?${q}`);await p.waitForFunction(()=>document.title=='ready',null,{timeout:60000}).catch(()=>console.log(n,'timeout'));await p.screenshot({path:path.join(out,n)});await p.close()}
await br.close();sv.close();
