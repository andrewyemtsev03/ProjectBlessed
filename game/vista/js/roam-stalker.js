// THE SURF STALKERS of a roaming place: 6.4 m of jaws, sail and tail, at home in the water. Their numbers and what each of them means to do: stalker-mind.js; how a pack hunts: roam-pack.js; what becomes of one: roam-beast.js; the animal: stalker.js; its voice: stalker-snd.js. Here is what lies between: which clip each word of the rules is, where the water stands, and what is theirs alone.
//   Body    one of them as the rules know it (place, play, pace, step, hide, size). It stands on the bed of the water and the clip carries it; the two places it can be struck at go with its chest and its hips, wherever the clip has them
//   Herd    all of them: the water, spray and sand, what runs off one that comes up, long bodies that give way to each other, how one is thrown, lies and goes under, the ice that breaks, Fate
// WATER. A place says how far the water's edge is (place.water, or its anchors: roam-places.js). How deep it is they take from place.depth(x,z), or place.sea (a height, or (x,z)=>height) over place.ground; place.swim(x,z), metres a swimmer can still go where the hero cannot follow, opens the deep to them. If there is only an edge and nothing else, a stand-in is laid out (stalker-pool.js).
//   A sea that can be stirred (gpu/shore-wake.js: own.sea.wake.drop) gets their splashes; else the stand-in's rings.
import {Sound,hears} from './stalker-snd.js';import {TABLE,Mind,LOW} from './stalker-mind.js';
const R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),hyp=Math.hypot,TAU=Math.PI*2;
const LINE=['Neck2','Neck','Spine3','Spine1','Hips','Tail2','Tail4','Tail6'],WIDE=[.18,.2,.34,.44,.42,.32,.24,.16];/* a body from its head to its tail, and how thick */
const LONG=[1.7,.8,-.2,-1.2,-2.3],ROOM=1.5;/* along its trunk, metres before and behind the middle, and how far apart two trunks keep */
const TRUNK=[[1.05,.50],[-1.05,.48]];/* where he cannot walk through it, besides the middle: how far along, how thick */
const ICE={hold:.07,next:.028,most:.155,sword:5.7,stop:[.085,.034]};/* struck dead in the ice: as the frozen dead (fight-dead.js) */

/* ---- one of them ---- */
class Body{
 constructor(r,herd){this.r=r;this.herd=herd;this.root=r.root;this.mesh=r.mesh;this.meshes=r.meshes;this.bend=r.bend;this.skins={stalker:[r.mesh.material]}/* fate-execute.js: what the pale fire eats */;this.q=null;this.word='';this.yaw=null;this.w=0;this.t=0;this.px=this.pz=0;this.v=0;this.vx=this.vz=0;this.kept=0;this.lag=[0,0];this.at={x:0,z:0,air:0};this.hit=[{x:0,y:0,z:0,h:1.5},{x:0,y:0,z:0,h:1.5}];this.drips=0;this.stirs=0;r.on((n,d)=>herd.hears(this,n,d))}
 set size(k){this.r.size=k}get size(){return this.r.size}
 get hunts(){return this.q?.pack?.mode==='hunt'}
 // the rules move it over the ground he walks on; it stands on the bed
 place(x,y,z,face){const q=this.q,p=this.at;this.face=face;p.x=x;p.z=z;p.air=q?y-q.y:0;p.y=this.herd.bed(x,z)??y;this.r.place(x,p.y+p.air,z,this.yaw??(this.yaw=face))}
 pace(){/* its feet see for themselves how fast it goes */}
 hide(on=true){this.r.hide(on)}
 frame(){return this}
 /* ---- the words of the rules ---- */
 play(w,o={}){const r=this.r,q=this.q,f=o.fade===0?{fade:0,from:o.from}:{};this.word=w;this.foot=false;
  if(w==='idle'||w==='watch'||w==='ready')r.play('stand',f);
  else if(w==='walk'||w==='run'||w==='circle')this.gait(w==='run'?9:0);
  else if(w==='rest')r.play('bask',f);
  else if(w==='alert'){/* heard of in deep water: it goes under. The next time it is told so it has come up where he is */if(q&&!q.surfaces&&this.hunts&&this.herd.deep(q.x,q.z)>LOW.needs){r.play('sink');this.sinks=true;q.mind?.downs(q)}else r.play(q?.surfaces?'rise':'notice');if(q)q.surfaces=false}
  else if(w==='hurt'||w==='step')r.play('shoved');
  else if(w==='fly')r.play('toppled');else if(w==='down'){if(r.clip!=='toppled')r.play('toppled')}
  else if(w==='up')r.play('get_up');
  else if(w==='die'){if(q?.fly){/* thrown: it goes over as it will lie, and what is left in it runs out on the ground (down_) */r.gone=true;r.play('toppled',{again:true,dead:true})}else if(r.clip==='toppled'){r.gone=true;r.play('die_down')}else r.play('die')}
  else r.play(w)}
 // the dead one has come down
 down_(){this.r.play('die_down')}
 // on foot, or swimming: how fast it really goes says which. It holds on to the one it has
 gait(v){const n=v>(this.runs?2.2:2.8);if(!this.foot||n!==this.runs&&this.t>this.kept){this.runs=n;this.r.play(n?'rush_sand':'walk',{keep:true});this.kept=this.t+.5}this.foot=true}
 /* ---- one moment ---- */
 step(dt){const r=this.r,q=this.q;if(!q){r.step(dt);return}const p=this.at,h=q.W.hero;this.t+=dt;/* the ground takes it as it lies: it would feel for the sand and stay on top */if(q.state==='dead'&&q.t>q.K.lies){r.root.position.y=p.y+p.air;r.still();return}
  if(dt>0){const dx=p.x-this.px,dz=p.z-this.pz,k=1-Math.exp(-dt*16);if(hyp(dx,dz)>2)this.vx=this.vz=0;else{this.vx+=(dx/dt-this.vx)*k;this.vz+=(dz/dt-this.vz)*k}this.v=hyp(this.vx,this.vz);/* shoved aside at once, so much weight takes a moment to get there */const G=this.lag,m=hyp(dx,dz),most=12*dt,e=Math.exp(-dt*9);G[0]*=e;G[1]*=e;if(m>most&&m<2&&q.lives&&q.state!=='fly'){const c=1-most/m;G[0]-=dx*c;G[1]-=dz*c}if(!q.lives||m>=2)G[0]=G[1]=0}this.px=p.x;this.pz=p.z;
  if(q.caught>0){if(r.clip!=='held')r.play('held');this.foot=false;dt=Math.min(.05,dt*4)/* the rules let it run at a quarter: a hand that holds a dead man */}
  else if(q.hiss>0){if(r.clip!=='hiss'&&!this.hissed){r.play('hiss');this.hissed=true;this.foot=false}}
  else{this.hissed=false;if(this.foot&&dt>0)this.gait(Math.max(this.v,this.word==='run'&&this.t<this.kept-.2?9:0));else if(q.state==='go'&&!this.foot&&/^(stand|float)$/.test(r.clip))this.gait(this.v)}
  r.dive=q.lives?q.dive||0:0;const near=hyp(h.x-p.x,h.z-p.z);if(q.lives&&(this.hunts||q.hiss>0||q.state==='alert'||q.role==='watch'&&q.sure>.25&&near<12))r.lookAt(h.x,h.y+1.2,h.z);else r.lookAt(null);
  this.turns(dt);r.place(p.x+this.lag[0],p.y+p.air,p.z+this.lag[1],this.yaw);r.step(dt);this.finds()}
 // the rules turn it at once; so long a body has to be brought round. Going round him it does not go like a crab: it swims where it goes, and only its neck stays on him
 turns(dt){const q=this.q;if(dt<=0)return;/* the rules turn one that is thrown to him at once; so much body goes on as it was, and only spins out */if(q.state==='fly'||q.state==='down'||q.state==='dead'||!q.lives){this.w*=Math.exp(-dt*(q.fly&&!q.fly.on?.6:4.5));this.yaw+=this.w*dt;return}let to=this.face;if(this.word==='circle'&&this.v>.4){const a=turn(Math.atan2(this.vx,this.vz),this.face),b=Math.abs(a);to+=cl(a*(b>2?cl((2.7-b)/.7):1),-1.4,1.4)*ss(.4,1.5,this.v)}const n=Math.ceil(dt/.02),h=dt/n,s=q.state==='strike'?13:7.5,most=q.state==='up'?2.6:5;for(let i=0;i<n;i++){this.w+=(turn(to,this.yaw)*s*s-1.9*s*this.w)*h;this.w=cl(this.w,-most,most);this.yaw+=this.w*h}}
 // where chest and hips are now, for whoever strikes at them
 finds(){const B=this.r.bones,k=this.size;for(const [i,n] of ['Spine3','Hips'].entries()){const e=B[n].matrixWorld.elements,t=this.hit[i],y=this.q.y;t.x=e[12];t.z=e[14];t.y=Math.max(y,e[13]-.75*k);t.h=Math.max(.45,e[13]+.45*k-t.y)}this.found=true}
}

/* ---- all of them ---- */
export class Herd{
 constructor(L,place,Pool){this.L=L;this.place=place;this.Pool=Pool;this.pool=null;this.beasts=[];this.packs=null;this.t=0;const s=place?.sea;this.sea=typeof s==='function'?s:typeof s==='number'?()=>s:null}
 frame(q){return q.b}
 body(i){return new Body(this.L[i],this)}
 enter(w,prime){this.w=w;for(const r of this.L){w.join(r.b);w.own?.known?.(r.root);prime(w,r.root)}/* what the fight throws up is sand here, no snow */if(w.own&&!w.own.soil)try{w.own.soil=true}catch{}
  if(this.Pool&&w.g&&w.own&&!w.own.water){this.pool=new this.Pool(w,w.ground(0,-6)??0);w.own.water=(e,t,room,tD)=>this.pool.draw(e,t,tD)}this.sands(w).catch(()=>{})}
 begin(F,host){this.F=F;this.host=host;for(const r of this.L){r.cam=F.rig?.cam||null;r.ground=(x,z)=>this.bed(x,z);r.water=(x,z)=>this.top(x,z)}return this}
 // where a place has sand lying on what one walks on (the drifts of the Court are .35 m high), they go and lie on what is seen, a little sunk in: one picture of it from above, once (as in roam-runner.js)
 async sands(w){const L=[],walk=new Set();for(const o of [].concat(w.place?.walk||[]))o.traverse(m=>walk.add(m));w.place?.root?.traverse(m=>{if(m.isMesh&&!walk.has(m)&&/^sand_|drift/i.test(m.name)){m.updateWorldMatrix(true,false);L.push(m)}});if(!L.length||!w.shadows?.heights)return;const N=1024,b=w.bounds,h=await w.shadows.heights(L,w.roofE,N),kx=N/(b.max.x-b.min.x),kz=N/(b.max.z-b.min.z);this.sand_=(x,z)=>{const u=cl((x-b.min.x)*kx-.5,0,N-1.01),v=cl((z-b.min.z)*kz-.5,0,N-1.01),i=u|0,j=v|0,f=u-i,g=v-j,a=h[j*N+i],c=h[j*N+i+1],d=h[(j+1)*N+i],e=h[(j+1)*N+i+1];return Math.min(a,c,d,e)<-900?-999:(a*(1-f)+c*f)*(1-g)+(d*(1-f)+e*f)*g}}
 floor(x,z){const y=(this.F?.arena||{y:this.w.ground}).y(x,z);if(!this.sand_||y===null||y===undefined)return y;const s=this.sand_(x,z)-.03;return s>y&&s<y+.6?s:y}
 /* ---- the water ---- */
 bed(x,z){const P=this.pool,S=this.place;if(P)return P.deep(x,z)>0?P.bed(x,z)+Math.max(0,(this.floor(x,z)??P.y0)-P.y0):this.floor(x,z);if(S?.ground&&(S.depth||this.sea)&&this.deep(x,z)>0)return S.ground(x,z);return this.floor(x,z)??S?.ground?.(x,z)}
 deep(x,z){const S=this.place;return this.pool?this.pool.deep(x,z):S?.depth?S.depth(x,z):this.sea&&S.ground?Math.max(0,this.sea(x,z)-S.ground(x,z)):0}
 top(x,z){if(this.pool)return this.pool.top(x,z);const d=this.deep(x,z);return d>.01?this.place.ground(x,z)+d:null}
 // something falls in, or goes through it
 ring(x,z,k,froth=.3){if(this.pool)this.pool.ring(x,z,k);else this.w?.own?.sea?.wake?.drop?.(x,z,.25+.5*k,.05+.08*k,froth)}
 // drops, and the finest of them as a breath of mist. They are what this renderer has for snow: small, pale, lit by what is there
 drops(x,y,z,n,{v=1,up=1.6,dx=0,dz=0,wide=.15,mist=0,T=.55,size=1}={}){const g=this.F.fx?.g;if(!g)return;const B=g.put?(...a)=>g.put(g.B,...a,0,R()):(X,Y,Z,a,b,c,t,s,k)=>g.bit(X,Y,Z,a,b,c,t,s,0,k),P=g.put?(...a)=>g.put(g.P,...a,0,R()):(...a)=>g.puff(...a);for(let i=R()+n;i>=1;i--){const a=R()*TAU,q=v*(.3+R());B(x+pn()*wide,y+R()*wide*.6,z+pn()*wide,Math.sin(a)*q+dx*(.4+.8*R()),up*(.35+.9*R()),Math.cos(a)*q+dz*(.4+.8*R()),T*(.6+.8*R()),(.0055+.0085*R()*R())*size,.6+.6*R())}for(let i=R()+mist;i>=1;i--){const a=R()*TAU;P(x+pn()*wide*1.4,y+.05,z+pn()*wide*1.4,Math.sin(a)*v*.5+dx*.4,up*.35*(.5+R()),Math.cos(a)*v*.5+dz*.4,.35+.35*R(),.12+.16*R(),.30)}}
 splash(x,z,k,dx=0,dz=0){const y=this.top(x,z);if(y===null)return false;this.ring(x,z,.5+.7*k,.5);this.drops(x,y+.03,z,46*k,{v:1.1+1.1*k,up:1.5+2.1*k,dx,dz,wide:.22+.25*k,mist:5*k});return true}

 /* ---- their ground, and where each of them lies on it ---- */
 meets(){this.packs=[];const S=this.place,W=this.host.land,M=this.mind=new Mind({water:W.water?(x,z)=>W.water(x,z):null,depth:(x,z)=>this.deep(x,z),swim:S?.swim?(x,z)=>S.swim(x,z):null,rides:(x,z)=>(this.top(x,z)??0)-.35});
  for(const p of this.host.packs){if(p.all[0]?.b?.herd!==this)continue;this.packs.push(p);p.W=M.world(p.W);for(const q of p.all){q.b.q=q;M.takes(q);const b=q.b;q.targets=q.targets.map((t,i)=>Object.defineProperties(Object.create(t),Object.fromEntries(['x','y','z','h'].map(k=>[k,{get:()=>b.found?b.hit[i][k]:t[k],enumerable:true}]))))}
   /* their ground lies at the edge. On the trial ground that is the middle of the sheet */const a=p.area;if(this.pool&&p===this.packs[0]&&M.wet(a.x,a.z)>2)Object.assign(a,this.pool.area);else[a.x,a.z]=M.seaward(a.x,a.z,1);
   p.settle=()=>M.settle(p);p.stay=20+15*R();p.settle();for(const q of p.live){q.x=q.seat[0];q.z=q.seat[1];q.y=q.W.y(q.x,q.z)??q.y;q.face=q.out;q.sat=true;q.b.yaw=null;q.pose(q.role)}}}
 // they are long, and the rules know only a round place in the middle of each: whose trunks come into one another give way to the side
 apart(L,dt){for(let i=0;i<L.length;i++){const a=L[i];if(a.lies||a.absent||a.iced||a.caught>0)continue;for(let j=0;j<i;j++){const b=L[j];if(b.lies||b.absent||b.iced||b.caught>0)continue;const dx=a.x-b.x,dz=a.z-b.z;if(dx*dx+dz*dz>30)continue;const as=Math.sin(a.b.yaw),ac=Math.cos(a.b.yaw),bs=Math.sin(b.b.yaw),bc=Math.cos(b.b.yaw);let m=ROOM,x=0,z=0;for(const p of LONG)for(const q of LONG){const u=dx+as*p-bs*q,v=dz+ac*p-bc*q,l=hyp(u,v);if(l<m){m=l;x=u;z=v}}if(m>=ROOM)continue;if(m<.02){x=ac;z=-as;m=1}else{x/=m;z/=m}const k=Math.min((ROOM-m)*8,6)*dt,fa=a.state==='strike'?0:b.state==='strike'?1:.5;this.shifts(a,x*k*fa,z*k*fa);this.shifts(b,-x*k*(1-fa),-z*k*(1-fa))}}}
 shifts(q,x,z){if(!x&&!z)return;const A=q.W,w={x:q.x,z:q.z},at={x:q.x+x,z:q.z+z};A.keep(at,q.K.r+.06,w);const y=A.y(at.x,at.z);if(y!==null&&Math.abs(y-q.y)<.5){q.x=at.x;q.z=at.z}}
 // he does not walk through a neck or a tail
 bars(q,dt){const h=q.W.hero;if(h.held||h.rolls||h.down||q.lies||q.state==='strike'&&q.now?.name==='surge'||Math.abs(h.y-q.y)>1.2)return;const s=Math.sin(q.b.yaw),c=Math.cos(q.b.yaw);for(const [a,r] of TRUNK){const x=h.x-q.x-s*a,z=h.z-q.z-c*a,l=hyp(x,z)||.01,o=r+.36-l;if(o>0)q.W.shove(x/l*Math.min(o,dt*3.5),z/l*Math.min(o,dt*3.5))}}

 /* ---- what is heard, and what water and sand show of it ---- */
 hears(b,n,d){const q=b.q;if(!q||!this.F)return;const far=hyp(d.x-this.F.pos.x,d.z-this.F.pos.z);if(far>30)return;const v=q.voice||this.voice,wet=(d.wet||0)>.06,at={id:q.id,x:d.x,z:d.z,wet},s=Math.sin(b.yaw),c=Math.cos(b.yaw),k=b.size,P=(f,o=0)=>[q.x+s*f*k+c*o,q.z+c*f*k-s*o],tail=()=>{const e=b.r.bones.Tail6?.matrixWorld.elements||b.r.bones.Tail4.matrixWorld.elements;return[e[12],e[14]]};
  if(n==='step'){const run=b.runs&&b.foot;v?.hear('steps',{...at,run});if(wet){this.ring(d.x,d.z,.25+.45*d.v);this.drops(d.x,(this.top(d.x,d.z)??d.y),d.z,3+8*d.v,{v:.5,up:1+d.v,dx:b.vx*.15,dz:b.vz*.15,wide:.1})}else{this.w?.trail?.press(d.x,d.z,.17,run?.8:.6);this.sand(d.x,d.y,d.z,-b.vx*.12,-b.vz*.12,.08+.16*d.v)}}
  else if(n==='under'){v?.hear('sinks',at);this.ring(...P(1),.8);this.ring(...P(-1),.7)}
  else if(n==='out'){v?.hear('rises',at);for(const f of [2.4,1.4,.3])this.splash(...P(f,pn()*.4),.75,s*.8,c*.8);b.pours=1}
  else if(n==='shakes'){const e=b.r.bones.Head.matrixWorld.elements;for(let i=0;i<2;i++)this.drops(e[12],e[13],e[14],34,{v:3.2,up:1.6,wide:.3,mist:2})}
  else if(n==='leaps'){for(const f of [.6,-.8])wet?this.splash(...P(f),1.1,s*3,c*3):this.sand(...((p)=>[p[0],d.y,p[1]])(P(f)),-s*2,-c*2,1)}
  else if(n==='belly'||n==='chin'){v?.hear('slides',at);for(const f of n==='chin'?[2.2]:[.9,-.3,-1.3]){const p=P(f);if(!wet||!this.splash(...p,.8,s,c)){this.sand(p[0],this.bed(...p)??d.y,p[1],s*.8,c*.8,.55);this.w?.trail?.press(p[0],p[1],.5,.7)}}}
  else if(n==='beat'){const p=tail();if(!wet||!this.splash(...p,.75))this.sand(p[0],this.bed(...p)??d.y,p[1],-s,-c,.5)}
  else if(n==='lash'){/* the tail throws whatever lies behind it: a fan */const o=b.r.pose.side*-1;for(const e of [-1,-.3,.4,1]){const p=P(-2.7-.4*(1-Math.abs(e)),e*1.7);if(!wet||!this.splash(...p,.7,c*o*2.6-s*1.2,-s*o*2.6-c*1.2))this.sand(p[0],this.bed(...p)??d.y,p[1],c*o*3-s*1.2,-s*o*3-c*1.2,.7)}}
  else if(n==='heaves'&&!wet)this.sand(q.x,d.y,q.z,0,0,.3)}
 // one that floats dead: the swell goes on under it, long after its own springs are at rest
 rocks(q,dt){const b=q.b,k=ss(1.4,3.2,q.t)*ss(.75,1.1,b.r.depth);if(k<=0)return;const t=q.t+q.n*1.7;b.r.rocks(this.w?.own?.sea?.level?0:k*(.035*Math.sin(t*1.25)+.022*Math.sin(t*.83+1)),k*(.045*Math.sin(t*1.02+.6)+.03*Math.sin(t*.61)))}
 // what floats rides the waves, living or dead: breast and hips each on the mean of the sea under them, and slowly, a ton and a half is no cork. Where the place does not know its waves (own.sea.level) nothing happens
 rides(b,dt){const S=this.w?.own?.sea,p=b.r.pose;if(!S?.level)return;const q=b.q,s=Math.sin(b.yaw)*b.size,c=Math.cos(b.yaw)*b.size;let f=0,h=0;if(b.r.depth>.5){const at=a=>{const x=q.x+s*a,z=q.z+c*a,y=this.top(x,z);return y===null||y===undefined?0:cl(S.level(x,z)-y,-.3,.3)},m=at(.3);f=(at(1.5)+m)/2;h=(at(-1)+m)/2}const k=1-Math.exp(-dt*3.4);p.rideF+=(f-p.rideF)*k;p.rideH+=(h-p.rideH)*k}
 // so much water still runs off it: from the sail, the belly, the jaws and the tail; and the wave of one that swims
 runs(b,dt){const q=b.q,r=b.r;if(!(dt>0)||q.iced||hyp(q.x-this.F.pos.x,q.z-this.F.pos.z)>26)return;if(r.pour>.04){b.drips+=dt*r.pour*260;const A=r.at,n=b.drips|0;b.drips-=n;for(let i=0;i<n;i++){const p=r.pose.part?R()<.72?A.belly:R()<.4?A.jaws:A.tail:R()<.42?A.sail:R()<.5?A.belly:R()<.6?A.jaws:A.tail,o=pn()*.8;this.drops(p[0]+Math.sin(b.yaw)*o,p[1]+(p===A.sail?.15:0),p[2]+Math.cos(b.yaw)*o,1,{v:.22,up:.05,wide:.12,T:.5,size:1.35})}if(R()<dt*7*r.pour)this.ring(q.x+pn(),q.z+pn(),.22)}
  /* it gathers itself for the surge: before its breast the sea swells up (gpu/shore-wake.js) */if(q.state==='strike'&&q.now?.name==='surge'&&q.t<q.now.wind&&r.depth>.12)this.w?.own?.sea?.wake?.swell?.(q.x,q.z,b.yaw,q.t/q.now.wind,dt);
  const v=b.v;if((b.stirs-=dt)<0&&q.lives&&r.depth>.12){b.stirs=.09+.5*Math.max(0,1-v/2.2);b.part=((b.part??0)+1)%3;const n=['Neck1','Hips','Tail4'][b.part],e=r.bones[n].matrixWorld.elements,y=this.top(e[12],e[14]);if(y!==null&&Math.abs(e[13]-y)<(q.under?1.2:.6)){this.ring(e[12],e[14],(.10+.10*Math.min(v,5.5))*(b.part===2?1:.75));if(v>2.4)this.drops(e[12],y,e[14],q.under?1.5:5,{v:.6,up:.9,dx:b.vx*.2,dz:b.vz*.2,wide:.25,T:.4})}}}
 // sand by the handful; it is gone within the second
 sand(x,y,z,dx,dz,k){const A=this.w?.weather,g=this.F.fx?.g;if(A?.puff&&A.grain){for(let i=R()+7*k;i>=1;i--){const a=R()*TAU;A.puff(x+Math.sin(a)*.2,y+.05,z+Math.cos(a)*.2,Math.sin(a)*(.5+R())*k+dx*.35,.12+.3*R(),Math.cos(a)*(.5+R())*k+dz*.35,.09+.13*R(),.35+.45*R(),.30)}for(let i=R()+52*k;i>=1;i--){const a=R()*TAU,v=.4+1.9*R()*k;A.grain(x+pn()*.14,y+.03,z+pn()*.14,Math.sin(a)*v+dx*(.3+.8*R()),(.5+R()*2)*(.5+.7*k),Math.cos(a)*v+dz*(.3+.8*R()),.004+.005*R(),.4+.4*R())}}
  else if(g){for(let i=R()+4*k;i>=1;i--)g.puff(x+pn()*.2,y+.05,z+pn()*.2,dx*.3+pn()*.6*k,.25+R()*.4,dz*.3+pn()*.6*k,.4+.3*R(),.12+.13*R(),.22);for(let i=R()+18*k;i>=1;i--)g.bit(x+pn()*.15,y+.03,z+pn()*.15,dx*(.3+.8*R())+pn()*.8,.5+2*R()*k,dz*(.3+.8*R())+pn()*.8,.3+.3*R(),.005+.004*R(),0,1)}}
 // steel in flesh: dark, little, and gone at once
 bleeds(p,way,k){const g=this.F.fx?.g;if(!g||!p||this.F.fx.hits/* gpu/hit-fx.js */)return;for(let i=0;i<20*k;i++){const v=1+4*R();g.bit(p[0]+pn()*.08,p[1]+pn()*.10,p[2]+pn()*.08,way[0]*v+pn()*1.2,.3+2.2*R(),way[1]*v+pn()*1.2,.25+.3*R(),.005+.007*R(),2.6,1)}}
 told(n,q,e,v){const b=q?.b;if(n==='steps')return;/* it went under: that is heard as such, and the hiss comes with the rise */if(n==='alert'&&b?.sinks){b.sinks=false;return}
  if(n==='gives_up')for(const o of q.pack.live)this.mind?.calls_off(o);
  if(n==='struck'&&e.b){const P=e.b.push,w=P?.way||e.b.way||[0,1];if(!e.iced&&!q.iced)this.bleeds(e.p||e.b.p,w,e.dies?1.2:.7);const m=P?.metres||0;if(!q.iced||e.dies){if(e.dies)b.r.dies(w[0],w[1],e.b.burnt?0:cl(.35+m*.35,.35,1.5));else b.r.hit(w[0],w[1],cl(.35+m*.35,.35,1.4))}if(P?.kind==='thrown')b.w=(R()<.5?-1:1)*Math.min(2.4,.5+.22*m)*(.6+.6*R())}
  if(n==='lands'){if(!q.lives)b.down_();const k=cl((e.v||3)/5,.5,1.3),s=Math.sin(b.yaw),c=Math.cos(b.yaw);for(const f of [1.1,-.2,-1.4]){const x=q.x+s*f,z=q.z+c*f;if(!this.splash(x,z,k)){this.sand(x,this.bed(x,z)??q.y,z,0,0,.9*k);this.w?.trail?.press(x,z,.6,.8)}}}
  hears(n,q,e,v)}

 /* ---- how one dies (as in roam-runner.js) ---- */
 ends(q,b){const F=this.F;if(q.broke&&!F.frost?.holds(q.id)){/* Fate has it: nothing is left (fate-execute.js) */q.go('dead');q.done=true;q.b.hide();return}
  if(F.frost?.holds(q.id))return this.shatters(q,b);
  if(b.push?.v&&b.push.metres>.5&&!b.burnt)q.throws(b.push);else q.go('dead');q.act('die',{fade:.08})}
 // struck dead in the ice it goes to pieces with it: a moment cracked, then nothing is left. gpu/frost-bind.js shows them, frost-sound.js is heard
 shatters(q,b){const F=this.F,P=b.push,n=this.beasts.filter(o=>o.broke&&o.broke.t<=.02).length,w=P?.way||b.way||[0,1],v=P?.v||[w[0]*4,1,w[1]*4],hard=cl(((P?.metres||ICE.sword)/ICE.sword)**1.5,.6,2.4);q.go('dead');q.broke={v:[...v],at:b.p?[...b.p]:[q.x,q.y+.9*q.size,q.z],t:0,hard,hold:Math.min(ICE.most,ICE.hold+ICE.next*n),n,ice:true};F.stop=Math.max(F.stop,ICE.stop[0]+ICE.stop[1]*Math.min(hard,1.8));const l=hyp(v[0],v[2])||1;if(!n)F.fx?.jolt?.(v[0]/l,v[2]/l,6+5*hard);F.note('broke',{id:q.id})}
 bursts(q,raw){const b=q.broke,c=this.F.fx?.cam;if((b.t+=raw)<b.hold)return;q.done=true;q.b.hide();if(c){c.shake=Math.min(1.05,Math.max(c.shake,.48+.14*b.hard)+.08);c.fv-=4+3*b.hard}this.F.note('gone',{id:q.id,metres:0,ice:true})}

 // and no head goes through another's body: the neck gives way to the side and up over it. Looks only: nobody is moved, and one that strikes is left alone
 clears(L,dt){for(const a of L){if(!a.lives||a.absent||a.iced||a.caught>0||!a.b?.r)continue;const N=a.b.r.bones,n=N.Neck.matrixWorld.elements,h=N.Head.matrixWorld.elements;let y=0,p=0;
   for(const b of L){if(b===a||b.absent||b.done||b.broke||!b.b?.r)continue;const dx=a.x-b.x,dz=a.z-b.z;if(dx*dx+dz*dz>64)continue;const B=b.b.r.bones;
    for(let s=0;s<3;s++){/* skull, snout, its tip */const k=1+s*.62,X=n[12]+(h[12]-n[12])*k,Y=n[13]+(h[13]-n[13])*k,Z=n[14]+(h[14]-n[14])*k;let e=B.Head.matrixWorld.elements;
     for(let i=0;i<LINE.length;i++){const f=B[LINE[i]].matrixWorld.elements,ux=f[12]-e[12],uz=f[14]-e[14],t=cl(((X-e[12])*ux+(Z-e[14])*uz)/(ux*ux+uz*uz+1e-6),0,1),x=X-e[12]-ux*t,z=Z-e[14]-uz*t,l=Math.sqrt(x*x+z*z),r=WIDE[i],v=Y-e[13]-(f[13]-e[13])*t;e=f;const o=r+.34-l;if(o<=0||v>r+.26||v<-r-.3)continue;const w=o*(1-cl((v-r)/.26,0,1)),c=(x*Math.cos(a.b.yaw)-z*Math.sin(a.b.yaw))/(l+.05);y+=c*w*2.6;if(v>-.12)p+=w*(1.35-Math.abs(c)*.6)*2.2}}}
   a.b.r.pose.avoids(cl(y,-4,4),Math.min(p,3.2),dt)}}
 step(dt,raw,beasts){this.t+=dt;this.beasts=beasts;const A=globalThis.ARMS,F=this.F;if(!this.packs)this.meets();this.pool?.step(dt);if(dt>0){this.apart(beasts.filter(q=>q.lives),dt);this.clears(beasts,dt)}
  for(const q of beasts){if(q.lives){if(q.iced){if(F.frost?.holds(q.id))q.cold_=true}else if(q.cold_){q.cold_=false;q.b.r.thaws()}/* whom Fate has is held by the rules, and yet it feels the blow: its body twists away, and there it stays */const f=q.iced&&A?.fate?.held?.get(q.id);if(f&&!F.frost?.holds(q.id)){if(!q.doom){q.doom=.18;q.b.r.play('shoved')}if(q.doom>0&&raw>0){q.doom-=raw;q.b.step(raw)}}else q.doom=0;if(dt>0&&!q.absent){this.bars(q,dt);this.runs(q.b,dt);if(!q.iced)this.rides(q.b,dt)}continue}
   if(q.broke?.ice){this.bursts(q,raw);continue}if(q.done)continue;/* on the ground it stays there: it slides, and the slope does not lift it */if(q.fly?.on)q.fly.up=0;const was=q.state;q.lain(dt);if(was==='fly'&&q.state==='dead')q.t=0;if(dt>0){this.rides(q.b,dt);if(q.state==='dead')this.rocks(q,dt)}}
  this.voice?.calm(beasts,dt)}
}

export default {...TABLE,
 async load({ctx,place,n}){const own=place.water||place.depth||place.sea!==undefined,[{create},{prime},pool]=await Promise.all([import('./stalker.js'),import('./fight-fx.js'),own?null:import('./stalker-pool.js')]),L=await Promise.all(Array.from({length:n},(_,i)=>create({assets:ctx.assets,seed:i*7+3}))),H=new Herd(L,place,pool?.Pool);
  return{root:L[0].root,Sound,enter:w=>H.enter(w,prime),begin:(F,host)=>H.begin(F,host),body:i=>H.body(i),frame:q=>q.b,step:(dt,raw,b)=>H.step(dt,raw,b),herd:H}},
 own:{...TABLE.own,hears:(n,q,e,v)=>q?.b?.herd?q.b.herd.told(n,q,e,v):undefined,dies:(q,b)=>q.b.herd.ends(q,b)}};
