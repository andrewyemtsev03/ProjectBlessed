/* One look at the kit in the running game (world.html), through its own loader, light and camera. Nobody's file is changed: while the page loads, this script hands it its own small court in the place of the test court (js/wild/test-place.js, ?patch=1).
   HERO_MODULES=<folder with node_modules> node ingame.mjs <out.png> */
import '../hero/modules.mjs';const {open}=await import('../gpu/lib.mjs');
const [out]=process.argv.slice(2),KIT=[['edge-post',-6.08,0,0],['edge-fern',-4.56,0,0],['edge-wave',-2.16,0,0],['edge-walkers',.24,0,0],['edge-broken',2.64,0,0],['edge-post',4.16,0,0],['treefern-8',-8.6,.4,40],['treefern-12',-6.6,-5.5,150],['cycad-3',-2.6,-2.9,20],['cycad-2',6.2,.9,70],['cycad-2',1.9,-2.3,200,.9],['treefern-8',9.6,-1.4,200,.95]];
const place=`import * as THREE from 'three';
const KIT=${JSON.stringify(KIT)},T=135*Math.PI/180,to=(x,z)=>[x*Math.cos(T)+z*Math.sin(T),-x*Math.sin(T)+z*Math.cos(T)],dry={snow:0,frost:0,glaze:0,film:0,porous:0,ground:false,vary:0,ao:0,detail:{}},ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
export const test=async(as,here)=>({id:'kit',at:[-70,110],half:[20,20],cell:.25,band:12,hue:[.17,.15,.11],height(x,z,h){const k=1-ease((Math.hypot(x,z)-14)/5);return h+(36.2-h)*k},
 async things(as,ground){const G=new THREE.Group();for(const [n,x,z,a,s=1] of KIT){const m=await as.glb('assets/world/green/'+n+'/'+n+'.glb',dry),[X,Z]=to(x,z);m.position.set(X,ground(X,Z),Z);m.rotation.y=T+a*Math.PI/180;m.scale.multiplyScalar(s);G.add(m)}return G},solids:[],light:{exp:1,fog:1,haze:[.02,.024,.022]}});`;
const T=135*Math.PI/180,hx=-.4,hz=2.3,at=[-70+hx*Math.cos(T)+hz*Math.sin(T),110-hx*Math.sin(T)+hz*Math.cos(T)];
const x=await open({limit:100,page:'world.html',size:'1920x1080',wait:80000,query:`patch=1&at=${at[0].toFixed(2)},${at[1].toFixed(2)}`,before:p=>p.route('**/js/wild/test-place.js',r=>r.fulfill({contentType:'text/javascript',body:place}))}).catch(e=>{console.log('FAILED',e.message);process.exit(1)});
try{const {p}=x;await p.evaluate(async()=>{const {VIEWS}=await import(new URL('js/views.js',location.href).href);Object.assign(VIEWS.wild.rest,{pitch:39,dist:18,fov:48,max:40})});
 for(let i=0;i<60;i++){const s=await p.evaluate(()=>VISTA.sets[0].state);if(s==='stands'||s==='broken'){console.log('court',s);break}await p.waitForTimeout(400)}
 await p.waitForTimeout(4500);await p.screenshot({path:out});console.log(await p.evaluate(()=>JSON.stringify({d:VISTA.rig.g.dist,pitch:VISTA.rig.g.pitch})))}catch(e){console.log('FAILED',e.message.slice(0,600))}finally{await x.end()}
