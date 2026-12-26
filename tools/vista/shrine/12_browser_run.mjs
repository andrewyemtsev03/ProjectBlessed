import{chromium}from'playwright';import http from'http';import fs from'fs';import path from'path';
const A=process.argv[2],O=process.argv[3],W=process.argv[4];const ty={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
const s=http.createServer((q,r)=>{const u=q.url.split('?')[0];const f=u.startsWith('/a/')?A+u.slice(2):u.startsWith('/m/')?W+'/node_modules'+u.slice(2):W+(u=='/'?'/index.html':u);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':ty[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(8391,'127.0.0.1');
const b=await chromium.launch({headless:true,channel:'msedge',args:['--mute-audio','--use-angle=d3d11']});
try{const p=await b.newPage({viewport:{width:1672,height:941}});p.on('console',m=>console.log('console',m.type(),m.text()));p.on('pageerror',e=>console.log('PAGEERROR',e.message));
await p.goto('http://127.0.0.1:8391/');await p.waitForFunction('window.done',null,{timeout:80000});console.log(JSON.stringify(await p.evaluate('window.done')));
for(const[n,a]of Object.entries({browser_start:'[13.5,17,34],null,34',browser_landing:'[-6,21.94,17],null,34',browser_layout:'[2,21.94,20.59],null,34',browser_floor:'[-5.9,3.3,.3],[-8,0,-4],42',browser_path:'[9.3,9.5,17.5],[9.3,-2.6,6.4],34',browser_stairs:'[8.3,1.2,11.2],[8.4,-2.4,5.4],40'})){console.log(n,JSON.stringify(await p.evaluate(`view(${a})`)));await p.screenshot({path:`${O}/${n}.jpg`,type:'jpeg',quality:90})}
}finally{await b.close();s.close()}
