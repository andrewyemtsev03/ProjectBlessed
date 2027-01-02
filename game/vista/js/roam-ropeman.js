// THE ROPE MEN of a roaming place: lean masked men who never come near. How a pack finds him and gives up is roam-pack.js, what becomes of one of them roam-beast.js, the body hauler.js with a table of moves of its own (ropeman-clips.js), sling and hook rope-line.js, their voice ropeman-snd.js. Here is what is theirs alone: where they stand, and their two blows.
//   They stand off in a wide arc, never one behind another, and go backward before him, the slings turning over their heads. THE SLING turns faster and leans toward him, a lane opens from the man to where he stands, and the stone is there .35 s after it is let go: walk across. THE HOOK is let out over the stones behind the man and comes down a lane of its full length: it pulls whom it meets two metres toward a man without a weapon, and lets go of him.
//   Whom he reaches stays where he is, and pushes him off: that does no harm.
//   WITH THE HAULERS (roam-hauler.js) they are one watch: who finds him calls the others, they stand on the same side of him, so that the other stays open, and the stone goes where the rope is about to drive him.
//
// ==== THE OWNER'S NUMBERS: everything that says how hard they are. After the Rope men's card (design/world/first-green/creatures.md); what the card does not say is a proposal, never tried by the owner. Change them here and nowhere else ====
export const NUMBERS={
 pack:[3,3],        // so many of them
 health:30,         // one stroke of the longsword. The hero has 100
 size:.95,          // 1.85 metres
 notices:12,        // metres at which one that looks his way sees him; from `hears` on it needs no eyes
 hears:3,
 leash:22,          // metres beyond their own ground they follow him
 patience:3.5,      // seconds out there before they turn round
 walk:1.4,          // metres a second, among themselves
 back:3.0,          // backward, and sideways, before him. He runs 4.6
 keeps:[7,10],      // metres from him
 reached:2.6,       // so near he does not go back any more
 arc:.80,           // radians between two of them round him
 sling:{damage:7,push:.35,warns:.90,locks:.30,flies:.35,rests:1.00,half:.35,from:6,to:11},
 hook:{damage:6,pulls:2.0,warns:1.10,locks:.38,flies:.25,rests:1.40,long:8,half:.40,from:4,to:8,again:[9,13]/* seconds before any of them has a hook ready again */,least:4/* a lane shorter than that is not worth it */},
 shove:{metres:1.3,warns:.60,locks:.20,lasts:.12,rests:.80,reach:1.7,arc:.6,from:1.5},// off him, no damage
 next:.9,           // one throws, the next so long after
 rests:[5,7],       // seconds between two throws of the same man
 withRope:[7,9],    // the same when Haulers are with them
 driven:1.8,        // metres beyond him, the way the rope runs, where they aim then
 calls:14};         // metres between two grounds of the watch: nearer than that they fight as one
// ================================================================================================================================================
import {Herd} from './roam-hog.js';import {Body} from './roam-hauler.js';import {RopeLine} from './rope-line.js';import {NEAR} from './roam-attack.js';import {give,free} from './roam-marks.js';
const N0=NUMBERS,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),hyp=Math.hypot,some=([a,b])=>a+(b-a)*Math.random(),TAU=Math.PI*2;
const blow=(name,B,strike,o)=>({name,times:[B.warns,B.locks,strike,B.rests],near:99/* never chosen by one of them for himself: Ropemen.blows */,dmg:B.damage??0,push:B.push??.05,cool:[.5,.6],...o});
export const ROPEMAN={id:'ropeman',name:'Rope man',r:.36,h:1.72,hp:N0.health,light:true,open:true,apart:1.1,varies:.02,back:1.2,bowls:8,lies:9,sinks:1.8,down:.9,rises:.95,alert:.7,steps:1e9/* his feet tell for themselves */,
 pace:{walk:N0.walk,run:N0.back,turn:5,quick:9},stride:{walk:N0.walk,run:N0.back},sight:{far:N0.notices,arc:1.3,near:N0.hears},
 pack:{size:N0.pack,leash:N0.leash,patience:N0.patience,turns:1,together:0,ring:N0.keeps,open:1.5,call:[13,.3],seat:1.5,roams:[14,26],does:['idle','coil','rest']},
 moves:{idle:'idle',walk:'walk',run:'walk',rest:'rest',coil:'coil',feed:'coil',watch:'watch',ready:'ready',alert:'notice',hurt:'reel',step:'flinch',fly:'fly',down:'down',up:'up',die:'die'},
 attacks:[blow('sling',N0.sling,N0.sling.flies,{shape:'lane',length:N0.sling.to,half:N0.sling.half,nose:0}),blow('hook',N0.hook,N0.hook.flies,{shape:'lane',length:N0.hook.long,half:N0.hook.half,nose:0}),blow('shove',N0.shove,N0.shove.lasts,{shape:'sector',reach:N0.shove.reach,arc:N0.shove.arc})]};
const does=(q,n)=>q.state==='strike'&&q.now?.name===n,A_=(q,n)=>q.A.find(A=>A.name===n);

class Man extends Body{
 constructor(r,line,herd){super(r,herd);r.bears(-1);this.line=line;this.aim=[0,0];this.len=0;this.mv=[0,0];this.met=false;this.G=[0,0,0];this.O=[0,0,0];line.on((n,d)=>{const q=this.q;if(q&&herd.F&&q.lives)herd.say('round',q,d)})}
 play(w,o={}){if(this.hunts&&/^(idle|ready|walk|run)$/.test(w)){this.word=w;this.foot=false;if(this.r.clip!=='swings')this.r.play('swings');return}super.play(w,o)}
 gait(){const c=this.hunts?'swings':'walk';if(c!==this.r.clip)this.r.play(c)}
 hide(on=true){super.hide(on);this.line.hide(on)}
 hands(){const P=this.r.points,g=(p,o)=>{const e=p.matrixWorld.elements;o[0]=e[12];o[1]=e[13];o[2]=e[14];return o};return[g(P.gripR,this.G),g(P.gripL,this.O)]}
}

class Ropemen extends Herd{
 constructor(L,lines){super(L,N0);this.lines=lines;this.last=-9;this.hooks=2+2*Math.random();this.moved=[];this.modes=new Map()}
 enter(w,prime){super.enter(w,prime);for(const l of this.lines){w.join(l.b);w.own?.known?.(l.b.root);prime(w,l.b.root)}}
 body(i){return new Man(this.L[i],this.lines[i],this)}
 near(){}apart(){}
 say(n,q,d={}){(q.voice||this.voice)?.hear(n,{id:q.id,x:q.x,z:q.z,...d})}

 /* ---- the watch: the Haulers beside them ---- */
 // pairs that are after him now: where they stand round him, and the one that runs
 pairs(){const S=new Set();for(const q of this.host?.all||[]){const p=q.b?.pair;if(p?.tied&&q.lives&&q.pack.mode==='hunt')S.add(p)}return[...S]}
 // who finds him calls the other kind
 calls(){const L=(this.host?.packs||[]).filter(p=>p.kind.id==='hauler'||p.kind.id==='ropeman');for(const p of L){const was=this.modes.get(p);this.modes.set(p,p.mode);if(p.mode!=='hunt'||was==='hunt'||was===undefined)continue;for(const o of L)if(o!==p&&(o.mode==='calm'||o.mode==='home')&&hyp(o.area.x-p.area.x,o.area.z-p.area.z)<N0.calls&&o.live.length){o.found(o.live[0],'called');this.modes.set(o,'hunt')}}}

 /* ---- where they stand ---- */
 stands(k,dt){if((k.spots_=(k.spots_||0)-dt)>0)return;k.spots_=.25;const L=k.live,h=k.W.hero,W=k.W;if(!L.length)return;const P=this.pairs(),at=p=>Math.atan2((p.a.x+p.b.x)/2-h.x,(p.a.z+p.b.z)/2-h.z),mean=A=>Math.atan2(A.reduce((s,a)=>s+Math.sin(a),0),A.reduce((s,a)=>s+Math.cos(a),0)),B=P.map(at);
  /* on the side where the ropes are, else where they are themselves: behind him it stays open */const mid=mean((B.length?B:L.map(q=>Math.atan2(q.x-h.x,q.z-h.z)))),R=L.map(q=>[q,turn(Math.atan2(q.x-h.x,q.z-h.z),mid)]).sort((a,b)=>a[1]-b[1]),had=[];
  R.forEach(([q],i)=>{let a=mid+(i-(R.length-1)/2)*N0.arc;/* not through the heads of a pair */for(const b of B){const e=turn(a,b);if(Math.abs(e)<.34)a=b+(e<0?-1:1)*.34}const d=cl(hyp(q.x-h.x,q.z-h.z),N0.keeps[0]+.4,N0.keeps[1]-.6);let to=null;for(const e of[0,.2,-.2,.45,-.45,.8,-.8,1.2,-1.2]){for(const r of[d,8.5,7.3,6.2]){const x=h.x+Math.sin(a+e)*r,z=h.z+Math.cos(a+e)*r,y=W.y(x,z);if(y!==null&&Math.abs(y-h.y)<.9&&W.on(x,z,.5)&&had.every(o=>hyp(o[0]-x,o[1]-z)>1.6)){to=[x,z];break}}if(to)break}q.b.spot=to||[q.x,q.z];had.push(q.b.spot)})}
 // instead of the rules' own way, metres to go in this moment
 held(q,dt){const b=q.b;if(q.state==='strike')return this.strikes(q,dt);if(!q.free||q.pack?.mode!=='hunt'||!b.spot){b.mv[0]=b.mv[1]=0;return null}
  const h=q.W.hero,hx=h.x-q.x,hz=h.z-q.z,d=hyp(hx,hz)||1;/* reached he stays */if(d<N0.reached)b.met=true;else if(d>N0.reached+1.2)b.met=false;let x=b.spot[0]-q.x,z=b.spot[1]-q.z;const l=hyp(x,z),v=b.met||l<(b.goes?.15:.55)?0:Math.min(N0.back,l*3),k=1-Math.exp(-dt*7);b.goes=v>0;b.mv[0]+=((l?x/l:0)*v-b.mv[0])*k;b.mv[1]+=((l?z/l:0)*v-b.mv[1])*k;q.face+=cl(turn(Math.atan2(hx,hz),q.face),-6*dt,6*dt);q.state=b.goes?'go':'stay';if(b.r.clip!=='swings'&&!/_rest$|notice/.test(b.r.clip)||b.r.over&&b.r.clip!=='swings')b.r.play('swings');return[b.mv[0]*dt,b.mv[1]*dt]}

 /* ---- the blows ---- */
 // how far a lane goes before the ground ends or something stands there
 room(q,face,most){const s=Math.sin(face),c=Math.cos(face);let y=q.y;for(let d=.4;d<=most;d+=.25){const h=q.W.y(q.x+s*d,q.z+c*d);if(h===null||Math.abs(h-y)>.55||!q.W.on(q.x+s*d,q.z+c*d,.12))return d-.25;y=h}return most}
 // whose turn it is: by the one clock of the place, for all kinds on it (roam-attack.js: Turns)
 blows(k){const W=k.W,h=W.hero,T=W.turns;if(!T||h.down||h.held||T.busy()>=3||free(this.F.fx)<1)return;const ok=sec=>T.fits(sec)&&W.t+sec>=(T.land??-9)+.8,L=k.live.filter(q=>q.free&&!q.iced&&Math.abs(h.y-q.y)<.9&&Math.abs(turn(Math.atan2(h.x-q.x,h.z-q.z),q.face))<.5),far=q=>hyp(h.x-q.x,h.z-q.z),begin=(q,A,first,late)=>{T.says(late);T.land=W.t+first;q.b.done=q.b.struck=false;k.note('strikes',{id:q.id,blow:A.name});q.strikes(A);q.done_=true;q.waited=0};
  for(const q of L)if(far(q)<N0.shove.from&&!(q.b.off>0)&&ok(N0.shove.warns)){const A=A_(q,'shove');q.b.off=2.5;q.b.aim=[h.x,h.z];begin(q,A,A.wind,A.wind+A.strike);q.b.r.play('shove_wind');return}
  if(W.t-this.last<N0.next)return;const P=this.pairs(),C=L.filter(q=>q.cool<=0).sort((a,b)=>b.waited-a.waited);
  for(const q of C){const d=far(q),H=N0.hook,S=N0.sling,s=()=>{this.last=W.t;q.b.wait=some(P.length?N0.withRope:N0.rests)};
   if(this.hooks<=0&&d>=H.from&&d<=H.to-.3&&!this.beasts.some(o=>does(o,'hook'))){const first=H.warns+d/H.long*H.flies,a=Math.atan2(h.x-q.x,h.z-q.z);/* not while he still stands under the blow before (fight.js: 1.15 s nothing touches him): it would go by him without an effect */if(W.t+first<(T.land??-9)+1.2)return;if(ok(first)&&this.room(q,a,H.long)>=Math.max(H.least,d)){s();this.hooks=some(H.again);begin(q,A_(q,'hook'),first,H.warns+H.flies);q.b.r.play('hook_wind');return}}
   if(d>=S.from&&d<=S.to&&W.sees(q,h)){const first=S.warns+S.flies;if(ok(first)){s();begin(q,A_(q,'sling'),first,first);q.b.r.play('sling_wind');return}}}}
 // what he aims at: him, or where the rope will drive him
 aims(q){const h=q.W.hero,b=q.b,p=this.pairs().find(p=>p.a.state==='strike'&&p.a.now?.name==='rope'&&p.a.t<p.a.now.wind+p.a.now.strike);let x=h.x,z=h.z;if(p&&q.now.name==='sling'){b.driven=[Math.sin(p.face),Math.cos(p.face)];this.F.note('driven',{id:q.id})}if(b.driven){const X=x+b.driven[0]*N0.driven,Z=z+b.driven[1]*N0.driven;if(q.W.y(X,Z)!==null&&hyp(X-q.x,Z-q.z)<=N0.sling.to+1){x=X;z=Z}}b.aim[0]=x;b.aim[1]=z}
 strikes(q,dt){const b=q.b,A=q.now,t=q.t,E=A.wind+A.strike,n=A.name,h=q.W.hero;if(!A.times)return[0,0];if(t>=E){if(q.part!==2){q.part=2;q.landed=true;q.cool=0;b.r.play(n+'_rest')}if(t>=A.len-dt)b.after=true;return t-dt>=E?null/* the rules end it */:[0,0]/* else they would carry him down his lane with what is left of this moment */}
  if(q.part===-1){q.part=0;b.driven=null}if(t<A.wind-A.lock){this.aims(q);const a=Math.atan2(b.aim[0]-q.x,b.aim[1]-q.z);q.face+=cl(turn(a,q.face),-7*dt,7*dt);b.at0=null;b.len=n==='hook'?this.room(q,q.face,N0.hook.long):cl(hyp(b.aim[0]-q.x,b.aim[1]-q.z)+.35,2,N0.sling.to+1)}
  else if(!b.at0){b.at0=[q.x,q.z];b.way=q.face}
  if(t>=A.wind){if(q.part!==1){q.part=1;b.r.play(n);b.was=0;if(n==='sling'){const s=Math.sin(b.way),c=Math.cos(b.way),x=b.at0[0]+s*b.len,z=b.at0[1]+c*b.len;b.line.looses([x,(q.W.y(x,z)??q.y)+.06,z],A.strike);this.say('looses',q)}else if(n==='hook')this.say('throws',q)}
   const k=cl((t-A.wind)/A.strike),s=Math.sin(b.way),c=Math.cos(b.way);
   if(n==='shove'){if(!b.struck){b.struck=true;const x=h.x-q.x,z=h.z-q.z,d=hyp(x,z)||1;if(d<=N0.shove.reach+NEAR&&Math.abs(turn(Math.atan2(x,z),q.face))<=N0.shove.arc&&!h.safe&&!h.down&&Math.abs(h.y-q.y)<1){this.moved.push({x:x/d,z:z/d,m:N0.shove.metres,T:.28,t:0});this.say('shoves',q);this.F.note('shoved',{id:q.id})}}}
   else{/* the stone, or the hook, goes over the lane: who stands there when it comes by */const at=b.len*k,was=b.was,on=(h.x-b.at0[0])*s+(h.z-b.at0[1])*c,side=Math.abs((h.x-b.at0[0])*c-(h.z-b.at0[1])*s);b.was=at;if(!b.struck&&!h.down&&Math.abs(h.y-q.y)<=1&&side<=A.half+NEAR&&on>was-.25&&on<=at+NEAR){if(h.safe){if(!b.done){b.done=true;this.F.note('through',{id:q.id})}}else{b.struck=true;q.W.note?.('lands',{id:q.id,yes:true});const hp=this.F.hp;q.wounds(A,b.way);const yes=this.F.hp<hp;if(n==='sling'){b.line.stone=null;this.say('stone',q,{hit:true,x:h.x,z:h.z})}else if(yes){b.caught=this.F.pos;this.say('hooked',q,{x:h.x,z:h.z});this.F.note('pulled',{id:q.id});this.moved.push({x:-s,z:-c,m:Math.min(N0.hook.pulls,Math.max(0,on-1.2)),T:.38,t:0,end:()=>{b.caught=null}})}}}}}
  return[0,0]}
 step(dt,raw,beasts){if(dt>0){for(const q of beasts)q.b.q??=q;this.calls();this.hooks-=dt;const K=new Set(beasts.map(q=>q.pack));for(const q of beasts){const b=q.b;b.off=(b.off||0)-dt;/* his own pause begins when he is done */if(b.after&&q.state!=='strike'){b.after=false;q.cool=b.wait||1}}for(const k of K)if(k.mode==='hunt'){this.stands(k,dt);this.blows(k)}
   this.moved=this.moved.filter(m=>{const a=ss(m.t/m.T);m.t+=dt;const d=m.m*(ss(m.t/m.T)-a);if(!this.F.fallen)beasts[0]?.W.shove(m.x*d,m.z*d);if(m.t>=m.T){m.end?.();return false}return true})}
  super.step(dt,raw,beasts);this.throws(dt)}

 /* ---- sling and hook, when the men stand where they stand ---- */
 throws(dt){const cam=this.L[0].cam,floor=(x,z)=>this.F.arena.y(x,z)??-9;for(const q of this.beasts){const b=q.b,l=b.line;if(q.done||!b.root.visible){l.hide(true);continue}const A=q.now,t=q.t,up=q.lives&&(q.pack?.mode==='hunt'||q.state==='strike')&&!/^(hurt|fly|down|up|alert|dead)$/.test(q.state)&&!(q.caught>0),[G,O]=b.hands(),s=Math.sin(q.face),c=Math.cos(q.face);let turns=up?1.35:0,lean=0;
   if(does(q,'sling')){if(t<A.wind){const k=ss(t/(A.wind*.75));turns=1.35+1.75*k;lean=.42*k}else{turns=t<A.wind+.12?2:0;if(t>A.wind+A.strike+.62)turns=1.1;if(t>A.wind+A.strike+.55)l.loaded=true}}else if(does(q,'hook'))turns=t>A.wind+A.strike+1.0?1.1:0;else if(does(q,'shove'))turns=0;else if(up)l.loaded=true;
   l.turn=turns;l.tilt[0]=s*lean;l.tilt[1]=c*lean;
   /* the hook: out behind him over the stones, down the lane, and home */if(does(q,'hook')){const H=l.hook??={x:O[0],y:O[1],z:O[2],s,c,slack:.4},W=A.wind;if(t<W){if(t>.10){const k=ss((t-.10)/(W-.15)),a=q.face+1.75+1.15*k,r=.55+1.25*k,x=q.x+Math.sin(a)*r,z=q.z+Math.cos(a)*r,e=Math.min(1,dt*12);H.x+=(x-H.x)*e;H.z+=(z-H.z)*e;H.y+=(floor(H.x,H.z)+.045-H.y)*e;H.s=Math.sin(a);H.c=Math.cos(a);H.slack=.5;H.wave=0;if(!b.drag){b.drag=true;this.say('drag',q)}if(dt>0&&Math.random()<dt*40)this.dust(H.x,H.y,H.z,1)}b.from=[H.x,H.y,H.z]}
     else if(t<W+A.strike&&!b.caught){const k=cl((t-W)/A.strike),s=Math.sin(b.way),c=Math.cos(b.way),f=ss(k*3),d=b.len*k,x=b.at0[0]+s*d,z=b.at0[1]+c*d;H.x=b.from[0]+(x-b.from[0])*f;H.z=b.from[2]+(z-b.from[2])*f;H.y=Math.max(floor(H.x,H.z)+.05,b.from[1]+(q.y+1.0*(1-k*k)+.05-b.from[1])*f);H.s=s;H.c=c;H.slack=.10;H.wave=.16*(1-k);b.drag=false;b.hit=false;if(k>.9&&!b.struck)b.hit=true}
     else if(b.caught){const p=b.caught;H.x=p.x-s*.12;H.z=p.z-c*.12;H.y=p.y+.95;H.s=s;H.c=c;H.slack=0;H.wave=0}
     else{if(b.hit){b.hit=false;this.dust(H.x,floor(H.x,H.z),H.z,14);this.say('stone',q,{x:H.x,z:H.z})}if(!b.hauls){b.hauls=true;this.say('hauls',q,{x:H.x,z:H.z})}/* home over the ground, by jerks, as his hands go */const d=hyp(H.x-O[0],H.z-O[2]),left=Math.max(.05,W+A.strike+1.0-t),v=Math.min(d,d/left*dt*(1+.7*Math.sin(t*15))),y=floor(H.x,H.z)+.045;if(d>.05){H.x+=(O[0]-H.x)/d*v;H.z+=(O[2]-H.z)/d*v}H.y+=((d<.8?O[1]-.1:y)-H.y)*Math.min(1,dt*12);H.slack=Math.min(1,H.slack+dt*3);H.wave=0;if(d<.25||left<=.05){l.hook=null;b.hauls=false}}}
   else if(l.hook){b.drag=b.hauls=false;b.caught=null;const H=l.hook;b.gone=(b.gone||0)+dt;H.y=Math.max(floor(H.x,H.z)+.045,H.y-4*dt);H.slack=1;const d=hyp(H.x-O[0],H.z-O[2])||1,v=Math.min(d,9*dt);H.x+=(O[0]-H.x)/d*v;H.z+=(O[2]-H.z)/d*v;if(d<.3||b.gone>1.2){l.hook=null;b.gone=0}}
   const flew=l.stone;l.step(q.iced?0:dt,{hand:G,other:O,floor,cam});if(flew&&!l.stone&&flew.k>=1){this.dust(flew.to[0],flew.to[1]-.04,flew.to[2],26);this.say('stone',q,{x:flew.to[0],z:flew.to[2]});q.W.note?.('lands',{id:q.id,yes:false})}}}
 // chips of stone, and a little dust: gone within the second
 dust(x,y,z,n){const A=this.w?.weather;if(!A?.grain)return;for(let i=0;i<n;i++){const a=Math.random()*TAU,v=.3+Math.random()*1.5;A.grain(x,y+.03,z,Math.sin(a)*v,.4+Math.random()*1.8,Math.cos(a)*v,.004+.005*Math.random(),.35+.4*Math.random())}if(n>8&&A.puff)for(let i=0;i<4;i++){const a=Math.random()*TAU;A.puff(x,y+.04,z,Math.sin(a)*.4,.14,Math.cos(a)*.4,.07,.4,.28)}}
 show(raw){const L=[];for(const q of this.beasts){if(!q.lives||q.iced||q.caught>0||q.state!=='strike'||!q.now||q.t>=q.now.wind+q.now.strike)continue;const b=q.b,A=q.now,p=cl(q.t/A.wind),x=b.at0?.[0]??q.x,z=b.at0?.[1]??q.z;if(A.name==='shove')L.push([q,{x:q.x,y:q.y,z:q.z,face:q.face,a:-A.arc,b:A.arc,r:.3,R:N0.shove.reach,p}]);else if(!b.struck&&b.len>0)L.push([q,{x,y:q.y,z,face:b.at0?b.way:q.face,half:A.half,r:.45,R:b.len,p}])}give(this.F.fx,'ropeman',L,raw)}

 /* ---- what is heard, and what the ground shows of it ---- */
 hears(b,n,d){const q=b.q;if(!q||!this.F)return;const far=hyp(d.x-this.F.pos.x,d.z-this.F.pos.z);if(far>26)return;const at={x:d.x,z:d.z};if(n==='step'){this.say('steps',q,at);if(far<16)this.w?.trail?.press(d.x,d.z,.09,.45)}else if(/^cord/.test(n))this.say('coil',q,at);else if(n==='knees'||n==='body_down'){this.say('body',q,at);this.earth(d.x,d.y,d.z,0,0,n==='knees'?.3:.7);if(n!=='knees')this.w?.trail?.press(d.x,d.z,.34,.55)}}
}
export default{...ROPEMAN,
 async load({ctx,n}){const [{create},{prime},{Sound},DOES]=await Promise.all([import('./hauler.js'),import('./fight-fx.js'),import('./ropeman-own-snd.js'),import('./ropeman-clips.js')]),L=[],lines=[];for(let i=0;i<n;i++){L.push(await create({assets:ctx.assets,seed:i+41,kind:'ropeman',does:DOES}));lines.push(await RopeLine.make(ctx.assets))}const H=new Ropemen(L,lines);
  return{root:L[0].root,size:N0.size,Sound,enter:w=>H.enter(w,prime),begin:(F,host)=>H.begin(F,host),body:i=>H.body(i),frame:q=>q.b,step:(dt,raw,b)=>H.step(dt,raw,b),show:raw=>H.show(raw),herd:H}},
 own:{held:(q,dt)=>q.b?.herd?.held(q,dt)??null,hears:(n,q,e,v)=>q?.b?.herd?q.b.herd.told(n,q,e,v):undefined,dies:(q,b)=>q.b.herd.ends(q,b)}};
