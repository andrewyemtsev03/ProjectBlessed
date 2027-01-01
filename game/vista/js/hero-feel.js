// THE WEIGHT OF A BLOW. What his body does under a stroke beyond its clip: he draws back over his hips, throws them into it, takes the shock when it meets somebody, is carried on by the blade when it is through (farther if it met nobody) and comes to rest again. Never twice quite the same.
//   Nothing of the rules is in here: until the cut is over the fist that strikes stays where the clip has it, to a hair, however the body goes under it (pin). So the blade meets whom it met before, when it did. Only after the cut it goes along with him.
//   Everything is a spring, in the time of the player (F.raw): while a blow holds time still, he goes on giving under it. A spring never jumps, so a roll, a wound or the next blow may come at any moment; then it dies out within a tenth of a second.
//   hero-combo.js sets it up; hero.js calls hero.body once a step, after his legs and his hips and before his boots are brought to the ground: so his knees take what his hips do.
// ?feel=0 leaves all of it away
import * as THREE from 'three';
const V=()=>new THREE.Vector3(),Qn=()=>new THREE.Quaternion(),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
/* ---- the numbers to try ---- radians and metres. turn: with the stroke, lean: forward, sink: down, push: his hips forward, off: the other arm against the stroke, over: the striking one on beyond its cut */
export const FEEL={
 load:{turn:-.27,lean:-.10,sink:.06,push:-.07,off:-.35},// drawn back, until the strike sets out
 drive:{turn:.22,lean:.27,sink:.115,push:.10,off:.55},// into it, until the cut is over
 after:{turn:.30,lean:.20,sink:.08,push:.07,off:.45,over:.32},// carried on by it
 miss:{turn:.40,lean:.26,sink:.10,push:.10,off:.62,over:.50},// and by nothing held up
 lead:.035,// so much sooner than the clip his hips go: they drive the blow, s
 w:{drive:34,after:17,rest:11.5,gone:30},soft:.62,// how quick and how springy
 hit:{turn:-2.6,lean:1.5,sink:.75,jar:.030,beats:12,dies:.045},// the shock: speeds given to him, and how the blade shudders in what it has met
 crit:1.3,kill:1.45,big:1.25,// by whom he met and how
 of:{sword:{k:1,w:1},/* by type of weapon: how much of it, how much quicker. stab: how much more of lean and push a blow gets that turns him little */dagger:{k:.85,w:1.55,lead:.012,stab:.5},torch:{k:1,w:1.12,stab:.35},gun:{k:.6,w:1.4,stab:0}},
 special:.5,// so much of it under a move that has a body of its own
 lift:{from:3,full:12,high:.11},// a boot that a move of its own puts elsewhere is lifted there, not dragged: from so many metres a second on, and how high at most
 lands:.9,// he comes down on both boots: metres a second into his knees
 vary:.22,tilt:.07};
const KEYS=['turn','lean','sink','push','off','over','tilt'],UP=new THREE.Vector3(0,1,0),A=V(),B=V(),q=Qn(),SPINE=[['Hips',.16],['Spine',.26],['Spine1',.30],['Spine2',.28]];
let seed=7;const R=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32,pn=()=>R()*2-1;/* its own dice: those of the rules fall as they did */
// mine(s): is it a blow of these; way(s): which way it turns his chest, -1..1, + to his left; own(s): has it a body of its own
export function feels(F,A_,{mine,way,own,kind}){const hero=F.hero,x={},v={};for(const k of KEYS)x[k]=v[k]=0;let cur=null,pin=0,both=0,since=9,hard=0,hand='r',sg=0,vary=null,landed=false;
 const S={x,v,get pin(){return pin},get now(){return cur},FEEL};
 A_.on((k,b)=>{if(k!=='hit'||!cur||b?.strike!==cur)return;const g=A_.find?.(b.target),k_=(own(cur)?FEEL.special:1)*Math.min(1.5,.7+.3*(b.weight||1))*(b.crit?FEEL.crit:1)*(g&&g.hp<=0?FEEL.kill:1)*((g?.r||0)>.8?FEEL.big:1)*(cur.struck?.size>1?.35:1),H=FEEL.hit;v.turn+=H.turn*sg*k_;v.lean+=H.lean*k_;v.sink+=H.sink*k_;if(k_>hard*Math.exp(-since/H.dies)){hard=k_;since=0}});
 const goal=(s,t)=>{const E=FEEL,l=of.lead??E.lead;if(t<s.wind-l)return[E.load,E.w.drive];if(t<s.cut)return[E.drive,E.w.drive];const e=s.struck?.size?E.after:E.miss,k=1-ss(s.cut+.05,Math.max(s.flow||0,s.cut+.16)+.12,t);return[e,E.w.after,k]};let of=FEEL.of.sword;
 const step=dt=>{const s=F.state==='slash'&&mine(F.sw)&&hero.act?.name===F.sw.clip&&!hero.giant?F.sw:null;if(s!==cur){cur=s;if(s){sg=way(s);hand=s.hand;of=FEEL.of[kind(s)]||FEEL.of.sword;landed=false;vary={k:1+pn()*FEEL.vary,l:1+pn()*FEEL.vary,o:1+pn()*FEEL.vary,t:pn()*FEEL.tilt}}}
  since+=dt;let g=null,w=F.state==='free'?FEEL.w.rest:FEEL.w.gone,m=0;const t=F.st;if(s){const [e,w1,k0=1]=goal(s,t),w_=w1*of.w,k=k0*of.k,o=own(s),air=s.air&&t>s.air[0]-.03&&t<s.air[1];g=e;w=w_;m=air?0:k*(o?FEEL.special:1);if(s.air&&!landed&&t>=s.air[1]){landed=true;v.sink+=FEEL.lands}}
  const T=k=>!g?0:k==='turn'?g.turn*sg*m*vary.k:k==='off'||k==='over'?own(s)?0:(g[k]||0)*sg*m*vary.o:k==='tilt'?vary.t*m:g[k]*m*vary.l*(k==='lean'||k==='push'?1+(of.stab||0)*(1-Math.abs(sg)):1),n=Math.max(1,Math.ceil(dt/.004)),h=dt/n,z=F.state==='slash'||F.state==='free'?FEEL.soft:1;
  for(const k of KEYS){const to=T(k);for(let i=0;i<n;i++){v[k]+=((to-x[k])*w*w-2*z*w*v[k])*h;x[k]+=v[k]*h}}
  x.sink=cl(x.sink,-.03,.16);const p=s&&t<s.cut?1:0;pin+=(p-pin)*(1-Math.exp(-dt*(p?40:16)));both+=((s&&own(s)?1:0)-both)*(1-Math.exp(-dt*24))};
 const hold=(h,f)=>{const n=h==='r'?'Right':'Left',b=hero.b,S=b[n+'Arm'],E=b[n+'ForeArm'],H=b[n+'Hand'],now=A.setFromMatrixPosition(H.matrixWorld),t=now.clone().lerp(f.p,f.k),r=H.getWorldQuaternion(Qn()).slerp(f.q,f.k);hero.leg({hip:S,knee:E,ankle:H},t);H.parent.getWorldQuaternion(q).invert().multiply(r);H.quaternion.copy(q);H.updateWorldMatrix(false,true)};
 /* where the clip has his boots before his hips go: legs that hang from the clip (a move of its own) stay there, and his knees take it */const kept=hero.feet.map(()=>V()),ankles=k=>hero.feet.forEach((f,i)=>{A.setFromMatrixPosition(f.ankle.matrixWorld);k?kept[i].copy(A):kept[i].sub(A)});
 const lay=()=>{const b=hero.b,Y=hero.yaw;let n=0;for(const k of kept)k.set(0,0,0);for(const k of KEYS)n+=Math.abs(x[k]);const jar=since<.3?-sg*FEEL.hit.jar*hard*Math.exp(-since/FEEL.hit.dies)*Math.sin(since*FEEL.hit.beats*2*Math.PI):0;if(n<.002&&Math.abs(jar)<1e-4)return;
  const holds=['r','l'].map(h=>{const H=b[(h==='r'?'Right':'Left')+'Hand'],k=h===hand?pin:pin*both;return k>.002?{h,k,p:V().setFromMatrixPosition(H.matrixWorld),q:H.getWorldQuaternion(Qn())}:null}),head=b.Head.getWorldQuaternion(Qn());
  // his hips: down, and forward or back over his boots
  ankles(true);const H=b.Hips;/* on a stair one boot has him low already */H.position.y-=x.sink*(1-ss(.06,.22,-(hero.low||0)));H.position.z+=x.push;H.updateWorldMatrix(false,true);
  const side=B.set(Math.cos(Y),0,-Math.sin(Y)).clone(),fore=B.set(Math.sin(Y),0,Math.cos(Y)).clone();for(const [m,k] of SPINE)hero.rot(b[m],Qn().setFromAxisAngle(side,x.lean*k).multiply(q.setFromAxisAngle(fore,x.tilt*k)).multiply(q.setFromAxisAngle(UP,x.turn*(m==='Hips'?.4:.2))));
  /* his eyes stay on whom he means */b.Head.parent.getWorldQuaternion(q).invert().multiply(head);b.Head.quaternion.slerp(q,.7);b.Head.updateWorldMatrix(false,true);
  if(Math.abs(x.off)>.002){const o=hand==='r'?'Left':'Right',a=hand==='r'?1:-1;/* the other arm goes against the stroke, and out from his side */hero.rot(b[o+'Arm'],Qn().setFromAxisAngle(UP,-x.off*.8).multiply(q.setFromAxisAngle(fore,a*Math.abs(x.off)*.45)))}
  {const k=x.over*(1-pin);if(Math.abs(k)>.002)hero.rot(b[(hand==='r'?'Right':'Left')+'Arm'],Qn().setFromAxisAngle(UP,k))}
  /* leans he farther away than that arm is long, he goes along with the fist */for(const f of holds)if(f){const n=f.h==='r'?'Right':'Left',a=V().setFromMatrixPosition(b[n+'Arm'].matrixWorld),e=B.setFromMatrixPosition(b[n+'ForeArm'].matrixWorld),l=a.distanceTo(e)+e.distanceTo(A.setFromMatrixPosition(b[n+'Hand'].matrixWorld)),d=a.distanceTo(f.p),m=(d-l*.985)*f.k;if(m>0){H.position.add(A.copy(f.p).sub(a).multiplyScalar(m/d).applyAxisAngle(UP,-Y));H.updateWorldMatrix(false,true)}}
  for(const f of holds)if(f)hold(f.h,f);
  ankles(false);
  /* and the blade shudders in what it has met */if(jar)for(const n of ['Spine1','Spine2'])hero.rot(b[n],q.setFromAxisAngle(UP,jar*.5).clone())};
 const body=hero.body;hero.body=function(dt,...a){const r=body.call(this,dt,...a);if(!(hero.taken?.on)){lay()}return r};
 const boots=hero.feet.map(()=>({at:V(),seen:false,up:0})),leg=hero.leg;hero.leg=function(f,t,o){const i=hero.feet.indexOf(f);if(i>=0){t.addScaledVector(kept[i],1-(o||0));const B_=boots[i],on=cur&&own(cur)&&!(cur.air&&F.st>=cur.air[0]&&F.st<cur.air[1]),dt=Math.max(hero.dt||0,1e-4),L=FEEL.lift,v=B_.seen&&hero.dt>.004?Math.hypot(t.x-B_.at.x,t.z-B_.at.z)/dt:0,want=on?cl((v-L.from)/(L.full-L.from))*L.high:0;if(hero.dt>.004){B_.up+=(want-B_.up)*(1-Math.exp(-dt*(want>B_.up?90:22)));B_.at.copy(t);B_.seen=true}if(B_.up>.002)t.y+=B_.up}return leg.call(this,f,t,o)};
 /* a boot that lets go for a breath as his hips go over it and is down again where it was: that is no second step */const foot=hero.foot,trod=hero.feet.map(()=>({t:-9,x:0,z:0}));let clock=0;hero.foot=function(f,world,run,soft,at){const o=trod[hero.feet.indexOf(f)],p=at||f.lock;if(o&&p){if(clock-o.t<.16&&Math.hypot(p.x-o.x,p.z-o.z)<.15)return;/* set down softly as a move of its own begins: he may be off again at once */if(soft&&cur&&own(cur)&&F.st<.2&&!f.waits){f.waits={world,run,p:p.clone()};return}f.waits=null;o.t=clock;o.x=p.x;o.z=p.z}return foot.call(this,f,world,run,soft,at)};
 const body0=hero.body0;hero.body0=function(dt,...a){if(dt>0){clock+=dt;for(const f of hero.feet){const w=f.waits;if(!w)continue;if(!f.down||Math.hypot(f.lock.x-w.p.x,f.lock.z-w.p.z)>.15)f.waits=null;else if(!cur||F.st>=.2){hero.foot(f,w.world,w.run,true,w.p);f.waits=null}}step(F.stop>0?F.raw||dt:dt)};return body0.call(this,dt,...a)};
 const again=F.reset.bind(F);F.reset=s=>{for(const k of KEYS)x[k]=v[k]=0;for(const f of hero.feet)f.waits=null;pin=both=0;cur=null;since=9;again(s)};
 return S}
