// Boot, loop, keys and the small panel. ?tier=low|medium|high  ?shot hides the panel  ?view=name
import * as THREE from 'three';
import {Pipeline,TIERS,frame,lights,env} from './pipeline.js';import {World} from './world.js';import {Assets} from './assets.js';import {Rig} from './camera.js';import {noiseTexture} from './noise.js';import {build} from './place.js';
const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search),el=$('#view');const fail=t=>{$('#load').classList.add('bad');$('#load p').textContent=t};
let tier=TIERS[Object.keys(TIERS).find(k=>k.toLowerCase()===(Q.get('tier')||localStorage.getItem('vista-tier')||'high').toLowerCase())]||TIERS.High;
async function boot(){const r=new THREE.WebGLRenderer({canvas:el,antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance'});r.outputColorSpace=THREE.LinearSRGBColorSpace;r.setPixelRatio(1);r.info.autoReset=false;const gl=r.getContext();for(const e of ['EXT_color_buffer_float','OES_texture_float_linear'])if(!gl.getExtension(e))return fail('This graphics card or browser lacks '+e+', which the Vista needs.');
 const as=new Assets(r,tier===TIERS.Low);as.on=(d,a)=>{$('#bar').style.transform=`scaleX(${d/a})`};
 frame.tNoise.value=noiseTexture();const b=await as.tex('tex/blue.png');b.minFilter=b.magFilter=THREE.NearestFilter;b.generateMipmaps=false;b.needsUpdate=true;frame.tBlue.value=b;
 const pipe=new Pipeline(r,{tier});const place=await build({THREE,assets:as,tier});const world=new World(r,pipe,place),rig=new Rig(el,place,world);let W=0,H=0;
 const size=()=>{const d=Math.min(devicePixelRatio||1,Q.has('dpr')?+Q.get('dpr'):1.5);let w=Math.round(innerWidth*d),h=Math.round(innerHeight*d);const k=Math.min(1,Math.sqrt(2560*1440/(w*h)));w=Math.round(w*k);h=Math.round(h*k);if(w===W&&h===H)return;W=w;H=h;r.setSize(W,H,false);pipe.resize(W,H);rig.cam.aspect=W/H;};
 const setTier=t=>{tier=t;pipe.setTier(t);world.setTier(t);localStorage.setItem('vista-tier',t.name);show()};
 const show=()=>{$('#tier').textContent=tier.name;$('#cam').textContent=rig.mode==='inspect'?'Inspect':'Walk'};
 size();addEventListener('resize',size);pipe.setTier(tier);world.setTier(tier);await new Promise(f=>setTimeout(f));world.prepare();show();
 const names=Object.keys(place.views||{});let vi=-1;const go=n=>{const v=place.views[n];if(v){rig.view(v);show()}};if(Q.get('view'))go(Q.get('view'));if(Q.has('walk')){rig.toggle();show()}if(Q.has('shot'))document.body.classList.add('bare');
 addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey)return;const k=e.code;if(k==='KeyC'){rig.toggle();show()}else if(k==='KeyQ'){const a=Object.values(TIERS);setTier(a[(a.indexOf(tier)+1)%3])}else if(k==='KeyH')document.body.classList.toggle('bare');else if(k==='KeyF')$('#panel').classList.toggle('nofps');else if(k==='KeyV'){vi=(vi+1)%names.length;go(names[vi])}else if(k==='KeyG'){pipe.profile=!pipe.profile;$('#prof').hidden=!pipe.profile}else if(k==='KeyP')paused=!paused;});
 let last=performance.now(),acc=0,n=0,paused=false,stop=false;
 const one=(dt)=>{rig.step(dt);if(rig.cut){pipe.cut=true;rig.cut=false}r.info.reset();world.step(paused?0:dt,W,H);pipe.render(world,rig.cam,world.t,dt,{dof:rig.mode==='inspect'&&{focus:rig.focusD,aperture:place.look?.aperture??.006}});world.after();};
 const loop=t=>{if(!stop)requestAnimationFrame(loop);const d=(t-last)/1000;last=t;one(Math.min(Math.max(d,.001),.05));acc+=d;n++;if(acc>.5){$('#fps').textContent=Math.round(n/acc);acc=n=0;if(pipe.profile&&pipe.ms){const m=pipe.ms;$('#prof').textContent=Object.entries(m).map(([k,v])=>k.padEnd(12)+v.toFixed(2)).join('\n')+'\n'+'gpu total'.padEnd(12)+Object.values(m).reduce((a,b)=>a+b,0).toFixed(2)+' ms\n'+r.info.render.calls+' draws, '+(r.info.render.triangles/1e6).toFixed(2)+' M triangles'}}};
 // the handle tests and screenshots use
 window.VISTA={r,pipe,world,rig,place,go,setTier:n=>setTier(TIERS[n]),TIERS,THREE,frame,lights,env,hold(){stop=true},run(){if(stop){stop=false;last=performance.now();requestAnimationFrame(loop)}},frames(k,dt=1/60){for(let i=0;i<k;i++)one(dt)},ready:false};
 one(.016);await new Promise(f=>setTimeout(f));requestAnimationFrame(t=>{last=t;loop(t);$('#load').classList.add('gone');VISTA.ready=true});}
boot().catch(e=>{console.error(e);fail('The Vista could not start: '+e.message)});
