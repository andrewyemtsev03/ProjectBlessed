// THREE MOVES OUT OF MOVEMENT, for the longsword in his right hand. A trial: only with ?moves=1, and without it nothing here is even loaded (fight-arms.js, last line).
//   sprint cut     the sword's click while he sprints: one long flat cut at full speed. It carries him through, and he sprints on out of it
//   roll cut       the click in a roll: he comes up out of it into a rising cut, the way he rolled; from the cut on the keys steer him
//   turning cut    the click while he walks away from where he aims: he goes once round on his way, and the blade meets everybody about him
// Every other click is what it always was. The strike itself stays one of weapons.js, so all its rules hold (who is met, crits, how far they fly: hit-force.js); here it only gets other numbers, another clip, and its own way over the ground. His legs are the stride's (sword-footwork.js), as under every cut he walks through.
// The clips are made by tools/vista/hero/moves (keys.mjs, make.mjs) and come from assets/hero/moves.json. hero.glb and hero.json know nothing of them.
import * as THREE from 'three';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),TAU=Math.PI*2,UP=new THREE.Vector3(0,1,0),V=(x,y,z)=>new THREE.Vector3(x,y,z);
/* ---- the numbers to try. damage: least and most (the plain cut has 31 to 42). weight: how hard it lands on camera and ear. stop: how long time stands still for the first one met, seconds. speed: metres a second.
   trail: how the way of the blade stays in the air. life: seconds; broad: how much of the blade is seen in it, 0..1 (gpu/wgsl/edge.wgsl: steel in the light of the lamps, as ever); with: how much of his own way it goes along with him
   sound: the fight's own whooshes under it, [seconds after the first, how deep or high, how loud] */
export const TRY={
 sprint_cut:{damage:[42,56],weight:1.2,stop:.05,speed:7.5,fade:.15,/* from this part of his sprint on it is one */from:.55,/* how sharply the keys bend his way until the blow is through: radians a second */bends:2.4,comes:9,trail:{life:.21,broad:.9,with:0,/* so long before the cut is over it lets go of the air */ends:.05},sound:[[0,.80,1.25],[.07,1.12,.45]],/* he may lean this far out of his way toward whom he aims at */lean:.6},
 roll_cut:{damage:[38,50],weight:1.1,stop:.08,speed:5.6,fade:.08,comes:9,trail:{life:.32,broad:1,with:.45},sound:[[0,.90,1.15],[.05,.70,.6]],lean:.4},
 turning_cut:{damage:[28,38],weight:1,stop:.045,speed:4.6,/* so much of it he loses in the middle */sets:.6,fade:.08,trail:{life:.44,broad:.85,with:1},sound:[[0,.86,1],[.13,.78,1.05],[.26,.92,.8]],/* so far must his way be from his aim: radians */away:2.05}};
const FULL=7.5;
// the way round: gathers in the first part of it, is even, and dies out in the last
const round=u=>{const a=.24,b=.30,v=1/(1-a/2-b/2);u=cl(u);return u<a?v*u*u/(2*a):u<1-b?v*(u-a/2):1-v*(1-u)*(1-u)/(2*b)};
// puts the clips among his others
export function learn(hero,json){const g=hero.b.hand_r,s=hero.slot.get(g),keep=hero.keep();hero.pose('attack',.3,1);const q=(s?s.q:g.quaternion).toArray(),p=(s?.p||g.position).toArray();hero.moved.forEach((m,i)=>{m.q.copy(keep.q[i]);m.p?.copy(keep.p[i])});hero.hip.copy(keep.h);
 for(const [n,c] of Object.entries(json.clips)){const T=Object.entries(c.rot).filter(([b])=>hero.slot.has(hero.b[b])).map(([b,v])=>({b:hero.b[b],n:b,rot:true,v:Float32Array.from(v)}));T.push({b:hero.b.Hips,n:'Hips',rot:false,v:Float32Array.from(c.hip)});if(s){const all=a=>Float32Array.from({length:c.F*a.length},(_,i)=>a[i%a.length]);T.push({b:g,n:'hand_r',rot:true,v:all(q)});if(s.p)T.push({b:g,n:'hand_r',rot:false,v:all(p)})}
  hero.film[n]={T,F:c.F,len:c.len};hero.data.clips[n]={seconds:c.len,frames:c.F,loop:false,torch:1,events:[{t:c.hit,name:'strike_hits'}],timing:{wind:c.wind,hit:c.hit,cut:c.cut,dodge:c.dodge,move:c.move,chain:c.again,end:c.len},hand:'r',weapon:'longsword',flow_from:c.flow,again_from:c.again};hero.clips.push(n)}}
export async function moves(F,A){const json=await fetch(new URL('../assets/hero/moves.json',import.meta.url)).then(r=>r.json()),L=F.rule,H=A.hands;learn(F.hero,json);
 const heading=()=>Math.atan2(F.want[0],F.want[1]),goes=()=>!!F.want&&Math.hypot(...F.want)>.05;
 // which of them this click is, or none
 const which=s=>{if(s.weapon!=='longsword'||s.hand!=='r'||s.two||s.pair||s.how==='riposte'||F.hero.giant||F.tow)return null;if(F.state==='dodge')return'roll_cut';if(!goes()||F.state!=='free'&&F.state!=='slash')return null;const aim=!F.input.seen&&!F.auto?F.face:Math.atan2(F.aim.x-F.pos.x,F.aim.z-F.pos.z);if(Math.abs(diff(heading(),aim))>TRY.turning_cut.away)return'turning_cut';return F.state==='free'&&((F.quick||1)-1)/(FULL/L.SPEED-1)>TRY.sprint_cut.from&&F.sprints?'sprint_cut':null};
 const begin=A.begin.bind(A);A.begin=s=>{const n=which(s);if(!n)return begin(s);const c=json.clips[n],t=TRY[n],way=n==='roll_cut'?Math.atan2(...F.dd):heading(),from=F.face,had=F.quick;
  Object.assign(s,{move:c.move,step:0,wind:c.wind,hit:c.hit,cut:c.cut,dodge:c.dodge,flow:c.flow,again:c.again,end:c.len,far:.3,rate:1,from:0,clip:n,known:true,dir:c.dir??1,fade:t.fade,damage:t.damage,weight:t.weight,stop:t.stop,reach:c.reach,arc:1.5,advance:null,walk:true,steered:true,own:n});
  /* the next one comes back from the side where this one ends */H.r.next=c.dir===-1?0:1;H.r.mem=c.again+.3;begin(s);F.quick=had;/* no step slower in between: first() puts it back */L.SPEED=Math.max(L.SPEED,t.speed);const lean=t.lean===undefined?0:cl(diff(F.turn,way),-t.lean,t.lean);F.turn=way+lean;F.lunge=0;
  s.go={way:[Math.sin(way),Math.cos(way)],from,/* round to his left, at least half a turn and a bit, and he looks where he goes when it is over */turn:n==='turning_cut'?(diff(way-.9*Math.PI,from)%TAU+TAU)%TAU+.9*Math.PI:0}};
 const mine=()=>F.state==='slash'&&F.sw.own&&F.sw.own===F.sw.clip?F.sw:null;
 const may=F.walkable.bind(F);F.walkable=(w=F.sw)=>w?.own?!F.hero.giant:may(w);
 const go=F.hero1.bind(F);F.hero1=(dt,ix,iz)=>{const was=mine();if(!was)return first(dt,ix,iz);after(was,dt,ix,iz)};
 // a strike may begin inside of this step (weapons-fight.js: wrap); from its second step on it is ours
 const first=(dt,ix,iz)=>{const q=F.quick,speed=L.SPEED;try{go(dt,ix,iz)}finally{L.SPEED=speed}if(mine())F.quick=q};
 const after=(s,dt,ix,iz)=>{const t=F.st,n=s.own,T=TRY[n],G=s.go,held=Math.hypot(ix,iz)>.05,speed=L.SPEED,quick=F.quick;let v=T.speed;
  /* the way he had carries him through the blow; then the keys have him */
  if(n==='sprint_cut'){if(t<s.cut){/* so fast he comes round only in an arc */const a=Math.atan2(...G.way),b=held?a+cl(diff(Math.atan2(ix,iz),a),-T.bends*dt,T.bends*dt):a;[ix,iz]=G.way=[Math.sin(b),Math.cos(b)]}}
  else if(n==='roll_cut'){const k=held?ss(.04,.24,t):0,x=G.way[0],z=G.way[1];if(held||t<s.cut){const l=held?Math.hypot(ix,iz):1;ix=x*(1-k)+(held?ix/l:0)*k;iz=z*(1-k)+(held?iz/l:0)*k;const m=Math.hypot(ix,iz);if(m>1e-3){ix/=m;iz/=m}if(m<.2){ix*=m/.2;iz*=m/.2}}v=speed+(T.speed-speed)*(1-ss(.16,.40,t))}
  else{if(held)G.last=[ix,iz];else if(t<s.cut){[ix,iz]=G.last||G.way;v*=.75}/* he sets himself against it, goes round in short steps, and is off again: whoever comes behind him has to be within the blade as it comes there */v*=1-T.sets*ss(.03,.13,t)*(1-ss(.36,.56,t))}
  L.SPEED=v;try{go(dt,ix,iz)}finally{L.SPEED=speed}
  if(F.state==='slash'&&F.sw===s){if(G.turn){const [a,b]=s.spin||=json.clips[n].spin;F.face=G.from+G.turn*round((F.st-a)/(b-a));F.turn=F.face}
/* the blow is through: his chest comes round to where the keys send him */else if(held&&F.st>s.cut-.05)F.turn=F.face+=cl(diff(Math.atan2(ix,iz),F.face),-T.comes*dt,T.comes*dt)}
  /* out of the sprint cut the sprint goes on as if it had never stopped */else if(n==='sprint_cut'&&F.state==='free')F.quick=quick>1?quick:FULL/speed;
  if(F.state!=='slash'||F.sw!==s){/* the blade is far from where he carries it: it takes its time */if(F.state==='free'&&F.hero.out)F.hero.out.fade=Math.max(F.hero.out.fade,.30)}
  if(F.sw===s&&F.state==='slash')F.quick=n==='sprint_cut'?FULL/speed:1};
 /* his legs go round with him as long as it is this cut that turns him, whatever broke in since */const pose=F.pose.bind(F);F.pose=(dt,t)=>{const s=mine(),[a,b]=s?.go?.turn&&json.clips[s.own].spin||[9,9];F.hero.under.whirl=F.st>a&&F.st<b?1:0;pose(dt,t);if(s&&s===mine()&&dt>0)stirs(s,dt)};
 /* the hero follows his blade between two pictures, but knows nothing of how far the fight has turned him in between. Here that is much: each stretch of it is turned back by as much as he had not turned yet, or the way of the blade in the air would have a corner in every picture, and so would whom it meets */
 const h=F.hero,body=h.body0;let face=F.face;h.body0=function(...a){flies(a[0]);const r=body.apply(this,a),W=h.sweep,n=W.length,d=h.under.whirl||mine()?diff(F.face,face):0;face=F.face;drift();if(d&&n>1){const now=h.p,x=now.x,z=now.z,vx=F.pos.x-F.pos1.x,vz=F.pos.z-F.pos1.z;for(let i=0;i<n-1;i++){const k=1-(i+1)/n,at=V(x-vx*k,0,z-vz*k),q=W[i];for(const o of [q,q.l,q.r])for(const p of [o.base,o.tip])p.sub(at).applyAxisAngle(UP,-d*k).add(at)}}return r};
 /* ---- what is seen and heard of it ---- */
 // the way of the blade in the air. The fight's own strip (fight-show.js: Blade) with its own steps and clock; only longer and broader. Whoever strikes next has it as it was
 /* it goes along with him as long as he cuts; then it stays in the air where it is */const along=s=>s&&s===mine()?(TRY[s.own]?.trail.with||0)*(1-ss(s.cut-.06,s.cut,F.st)):0;
 const fx=F.fx,E=fx.edge,add=E.add;E.add=(b,t,k,T)=>{const s=mine(),l=s&&TRY[s.own].trail;if(l){E.arc=[0,l.broad,0];E.life=l.life;E.own=s;/* so much of this picture's way he still had before him then */const u=along(s)*(1-Math.min(1,++E.i_/(h.sweep.length||1))),X=(F.pos.x-F.pos1.x)*u,Z=(F.pos.z-F.pos1.z)*u;b=[b[0]+X,b[1],b[2]+Z];t=[t[0]+X,t[1],t[2]+Z];if(l.ends)k*=1-ss(s.cut-l.ends,s.cut,F.st);/* every second of the hero's steps does: the strip is drawn through them */if(!(E.n_=!E.n_)){E.h.unshift({b,t,k,T:T-A.held});if(E.h.length>150)E.h.pop()}return}
  if(E.own){if(E.on&&E.h.length&&F.state!=='slash'){/* it dies out by itself */E.h.unshift({b,t,k:0,T:T-A.held});return}E.own=E.arc=null;E.life=0;E.h.length=0}add(b,t,k,T)};
 const drift=()=>{E.i_=0;const l=along(E.own);if(!l||!E.h.length)return;const x=(F.pos.x-F.pos1.x)*l,z=(F.pos.z-F.pos1.z)*l;if(x*x+z*z<1)for(const q of E.h)for(const p of [q.b,q.t]){p[0]+=x;p[2]+=z}};
 // snow, grit or dust off the ground at x,z: which way, how high, how much of it. The place says itself what lies there (fx.g)
 const R=Math.random,pn=()=>R()*2-1,g=fx.g,often=n=>(n|0)+(R()<n%1?1:0);
 const throws=(x,z,vx,vz,up,bits,puffs,wide=.10,size=1)=>{const y=F.arena.y(x,z);if(y===null)return;for(let i=often(bits);i>0;i--){const k=.35+R()*.9;g.bit(x+pn()*wide,y+.03,z+pn()*wide,vx*k+pn()*.7,up*(.35+R()*.8),vz*k+pn()*.7,.35+R()*.55,(.0042+R()*.0045)*size,0,1.2)}for(let i=often(puffs);i>0;i--){const k=.3+R()*.6;g.puff(x+pn()*wide,y+.08,z+pn()*wide,vx*k+pn()*.35,.25+R()*.3*up,vz*k+pn()*.35,.45+R()*.45,(.12+R()*.15)*size,.40)}};
 const stirs=(s,dt)=>{const t=F.st,n=s.own,p=F.pos,W=h.sweep,c=dt*60,G=s.go,[wx,wz]=G.way;if(!W?.length)return;const T=W[W.length-1].tip,P=s.point||T.clone(),u=(T.x-P.x)/dt,v=(T.z-P.z)/dt,l=Math.hypot(u,v),ground=F.arena.y(T.x,T.z),high=ground===null?9:T.y-ground;s.point=T.clone();
  if(n==='sprint_cut'){/* its point drags through the snow behind him, then the wind of the cut tears it up in the same arc, thrown on ahead */
   if(t>.08&&t<s.wind+.02&&high<.75){throws(T.x,T.z,wx*2.6,wz*2.6,2.6,14*c,1.3*c,.07);world().press?.(T.x,T.z,.10,.7)}
   else if(t>=s.wind&&t<s.cut+.04)for(let i=1;i<=4;i++){const k=i/4,f=.75+.2*R();throws(p.x+(P.x+(T.x-P.x)*k-p.x)*f,p.z+(P.z+(T.z-P.z)*k-p.z)*f,u/(l||1)*2.4+wx*2.4,v/(l||1)*2.4+wz*2.4,2.4,7*c,.8*c,.12)}
   if(t>=s.hit&&!s.trod){s.trod=true;for(let i=0;i<26;i++){const a=pn()*1.1;throws(p.x+wx*.3,p.z+wz*.3,(wx*Math.cos(a)-wz*Math.sin(a))*3.4,(wz*Math.cos(a)+wx*Math.sin(a))*3.4,2.2,3,.35,.16)}}}
  else if(n==='roll_cut'){/* he drives himself off the ground: it bursts away from his feet, and what the blade had under it goes up with it */
   if(t>=s.wind-.02&&!s.trod){s.trod=true;for(let i=0;i<44;i++){const a=i/44*TAU+pn()*.1,q=2.2+R()*2.6;throws(p.x+Math.sin(a)*.25,p.z+Math.cos(a)*.25,Math.sin(a)*q,Math.cos(a)*q,2.5,5,.55,.08,1.15)}world().press?.(p.x,p.z,.42,.8);fx.cam.shake=Math.max(fx.cam.shake,.25)}
   if(t>.05&&t<s.hit+.075&&high<1.5)for(let i=1;i<=3;i++){const k=i/3,q=t>s.wind-.02?1:.35;throws(P.x+(T.x-P.x)*k,P.z+(T.z-P.z)*k,u*.10+wx*1.2,v*.10+wz*1.2,1.6+4.2*q,9*c*q,.8*c*q,.09)}}
  else{const [a,b]=s.spin||json.clips[n].spin,q=ss(a-.02,a+.08,t)*(1-ss(b-.06,b+.05,t));if(q>0){/* round to his left: that way it flies off from under the foot he turns on, and from under the blade */
    for(let i=0;i<5;i++){const e=R()*TAU,x=Math.sin(e),z=Math.cos(e),d=.18+R()*.3;throws(p.x+x*d,p.z+z*d,x*2.6+z*1.9,z*2.6-x*1.9,2.0,4.5*c*q,.42*c*q,.06)}
    if(l>2)for(let i=1;i<=3;i++){const k=i/3,f=.80+.18*R(),x=p.x+(P.x+(T.x-P.x)*k-p.x)*f,z=p.z+(P.z+(T.z-P.z)*k-p.z)*f,m=Math.hypot(x-p.x,z-p.z)||1;throws(x,z,u/l*2.2+(x-p.x)/m*1.8,v/l*2.2+(z-p.z)/m*1.8,1.7,5*c*q,.55*c*q,.10)}
    world().press?.(p.x+Math.sin(F.face)*.18,p.z+Math.cos(F.face)*.18,.13,.45)}}
  };
 const world=()=>F.V.world.trail||{};
 // his cloak: what goes round goes outward. The sheet is cloth.js's own, it only gets the pull that this clip's hips do not give it by themselves; and out of the sprint and the roll the air of the blow takes it back or up
 const flies=dt=>{const s=mine(),C=h.cape;if(!s||!C?.on||!C.v3||!(dt>0))return;const t=F.st,n=s.own,X=h.p.x,Z=h.p.z,[wx,wz]=s.go.way,{p,v3,C:cols,R:rows,pin}=C;let q=0;if(n==='turning_cut'){const [a,b]=json.clips[n].spin;q=ss(a,a+.12,t)*(1-ss(b-.02,b+.12,t))}else if(n==='sprint_cut')q=ss(.02,.12,t)*(1-ss(s.cut,s.cut+.15,t));else q=ss(s.wind-.02,s.hit,t)*(1-ss(s.cut-.04,s.cut+.06,t));if(q<=0)return;
  for(let r=pin;r<rows;r++){const k=q*(r/(rows-1))*Math.min(dt,.033);for(let c=0;c<cols;c++){const o=(r*cols+c)*3;if(n==='turning_cut'){const x=p[o]-X,z=p[o+2]-Z,m=Math.hypot(x,z)||1;v3[o]+=x/m*95*k;v3[o+1]+=42*k;v3[o+2]+=z/m*95*k}else if(n==='sprint_cut'){v3[o]-=wx*34*k;v3[o+1]+=20*k;v3[o+2]-=wz*34*k}else{v3[o]-=wx*20*k;v3[o+1]+=70*k;v3[o+2]-=wz*20*k}}}};
 const whoosh=F.snd.swing;F.snd.swing=d=>{const s=mine(),l=s&&TRY[s.own].sound;if(!l)return whoosh.call(F.snd,d);l.forEach(([wait,r,g],i)=>F.snd.play('swing',{pick:(d>0?0:3)+(i+(R()*3|0))%3,wait,r,g,w:.06}))};
 F.moves={TRY,json,which};return F.moves}
