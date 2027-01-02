// THE RIVER OTTERS of a roaming place: a family of four, each 3.4 metres from nose to tail. How a pack finds him and gives up is roam-pack.js, what becomes of one of them roam-beast.js, the animal itself otter.js, its voice otter-snd.js. Here is what is theirs alone:
//   ONE LONG BODY: left alone they swim nose to tail round their pool, and one wave runs through all of them: what rises out of the river is a serpent of thirteen metres. When it has seen him it comes apart
//   SHOOT OUT: the water humps up in a line towards him; then one is out of the river and through him on its belly, and lies open. It runs back to the water, and that way is the time to strike it
//   SNAP AND ROLL: on land, close by: the head sways back, snaps, and the whole animal rolls about itself. Its flank is safe
//   TAIL: whoever stands behind it is swept two metres away
//   ONE ATTACKS, ONE CROSSES BEHIND HIM, the others swim. They never go farther from the water than `dry`
// WHAT THEY NEED WHERE THEY LIVE: place.depth(x,z), metres of water; a pool or a stretch of river at least .6 m deep (1 m is better), 16 m long and 5 m wide, round the anchor of the pack; a bank without a wall, no higher than .5 m over the water, and ground beside it he walks on. place.swim=[[x,z],..], or `swim` beside the anchor: the round they swim, a closed line in deep water, at least 18 m long; without it they look for one themselves
//
// ==== THE OWNER'S NUMBERS: everything that says how hard they are. Times, places and damage are the card's (design/world/first-green/creatures.md, 15); `proposal`: the card is silent there and nobody has played it. Change them here and nowhere else ====
export const NUMBERS={
 pack:[4,4],        // so many of them (proposal)
 health:90,         // three blows. The hero has 100
 size:1,            // 1: 3.4 metres from nose to tail, the back at 80 cm
 finds:11,hears:3.5,// metres at which one that looks his way sees him; from `hears` on it needs no eyes (proposal)
 water:7,           // metres a second, at most: on the way to a place
 cruises:3.2,line:1.7, // round him, waiting its turn; and all of them as one body (proposal)
 land:4,tires:[10,3],  // metres a second on land, and after so many metres of running only so fast
 turns:5,           // radians a second: in its own length (proposal)
 deep:.50,          // metres of water it swims in (proposal)
 keeps:[4.4,7.2],   // metres from him, those who swim (proposal)
 dry:10,patience:3, // metres from the water he must be for them to stop and chatter, and seconds until they let him go (patience: proposal)
 leash:16,          // metres beyond their own ground they follow him along the river (proposal)
 dries:[2.5,5],     // so many seconds on land until its coat begins to dry, and until it is dry, brown and rough; in the water it is wet at once (proposal)
 ashore:7,          // no longer than so many seconds does one stay on land behind him (proposal)
 pause:[1.1,1.9],   // seconds between two attacks of the pack (proposal; never under .8)
 rests:[1.6,2.8],   // seconds one of them waits after its own blow (proposal)
 //      warns: the whole tell   locks: for so much of its end it no longer turns   goes: the blow itself   rests: it is open
 shoot:{damage:14,push:.8/* proposal */,warns:.90,locks:.30,goes:.45,rests:1.10,length:7.5,half:.6,from:4,to:7.4/* the card says 8: the lane ends at 7.5 */},
 snap:{damage:11,push:.5/* proposal */,warns:.70,locks:.24,goes:.12,rests:.80,inner:.5,reach:2.6,arc:.5,from:2.4},
 tail:{damage:6,push:2.0,warns:.70,locks:.25,goes:.20,rests:.70,inner:.8,reach:2.6,arc:1.0,from:2.5}};
// ================================================================================================================================================
import {Herd} from './roam-hog.js';import {Bed} from './roam-fordcrab.js';import {give,free} from './roam-marks.js';import {create} from './otter.js';import {waters,dryFrom} from './water-warns.js';import {Sound,hears} from './otter-snd.js';
const N=NUMBERS,R=Math.random,pn=()=>R()*2-1,TAU=Math.PI*2,hyp=Math.hypot,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),does=(q,n)=>q.state==='strike'&&q.now?.name===n,NOSE=1.36,LINK=3.25/* from one nose to the next, in the line */,BEARS=.40/* so much of it lies under the face of the water: where that is deeper the water carries it, and not the ground */,WHITE=.02;
const blow=(name,B,o)=>({name,times:[B.warns,B.locks,B.goes,B.rests],near:99/* never chosen by one of them for itself: leads() */,dmg:B.damage,push:B.push,cool:N.rests,...o});
export const OTTER={id:'otter',name:'River otter',r:.44,h:.8,hp:N.health,open:true,apart:1.5,varies:.05,lies:9,sinks:1.8,down:.9,rises:.5,alert:.7,steps:1e9/* its feet tell for themselves */,poise:.15,
 bodies:[{ahead:.75,r:.44,h:.85},{ahead:-.35,r:.46,h:.85},{ahead:-1.35,r:.24,h:.45}],
 pace:{walk:N.land,run:N.land,turn:N.turns,quick:12},sight:{far:N.finds,arc:2.2,near:N.hears},
 pack:{size:N.pack,leash:N.leash,patience:N.patience,watch:[1,1],turns:0/* who strikes is settled in leads() */,together:0,apart:N.pause,ring:N.keeps,open:1.2,call:[13,.25],roams:[1e6,1e6],does:['idle']},
 moves:{idle:'idle',hurt:'hurt',fly:'fly',down:'down',up:'up',die:'die'},
 attacks:[blow('shoot',N.shoot,{shape:'lane',length:N.shoot.length,half:N.shoot.half,nose:NOSE,firm:true}),blow('snap',N.snap,{at:.05,inner:N.snap.inner,reach:N.snap.reach,arc:N.snap.arc,step:.35}),
  blow('tail',N.tail,{at:.10,inner:N.tail.inner,reach:N.tail.reach,arc:N.tail.arc,turned:Math.PI,push:.05/* the metres are pushed here: moved */})]};
export class Family extends Bed{
 constructor(L,n){super(L,n);this.moved=[]}
 enter(w,prime){Herd.prototype.enter.call(this,w,prime);for(const c of this.L)w.own?.sea?.wake?.who?.push({o:c.root,hips:c.bones.S2,L:[[{j:c.bones.Head,r:.15},{j:c.bones.S1,r:.21},{j:c.bones.S4,r:.22},{j:c.bones.T1,r:.10}]]})}
 begin(F,host){Herd.prototype.begin.call(this,F,host);this.place_=F.arena.w?.place;for(const c of this.L){c.deep=(x,z)=>this.deep_(x,z);c.ground=(x,z)=>this.bed_(x,z);c.on((n,d)=>this.treads(c,d))}return this}
 body(i){const c=this.L[i];c.herd=this;c.whole();return c}
 meets(q){const b=q.b,W=q.W,M=this;b.q=q;b.whole();/* the water bears it: for an otter the ground is never deeper than it lies in the river */q.W=Object.create(W,{y:{value:(x,z)=>{const y=W.y(x,z);return y===null?null:y+Math.max(0,M.deep_(x,z)-BEARS)}}});q.y=q.W.y(q.x,q.z)??q.y;b.link=null;b.ran=0;b.back=false;b.ashore=0;b.hand=q.n%2?1:-1}
 /* the bed: where the water is too deep for him, the net he walks on has no height (js/wild/footing.js) */bed_(x,z){return this.F.arena.y(x,z)??this.place_?.ground?.(x,z)??null}
 swims(x,z){return this.deep_(x,z)>=N.deep}

 /* ---- the round they swim, all as one ---- */
 // what the place says, or else a line through the deep water round their anchor
 round(P){let L=P.area.swim||this.place_?.swim;const a=P.area;if(!L){L=[];for(let i=0;i<20;i++){const w=i/20*TAU;let r=a.r;while(r>1&&!(this.swims(a.x+Math.sin(w)*r,a.z+Math.cos(w)*r)&&this.swims(a.x+Math.sin(w)*(r+.5),a.z+Math.cos(w)*(r+.5))))r-=.25;L.push([a.x+Math.sin(w)*r,a.z+Math.cos(w)*r])}}
  /* laid out by the metre, its corners rounded */let C=L.map(p=>p.length>2?[p[0],p[2]]:p);for(let k=0;k<3;k++)C=C.flatMap((p,i)=>{const e=C[(i+1)%C.length];return[[p[0]*.75+e[0]*.25,p[1]*.75+e[1]*.25],[p[0]*.25+e[0]*.75,p[1]*.25+e[1]*.75]]});const S=[0];for(let i=1;i<=C.length;i++){const p=C[i-1],e=C[i%C.length];S.push(S[i-1]+hyp(e[0]-p[0],e[1]-p[1]))}return{C,S,len:S.at(-1),at:0}}
 on_(o,s){s=((s%o.len)+o.len)%o.len;let a=0,b=o.S.length-1;while(b-a>1){const m=a+b>>1;if(o.S[m]<=s)a=m;else b=m}const p=o.C[a],e=o.C[(a+1)%o.C.length],k=(s-o.S[a])/Math.max(1e-6,o.S[a+1]-o.S[a]);return[p[0]+(e[0]-p[0])*k,p[1]+(e[1]-p[1])*k,Math.atan2(e[0]-p[0],e[1]-p[1])]}
 lines(P){const o=P.round_=this.round(P);o.at=R()*o.len;P.live.forEach((q,i)=>{const b=q.b,[x,z,f]=this.on_(o,o.at-i*LINK);b.nth=i;q.x=x;q.z=z;q.y=q.W.y(x,z)??q.y;q.face=f;b.link=i*LINK;b.fresh=true;b.place(q.x,q.y,q.z,q.face)})}

 /* ---- where it goes, instead of the rules' own way ---- */
 held(q,dt){const b=q.b,S=q.state,P=q.pack;if(!q.lives||S==='hurt'||S==='fly'||S==='down'||S==='up'||!P){b.link=null;return null}
  if(S==='strike'){b.link=null;if(does(q,'shoot')&&q.t<q.now.wind)this.humps(q,dt);return null}
  const wet=this.swims(q.x,q.z),hunt=P.mode==='hunt',h=q.W.hero;if(!P.round_)return null;
  if(S==='alert'){/* the long body comes to rest, and its heads rise one after the other */if(q.t>=(q.wait||0)&&!q.up_){q.up_=true;q.act('alert');this.say('alert',q)}b.link=null;b.up=q.up_?1:0;const o=Math.atan2(h.x-q.x,h.z-q.z);if(q.up_)q.face+=cl(turn(o,q.face),-2.4*dt,2.4*dt);if(q.t>(q.wait||0)+.7){b.up=0;q.free_()}return[0,0]}
  b.chat=Math.max(0,b.chat-dt*3);
  if(!hunt)return this.links(q,dt,P,wet);b.link=null;b.up=0;
  if(b.back||!wet&&b.role!=='crosses'){b.back=!wet;if(!wet){const g=this.shore(q,P);if(g)return this.runs(q,dt,g[0],g[1])}}
  if(b.role==='crosses')return this.crosses(q,dt,P,h);
  return this.waits(q,dt,P,h)}
 // nose to tail. Who is not in his place swims there first
 links(q,dt,P,wet){const b=q.b,o=P.round_,[x,z,f]=this.on_(o,o.at-b.nth*LINK),d=hyp(x-q.x,z-q.z);b.up=b.chat=0;q.state='go';if(!wet&&d>1.5){b.link=null;const g=this.shore(q,P)||[x,z];return this.runs(q,dt,g[0],g[1])}
  if(d<(b.link!==null?1.6:.45)){b.link=b.nth*LINK;q.face+=cl(turn(f,q.face),-3.5*dt,3.5*dt);q.speed=N.line;const k=Math.min(1,dt*6),m=Math.min(1,N.line*2.2*dt/Math.max(1e-6,d*k));return[(x-q.x)*k*m,(z-q.z)*k*m]}
  b.link=null;return this.steers(q,dt,x,z,cl(N.line+d*.9,N.line,N.water*.7))}
 // through the water, along its own length, and never up the bank
 steers(q,dt,x,z,v){const b=q.b;let a=Math.atan2(x-q.x,z-q.z);const d=hyp(x-q.x,z-q.z);if(d>.8){const ok=w=>[.9,1.7].every(r=>r>d||this.swims(q.x+Math.sin(w)*r,q.z+Math.cos(w)*r));if(!ok(a)){const g=b.bends||1;for(const o of[.4,-.4,.8,-.8,1.2,-1.2,1.7,-1.7,2.3,-2.3])if(ok(a+o*g)){a+=o*g;b.bends=o*g>0?1:-1;break}}}
  const e=turn(a,q.face);q.face+=cl(e,-N.turns*dt,N.turns*dt);const want=v*Math.max(.15,Math.cos(Math.min(1.5,Math.abs(e))))*cl(d/.5,.25,1);q.speed+=cl(want-q.speed,-9*dt,9*dt);q.state='go';return[Math.sin(q.face)*q.speed*dt,Math.cos(q.face)*q.speed*dt]}
 // on land: it bounds, and soon it is tired
 runs(q,dt,x,z,look=null){const b=q.b,W=q.W,d=hyp(x-q.x,z-q.z);let a=Math.atan2(x-q.x,z-q.z);if(d>1.2){if((q.asks=(q.asks||0)-dt)<=0){const w=W.line(q.x,q.z,x,z)?null:W.path(q.x,q.z,x,z);if(w!==undefined){q.way=w;q.asks=.4}}if(q.way)a=Math.atan2(q.way[0]-q.x,q.way[1]-q.z)}
  const far=d>.35,e=turn(far?a:look??q.face,q.face),wet=this.swims(q.x,q.z);q.face+=cl(e,-N.turns*dt,N.turns*dt);const top=wet?N.water*.7:b.ran>N.tires[0]?N.tires[1]:N.land,want=far?top*Math.max(.1,Math.cos(Math.min(1.5,Math.abs(e))))*cl(d/.9,.35,1):0;q.speed+=cl(want-q.speed,-10*dt,10*dt);if(!wet)b.ran+=q.speed*dt;q.state=far?'go':'stay';return[Math.sin(q.face)*q.speed*dt,Math.cos(q.face)*q.speed*dt]}
 // the nearest deep water
 shore(q,P){const b=q.b;if(b.to&&this.t-b.asked<.5)return b.to;b.asked=this.t;let best=null;for(let r=.5;r<14&&!best;r+=.5)for(let i=0;i<20;i++){const w=q.face+i/20*TAU,x=q.x+Math.sin(w)*r,z=q.z+Math.cos(w)*r;if(this.swims(x,z)&&q.W.y(x,z)!==null){const e=Math.abs(turn(w,q.face));if(!best||e<best[2])best=[x+Math.sin(w)*.7,z+Math.cos(w)*.7,e]}}return b.to=best||this.on_(P.round_,P.round_.at)}
 // who swims waits for its turn: up and down before him, each its own way, and turns where the water ends
 waits(q,dt,P,h){const b=q.b,L=P.spots||[];if(P.wetd>N.dry){b.chat=1;b.up=.5;q.state='stay';q.speed=0;q.face+=cl(turn(Math.atan2(h.x-q.x,h.z-q.z),q.face),-2*dt,2*dt);return[0,0]}
  if(!b.goal||(b.hold=(b.hold||0)-dt)<0||hyp(b.goal[0]-q.x,b.goal[1]-q.z)<.9){b.hold=1.3;const at=Math.atan2(q.x-h.x,q.z-h.z);let best=null,k=1e9;for(let n=0;n<2&&!best;n++){for(const s of L){const a=Math.atan2(s[0]-h.x,s[1]-h.z),on=turn(a,at)*b.hand;if(on<.18||on>1.9)continue;const r=s[2];let c=Math.abs(on-.75)+.25*Math.max(0,N.keeps[0]-r,r-N.keeps[1]);for(const o of P.live)if(o!==q&&o.b.goal)c+=.9*Math.max(0,1-hyp(o.b.goal[0]-s[0],o.b.goal[1]-s[1])/2.6);if(c<k){k=c;best=s}}if(!best)b.hand*=-1}b.goal=best||L[L.length*R()|0]||this.on_(P.round_,P.round_.at-b.nth*LINK)}
  if(h.down)b.chat=.6;return this.steers(q,dt,b.goal[0],b.goal[1],hyp(b.goal[0]-q.x,b.goal[1]-q.z)>5?N.water:N.cruises)}
 // one goes ashore beside him and comes round behind his back
 crosses(q,dt,P,h){const b=q.b;b.ashore+=dt;if(b.ashore>N.ashore||P.wetd>N.dry){b.role='';b.back=true;return[0,0]}const sea=P.sea??0,at=Math.atan2(q.x-h.x,q.z-h.z),d=hyp(q.x-h.x,q.z-h.z),to=sea+Math.PI,e=turn(to,at),near=Math.abs(e)<.9;let r=near?1.95:3.3,a=near?at+cl(e,-.5,.5):at+Math.sign(Math.abs(e)>2.6?b.hand:e)*.75;if(d<1.5)r=2.1;let x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r;if(!q.W.on(x,z,.4)){const g=P.place(x,z);x=g[0];z=g[1]}return this.runs(q,dt,x,z,Math.atan2(h.x-q.x,h.z-q.z))}

 /* ---- who strikes: one at a time, by the one clock of the place (roam-attack.js: Turns) ---- */
 looks(P,dt){if((P.looks_=(P.looks_||0)-dt)>0)return;P.looks_=.25;const h=P.W.hero,L=P.spots=[];let wd=99,sx=0,sz=0;for(let r=.5;r<13;r+=r<8?.75:1)for(let i=0;i<24;i++){const w=i/24*TAU,x=h.x+Math.sin(w)*r,z=h.z+Math.cos(w)*r;if(P.W.y(x,z)===null||!this.swims(x,z))continue;wd=Math.min(wd,r);sx+=Math.sin(w)/r;sz+=Math.cos(w)/r;if(r>=3.2&&(r<=8.5||r<wd+3))L.push([x,z,r])}P.wetd=wd;if(L.length||wd<99)P.sea=Math.atan2(sx,sz);
  if(wd>N.dry&&!h.down){P.out_=(P.out_||0)+.25;if(P.out_>=N.patience){P.out_=0;P.leaves()}}else P.out_=0}
 // how far its lane goes: over water, mud and grass, not up a wall
 lane(q,a,most){const s=Math.sin(a),c=Math.cos(a),{W}=q;let y=q.y,m=.5;for(;m<most;m+=.4){const g=W.y(q.x+s*m,q.z+c*m);if(g===null||Math.abs(g-y)>.45||!W.on(q.x+s*m,q.z+c*m,.25))break;y=g}return Math.min(m,most)}
 leads(P,dt){const W=P.W,h=W.hero,T=W.turns;if(P.mode!=='hunt'||h.down||h.held){P.rest_=.9;return}this.looks(P,dt);const L=P.live;
  /* one is always to be behind him, if the others are in the water */const C=L.filter(q=>q.b.role==='crosses');if(!C.length&&(P.cross_=(P.cross_??2.2)-dt)<0&&P.wetd<N.dry-1){const q=L.filter(q=>q.free&&q.cool<=.4&&this.swims(q.x,q.z)).sort((a,b)=>hyp(a.x-h.x,a.z-h.z)-a.waited*.3-hyp(b.x-h.x,b.z-h.z)+b.waited*.3)[0];if(q){q.b.role='crosses';q.b.ashore=q.b.ran=0;P.cross_=2.8+R()*1.8}}
  if((P.rest_=(P.rest_??.9)-dt)>0||!T||T.busy()||free(this.F.fx)<1)return;const c=[];for(const q of L){if(!q.free||q.iced||q.cool>0||Math.abs(h.y-q.y)>.95)continue;const x=h.x-q.x,z=h.z-q.z,d=hyp(x,z),a=Math.atan2(x,z),off=Math.abs(turn(a,q.face)),A=n=>q.A.find(A=>A.name===n);
   if(d<=N.tail.from&&d>N.tail.inner&&off>2.1)c.push([q,A('tail'),q.waited+1]);else if(d<=N.snap.from&&d>N.snap.inner+.2&&off<.9)c.push([q,A('snap'),q.waited+2]);
   else if(this.swims(q.x,q.z)&&d>=N.shoot.from&&d<=N.shoot.to&&off<2.4&&this.lane(q,a,N.shoot.length)>=d+.3&&L.every(o=>o===q||!this.between(q,h,o)))c.push([q,A('shoot'),q.waited+(q.b.role==='crosses'?-9:0)])}
  if(!c.length)return;c.sort((a,b)=>(a[1].name===P.did)-(b[1].name===P.did)||b[2]-a[2]);/* the same blow twice only if nothing else has come up for a while */if(c[0][1].name===P.did&&c[0][1].name!=='shoot'&&(P.same=(P.same||0)+dt)<.7)return;const [q,A]=c[0],on=A.wind+(A.at||0);if(!T.fits(on))return;P.same=0;P.did=A.name;T.says(A.wind+A.strike);T.land=W.t+A.wind+A.strike;P.note('strikes',{id:q.id,blow:A.name});q.waited=0;const b=q.b;b.goal=null;b.from=null;b.left=b.back=false;b.side=turn(Math.atan2(h.x-q.x,h.z-q.z),q.face+Math.PI)>0?1:-1;q.strikes(A);P.rest_=A.len*.55+P.between(N.pause)}
 between(q,h,o){const x=h.x-q.x,z=h.z-q.z,l=hyp(x,z)||1,u=((o.x-q.x)*x+(o.z-q.z)*z)/l;return u>.5&&u<l&&Math.abs((o.x-q.x)*z-(o.z-q.z)*x)/l<.9}
 // its warning: under the water it gathers itself, and the water rises in a line towards him
 humps(q,dt){const A=q.now,u=cl(q.t/A.wind),s=Math.sin(q.face),c=Math.cos(q.face),w=this.wake;if(!w||!(dt>0))return;w.swell?.(q.x-s*1.9,q.z-c*1.9,q.face,ss(u),dt);const far=NOSE+ (A.length-NOSE)*ss(u*1.15);for(let m=NOSE;m<far;m+=.8){const x=q.x+s*m,z=q.z+c*m;if(this.deep_(x,z)>.06)w.hump(x,z,.42,.55*(.5+.5*Math.sin(m*2.4-q.t*16)),dt)}
  const g=this.F.fx?.g;if(g&&R()<dt*40){const m=NOSE+R()*(far-NOSE),x=q.x+s*m+c*pn()*.4,z=q.z+c*m-s*pn()*.4,d=this.deep_(x,z);if(d>.05){g.puff(x,(this.bed_(x,z)??0)+d+.03,z,pn()*.2,.4+R()*.7*u,pn()*.2,.3+R()*.2,.02+R()*.04,.45,WHITE)}}}

 /* ---- what becomes of it ---- */
 told(n,q,e,v){const b=q?.b;if(n==='steps'||n==='alert')return;if(n==='calls'){q.b.up=1;hears(n,q,e,v);return}
  if(n==='wounds'&&does(q,'tail'))this.moved.push({x:-Math.sin(q.face),z:-Math.cos(q.face),m:N.tail.push,T:.34,t:0});
  if(n==='struck'&&e.b){const P=e.b.push,w=P?.way||e.b.way||[0,1];if(!e.iced&&!q.iced)this.bleeds(e.p||e.b.p,w,e.dies?1:.6);if(!e.dies)b.hit(w[0],w[1],cl(.6+(P?.metres||0)*.3,.5,1.3));if(b.role==='crosses'&&q.hp<q.max*.5){b.role='';b.back=true}}
  if(n==='lands')this.splash(q.x,q.z,.7,18,cl((e.v||3)/5,.5,1.2));this.say(n,q,e)}
 say(n,q,d={}){(q.voice||this.voice)?.hear(n,{id:q.id,x:q.x,z:q.z,wet:this.deep_(d.x??q.x,d.z??q.z)>.06,iced:!!q.iced,...d})}
 treads(c,d){const q=c.q;if(!q||!this.F)return;const far=hyp(d.x-this.F.pos.x,d.z-this.F.pos.z);if(far>22)return;this.say('steps',q,d);if(this.deep_(d.x,d.z)>.03)this.wake?.drop(d.x,d.z,.18,.02,.5);else if(far<16)this.w?.trail?.press(d.x,d.z,.08,.6)}
 apart(all,dt){Herd.prototype.apart.call(this,all.filter(q=>q.b.link===null&&!does(q,'shoot')),dt)}

 step(dt,raw,beasts){for(const q of beasts)if(q.b.q!==q)this.meets(q);const Ps=new Set(beasts.map(q=>q.pack));for(const P of Ps)if(P){if(!P.round_)this.lines(P);if(dt>0){if(P.mode!=='hunt'){P.round_.at+=N.line*dt;/* who is left closes up */if(P.mode!==P.was_||P.live.length!==P.many_){P.live.forEach((q,i)=>{q.b.nth=i;q.b.role='';q.b.goal=null});P.many_=P.live.length;P.cross_=2.2}}P.was_=P.mode;this.leads(P,dt)}}
  if(dt>0){this.moved=this.moved.filter(m=>{const a=ss(m.t/m.T);m.t+=dt;const d=m.m*(ss(m.t/m.T)-a);if(!this.F.fallen)beasts[0]?.W.shove(m.x*d,m.z*d);return m.t<m.T});for(const q of beasts)this.passes(q,dt)}
  Herd.prototype.step.call(this,dt,raw,beasts)}
 // out of the river and into it again; and what runs out of its coat
 passes(q,dt){const b=q.b,wet=this.deep_(q.x,q.z)>.35;if(b.inn===undefined)b.inn=wet;if(does(q,'shoot')&&q.t>q.now.wind&&!b.left){b.left=true;this.say('shoots',q);this.splash(q.x+Math.sin(q.face)*.9,q.z+Math.cos(q.face)*.9,.75,46,1.7);this.splash(q.x-Math.sin(q.face)*.6,q.z-Math.cos(q.face)*.6,.6,20,1.1)}
  if(wet!==b.inn){b.inn=wet;if(q.speed>1||q.state==='fly'||does(q,'shoot')){if(!does(q,'shoot')){this.splash(q.x,q.z,.6,wet?30:12,wet?1.25:.7);this.say(wet?'enters':'leaves',q)}else if(!wet)this.say('slides',q)}if(!wet)b.pours=1.8;else b.ran=0}
  if(q.state==='strike'&&q.t>q.now.wind+q.now.strike&&!b.back){b.back=true;b.role=''}
  const g=this.F.fx?.g;if(!g)return;if(does(q,'shoot')&&q.t>q.now.wind+q.now.strike*.5&&q.t<q.now.wind+q.now.strike+.3&&!wet&&R()<dt*50){const u=pn()*.5;this.silt(q.x+Math.cos(q.face)*u+Math.sin(q.face)*.8,q.z-Math.sin(q.face)*u+Math.cos(q.face)*.8,.2,1.2,2)}
  /* its coat */b.land=wet?0:(b.land||0)+dt;b.dry=wet?Math.max(0,(b.dry||0)-dt*2.5):Math.max(b.dry||0,cl((b.land-N.dries[0])/(N.dries[1]-N.dries[0])));
  if(b.pours>0){b.pours-=dt;if(R()<dt*26*b.pours){const u=pn()*.9,k=pn()*.18,s=Math.sin(q.face),c=Math.cos(q.face);g.puff(q.x+s*u+c*k,q.y+.42,q.z+c*u-s*k,pn()*.15,-.3,pn()*.15,.25+R()*.2,.014+R()*.02,.5,WHITE)}}}
 // what the ground shows: as long and as wide as what is hurt
 show(raw){const L=[];for(const q of this.beasts||[]){const A=q.now,b=q.b;if(!q.lives||q.iced||q.caught>0||q.state!=='strike'||!A||q.t>=(A.shape==='lane'?A.wind+A.strike:A.lands))continue;const Y=(x,z)=>(this.bed_(x,z)??q.y)+this.deep_(x,z);
   /* on the water it is the water that shows it, and the ground only where there is ground: js/water-warns.js */const dp=(x,z)=>this.deep_(x,z),w=this.wake;
   if(A.shape==='lane'){if(q.t<A.wind-A.lock||!b.from)b.from=[q.x,q.z,this.lane(q,q.face,A.length),q.face];const [x,z,l,f]=b.from,m={soft:true,x,z,face:f,half:A.half,r:NOSE,R:l,p:cl(q.t/A.wind)};if(q.t<A.wind)waters(w,dp,m,raw);const r=dryFrom(dp,m,NOSE);if(r!==null)L.push([b,{...m,r,y:Y(x+Math.sin(f)*r,z+Math.cos(f)*r)}])}
   else{const m={soft:true,x:q.x,z:q.z,face:q.face+(A.turned||0),a:-A.arc,b:A.arc,r:A.inner,R:A.reach,p:cl(q.t/A.lands)},k=(A.inner+A.reach)/2;if(dp(q.x+Math.sin(m.face)*k,q.z+Math.cos(m.face)*k)>.06)waters(w,dp,m,raw);else L.push([b,{...m,y:Y(q.x,q.z)}])}}give(this.F.fx,'otter',L,raw)}
}
export default {...OTTER,
 async load({ctx,n}){const [{prime}]=await Promise.all([import('./fight-fx.js')]),L=[];for(let i=0;i<n;i++)L.push(await create({assets:ctx.assets,seed:i+1}));const H=new Family(L,{...N,circles:N.keeps[0],toss:null,pairs:null});
  return{root:L[0].root,size:N.size,Sound,enter:w=>H.enter(w,prime),begin:(F,host)=>H.begin(F,host),body:i=>H.body(i),frame:q=>q.b,step:(dt,raw,b)=>H.step(dt,raw,b),show:raw=>H.show(raw),herd:H}},
 own:{held:(q,dt)=>q.b?.herd?.held(q,dt)??null,hurt:(q,b)=>Herd.prototype.hurt.call(q.b.herd,q,b),hears:(n,q,e,v)=>q?.b?.herd?q.b.herd.told(n,q,e,v):undefined,dies:(q,b)=>q.b.herd.ends(q,b)}};
