// THE SHELL DIVERS of a roaming place: masked men of the Watch who come out of the water behind giant clam shells. How a pack finds him and gives up is roam-pack.js, what becomes of one of them roam-beast.js, the body hauler.js with a table of moves of its own (shelldiver-clips.js), shell and blade diver-shell.js, their voice shelldiver-snd.js. Here is what is theirs alone:
//   THE SHELL holds off every blow from the front. Go round it; or a heavy weapon, or the third blow on it, breaks it in three, and he fights on with the blade alone
//   UNDER WATER he is a white fan on the dark water, quick, and no weapon finds him. On land the shell makes him slow, and he never goes far from the sea
//   RISE: out of waist-deep water; a ring of bubbles follows the hero, stands still, and he comes down there with the shell before him. Then his back is open
//   SHELL PUSH: the rim on the ground, the shoulder behind it, four metres straight on: it throws the hero back. Step aside, and he runs past
//   OVER THE RIM: close by, the blade comes up beside the shell
//   ONE AT A TIME: one rises, one pushes, the third goes round
// WHAT THEY NEED WHERE THEY LIVE: a waterline (anchors: water), place.depth(x,z), and water at least .6 m deep within 4 m of where he walks
//
// ==== THE OWNER'S NUMBERS: everything that says how hard they are. Times, places and damage are the card's (design/world/first-green/creatures.md, 8); `proposal`: the card is silent there and nobody has played it. Change them here and nowhere else ====
export const NUMBERS={
 pack:[3,3],        // so many of them
 health:55,         // the shell apart. The hero has 100
 size:.97,          // 1.9 metres
 shell:{blows:3,heavy:2/* weight of a blow that breaks it at once: the longsword has 1, the Thorn-iron blade 2, a bone or the hammer 3 and more */,front:1.0/* radians to each side */},
 finds:11,hears:3,  // metres at which one that looks his way sees him (proposal)
 wades:3,under:5,land:2.5,      // metres a second
 bare:3.2,          // the same on land, once the shell is gone (proposal)
 turns:2.6,         // radians a second (proposal: slow enough to go round him)
 deep:.50,          // metres of water he can go under in (proposal)
 shore:5,           // metres from the water none of them goes beyond (proposal)
 leash:7,patience:2.5,          // metres from the water they hunt him, and seconds out there before they let him go (proposal)
 pause:[1.1,1.8],   // seconds between two attacks of the pack (proposal; never under .8)
 rests:[1.6,2.8],   // seconds one of them waits after his own blow (proposal)
 //     warns: the whole tell   locks: for so much of its end the place no longer moves   lands: the blow itself   rests: he is open
 rise:{damage:12,push:.6/* proposal */,warns:.85,locks:.30,lands:.20,rests:1.00,spot:1.3/* metres across */,from:2,to:4},
 push:{damage:8,push:2.5,warns:.80,locks:.28,lands:.35,rests:1.10,long:4,half:.7,near:1.0,from:2.5},
 rim:{damage:11,push:.4/* proposal */,warns:.65,locks:.22,lands:.12,rests:.70,inner:.4,reach:2.0,arc:.3,from:1.9}};
// ================================================================================================================================================
import {Herd} from './roam-hog.js';import {Bed} from './roam-fordcrab.js';import {Body} from './roam-hauler.js';import {DiverShell} from './diver-shell.js';import {give,free} from './roam-marks.js';import {LEANS} from './shelldiver-clips.js';import {NEAR} from './roam-attack.js';
const N=NUMBERS,R=Math.random,pn=()=>R()*2-1,TAU=Math.PI*2,hyp=Math.hypot,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),some=([a,b])=>a+(b-a)*R(),does=(q,n)=>q.state==='strike'&&q.now?.name===n,A_=(q,n)=>q.A.find(A=>A.name===n),WHITE=.02;
const blow=(name,B,o)=>({name,clips:[name+'_wind',name,name+'_rest'],times:[B.warns,B.locks,B.lands,B.rests],near:99/* never chosen by one of them for himself: Divers.blows */,dmg:B.damage,push:B.push,cool:N.rests,...o});
export const SHELLDIVER={id:'shelldiver',name:'Shell diver',r:.40,h:1.75,hp:N.health,light:true,open:true,apart:1.2,varies:.02,back:1.0,bowls:10,lies:9,sinks:1.8,down:.9,rises:.95,alert:.7,steps:1e9/* his feet tell for themselves */,
 pace:{walk:N.land,run:N.land,turn:N.turns,quick:9},stride:{walk:N.land,run:N.land},sight:{far:N.finds,arc:2.4,near:N.hears},
 pack:{size:N.pack,leash:N.leash,patience:N.patience,from:'water',watch:[0,0],turns:1,together:0,ring:[3,4],open:1.5,call:[13,.3],seat:1.9,roams:[10,18],does:['idle']},
 moves:{idle:'idle',walk:'walk',run:'walk',watch:'watch',ready:'ready',alert:'notice',hurt:'reel',step:'flinch',fly:'fly',down:'down',up:'up',die:'die'},
 attacks:[blow('rise',N.rise,{shape:'spot',r:N.rise.spot/2,high:.35}),blow('push',N.push,{shape:'lane',length:N.push.long,half:N.push.half,nose:.45,push:.05/* the metres are pushed here: moved */}),blow('rim',N.rim,{at:.05,inner:N.rim.inner,reach:N.rim.reach,arc:N.rim.arc,step:.25})]};

class Diver extends Body{
 constructor(r,shell,herd){super(r,herd);this.shell=shell;this.under=1;this.sink=0;this.blows_=0;this.broken=false;this.lean=[-1.571,0];this.pours=0;shell.fn=(n,d)=>{if(this.q)herd.say(n,this.q,d)}}
 get hunts(){return super.hunts&&!(this.under>.5)}
 place(x,y,z,f){super.place(x,y-this.sink,z,f);this.at.y=y-this.sink}
 play(w,o={}){if(!w)return;if(this.broken){const m={rim_wind:'cut_wind',rim:'cut',rim_rest:'cut_rest'}[w];if(m)return super.play(m,o)}if(this.under>.5&&/^(idle|walk|watch|ready|rest|notice)$/.test(w)){this.word=w;this.foot=false;if(this.r.clip!=='under')this.r.play('under');return}super.play(w,o);if(this.broken&&/^(ready|idle|watch)$/.test(this.r.clip))this.r.play('bare')}
 gait(){const c=this.under>.5?'under':this.broken?'walk':'carry';if(c!==this.r.clip)this.r.play(c)}
 hide(on=true){super.hide(on);if(on&&!this.shell.L)this.shell.hide(true);if(!on)this.shell.hide(false)}
 frame(){return this}
}
const key=(K,u)=>{let i=0;while(i<K.length-1&&K[i+1][0]<=u)i++;const a=K[i],b=K[i+1];if(!b)return[a[1],a[2]];const k=ss((u-a[0])/(b[0]-a[0]));return[a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]};

class Divers extends Bed{
 constructor(L,shells){super(L,N);this.shells=shells;this.moved=[];this.last=-9;this.pause=.8;this.did=''}
 enter(w,prime){Herd.prototype.enter.call(this,w,prime);for(const c of this.L)w.own?.sea?.wake?.who?.push({o:c.root,hips:c.bones.Hips,L:['Left','Right'].map(s=>['Leg','Foot'].map(n=>({j:c.bones[s+n],r:.13})))});for(const s of this.shells){w.join(s.b);w.own?.known?.(s.b.root);prime(w,s.b.root)}}
 begin(F,host){Herd.prototype.begin.call(this,F,host);this.place_=F.arena.w?.place;for(let i=0;i<this.L.length;i++){const r=this.L[i];r.ground=(x,z)=>(F.arena.y(x,z)??0)-(r.diver?.sink||0)}return this}
 body(i){const r=this.L[i],d=r.diver=new Diver(r,this.shells[i],this);this.shells[i].whole();this.shells[i].hide(false);return d}
 level(x,z){return this.place_?.sea?.()??0}
 wet(q){return this.deep_(q.x,q.z)}

 /* ---- where they go ---- */
 seaward(W,h){if(!W.water)return 0;const e=.6;return Math.atan2(W.water(h.x-e,h.z)-W.water(h.x+e,h.z),W.water(h.x,h.z-e)-W.water(h.x,h.z+e))}
 // the nearest deep water to him, and so far it is from him
 pool(W,h){const s=this.seaward(W,h);let best=null;for(const o of[0,.35,-.35,.7,-.7])for(let r=2.3;r<8;r+=.35){const x=h.x+Math.sin(s+o)*r,z=h.z+Math.cos(s+o)*r;if(this.deep_(x,z)>=N.deep+.05&&W.on(x,z,.45)){if(!best||r+Math.abs(o)*.6<best[2])best=[x,z,r];break}}return best}
 // one waits in the water, one comes from the front, one goes round
 roles(k,dt){if((k.roles_=(k.roles_||0)-dt)>0)return;k.roles_=.2;const W=k.W,h=W.hero,L=k.live,pool=this.pool(W,h),sea=this.seaward(W,h),near=pool&&pool[2]<=N.rise.to-.3,way=q=>hyp(q.x-h.x,q.z-h.z);let left=[...L];
  const R_=near?(left.includes(k.riser)&&!k.riser.b.broken&&!(k.riser.cool>1.2)?k.riser:left.filter(q=>!q.b.broken&&!(q.cool>1.2)).sort((a,b)=>this.wet(b)-this.wet(a)||way(b)-way(a))[0]):null;k.riser=R_||null;if(R_){R_.b.role='rises';R_.b.post=[pool[0],pool[1]];left=left.filter(q=>q!==R_)}
  const P_=left.includes(k.front)?k.front:left.sort((a,b)=>way(a)-way(b))[0];k.front=P_;
  left.forEach((q,i)=>{const b=q.b,front=q===P_,at=Math.atan2(q.x-h.x,q.z-h.z),side=b.hand??=i%2?1:-1;/* the first between him and the sea, the other round to his side and behind */let a=front?sea:sea+side*2.0;const rest=q.cool>.5;let r=rest?3.3:front&&!b.broken?2.0:1.5;const e=turn(a,at);if(Math.abs(e)>.7){a=at+Math.sign(e)*.7;r=Math.max(r,2.3)}let x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r;const out=W.water?W.water(x,z)-N.shore:0;if(out>0){x+=Math.sin(sea)*out;z+=Math.cos(sea)*out}b.role=front?'front':'round';b.post=[x,z]})}
 held(q,dt){const b=q.b,S=q.state,W=q.W,h=W.hero;if(!q.lives||S==='hurt'||S==='fly'||S==='down'||S==='up'||S==='strike')return null;const wet=this.wet(q),hunt=q.pack?.mode==='hunt';if(S==='alert'){b.goal=wet>=N.deep&&!b.broken?1:0;return null}
  const o=q.order;let ex=0,ez=0;if(hunt&&b.post){ex=b.post[0]-q.x;ez=b.post[1]-q.z}else if(o?.x!==undefined){ex=o.x-q.x;ez=o.z-q.z}const e=hyp(ex,ez),far=e>(b.goes?.15:hunt?.35:.5),d=hyp(h.x-q.x,h.z-q.z);b.goes=far;
  b.goal=!b.broken&&wet>=N.deep&&(!hunt||b.role==='rises'||e>1.6&&d>2.2)?1:0;let a=Math.atan2(ex,ez);if(far&&e>1.2){if((q.asks=(q.asks||0)-dt)<=0){const w=W.line(q.x,q.z,q.x+ex,q.z+ez)?null:W.path(q.x,q.z,q.x+ex,q.z+ez);if(w!==undefined){q.way=w;q.asks=.4}}if(q.way)a=Math.atan2(q.way[0]-q.x,q.way[1]-q.z)}
  const top=!hunt?.8:b.under>.6?N.under:wet>.03?N.wades:b.broken?N.bare:N.land,want=far?top*cl(e/.7,.35,1):0;q.speed+=cl(want-q.speed,-10*dt,10*dt);const was=q.state;q.state=far?'go':'stay';const look=hunt&&d<7?Math.atan2(h.x-q.x,h.z-q.z):far?a:null;if(look!==null)q.face+=cl(turn(look,q.face),-N.turns*dt,N.turns*dt);
  /* his legs follow how fast he goes */const w=q.speed>.25?'walk':'idle';if(b.word!==w||was!==q.state||(b.r.clip==='under')!==(b.under>.5))b.play(w);b.wayA=far?a:b.wayA??a;return[Math.sin(b.wayA)*q.speed*dt,Math.cos(b.wayA)*q.speed*dt]}

 /* ---- the blows: one at a time, by the one clock of the place (roam-attack.js: Turns) ---- */
 room(q,a,most){const s=Math.sin(a),c=Math.cos(a);let y=q.y;for(let d=.4;d<=most;d+=.25){const h=q.W.y(q.x+s*d,q.z+c*d);if(h===null||Math.abs(h-y)>.55||!q.W.on(q.x+s*d,q.z+c*d,.2))return d-.25;y=h}return most}
 blows(k){const W=k.W,h=W.hero,T=W.turns;if(!T||h.down||h.held||T.busy()||W.t-this.last<this.pause||free(this.F.fx)<1)return;const C=[];
  for(const q of k.live){const b=q.b;if(!q.free||q.iced||q.cool>0||Math.abs(h.y-q.y)>1.3)continue;const x=h.x-q.x,z=h.z-q.z,d=hyp(x,z),a=Math.atan2(x,z),faces=Math.abs(turn(a,q.face))<.45;
   if(b.under>.9&&!b.broken&&d>=N.rise.from-.1&&d<=N.rise.to){if(W.on(h.x,h.z,.3)&&this.wet(q)>=N.deep)C.push([q,'rise',N.rise.warns+N.rise.lands])}
   else if(b.under<.1&&faces){if(!b.broken&&d<=N.push.from&&d>=N.push.near&&b.role!=='round'&&this.room(q,a,N.push.long)>=3)C.push([q,'push',N.push.warns+cl((d-.45-NEAR)/(N.push.long-.45))*N.push.lands]);else if(d<=N.rim.from-.15)C.push([q,'rim',N.rim.warns+.05])}}
  if(!C.length)return;/* the one in the water is nearly there: he goes first */if(k.riser&&this.did!=='rise'&&!C.some(c=>c[1]==='rise')&&k.riser.free&&(k.waits=(k.waits||0)+1)<90)return;k.waits=0;C.sort((a,b)=>(a[1]===this.did)-(b[1]===this.did)||b[0].waited-a[0].waited);const [q,n,on]=C[0];if(!T.fits(on)||W.t+on<(T.land??-9)+.8)return;const A=A_(q,n);T.says(A.wind+A.strike);T.land=W.t+on;this.did=n;this.last=W.t+on;this.pause=some(N.pause);k.note('strikes',{id:q.id,blow:n});q.waited=0;q.b.thrust=false;q.strikes(A)}

 /* ---- the shell holds ---- */
 covers(q){const b=q.b;return!b.broken&&!q.iced&&!(q.caught>0)&&!/^(hurt|fly|down|up)$/.test(q.state)&&!(does(q,'rise')&&q.t>q.now.wind+q.now.strike*.6&&q.t<q.now.len-.25)}
 hurt(q,b){const own=q.K.own,f=own.hurt,B=q.b,h=q.W.hero;if(this.covers(q)&&!b.burnt&&b.strike&&Math.abs(turn(Math.atan2(h.x-q.x,h.z-q.z),q.face))<N.shell.front){const w=b.push?.way||b.way||[0,1];B.clang=q.W.t;B.blows_++;q.W.note?.('blocked',{id:q.id,blows:B.blows_});if((b.weight??1)>=N.shell.heavy||B.blows_>=N.shell.blows)return this.breaks(q,w);B.shell.hit(.9);this.chips(b.p||[q.x+Math.sin(q.face)*.5,q.y+1,q.z+Math.cos(q.face)*.5],w,14);this.say('blocks',q);return}
  own.hurt=null;try{q.hurt(b)}finally{own.hurt=f}}
 breaks(q,w){const B=q.b;B.broken=true;B.goal=0;B.shell.breaks(w);this.chips([q.x+Math.sin(q.face)*.5,q.y+1,q.z+Math.cos(q.face)*.5],w,70);this.say('breaks',q);this.F.note('shell',{id:q.id});const c=this.F.fx?.cam;if(c)c.shake=Math.max(c.shake,.35);q.stops();q.landed=true;q.staggers(.7,[w[0]*.7,w[1]*.7]);q.tipped=true}
 chips(p,w,n){const g=this.F.fx?.g;if(g)for(let i=0;i<n;i++)g.bit(p[0]+pn()*.18,p[1]+pn()*.3,p[2]+pn()*.18,w[0]*(1+R()*2)+pn()*1.6,.5+R()*2.2,w[1]*(1+R()*2)+pn()*1.6,.4+R()*.5,.006+R()*(n>30?.018:.008),2,1)}
 told(n,q,e,v){const b=q?.b;if(n==='steps')return;if(n==='wounds'&&does(q,'push')&&!b.thrust){b.thrust=true;this.moved.push({x:Math.sin(q.face),z:Math.cos(q.face),m:N.push.push,T:.34,t:0})}
  if(n==='struck'&&e.b){const P=e.b.push,w=P?.way||e.b.way||[0,1];if(!e.iced&&!q.iced)this.bleeds(e.p||e.b.p,w,e.dies?1:.6);if(!e.dies)b.r.hit(w[0],w[1],cl(.4+(P?.metres||0)*.3,.4,1.3))}
  if(n==='dies'&&b){b.goal=0;const w=e.b?.push?.way||[0,0];b.shell.drops(w)}if(n==='lands'){if(b.air)b.lands();this.splash(q.x,q.z,.6,14,cl((e.v||3)/6,.4,1))}this.say(n,q,e)}
 say(n,q,d={}){(q.voice||this.voice)?.hear(n,{id:q.id,x:q.x,z:q.z,wet:this.deep_(d.x??q.x,d.z??q.z)>.03,...d})}

 step(dt,raw,beasts){for(const q of beasts)if(q.b.q!==q){q.b.q=q;q.b.goal=1;/* shell, not flesh, while it holds (gpu/hit-fx.js: bony) */const K=q.K;q.K=Object.create(K,{bony:{get:()=>q.W.t-(q.b.clang??-9)<.05}})}
  if(dt>0){for(const P of new Set(beasts.map(q=>q.pack)))if(P?.mode==='hunt'){this.roles(P,dt);this.blows(P)}else if(P)for(const q of P.all)q.b.post=null;
   for(const q of beasts)this.dives(q,dt);this.moved=this.moved.filter(m=>{const a=ss(m.t/m.T);m.t+=dt;const d=m.m*(ss(m.t/m.T)-a);if(!this.F.fallen)beasts[0]?.W.shove(m.x*d,m.z*d);return m.t<m.T})}
  Herd.prototype.step.call(this,dt,raw,beasts);this.carries(dt)}
 // under, and up again: water closes over him, and runs off the shell
 dives(q,dt){const b=q.b,was=b.under,wet=this.wet(q);let to=q.lives?b.goal??0:0,v=2;if(/^(hurt|fly|down|up)$/.test(q.state)||q.caught>0)to=0;if(q.state==='strike'){to=does(q,'rise')&&q.t<q.now.wind-.06?1:0;v=8}if(wet<N.deep*.6&&!does(q,'rise'))to=0;b.under=to>was?Math.min(1,was+dt*1.8):Math.max(0,was-dt*v);
  b.sink=ss(b.under)*.64;q.stands=!(b.under>.75);if(was>.75&&b.under<=.75){b.pours=1.1;this.say('surfaces',q);this.splash(q.x,q.z,.7,does(q,'rise')?40:22,does(q,'rise')?1.6:1)}if(was<.5&&b.under>=.5){this.say('dives',q);this.splash(q.x,q.z,.5,10,.7)}
  const g=this.F.fx?.g;if(!g)return;const lv=this.level(q.x,q.z);if(b.under>.8){const wind=does(q,'rise');if(R()<dt*(wind?34:q.speed>1?14:2.5)){const a=R()*TAU,r=.35+R()*.4,x=q.x+Math.sin(a)*r,z=q.z+Math.cos(a)*r;this.wake?.drop(x,z,.12,wind?.03:.012,.5);g.puff(x,lv+.03,z,pn()*.2,.2+R()*.5,pn()*.2,.3+R()*.3,.02+R()*.04,.45,WHITE)}
   if(wind){const s=q.spot||[q.W.hero.x,q.W.hero.z];for(let i=0;i<2;i++)if(R()<dt*40){const a=R()*TAU;this.silt(s[0]+Math.sin(a)*N.rise.spot*.42,s[1]+Math.cos(a)*N.rise.spot*.42,.12,1.3,2)}}}
  if(b.pours>0){b.pours-=dt;const s=Math.sin(q.face),c=Math.cos(q.face),y=q.y+(q.high||0);for(let i=0;i<4;i++)if(R()<b.pours){const u=pn()*.48,x=q.x+s*.5+c*u,z=q.z+c*.5-s*u;g.puff(x,Math.max(lv,y)+.5+R()*.6,z,pn()*.2,-.6-R(),pn()*.2,.35+R()*.25,.02+R()*.04,.5,WHITE)}}}
 // shell and blade, when the men stand where they stand
 carries(dt){const cam=this.L[0].cam,floor=(x,z)=>this.F.arena.y(x,z)??-9;for(const q of this.beasts){const b=q.b,s=b.shell,r=b.r;if(q.done&&!s.L){s.hide(true);continue}if(!r.root.visible&&!s.L){s.hide(true);continue}const e=r.points.gripL.matrixWorld.elements;r.root.updateMatrixWorld(true);const A=q.state==='strike'?q.now:null;let K=LEANS.rest,u=0;if(A){const E=A.wind+A.strike,t=q.t,n=A.name,p=t<A.wind?0:t<E?1:2;K=LEANS[n+['_wind','','_rest'][p]]||K;u=p===0?t/A.wind:p===1?(t-A.wind)/A.strike:(t-E)/(A.len-E)}let [pt,yw]=key(K,cl(u));if(!A){pt+=(-1.571-pt)*ss(b.under);if(q.state==='hurt')pt-=.25}
   const k=A?1-Math.exp(-dt*26):1-Math.exp(-dt*9);b.lean[0]+=(pt-b.lean[0])*k;b.lean[1]+=(yw-b.lean[1])*k;const face=b.yaw??q.face,lv=this.level(q.x,q.z),bob=.02*Math.sin(this.t*1.7+q.x);
   s.step(q.iced?0:dt,{at:[e[12],e[13],e[14]],yaw:face+b.lean[1],pitch:b.lean[0],flat:b.under,top:[q.x+Math.sin(face)*.34,lv-.10+bob,q.z+Math.cos(face)*.34],hand:r.points.gripR,floor,cam})}}
 show(raw){const L=[];for(const q of this.beasts||[]){const A=q.now;if(!q.lives||q.iced||q.caught>0||q.state!=='strike'||!A||q.landed||q.t>=A.wind+A.strike)continue;const p=cl(q.t/A.wind),h=q.W.hero;if(A.name==='rise'){const s=q.spot||[h.x,h.z];L.push([q.b,{soft:true,x:s[0],y:q.W.y(...s)??q.y,z:s[1],face:0,a:-Math.PI,b:Math.PI,r:0,R:A.r,spot:true,p}])}
   else if(A.name==='push'){const b=q.b;if(q.t<A.wind||!b.from)b.from=[q.x,q.z,this.room(q,q.face,N.push.long)];L.push([q.b,{soft:true,x:b.from[0],y:q.y,z:b.from[1],face:q.face,half:A.half,r:.4,R:b.from[2],p}])}else L.push([q.b,{soft:true,x:q.x,y:q.y,z:q.z,face:q.face,a:-A.arc,b:A.arc,r:A.inner,R:A.reach,p:cl(q.t/A.lands)}])}give(this.F.fx,'shelldiver',L,raw)}
 hears(b,n,d){const q=b.q;if(!q||!this.F)return;const far=hyp(d.x-this.F.pos.x,d.z-this.F.pos.z);if(far>26)return;const at={x:d.x,z:d.z};if(n==='step'){if(b.under>.5)return;this.say('steps',q,at);if(this.deep_(d.x,d.z)>.03)this.wake?.drop(d.x,d.z,.2,.02,.5);else if(far<16)this.w?.trail?.press(d.x,d.z,.09,.5)}else if(n==='sets'){this.say('sets',q,at);this.silt(d.x+Math.sin(d.yaw)*.6,d.z+Math.cos(d.yaw)*.6,.3,1.4,5)}else if(n==='knees'||n==='body_down'){this.say('body',q,at);this.splash(d.x,d.z,.5,10,n==='knees'?.5:.9)}}
}
export default{...SHELLDIVER,
 async load({ctx,n}){const [{create},{prime},{Sound},DOES]=await Promise.all([import('./hauler.js'),import('./fight-fx.js'),import('./shelldiver-own-snd.js'),import('./shelldiver-clips.js')]),L=[],S=[];for(let i=0;i<n;i++){L.push(await create({assets:ctx.assets,seed:i+61,kind:'shelldiver',does:DOES}));S.push(await DiverShell.make(ctx.assets))}const H=new Divers(L,S);
  return{root:L[0].root,size:N.size,Sound,enter:w=>H.enter(w,prime),begin:(F,host)=>H.begin(F,host),body:i=>H.body(i),frame:q=>q.b,step:(dt,raw,b)=>H.step(dt,raw,b),show:raw=>H.show(raw),herd:H}},
 own:{held:(q,dt)=>q.b?.herd?.held(q,dt)??null,hurt:(q,b)=>q.b.herd.hurt(q,b),hears:(n,q,e,v)=>q?.b?.herd?q.b.herd.told(n,q,e,v):undefined,/* he was let go, and they are whole again: so are their shells */mends:q=>{const b=q.b;if(!b.q)return;b.blows_=0;if(b.broken){b.broken=false;b.shell.whole();b.goal=1}},dies:(q,b)=>q.b.herd.ends(q,b)}};
