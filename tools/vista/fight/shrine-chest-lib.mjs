// Opens the shrine fight with its chest for shrine-chest.mjs. As long as the gun is not registered in weapons.json and held.js, it is stood in for by a dagger under its name, in this page's answers alone.
import {chromium} from 'playwright-core';import {serve} from '../serve.mjs';import {fileURLToPath as P} from 'node:url';import {keep} from '../gpu/limit.mjs';
const ARGS=['--mute-audio','--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-webgpu'];
export async function start({size='1280x720',tier='Medium',gun=true,limit/* seconds: gpu/limit.mjs, or TEST_LIMIT=90 before the command */}={}){
 const server=await serve(process.env.GAME||P(new URL('../../../game',import.meta.url))),errors=[],[width,height]=size.split('x').map(Number);let b;
 const K=keep({limit,after:()=>server.kill()}),close=K.end;
 try{
  b=await K.start(()=>chromium.launch({channel:'msedge',headless:true,args:ARGS}));
  const p=await b.newPage({viewport:{width,height}}),real={};
  p.on('pageerror',e=>{errors.push(e.message);console.log('[page]',e.stack?.slice(0,700))});p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,300));console.log('[error]',m.text().slice(0,300))}});
  if(gun)await p.route('**/js/weapons.json',async r=>{const a=await r.fetch(),j=await a.json();real.rules=!!j.weapons.pistol;j.weapons.pistol??={...structuredClone(j.weapons.dagger),name:'Cinder Maw'};await r.fulfill({response:a,json:j})});
  if(gun)await p.route('**/js/held.js',async r=>{const a=await r.fetch(),t=await a.text();real.model=/\bpistol\s*:/.test(t);await r.fulfill({response:a,body:real.model?t:t.replace('export const ITEMS={',"export const ITEMS={pistol:{url:'assets/weapons/dagger.glb',base:.07,tip:.352,o:{snow:.05,glaze:0,porous:0,film:.15,vary:.12,ground:false}},")})});
  const go=async(query='enemy=bellshrine')=>{await p.goto(`http://127.0.0.1:${server.port}/vista/gpu-fight.html?tier=${tier}&dpr=1&shake=0&${query}`);await p.waitForFunction(()=>window.SHEET&&window.FIGHT?.ready&&window.ARMS?.bag?.restored||document.querySelector('#load.bad'),null,{timeout:120000});const bad=await p.evaluate(()=>document.querySelector('#load.bad p')?.textContent);if(bad)throw Error(bad);await p.addStyleTag({content:'#load{display:none!important}#panel{display:none}'});await p.evaluate(()=>VISTA.hold())};
  return{p,go,errors,close,real};
 }catch(e){await close();throw e}}
