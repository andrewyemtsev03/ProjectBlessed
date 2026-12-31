// The Broken Wheel at the shrine and the pack in the red court, in their own fights, stepped by hand, so that every run shows the same moment. From the game's camera, or from near by with --near 1 (not the game's camera, on purpose).
//   node tools/vista/wheel/look.mjs --out dir [--who wheel|pack] [--only roll,rush,..] [--near 1 | --near "x,y,z" (from where: to his left, up, ahead)] [--every 5: a picture every so many frames] [--size 1280x960] [--tier High] [--over dir: files there, vista/.., are used instead of these]
//   --torn 1: no pictures, but how sharply hub, head and chest are torn about from one picture to the next, how his turning about each axis jumps, in metres (or radians) a second. The pictures the fight itself holds still at a blow are left out
import {open} from '../gpu/lib.mjs';import {mkdirSync,existsSync,readFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';
// him: where he stands and looks, at: where the hero stands, go: what he does first, secs, hp his health, cool: so long he only hunts, blows [second,damage], kill when the last blow falls, step: when the hero steps out of the way and where to
export const S={wheel:{
 wake:{at:[1.2,.6],secs:4.2,sleep:1,cool:9},
 roll:{him:[-5,-2.6,1.2],at:[.4,.2],secs:5.5,cool:9},
 fury:{him:[-5,-2.6,1.2],at:[.4,.2],secs:4,cool:9,hp:400},
 rush:{him:[-6,-3.1,1.1],at:[1.3,.7],go:'wind',secs:3.4},
 miss:{him:[-6,-3.1,1.1],at:[.4,.3],go:'wind',step:[.95,-1.2,1.1],secs:8.4},
 wall:{him:[-1,-.6,-2.05],at:[-6.3,-3.4],go:'wind',step:[.7,-3.4,-.2],secs:4},
 hits:{him:[-5,-2.6,1.2],at:[.4,.2],secs:3,cool:9,blows:[[.4,36],[.95,36],[1.6,60],[2.2,36]]},
 lying:{him:[-1,-.5,1.1],at:[-.3,1.2],go:'fall',secs:5.4,blows:[[1.6,36],[2.2,36],[2.9,60]]},
 die:{him:[-1,-.5,1.1],at:[-.3,1.2],go:'fall',secs:7.5,kill:1.7},
 dieup:{him:[-5,-2.6,1.2],at:[-1,-.4],secs:6.5,cool:9,kill:.9}},
 pack:{
 wake:{at:[1,2.5],secs:4,sleep:1,q:2},
 circle:{at:[1,-1.5],secs:5,cool:9,q:0},
 rush:{at:[1,0],secs:3.2,go:'wind',q:0,from:[-4.6,-2.4]},
 miss:{at:[1,-1],secs:5.2,go:'wind',q:0,from:[-4.6,-3.4],step:[.95,1.8,1.2]},
 wall:{at:[4.8,-1.5],secs:5.2,go:'wind',q:0,from:[-1.2,-2.4],step:[.95,4.2,1.2]},
 pair:{at:[1,-1.5],secs:3,go:'pair',q:0,from:[-4.4,-2.4]},
 ram:{at:[2.2,-2.4],secs:4,go:'wind',q:0,from:[-3.4,-2.8],step:[.95,1.2,.4],mate:[4.6,-2]},
 feint:{at:[1,-1],secs:2,go:'feint',q:0,from:[-3.6,-2.6]},
 hits:{at:[1,-1.4],secs:3.2,q:0,cool:9,from:[-.6,-2],blows:[[.3,30,.33],[1.1,30,.33],[1.9,30,.33]]},
 thrown:{at:[1,-1.4],secs:5.6,q:0,cool:9,from:[-.4,-2.1],blows:[[.3,60,1,7]]},
 die:{at:[1,-1.4],secs:4,q:0,cool:9,from:[-.4,-2.1],kill:.3},
 last:{at:[1,-1.4],secs:8,q:0,cool:9,from:[-.4,-2.1],kill:.3,last:1}}};
export const setup=(p,who)=>p.evaluate(who=>{VISTA.hold();const F=FIGHT,M=F.him,P=who==='pack',V=()=>new VISTA.THREE.Vector3();window.L={
  // everything of whom we look at
  get w(){return P?this.q.b:M.body},blow(dmg,k=1,far,kill){const d=[F.pos.x,F.pos.z];if(P){const q=this.q;let x=q.x-d[0],z=q.z-d[1];const l=Math.hypot(x,z)||1;x/=l;z/=l;const s=kill?.8:far?.5:.2;q.hurt({dmg:kill?q.hp+1:dmg,crit:false,way:[x,z],weight:k,p:[q.x-x*.2,q.y+.7,q.z-z*.2],strike:{dir:1,weapon:'longsword'},...(far||kill?{push:{kind:'thrown',way:[x,z],metres:far||6,rise:.3,share:s,v:9}}:{push:{kind:'step',way:[x,z],metres:.4}})})}else{const f=F.f,x=f.x-d[0],z=f.z-d[1],l=Math.hypot(x,z)||1;F.sw={...F.sw,dir:1};if(kill)f.hp=1;M.cut(V().set(f.x-x/l*.5,f.y+f.mid,f.z-z/l*.5),[x/l,0,z/l],false,1);M.hurt(dmg,x/l,z/l)}},
  fr(){const b=this.s,f=F.f;this.t+=1/60;F.hp=100;if(b.cool){if(P){M.next=9;M.crossing=9}else f.cool=9}if(b.step&&this.t>=b.step[0]&&!this.done.step){this.done.step=1;this.keep=[b.step[1],b.step[2]]}if(this.keep&&['free'].includes(F.state)&&!F.fallen){const e=.12;F.pos.x+=(this.keep[0]-F.pos.x)*e;F.pos.z+=(this.keep[1]-F.pos.z)*e}
   (b.blows||[]).forEach(([t,d,k,far],i)=>{if(!this.done[i]&&this.t>=t){this.done[i]=1;this.blow(d,k,far)}});if(b.kill&&!this.done.k&&this.t>=b.kill){this.done.k=1;this.blow(40,1,0,true)}
   if(this.near){const n=this.near,A=Math.sin(this.a0),C=Math.cos(this.a0),r=this.w.root.position,k=P?1:1.7,q=V().set(P?this.q.x:f.x,r.y,P?this.q.z:f.z);this.c??=q.clone();this.c.lerp(q,.15);const c=this.c;VISTA.rig.view({pos:[c.x+(C*n[0]+A*n[2])*k,c.y+n[1]*k,c.z+(-A*n[0]+C*n[2])*k],target:[c.x,c.y+.6*k,c.z],fov:36})}VISTA.frames(1,1/60)},
  begin(s,near){this.s=s;this.near=null;this.c=null;this.t=0;this.done={};VISTA.rig.mode='game';F.told.met=1;this.keep=s.at;const [hx,hz]=s.at,o=s.from||(s.him?s.him:null)||[0,-3];F.reset([hx,hz,Math.atan2(o[0]-hx,o[1]-hz)]);F.auto=()=>[0,0];F.hud.left=0;
   if(P){const A=M.all;this.q=A[s.q||0];if(!s.sleep){M.wake();M.t=3;A.forEach((q,i)=>{q.bed=false;q.late=0;const a=i*1.7+2.2,x=1+Math.sin(a)*4.6,z=-2+Math.cos(a)*3.6;let c=M.free(x,z,0)?[x,z]:q.home;if(q===this.q&&s.from)c=s.from;if(s.mate&&i===1)c=s.mate;q.b.root.position.set(c[0],M.arena.y(...c)??0,c[1]);q.b.fell=false;q.b.tilt=0;q.b.root.rotation.y=Math.atan2(hx-c[0],hz-c[1])+(q===this.q&&s.go?0:1.5);q.b.play('circle');q.v=4;q.cool=9;q.at=q.b.stance();if(s.last&&q!==this.q){q.dead=true;q.hp=0;q.died=0;q.b.setGone(1)}});M.next=9;M.crossing=9;for(let i=0;i<(s.go?1:30);i++){F.pos.x=hx;F.pos.z=hz;if(!s.go&&s.from)this.q.b.root.position.set(s.from[0],M.arena.y(...s.from)??0,s.from[1]);VISTA.frames(1,1/60)}
     if(s.go==='wind'||s.go==='pair'){const m=A[1];this.q.b.root.rotation.y=Math.atan2(hx-this.q.b.root.position.x,hz-this.q.b.root.position.z);if(s.go==='pair'){m.b.root.position.set(5.4,M.arena.y(5.4,-3)??0,-3);M.commit(this.q,m);M.commit(m,this.q)}else M.commit(this.q)}else if(s.go)this.q.b.play(s.go)}else for(let i=0;i<30;i++)VISTA.frames(1,1/60)}
   else{const f=F.f;if(s.hp){f.hp=s.hp;if(s.hp<450)f.fury=F.foe.fury=true}if(!s.sleep){Object.assign(f,{cx:s.him[0],cz:s.him[1],face:s.him[2],cool:9,sp:s.go?1:4});f.y=M.arena.y(f.cx,f.cz)??f.y;M.go('hunt');M.act('roll');for(let i=0;i<(s.go==='wind'?2:20);i++){f.cx=s.him[0];f.cz=s.him[1];f.face=s.him[2];F.pos.x=hx;F.pos.z=hz;VISTA.frames(1,1/60)}f.cx=s.him[0];f.cz=s.him[1];if(s.go==='wind'){M.go('wind');M.act('wind');f.hitYou=f.past=f.met=false}else if(s.go==='fall'){f.sp=6;M.topple()}else f.cool=s.cool||0}else for(let i=0;i<20;i++)VISTA.frames(1,1/60)}
   this.a0=P?this.w.root.rotation.y:F.f.face;this.near=near;this.t=0},
  // one number for each thing that could be torn: metres a second, radians a second
  now(){const w=this.w,m=w.rim.matrixWorld,q=new VISTA.THREE.Quaternion().setFromRotationMatrix(VISTA.THREE.Matrix4.prototype.isPrototypeOf(m)?new VISTA.THREE.Matrix4().extractRotation(m):m),ax=V().set(1,0,0).applyQuaternion(q);return{hub:V().setFromMatrixPosition(m),head:w.sockets.head.getWorldPosition(V()),chest:w.sockets.chest.getWorldPosition(V()),ax,q}}}},who);
if(import.meta.url===pathToFileURL(process.argv[1]).href){
const A=process.argv.slice(2),o={every:5,size:'1280x960',out:'.',who:'wheel'};for(let i=0;i<A.length;i+=2)o[A[i].slice(2)]=A[i+1];mkdirSync(o.out,{recursive:true});const near=o.near?(o.near==='1'?[2.2,1.7,3.6]:o.near.split(',').map(Number)):null,only=o.only?.split(',');
const g=await open({page:'gpu-fight.html',query:`enemy=${o.who}&bag=0`,size:o.torn?'480x270':o.size,tier:o.torn?'Low':o.tier||'High',limit:88,cut:900,before:async p=>{if(o.over)await p.route('**/vista/**',q=>{const f=o.over+decodeURIComponent(new URL(q.request().url()).pathname);return existsSync(f)&&/\.(js|wgsl)$/.test(f)?q.fulfill({body:readFileSync(f),contentType:f.endsWith('js')?'text/javascript':'text/plain'}):q.continue()})}});
try{const {p}=g;await p.waitForFunction(()=>window.FIGHT?.ready&&window.ARMS,null,{timeout:40000});await setup(p,o.who);
 for(const [k,b] of Object.entries(S[o.who])){if(only&&!only.includes(k))continue;await p.evaluate(([b,n])=>L.begin(b,n),[b,near]);
  if(o.torn){const r=await p.evaluate(b=>{let a=null,va=null;const out=[],F=FIGHT;let slip=0;for(let i=0;i<b.secs*60;i++){const k0=L.w.clock;L.fr();/* the pause of a blow is no jerk: everything by his own time */const T=L.w.clock-k0;if(T<.004)continue;const n=L.now(),w=L.w;if(a){const v={};for(const k of ['hub','head','chest'])v[k]=n[k].clone().sub(a[k]).multiplyScalar(1/T);v.ax=n.ax.clone().sub(a.ax).multiplyScalar(1/T);if(va)for(const k in v){const j=v[k].distanceTo(va[k]);if(j>(k==='ax'?1.2:1.2))out.push([+j.toFixed(1),k==='ax'?'tilt/turn':k,L.t.toFixed(2),w.state].join(' '))}va=v}a=n}return out.sort((a,b)=>parseFloat(b)-parseFloat(a)).slice(0,9)},b);console.log(k.padEnd(7),r.join(' ; '));process.emit('director:test-active');continue}
  const n=Math.floor(b.secs*60/o.every);for(let i=0;i<n;i++){const s=await p.evaluate(async e=>{for(let i=0;i<e;i++)L.fr();await VISTA.g.d.queue.onSubmittedWorkDone();return L.t.toFixed(2)+'-'+L.w.state},+o.every);await p.screenshot({path:`${o.out}/${k}-${String(i).padStart(3,'0')}-${s}.jpg`,type:'jpeg',quality:88});if(i%5===0)process.emit('director:test-active')}console.log(k,n)}
 console.log('said',g.said.length,g.said.slice(0,2).join(' | ').slice(0,300))}catch(e){console.log('FAIL',String(e.message).slice(0,900))}finally{await g.end()}}
