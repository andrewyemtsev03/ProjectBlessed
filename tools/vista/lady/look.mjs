// Our Lady in her own fight, stepped by hand, so that every run shows the same moment. From the game's camera, or from near by with --near 1 (not the game's camera, on purpose).
//   node tools/vista/lady/look.mjs --out dir [--only wake,walk,..] [--near 1 | --near "x,y,z" (from where: to her left, up, ahead)] [--every 5: a picture every so many frames] [--size 1280x960] [--tier High] [--over dir: files there, vista/.., are used instead of these]
//   --feet 1: no pictures, but how far her foot slides while it stands, and how sharply any joint is torn about, moment by moment
import {open} from '../gpu/lib.mjs';import {mkdirSync,existsSync,readFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';
// ph her phase, her where she stands, at where he stands, do what she does next, secs how long it is shown, blows when he strikes her, stone where the first pillar stands (null: none stand), kill when she gets the last blow
export const S={
 wake:{ph:1,her:[0,-8.8],at:[0,-1.5],do:null,secs:3.8,sleep:1,stone:null},
 walk:{ph:1,her:[0,-7],at:[1,5],do:null,secs:4,walk:1,stone:null},
 turn:{ph:1,her:[0,-3],at:[.6,.6],do:'coil',secs:2.8,stone:null},
 rush:{ph:1,her:[-1,-6],at:[1,2.5],do:'aim',secs:2.6,stone:null},
 /* lee: he stands behind a pillar, that far from its middle, seen from her */
 crash:{ph:1,her:[0,-7],at:[1.2,1.2],do:'aim',secs:5.2,stone:0,lee:-1.6},
 gaze:{ph:1,her:[2,-4],at:[-1.2,7.4],do:'seat',secs:9.6,stone:-.2},
 weep:{ph:1,her:[0,-6],at:[1,1.5],do:'weep',secs:4.6,stone:null},
 glance:{ph:2,her:[0,-4],at:[-3,2],do:'glint',secs:2.6,stone:null},
 panes:{ph:2,her:[0,-5],at:[.5,1.5],do:'loosen',secs:2.8,stone:.5},
 ring:{ph:3,her:[0,-4],at:[2,3],do:'loosen',secs:3.6,stone:.5},
 waltz:{ph:3,her:[0,-6],at:[1,1.5],do:'waltz',secs:5,stone:null},
 chain:{ph:3,her:[0,-6],at:[1,3],do:'aim',secs:4,stone:null},
 break1:{ph:1,her:[0,-3],at:[.5,.2],do:null,secs:3.2,ends:.3,stone:.5},
 release:{ph:2,her:[0,-3],at:[.5,.2],do:null,secs:6,ends:.3,stone:.5},
 hits:{ph:1,her:[0,-3],at:[.4,-.4],do:null,secs:3,rest:1,blows:[.25,.8,1.35,1.9],stone:null},
 die:{ph:3,her:[0,-3],at:[.8,0],do:null,secs:12,kill:.3,stone:.5}};
export const setup=p=>p.evaluate(()=>{VISTA.hold();const F=FIGHT;window.L={
  fr(){const b=this.b,f=F.f,M=F.him;this.t+=1/60;F.hp=100;F.safe=99;if(this.keep&&F.state==='free'){F.pos.x=this.keep[0];F.pos.z=this.keep[1]}if(b.rest&&f.state==='stand')f.st=0;if(b.walk&&f.state==='stand')f.st=0;const hit=(dmg,y=1.6)=>{const x=f.x-F.pos.x,z=f.z-F.pos.z,l=Math.hypot(x,z)||1;M.hurt(dmg,x/l,z/l)};
   for(const k of b.blows||[])if(!this.done[k]&&this.t>=k){this.done[k]=1;hit(34)}if(b.ends&&!this.done.e&&this.t>=b.ends){this.done.e=1;f.hp=1200*(3-f.phase)+1;hit(34)}if(b.kill&&!this.done.k&&this.t>=b.kill){this.done.k=1;f.hp=1;hit(34)}
   if(this.near){const n=this.near,S=Math.sin(this.a0),C=Math.cos(this.a0),q=new VISTA.THREE.Vector3(f.x,f.y,f.z);this.c??=q.clone();this.c.lerp(q,.15);const c=this.c;VISTA.rig.view({pos:[c.x+C*n[0]+S*n[2],f.y+n[1],c.z-S*n[0]+C*n[2]],target:[c.x,f.y+2.9,c.z],fov:42})}VISTA.frames(1,1/60)},
  begin(b,near){this.b=b;this.near=null;this.c=null;this.t=0;this.done={};VISTA.rig.mode='game';Object.assign(F.told,{met:1,regard:1,glance:1,crash:1});const [x,z]=b.her,[hx,hz]=b.at;F.reset([hx,hz,Math.atan2(x-hx,z-hz)]);F.auto=()=>[0,0];const f=F.f,M=F.him,B=M.body;this.keep=[hx,hz];
   if(!b.sleep){B.root.position.set(x,f.y,z);B.root.rotation.y=Math.atan2(hx-x,hz-z);f.x=x;f.z=z;if(b.stone!==null){M.raise(b.stone);for(const p of M.stones){p.wait=0;p.up=.999;p.update(.02)}}f.phase=b.ph;f.hp=1200*(4-b.ph)-300;B.setPhase(b.ph);B.setHealth(.75);M.enterState('stand');for(let i=0;i<60;i++){f.st=0;F.hp=100;F.safe=99;F.pos.x=hx;F.pos.z=hz;VISTA.frames(1,1/60)}B.root.position.set(x,f.y,z);f.x=x;f.z=z;M.next=b.do?[b.do]:[];f.st=b.do?9:0;if(b.do)f.after=0}
   else{f.state='nap';for(let i=0;i<40;i++){F.pos.x=hx;F.pos.z=hz;f.state='nap';VISTA.frames(1,1/60)}f.state='sleep'}
   if(b.lee){const P=M.stones.filter(q=>q.up>.5).map(q=>({q,d:Math.hypot(q.x-x,q.z-z)})).sort((a,b)=>b.d-a.d)[0],q=P.q;this.keep=[q.x+(x-q.x)/P.d*b.lee,q.z+(z-q.z)/P.d*b.lee];F.pos.x=this.keep[0];F.pos.z=this.keep[1]}
   this.a0=B.root.rotation.y;this.near=near;this.t=0}}});
if(import.meta.url===pathToFileURL(process.argv[1]).href){
const A=process.argv.slice(2),o={every:5,size:'1280x960',out:'.'};for(let i=0;i<A.length;i+=2)o[A[i].slice(2)]=A[i+1];mkdirSync(o.out,{recursive:true});const near=o.near?(o.near==='1'?[4.8,4.6,8.6]:o.near.split(',').map(Number)):null,only=o.only?.split(',');
const g=await open({page:'gpu-fight.html',query:'enemy=lady&bag=0',size:o.feet?'480x270':o.size,tier:o.feet?'Low':o.tier||'High',limit:88,cut:900,before:async p=>{if(o.over)await p.route('**/vista/**',q=>{const f=o.over+decodeURIComponent(new URL(q.request().url()).pathname);return existsSync(f)&&/\.(js|wgsl)$/.test(f)?q.fulfill({body:readFileSync(f),contentType:f.endsWith('js')?'text/javascript':'text/plain'}):q.continue()})}});
try{const {p}=g;await p.waitForFunction(()=>window.FIGHT?.ready&&window.ARMS,null,{timeout:40000});await setup(p);
 for(const [k,b] of Object.entries(S)){if(only&&!only.includes(k))continue;await p.evaluate(([b,n])=>L.begin(b,n),[b,near]);
  if(o.feet){const r=await p.evaluate(b=>{const F=FIGHT,B=F.him.body,J=B.b,V=()=>new VISTA.THREE.Vector3(),N=['foot','Chest','Head','hand_L','hand_R','Halo'],was={},vel={},out={all:0,slide:0,max:0,where:'',pops:[]};for(let i=0;i<b.secs*60;i++){L.fr();for(const n of N){const q=J[n].getWorldPosition(V()),w=was[n];if(w){const v=q.clone().sub(w).multiplyScalar(60),a=vel[n]?v.distanceTo(vel[n]):0;vel[n]=v;if(a>1.5)out.pops.push([+a.toFixed(1),n,L.t.toFixed(2),F.f.state].join(' '));if(n==='foot'&&q.y-F.f.y-B.at.foot.y<.015&&w.y-F.f.y-B.at.foot.y<.015&&!F.f.dead){const s=Math.hypot(v.x,v.z);out.all+=s/60;if(B.name!=='walk'){was[n]=q;continue}out.slide+=s/60;if(s>out.max){out.max=s;out.where=L.t.toFixed(2)+' ph'+B.ph.toFixed(2)}}}was[n]=q}}out.pops=out.pops.sort((a,b)=>parseFloat(b)-parseFloat(a)).slice(0,7);return out},b);console.log(k.padEnd(8),'standing foot slid',r.all.toFixed(2),'m, walking',r.slide.toFixed(2),'m, fastest',r.max.toFixed(2),'m/s at',r.where,'| torn m/s in a frame:',r.pops.join(' ; '));process.emit('director:test-active');continue}
  const n=Math.floor(b.secs*60/o.every);for(let i=0;i<n;i++){const s=await p.evaluate(async e=>{for(let i=0;i<e;i++)L.fr();await VISTA.g.d.queue.onSubmittedWorkDone();return L.t.toFixed(2)+'-'+FIGHT.f.state},+o.every);await p.screenshot({path:`${o.out}/${k}-${String(i).padStart(3,'0')}-${s}.jpg`,type:'jpeg',quality:88});if(i%5===0)process.emit('director:test-active')}console.log(k,n)}
 console.log('said',g.said.length,g.said.slice(0,2).join(' | ').slice(0,300))}catch(e){console.log('FAIL',String(e.message).slice(0,700))}finally{await g.end()}}
