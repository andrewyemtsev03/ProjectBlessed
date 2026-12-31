// THE GREAT ONES OF THE LOST SHORE: what the Tyrant (tyrant-rules.js) and the Club-tail (clubtail-rules.js) have in common. Plain numbers without a renderer: fight-great.js puts them into the fight, tools/vista/roam/great.mjs plays them in Node. The design: design/shore/DINOSAURS.md, sections 6 and 7; every number there is the owner's to change.
//  A move of a table:  {wind, lock, out, rest}  seconds: the whole tell; how much of its end the place no longer changes in; the blow; how long it stands open after it
//    shape 'sector'  r,R metres from its middle, half radians to either side of `at` (radians from straight ahead, + to its left). sweep: the blow runs across from one end to the other, `wide` radians of it hurt at once
//    shape 'spot'    r metres round a place on the ground, at the end of the blow
//    shape 'lane'    len metres from its middle to where its nose ends, half its width; its nose is `nose` metres ahead of it, and it runs the rest
//    shape 'none'    hurts nobody
//    ring {R,v,dmg}  a ring of sand that runs out from the spot, metres, m/s, damage: one rolls through it
//  states  sleep wake hunt | wind strike rest (f.move says which move) | dazed kneel sag stagger seized home warn die
//  size: how big its body is against the one the tables were written for. Every metre of a table grows with it (METRES), no second does
// Metres, seconds, radians; face as everywhere: atan2(x,z). + is its left.
const TAU=Math.PI*2,hyp=Math.hypot;
export const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const METRES=new Set(['r','R','len','nose','near','to','from','stand','ahead','side','h','up','under','step','walk','reach']);
// a table for a body k times as large. `half` is metres in a lane and radians in a sector
export function grown(q,k=1){if(Array.isArray(q))return q.map(v=>grown(v,k));if(!q||typeof q!=='object')return q;const o={};for(const n in q){const v=q[n],m=METRES.has(n)||n==='half'&&q.shape==='lane';o[n]=typeof v==='number'?m?v*k:v:grown(v,k)}return o}
export const PAD=.2/* half of the hero in it is a hit */;
/* q.parts: several pieces about one middle */export const inside=(q,X,Z)=>{if(q.parts)return q.parts.some(p=>inside({...q,parts:null,...p},X,Z));const x=X-q.x,z=Z-q.z,d=hyp(x,z);if(q.kind==='spot')return d<=q.R+PAD;if(q.kind==='lane'){const s=Math.sin(q.face),c=Math.cos(q.face),u=x*s+z*c;return Math.abs(x*c-z*s)<=q.half+PAD&&u<=q.R+PAD&&u>=q.r-PAD}
 const o=turn(Math.atan2(x,z),q.face),pad=PAD/Math.max(d,.5);return d<=q.R+PAD&&d>=q.r-PAD&&(q.b-q.a>=TAU-.01||o>=q.a-pad&&o<=q.b+pad)};
export class Great{
 // H, the fight: hero() {x,y,z,vx,vz,dodge (seconds in a roll that saves him, else -1),out}, y(x,z) height or null, stands(x,z,r), rock(x,z) does something stand there (not: the ground ends), keep(p,r,was), route(x,z,X,Z), wound(x,z,{dmg,big,as,by,guard}) true if it took, tell(what,data), rnd(), and if others strike there as well fits(sec), says(sec): the one clock of the place (roam-attack.js: Turns)
 constructor(H,table,size=1,home=[0,0,0]){this.H=H;this.size=size;this.W=grown(table,size);this.home=home;this.f={};this.reset()}
 reset(){const [x,z,face]=this.home;Object.assign(this.f,{x,z,y:this.H.y(x,z)??0,face,hp:this.W.hp,state:'sleep',st:0,move:'',dead:false,r:this.W.r,cool:0,firm:0,vx:0,vz:0,kx:0,kz:0,to:null,pt:0});this.clear()}
 clear(){this.off();this.rings=[];this.last='';this.times=0;this.w=0;this.blows=0;this.pause=0;this.greed=0;this.mire=0;this.len=1;this.side=1;this.then=[];this.extra=0;this.homing=false;this.look=null;this.pulled=null;this.n=0}
 // what is under way: hit {kind,x,z,face,a,b,r,R,half,lead,p,locked}: the ground its blow will cover, for the marks and for whoever draws it
 off(){this.hit=null;this.A=null;this.touched=this.passed=false}
 go(s,d){const f=this.f;f.state=s;f.st=0;f.to=null;this.H.tell('state',{s,move:f.move,...d})}
 at(q){const f=this.f,s=Math.sin(f.face),c=Math.cos(f.face),a=q.ahead||0,b=q.side||0;return[f.x+s*a+c*b,f.z+c*a-s*b]}
 // how the hero stands to it: d metres, off radians from straight ahead (+ to its left), back radians from straight behind
 see(h=this.H.hero()){const f=this.f,dx=h.x-f.x,dz=h.z-f.z,to=Math.atan2(dx,dz),off=turn(to,f.face);return{d:hyp(dx,dz),to,off,back:turn(off,Math.PI)}}
 get asleep(){return this.f.state==='sleep'}
 get moves(){return this.W.moves}
 get low(){return this.f.hp<=this.W.hp*this.W.half}
 get soft(){return['rest','dazed','kneel','sag','stagger','seized'].includes(this.f.state)}
 // the parts nobody walks through: [x,z,r]
 bumps(){return this.W.bumps.map(b=>[...this.at(b),b.r])}

 /* ---- being hit ---- */
 // where a blow finds it now: [{id,x,y,z,r,h,takes,open}], from zones_() of each
 zones(){const f=this.f;if(f.dead)return[];return this.zones_(this.see()).map(q=>{const [x,z]=q.x===undefined?this.at(q):[q.x,q.z];return{id:q.id,x,z,y:f.y,r:q.r,h:q.h,takes:q.takes,open:q.open??this.soft}})}
 hurt(dmg,{cold=false,quiet=false}={}){const f=this.f;if(f.dead)return;f.hp-=dmg;if(f.hp<=0){f.hp=0;return this.dies()}if(cold||quiet)return;const s=this.see();if(f.state==='sleep'||f.state==='warn')return this.rouse('struck');if(f.state==='home')this.homing=false;this.struck(s);if(f.state==='rest'&&++this.greed>=this.W.greed&&!this.A?.stays){this.greed=0;this.over();f.cool=0}}
 struck(){}
 burn(dmg){const f=this.f;if(f.dead||this.asleep)return;f.hp=Math.max(1,f.hp-dmg)}
 rouse(why){if(this.f.dead)return;this.H.tell('wake',{why});if(this.W.wake){this.go('wake')}else{this.go('hunt');this.f.cool=.4}}
 dies(){const f=this.f;f.dead=true;this.off();this.rings=[];this.then=[];f.vx=f.vz=0;f.move='';this.go('die');this.H.tell('dies')}
 // off its feet for a while; what it was about to do is off
 falls(s,sec){const f=this.f;if(f.dead)return false;this.off();this.then=[];this.blows=0;this.len=sec;f.move='';this.go(s,{sec});return true}
 // the ground was struck away under it: it reels, and is not thrown
 shaken(k){if(this.f.state==='strike'&&this.A?.shape==='lane')return;if(this.asleep||this.f.state==='warn')this.H.tell('wake',{why:'shaken'});this.falls('stagger',.8+.8*k)}
 parried(sec){this.falls('stagger',Math.max(1.1,sec||0))}
 thaws(){const f=this.f;if(f.dead)return;f.vx=f.vz=0;if(!['sleep','warn','home','hunt'].includes(f.state)){this.off();this.then=[];this.go('hunt')}f.cool=Math.max(f.cool,.6)}
 seized(to,k){const f=this.f;if(f.dead||f.state==='strike'&&this.A?.shape==='lane'||f.state==='roar')return false;if(f.state!=='seized'){this.falls('seized',9);this.pulled={x:f.x,z:f.z}}Object.assign(this.pulled,{X:to.x,Z:to.z,k,left:.12});return true}

 /* ---- one moment ---- */
 step(dt){const f=this.f,H=this.H,W=this.W,h=H.hero(),s=this.see(h),was={x:f.x,z:f.z};f.st+=dt;f.cool=Math.max(0,f.cool-dt);f.firm=Math.max(0,f.firm-dt);this.mire=Math.max(0,this.mire-dt);if(this.pause>0&&(this.pause-=dt)<=0)this.blows=0;this.spreads(dt,h);if(f.dead)return;this.senses?.(dt,h,s);
  let face=null,rate=null,walk=null;const S=f.state,A=this.A;
  if(S==='sleep'){if(W.wakes&&!h.out&&s.d<W.wakes)this.rouse('near')}
  else if(S==='wake'){face=s.to;if(f.st>=W.wake){this.go('hunt');f.cool=.3}}
  else if(S==='warn'){if(this.look)face=Math.atan2(this.look[0]-f.x,this.look[1]-f.z)+Math.PI/* its tail toward him */}
  else if(S==='home'){if(!this.homing){this.go('hunt');f.cool=.5}else{const [x,z,a]=this.home,r=hyp(x-f.x,z-f.z);if(r>.6){walk=[x,z]}else{face=a;if(Math.abs(turn(a,f.face))<.1)this.arrived=true}}}
  else if(S==='hunt'){if(this.homing){this.go('home')}else if(!h.out){face=s.to;if(s.d>W.near)walk=[h.x,h.z];if(this.mire<=0)this.decide(h,s,dt)}}
  else if(S==='wind'){const T=this.T,locked=f.st>=T-A.lock;if(!locked){this.aims(A,h,s);const o=A.shape==='none'?null:this.faces(A,s);if(o!==null){face=o}}this.hit=this.shape(A,h,s,locked);if(this.hit){this.hit.p=cl(f.st/T);this.hit.locked=locked}if(f.st>=T)this.strikes(h)}
  else if(S==='strike'){this.blow(dt,h,s);if(f.state==='strike'&&f.st>=this.out)this.ends(h)}
  else if(S==='rest'){if(f.st>=this.len)this.over()}
  else if(S==='seized'){const p=this.pulled;p.left-=dt;f.x=p.x+(p.X-p.x)*p.k;f.z=p.z+(p.Z-p.z)*p.k;if(p.left<0){this.pulled=null;this.over(.9)}}
  else if(f.st>=this.len)this.over(S==='stagger'?.3:0);
  this.homing=false;
  /* its legs: it gathers way in a turn, slower to the side that is slower */let vx=0,vz=0;if(walk){f.pt-=dt;if(f.pt<=0||!f.to){f.pt=.4;f.to=H.route(f.x,f.z,walk[0],walk[1])||walk}const a=Math.atan2(f.to[0]-f.x,f.to[1]-f.z);if(f.state==='home'||Math.abs(turn(a,s.to))>.5)face=a;const v=W.walk*(f.state==='home'?.8:1)*Math.max(0,Math.cos(turn(a,f.face)));vx=Math.sin(f.face)*v;vz=Math.cos(f.face)*v}
  if(face!==null&&['hunt','home','wake','wind','warn'].includes(f.state)){const o=turn(face,f.face),L=rate??(o>0?W.turn.left:W.turn.right),w=cl(o*8,-L,L),m=16*dt;this.w+=cl(w-this.w,-m,m);const g=this.w*dt;f.face+=Math.abs(g)>Math.abs(o)&&g*o>0?o:g}else this.w=0;
  const ac=Math.min(1,dt*4);f.vx+=(vx-f.vx)*ac;f.vz+=(vz-f.vz)*ac;if(['hunt','home'].includes(f.state)){f.x+=f.vx*dt;f.z+=f.vz*dt}else f.vx=f.vz=0;if(f.x!==was.x||f.z!==was.z)H.keep(f,f.r*.8,was);const y=H.y(f.x,f.z)??f.y;f.y+=(y-f.y)*Math.min(1,dt*10)}

 /* ---- a move ---- */
 // between which seconds from now that move can meet him, its ring of sand as well. null: it hurts nobody
 window(n,o={}){const A=this.W.moves[n],T=this.wind_(A,o);return A.shape==='none'?null:A.shape==='spot'?[T+A.out,T+A.out+(A.ring?(A.ring.R-A.r*.8)/A.ring.v:0)]:[T,T+A.out]}
 wind_(A,o){const was=this.A;this.A=A;const T=this.wind(o.wind??A.wind);this.A=was;return T}
 // may it begin now, or would it come too close upon another's blow
 clears(n,o){const w=this.window(n,o);return!w||!this.H.fits||this.H.fits(w[0]+1e-6)}
 // begins one, if the clock lets it: else it waits. o.wind: another tell than the table's   o.side
 begin(n,o={}){if(!this.clears(n,o))return false;const w=this.window(n,o);if(w)this.H.says?.(w[1]);const A=this.W.moves[n],f=this.f;this.times=this.last===n?this.times+1:1;this.last=n;this.off();this.A=A;f.move=n;this.greed=0;this.T=this.wind(o.wind??A.wind);this.side=o.side??(this.H.rnd()<.5?1:-1);this.began?.(n,o);this.go('wind',{T:this.T,side:this.side,linked:!!o.linked})}
 wind(t){return t}
 // never the same three times running
 may(n){return!(this.last===n&&this.times>=2)}
 // which way it turns while it winds up. null: it stays as it is
 faces(A,s){return A.at===undefined&&A.shape!=='spot'?s.to:null}
 aims(){}
 shape(A,h){const f=this.f,q={x:f.x,z:f.z,face:f.face,p:0,locked:false,move:f.move};if(A.shape==='sector'){const at=(A.at||0)*(A.sided?this.side:1);return{...q,kind:'sector',face:f.face+at,a:-A.half,b:A.half,r:A.r,R:A.R,lead:A.sweep?this.side*A.half*(A.sided?A.sweep:1):0}}if(A.shape==='lane')return{...q,kind:'lane',half:A.half,r:0,R:A.len};if(A.shape==='spot'){const P=this.spot||(this.spot=[h.x,h.z]);return{...q,kind:'spot',x:P[0],z:P[1],r:0,R:A.r}}return null}
 strikes(){const A=this.A;this.out=A.out;this.touched=this.passed=false;this.from={x:this.f.x,z:this.f.z,face:this.f.face};this.gone=0;this.wall=false;this.go('strike',{side:this.side})}
 blow(dt,h){const A=this.A,f=this.f,q=this.hit;if(A.shape==='sector'){if(A.sweep){q.lead=this.leads(A,cl(f.st/A.out));this.meets(h,this.now())}else this.meets(h,q)}
  else if(A.shape==='lane'){const v=(A.len-A.nose)/A.out,m=Math.min(v*dt,Math.max(0,A.len-A.nose-this.gone));if(A.bends)f.face+=this.bend(A,h,dt);const s=Math.sin(f.face),c=Math.cos(f.face),X=f.x+s*(m+A.nose),Z=f.z+c*(m+A.nose),free=(a,b,r)=>this.H.stands(a,b,r);if(!this.wall&&this.gone<A.len-A.nose-.01){/* its nose meets a rock before the rest of it does */if(!free(X,Z,.4)||!free(f.x+s*(m+A.nose*.5),f.z+c*(m+A.nose*.5),A.half*.5)){this.wall=this.H.rock(X,Z)||this.H.rock(X+s*.5,Z+c*.5)||this.H.rock(f.x+s*(m+A.nose*.5),f.z+c*(m+A.nose*.5));this.stopped=true;f.st=Math.max(f.st,A.out)}else{f.x+=s*m;f.z+=c*m;this.gone+=m}}this.meets(h,this.now())}}
 bend(){return 0}
 leads(A,k){const s=this.side*(A.sided?A.sweep:1);return s*A.half*(1-2*k)}
 // what hurts at this very moment
 now(){const A=this.A,q=this.hit,f=this.f;if(!q)return null;if(A.shape==='lane')return{kind:'lane',x:f.x,z:f.z,face:f.face,half:A.half,r:A.nose*.2,R:A.nose};if(A.sweep)return{...q,a:Math.max(q.a,q.lead-A.wide),b:Math.min(q.b,q.lead+A.wide)};return q}
 // the end of the blow: what comes down on a spot, and then the next of a chain or the rest
 ends(h){const A=this.A,f=this.f,q=this.hit;if(A.shape==='spot'){this.H.tell('land',{x:q.x,z:q.z,r:q.R,move:f.move});this.meets(h,q);if(A.ring)this.rings.push({id:++this.n,x:q.x,z:q.z,r:q.R,met:this.touched/* whom the blow itself met its sand does not meet as well: one blow, one wound */,at:q.R*.8,was:q.R*.8,R:A.ring.R,v:A.ring.v,dmg:A.ring.dmg,push:A.ring.push,move:f.move})}
  if(this.wall&&A.dazed){this.H.tell('crash',{x:f.x+Math.sin(f.face)*A.nose,z:f.z+Math.cos(f.face)*A.nose});const sec=A.dazed;this.wall=false;return this.falls('dazed',sec)}
  this.spot=null;const next=this.follows?.(h,this.see(h));if(next&&this.clears(next.n,next))return this.begin(next.n,{linked:true,...next});if(next){this.linked=this.twice=false}this.rests(A.rest)}
 rests(sec){const A=this.A;this.touched=false;this.hit=this.keeps?.(A)||null;this.len=sec+this.extra;this.extra=0;this.greed=0;if(!(this.len>0))return this.over();this.go('rest',{sec:this.len,side:this.side})}
 over(more=0){this.off();this.spot=null;this.f.move='';this.go('hunt');this.f.cool=Math.max(this.f.cool,(this.low?this.W.cool[1]:this.W.cool[0])+more)}
 meets(h,q){if(!q||this.touched||h.out||this.A.shape==='none'||!inside(q,h.x,h.z))return;const by=this.f.move;if(h.dodge>=0){if(!this.passed)this.H.tell('through',{by});this.passed=true;return}this.touched=true;const A=this.A,f=this.f;let X,Z;if(A.shape==='lane'){const s=Math.sin(f.face),c=Math.cos(f.face),v=(h.x-f.x)*c-(h.z-f.z)*s<0?-1:1;X=s+c*v*.7;Z=c-s*v*.7}else{const x=h.x-q.x,z=h.z-q.z,d=hyp(x,z)||1,k=A.sweep?-this.side*(A.sided?A.sweep:1)*.9:0;X=x/d+z/d*k;Z=z/d-x/d*k}const l=hyp(X,Z)||1;if(this.H.wound(X/l,Z/l,{dmg:A.dmg,big:A.push,by,guard:false,...A.push>=1.5&&{as:'flung'}}))this.H.tell('hit',{by,dmg:A.dmg})}
 /* ---- sand that runs out over the ground ---- */
 spreads(dt,h){if(!this.rings.length)return;for(const v of this.rings){v.was=v.at;v.at=Math.min(v.R,v.at+v.v*dt);const x=h.x-v.x,z=h.z-v.z,d=hyp(x,z);if(v.met||h.out||d>v.at+PAD||d<v.was-PAD)continue;if(h.dodge>=0){if(!v.passed)this.H.tell('through',{by:'ring'});v.passed=true;continue}/* he is out of its way as soon as he has rolled through */if(v.passed)continue;v.met=true;if(this.H.wound(x/(d||1),z/(d||1),{dmg:v.dmg,big:v.push??.6,by:'ring',guard:false}))this.H.tell('hit',{by:'ring',dmg:v.dmg})}this.rings=this.rings.filter(v=>v.at<v.R)}
 // how much free ground there is that way, metres
 room(a,most){for(let m=1;m<=most;m+=.5)if(!this.H.stands(this.f.x+Math.sin(a)*m,this.f.z+Math.cos(a)*m,.5))return m-.5;return most}
}
