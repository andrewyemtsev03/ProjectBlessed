// THE BOUGH APES of a roaming place: lean grey-brown apes at the edge of the trees. How a pack lives and hunts is roam-pack.js, what becomes of one of them roam-beast.js, the animal itself ape.js, its voice ape-snd.js, the stone and the leaves ape-things.js. Here is what is theirs alone:
//   ONE SITS IN A TREE as the fight begins. Leaves come down, its shadow grows on the ground, and it drops. Once; after that it is one of those below
//   ONE THROWS. It sits back at a distance with a stone as big as its head in both hands. What its stone will hit is torn open on the ground, and the stone's shadow runs to it. Nobody takes its place when it is dead
//   THE OTHERS stay a few metres off, hop sideways round him, slap the ground, and come in two at a time, both blows within .3 s, so that one step answers both. When one dies, those beside it jump back
//   IF ONLY THE THROWER IS LEFT it goes up the nearest trunk, throws twice more from up there, and comes down
// WHAT THEY NEED WHERE THEY STAND: two or more trunks within 7 m of the middle of their ground and within 16 m of wherever the last one may be; bare from the ground to 6.5 m and not thicker than .45 m (radius), the crown not lower than 7.5 m or it hides them (treefern-12 is right, treefern-8 is not); 3 m of open flat ground all round each trunk, for the drop; and 14 m of open ground across for the rest
//
// ==== THE OWNER'S NUMBERS: everything that says how hard they are. Times, places and damage are the card's (design/world/first-green/creatures.md, 7); `proposal`: the card is silent there and nobody has played it. Change them here and nowhere else ====
export const NUMBERS={
 pack:[3,5],        // so many of them
 health:60,         // the hero has 100
 size:1,            // 1: 1.6 metres upright, 1.1 on its knuckles
 notices:12,hears:3.5,       // metres at which one that looks his way sees him; and at which it needs no eyes (proposal)
 leash:20,patience:3.5,      // metres beyond their own ground they follow him; seconds out there before they turn round (proposal)
 walk:1.5,run:5.5,hops:2.6,  // metres a second: on its knuckles, in full run, sideways (walk, hops: proposal)
 keeps:[3.2,5],     // metres from him, those whose turn it is not
 pause:[1.4,2.1],   // seconds between two attacks of those below (proposal)
 rests:[1.8,2.8],   // seconds one of them waits after its own blow (proposal)
 waits:1.8,         // seconds the first one there waits for a second, so that they strike together (proposal)
 //      warns: the whole tell   locks: for so much of its end the place no longer moves   lands / flies: the blow itself   rests: it is open   spot: metres across
 fists:{damage:10,push:.7,warns:.80,locks:.28,lands:.14,rests:.90,spot:1.1,from:2.2,lunge:2.9/* so far from it the spot can lie at most, if he walks away meanwhile (proposal) */},
 stone:{damage:7,push:.4,warns:1.00,locks:.35,flies:.60,rests:1.20,spot:.7,from:6,to:11,again:[3.2,4.6]/* seconds before it throws again (proposal) */},
 drop:{damage:10,push:.8,warns:.90,locks:.30,lands:.20,rests:1.00,spot:1.2,far:5.5/* so far from the trunk it can come down */,waits:7/* seconds: if he keeps away from the tree that long it climbs down (both proposals) */},
 climbs:{sec:1.0,high:5,last:3.2/* the last one goes only so high, for from above it must be seen (proposal) */,throws:2,again:1.1/* seconds between the two stones */,within:16/* metres: a trunk farther off than that is not worth it */}, // the last one
 jumps:{back:3,sec:.5,beside:4}};  // metres, seconds; those who were so near the one that died
// ================================================================================================================================================
import {Herd} from './roam-hog.js';import {Body} from './roam-hauler.js';import {ApeThings} from './ape-things.js';import {NEAR} from './roam-attack.js';import {give,free} from './roam-marks.js';
const N0=NUMBERS,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),hyp=Math.hypot,some=([a,b])=>a+(b-a)*Math.random(),TAU=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k;
const GAP=.10/* between its round place and the bark */,ARM=.74/* metres its fists come down ahead of it */,LEAP=1.35/* how much later than evenly it comes down: it lets go, and falls */;
const blow=(name,B,strike)=>({name,times:[B.warns,B.locks,strike,B.rests],near:99/* never chosen by one of them for itself: Apes.blows */,from:2.2,dmg:B.damage,push:B.push,cool:N0.rests,shape:'spot',r:B.spot/2});
export const APE={id:'ape',name:'Bough ape',r:.34,h:1.25,hp:N0.health,light:true,open:true,apart:1.0,varies:.06,back:1.1,bowls:8,lies:9,sinks:1.6,down:.7,rises:.6,alert:.6,steps:1e9/* its feet and knuckles tell for themselves */,
 pace:{walk:N0.walk,run:N0.run,turn:6,quick:16},stride:{walk:N0.walk,run:N0.run},sight:{far:N0.notices,arc:1.4,near:N0.hears},
 pack:{size:N0.pack,leash:N0.leash,patience:N0.patience,turns:2,together:0,ring:[N0.keeps[0]+.4,N0.keeps[1]],hold:{many:1,at:[N0.keeps[0],N0.keeps[0]+.7]},circle:{at:[N0.keeps[0]+.4,N0.keeps[1]-.2]},open:1.5,call:[13,.3],seat:1.5,roams:[14,26],does:['rest','feed','idle'],flinch:{within:N0.jumps.beside,sec:N0.jumps.sec,back:N0.jumps.back}},
 moves:{idle:'idle',walk:'walk',run:'walk',circle:'hop',rest:'rest',feed:'feed',watch:'watch',ready:'ready',alert:'notice',hurt:'reel',step:'jump',fly:'thrown',down:'down',up:'up',die:'die'},
 attacks:[blow('fists',N0.fists,N0.fists.lands),blow('stone',N0.stone,N0.stone.flies),blow('drop',N0.drop,N0.drop.lands)]};
const A_=(q,n)=>q.A.find(A=>A.name===n),does=(q,n)=>q.state==='strike'&&q.now?.name===n;

class Ape extends Body{
 constructor(r,things,herd){super(r,herd);this.skins={boughape:[r.mesh.material]};this.things=things;this.tree=null;this.spot=null;this.slaps=1+2*Math.random();this.mv=[0,0];this.at3=[0,0,0]}
 // up in a tree, and as long as it strikes, it is herd.held that says what its body does
 play(w,o={}){if(w==='thrown'){this.word=w;this.foot=false;this.r.play('thrown');this.air=true;return}if(this.tree&&this.q?.lives)return;if(w==='hop'||w==='walk'){this.word=w;this.foot=true;this.gait();return}if(w==='down'){this.word=w;this.foot=false;return this.lands()}if(w==='die'){this.word=w;this.foot=false;if(!this.q?.fly)this.r.play('die');return}if(w==='idle'&&this.hunts)w='ready';this.word=w;this.foot=false;if(w==='ready'&&this.herd.throwing(this.q)){this.r.play('hold',{keep:true});return}this.r.play(w,w==='ready'?{keep:true}:o.fade===0?{from:o.from}:{})}
 gait(){const c=this.word==='hop'?'hop':this.things.held?'carry':'walk';if(c!==this.r.clip)this.r.play(c)}
 // at the bark: the rules keep it out of the round place a trunk takes up below, and higher up the trunk leans away from there
 place(x,y,z,face){const T=this.tree;if(T&&!T.from&&this.q){const t=T.t,R=t.r+this.q.K.r+GAP;x=t.x+t.lx*T.high+Math.sin(T.a)*R;z=t.z+t.lz*T.high+Math.cos(T.a)*R}super.place(x,y,z,face)}
 hide(on=true){super.hide(on);this.things.hide(on)}
 step(dt){const r=this.r,q=this.q;r.up=!!q&&q.high>.04||!!this.tree;if(q&&dt>0&&this.word==='ready'&&r.clip==='ready'&&(this.slaps-=dt)<0){this.slaps=.7+2.6*Math.random();r.play('slap')}super.step(dt)}
}

class Apes extends Herd{
 constructor(L,lines){super(L,N0);this.lines=lines;this.flies_=[];this.shade=null}
 enter(w,prime){super.enter(w,prime);for(const l of this.lines){w.join(l.b);w.own?.known?.(l.b.root);prime(w,l.b.root)}if(w.g&&w.lays&&!this.asked){this.asked=true;import('../gpu/drop-shade.js').then(async m=>{this.shade=await new m.DropShade(w).load()}).catch(e=>console.error('apes: '+e.message))}}
 body(i){return new Ape(this.L[i],this.lines[i],this)}
 near(){}apart(){}
 say(n,q,d={}){(q.voice||this.voice)?.hear(n,{id:q.id,x:q.x,z:q.z,...d})}

 /* ---- who is who ---- */
 // trees: of the pack's own place ([[x,z,how thick (radius), how high, how far it leans to x and to z with every metre]..], metres; tools/vista/world-foes/ape/trunk.mjs measures them), or what the place itself says stands round there
 meets_(k){const place=this.w?.place,T=k.area.trees||place?.climbs?.(k.area.x,k.area.z,k.area.r+10)||[];k.trees=T.map(t=>({x:t[0],z:t[1],r:t[2]??.3,h:Math.min(N0.climbs.high,(t[3]??N0.climbs.high+1)-.9),lx:t[4]||0,lz:t[5]||0,who:null}));const L=k.live;k.ape=true;k.next=0;k.gather=0;k.thrower=L.length>1?L[L.length-1]:null;
  /* one of them is up there already, on the side the hero will come from */if(L.length>1&&k.trees.length){const q=L[0],h=k.W.hero,t=[...k.trees].sort((a,b)=>hyp(a.x-k.area.x,a.z-k.area.z)-hyp(b.x-k.area.x,b.z-k.area.z))[0];k.dropper=q;this.takes(q,t,Math.atan2(h.x-t.x,h.z-t.z));q.b.tree.s='sit';q.b.tree.high=t.h;q.b.r.play('perch',{from:Math.random()});this.sits(q)}}
 throwing(q){const k=q?.pack;return!!k&&k.thrower===q&&k.mode==='hunt'&&!q.b.met}

 /* ---- in a tree ---- */
 takes(q,t,a){t.who=q;q.b.foot=false;q.b.word='';q.b.things.held=false;q.b.mv[0]=q.b.mv[1]=0;q.state='stay';q.b.tree={t,a,top:q.pack?.climbed===q?Math.min(t.h,N0.climbs.last):t.h,s:'up',u:0,high:0,sat:0,thrown:0};q.b.r.trunk=t.r;q.order=null}
 leaves_(q){const T=q.b.tree;if(T)T.t.who=null;q.b.tree=null}
 sits(q){const T=q.b.tree,R=T.t.r+q.K.r+GAP;q.x=T.t.x+T.t.lx*T.high+Math.sin(T.a)*R;q.z=T.t.z+T.t.lz*T.high+Math.cos(T.a)*R;q.high=T.high;q.face=T.s==='sit'?T.a:T.a+Math.PI;q.speed=0}
 // up, there, and down again
 aloft(q,dt){const b=q.b,T=b.tree,C=N0.climbs,h=q.W.hero,hunt=q.pack?.mode==='hunt',play=(c,o={keep:true})=>{if(b.r.clip!==c)b.r.play(c,o)};
  /* struck up there it loses its hold */if(q.state==='hurt'){const a=T.a,y=T.high;this.leaves_(q);q.high=y;q.drops([Math.sin(a),Math.cos(a)],1.7);return[0,0]}
  if(q.state==='alert'&&q.t>(q.wait||0)+.3)q.free_();
  if(does(q,'drop'))return this.drops(q,dt);
  if(T.s==='up'){T.u+=dt/C.sec*C.high/T.top;play('climb');T.high=T.top*cl(T.u*1.06-.03);if(T.u>=1){T.s='sit';T.high=T.top;T.sat=0}}
  else if(T.s==='down'){T.u-=dt/C.sec*C.high/T.top;play('climb');T.high=T.top*cl(T.u);if(T.u<=0){this.leaves_(q);q.high=0;q.cool=Math.max(q.cool,.5);b.r.play('ready');return[0,0]}}
  else{T.sat+=dt;if(hunt){const e=turn(Math.atan2(h.x-T.t.x,h.z-T.t.z),T.a);T.a+=cl(e,-2.4*dt,2.4*dt)}
   if(does(q,'stone'))this.throws(q,dt);else{play('perch');const last=q.pack?.climbed===q;if(hunt&&(last?T.thrown>=C.throws&&T.sat>.9||T.sat>14:q.pack.dropper===q&&(T.hunts=(T.hunts||0)+dt)>N0.drop.waits)||!hunt&&last){T.s='down';T.u=1}}}
  this.sits(q);return[0,0]}
 // only the thrower is left: to the nearest trunk, and up. Metres to go in this moment, or null: no trunk for it
 flees(q,k,dt){if(k.climbed||k.live.length>1||k.mode!=='hunt'||!q.free)return null;const h=q.W.hero;if(k.goal===undefined){let best=null,d=N0.climbs.within;for(const t of k.trees){const e=hyp(t.x-q.x,t.z-q.z);if(e<d){d=e;best=t}}k.goal=best;if(best)this.F.note('flees',{id:q.id})}const t=k.goal;if(!t)return null;const x=t.x-q.x,z=t.z-q.z,d=hyp(x,z),R=t.r+q.K.r+GAP;if(d<R+.5||(k.tries=(k.tries||0)+dt)>6&&d<R+1){k.climbed=q;this.takes(q,t,Math.atan2(-x,-z));this.say('bark',q);return[0,0]}if(k.tries>6){k.goal=null;return null}
  const w=q.W.line(q.x,q.z,q.x+x*(1-(R+.1)/d),q.z+z*(1-(R+.1)/d))?null:q.W.path(q.x,q.z,t.x-x/d*(R+.1),t.z-z/d*(R+.1)),a=w?Math.atan2(w[0]-q.x,w[1]-q.z):Math.atan2(x,z);return this.goes(q,a,N0.run,dt,a)}
 // it goes that way, and its body sees to its feet
 goes(q,a,v,dt,look,c='walk'){const b=q.b,k=1-Math.exp(-dt*8);b.mv[0]+=(Math.sin(a)*v-b.mv[0])*k;b.mv[1]+=(Math.cos(a)*v-b.mv[1])*k;q.face+=cl(turn(look,q.face),-8*dt,8*dt);const s=hyp(...b.mv);q.state=s>.15?'go':'stay';q.clip='';if(s>.3){if(b.word!==c||!b.foot)b.play(c)}else if(b.foot||b.word!=='ready')b.play('ready');return[b.mv[0]*dt,b.mv[1]*dt]}

 // instead of the rules' own way, metres to go in this moment
 held(q,dt){const b=q.b,k=q.pack;if(b.tree)return this.aloft(q,dt);if(q.state==='strike')return this.strikes(q,dt);
  /* back from the one that died, in one jump */if(q.state==='hurt'&&b.word==='jump'&&q.slide){const s=q.slide,u=q.t/q.till,v=cl(u)-cl(u-dt/q.till);q.high=u<1?4*.5*u*(1-u):0;if(u>=1)q.free_();return[s[0]*v,s[1]*v]}
  if(!q.free||k?.mode!=='hunt'){b.met=false;b.mv[0]=b.mv[1]=0;return null}
  const f=k.live.length===1&&k.thrower===q?this.flees(q,k,dt):null;if(f)return f;if(k.thrower!==q)return null;
  /* who throws keeps away from him, and holds its stone. Reached it stays and fights like the others */const h=q.W.hero,x=h.x-q.x,z=h.z-q.z,d=hyp(x,z)||1,S=N0.stone;if(d<4.2)b.met=true;else if(d>S.from+.3)b.met=false;if(b.met){b.things.held=false;return null}q.cool=Math.max(q.cool,1.3);b.things.held=true;
  const to=Math.atan2(x,z),off=d<S.from+.6?-1:d>S.to-1.2?1:0,A=[to+(off<0?Math.PI:0),to+(off<0?Math.PI:0)+.7,to+(off<0?Math.PI:0)-.7];let a=null;if(off)for(const e of A){const X=q.x+Math.sin(e)*1.2,Z=q.z+Math.cos(e)*1.2,y=q.W.y(X,Z);if(y!==null&&Math.abs(y-q.y)<.6&&q.W.on(X,Z,.4)){a=e;break}}
  return this.goes(q,a??to,a===null?0:off<0?N0.hops:N0.run*.7,dt,to,off<0?'hop':'walk')}

 /* ---- the blows ---- */
 // whose turn it is: by the one clock of the place, for all kinds on it (roam-attack.js: Turns)
 blows(k,dt){const W=k.W,h=W.hero,T=W.turns;if(!T||h.down||h.held)return;const L=k.live,fits=sec=>T.fits(sec)&&W.t+sec>=(T.land??-9)+.8,far=q=>hyp(h.x-q.x,h.z-q.z),room=()=>free(this.F.fx),begin=(q,n,first,late=first)=>{T.says(late);T.land=Math.max(T.land??-9,W.t+first);k.note('strikes',{id:q.id,blow:n});q.strikes(A_(q,n));q.done_=true;q.waited=0;q.tired=true;q.b.spot=null;q.b.mv[0]=q.b.mv[1]=0};
  /* the second of two */const s=k.second;if(s&&W.t>=s.t){k.second=null;if(s.q.free&&!s.q.iced&&!s.q.b.tree&&far(s.q)<N0.fists.from+.5){begin(s.q,'fists',N0.fists.warns+N0.fists.lands);s.q.b.r.play('fists_wind')}}
  if(room()<1||k.second)return;
  const D=N0.drop,q=k.dropper;if(q?.lives&&q.b.tree?.s==='sit'&&q.state!=='strike'&&!q.iced&&!k.dropped){const t=q.b.tree.t,d=hyp(h.x-t.x,h.z-t.z);if(d<D.far&&d>t.r+.9&&fits(D.warns+D.lands)){k.dropped=true;q.free_();begin(q,'drop',D.warns+D.lands);q.b.r.play('drop_wind');const r=q.b.root.position,h1=q.W.hero;/* most of it over the place it will come down on: up there the eye does not see it */q.b.things.rains(mix(r.x,h1.x,.8),q.y+3.1,mix(r.z,h1.z,.8),1.3);this.say('leaves',q);return}}
  const S=N0.stone,p=k.thrower;if(p?.lives&&!p.iced&&!(p.caught>0)&&p.state!=='strike'&&(p.b.stone=(p.b.stone??1.2)-dt)<=0){const d=far(p),T_=p.b.tree,up=T_?.s==='sit'&&k.climbed===p&&T_.thrown<N0.climbs.throws&&T_.sat>.35;if((up?d<S.to+2&&d>1.5:p.free&&!T_&&!p.b.met&&d>=S.from&&d<=S.to&&Math.abs(turn(Math.atan2(h.x-p.x,h.z-p.z),p.face))<.5&&W.sees(p,h))&&fits(S.warns+S.flies)){if(up)p.free_();begin(p,'stone',S.warns+S.flies);p.b.things.held=true;p.b.r.play(up?'toss_wind':'stone_wind');p.b.stone=up?N0.climbs.again+S.rests:some(S.again)+S.rests;if(up)T_.thrown++;return}}
  /* two at a time, as soon as both are near enough */const first=N0.fists.warns+N0.fists.lands;k.close=W.t>k.next-.7?1.75:N0.keeps[0];if(W.t<k.next||!fits(first))return;const C=L.filter(q=>q.free&&!q.iced&&!q.b.tree&&q.cool<=0&&(q!==k.thrower||q.b.met)&&far(q)<=N0.fists.from&&Math.abs(h.y-q.y)<.9&&Math.abs(turn(Math.atan2(h.x-q.x,h.z-q.z),q.face))<.8).sort((a,b)=>b.waited-a.waited);if(!C.length){k.gather=0;return}
  const a=C[0],b=C.find(q=>q!==a&&Math.abs(turn(Math.atan2(q.x-h.x,q.z-h.z),Math.atan2(a.x-h.x,a.z-h.z)))>.6);if(!b&&k.gather<N0.waits&&L.some(q=>q!==a&&q!==k.thrower&&q.free&&!q.iced&&!q.b.tree&&q.cool<=N0.waits-k.gather-.3&&far(q)<7)){k.gather+=dt;return}k.gather=0;k.next=W.t+some(N0.pause)+first;begin(a,'fists',first,first+(b?.24:0));a.b.r.play('fists_wind');if(b&&room()>1)k.second={q:b,t:W.t+.06+.16*Math.random()}}
 // where it goes: under him, as far as it reaches, on ground that bears
 aims(q,x0,z0,most,least=0){const h=q.W.hero,x=h.x-x0,z=h.z-z0,d=hyp(x,z)||.01,m=cl(d,least,most);return[x0+x/d*m,z0+z/d*m]}
 strikes(q,dt){const b=q.b,A=q.now,t=q.t,W=A.wind,E=W+A.strike,n=A.name,h=q.W.hero;if(!A.times)return[0,0];
  if(n==='stone'){this.throws(q,dt);return this.ends_(q,A,t,dt,E)}
  if(t>=E){if(!q.landed)this.lands(q,A);return this.ends_(q,A,t,dt,E)}
  if(t<W-A.lock||!b.spot){const s=b.spot=this.aims(q,q.x,q.z,N0.fists.lunge,.5);q.face+=cl(turn(Math.atan2(s[0]-q.x,s[1]-q.z),q.face),-7*dt,7*dt);return[0,0]}
  if(t<W)return[0,0];if(q.part!==1){q.part=1;b.r.play('fists');this.say('swings',q)}
  /* it comes down with its whole weight, to where its fists reach the spot */const x=b.spot[0]-q.x,z=b.spot[1]-q.z,d=hyp(x,z)||1,go=d-ARM,left=Math.max(dt,E-t);return Math.abs(go)<.02?[0,0]:[x/d*go*Math.min(1,dt/left),z/d*go*Math.min(1,dt/left)]}
 ends_(q,A,t,dt,E){if(t>=E&&q.part!==2){q.part=2;q.landed=true}return t-dt>=E&&q.landed?null/* the rules end it */:[0,0]}
 // it has come down
 lands(q,A){const b=q.b,h=q.W.hero,[x,z]=b.spot||[q.x,q.z],y=q.W.y(x,z)??q.y;q.landed=true;const d=hyp(h.x-x,h.z-z),yes=!h.down&&Math.abs(h.y-y)<=1&&d<=A.r+NEAR;q.W.note?.('lands',{id:q.id,yes});if(yes)q.wounds(A,d>.15?Math.atan2(h.x-x,h.z-z):q.face);this.earth(x,y,z,0,0,A.name==='drop'?1:.6);this.say(A.name==='drop'?'falls':'slams',q,{x,z});const c=this.F.fx?.cam;if(c)c.shake=Math.max(c.shake,A.name==='drop'?.30:.18);b.r.play(A.name+'_rest')}
 // out of the tree: it shakes the leaves, lets go at the lock, and is where its shadow is at the end
 drops(q,dt){const b=q.b,A=q.now,T=b.tree,t=q.t,W=A.wind,E=W+A.strike,l=W-A.lock;if(t<l){b.spot=this.aims(q,T.t.x,T.t.z,N0.drop.far,T.t.r+.9);if(q.W.y(...b.spot)===null||!q.W.on(...b.spot,.3))b.spot=[...this.last_||[q.x,q.z]];this.last_=b.spot;this.sits(q);T.from=null;return[0,0]}
  if(!T.from){T.from=[q.x,T.high,q.z];T.t.who=null;b.r.play('drop');this.say('swings',q)}const u=cl((t-l)/(E-l)),f=T.from,s=b.spot;q.face+=turn(Math.atan2(s[0]-f[0],s[1]-f[2]),q.face)*Math.min(1,dt*14);q.x=mix(f[0],s[0],u);q.z=mix(f[2],s[1],u);q.high=T.high=f[1]*(1-Math.pow(u,LEAP))+.35*Math.sin(Math.PI*Math.min(1,u*1.6))*(1-u);if(u>=1){this.leaves_(q);q.high=0;this.lands(q,A)}return[0,0]}
 // the stone: it sits back, turns it, lifts it, and lets it go. From then on it is nobody's (flying)
 throws(q,dt){const b=q.b,A=q.now,t=q.t,h=q.W.hero,up=!!b.tree;if(t<A.wind-A.lock||!b.spot){b.spot=this.aims(q,q.x,q.z,N0.stone.to+(up?2:.6),1);if(!up)q.face+=cl(turn(Math.atan2(h.x-q.x,h.z-q.z),q.face),-6*dt,6*dt)}
  if(t>=A.wind&&q.part!==1&&q.part!==2){q.part=1;const [x,z]=b.spot,y=q.W.y(x,z)??q.y,p=b.r.hands(b.at3),d=hyp(x-p[0],z-p[2]);b.r.play(up?'toss':'stone');b.things.looses([x,y+.08,z],A.strike,up?.15:.25+.045*d);this.flies_.push({q,A,x,y,z,t:0,T:A.strike,way:Math.atan2(x-q.x,z-q.z),from:[p[0],p[2]]});this.say('looses',q)}
  if(up&&t>=A.len){q.now=null;q.landed=true;q.free_();b.tree.sat=0}}
 flying(dt){const L=this.flies_;if(!L.length||!(dt>0))return;for(const s of L){s.t+=dt;if(s.t<s.T)continue;const q=s.q,h=q.W.hero,d=hyp(h.x-s.x,h.z-s.z),yes=!h.down&&Math.abs(h.y-s.y)<=1&&d<=s.A.r+NEAR;s.over=true;if(does(q,'stone'))q.landed=true;q.W.note?.('lands',{id:q.id,yes});if(yes)q.wounds(s.A,s.way);this.say('stone',q,{x:s.x,z:s.z,hit:yes});this.earth(s.x,s.y,s.z,Math.sin(s.way),Math.cos(s.way),.4)}this.flies_=L.filter(s=>!s.over)}

 step(dt,raw,beasts){if(dt>0){const K=new Set(beasts.map(q=>q.pack));for(const q of beasts)q.b.q??=q;for(const k of K){if(!k.ape)this.meets_(k);if(k.mode==='hunt')this.blows(k,dt);else k.second=null}
   /* what threw it out of its tree (ice, a hand, its death) has the say */for(const q of beasts){const b=q.b;if(b.tree&&(q.state==='fly'||q.state==='dead'||!q.lives))this.leaves_(q);if(b.things.held&&(!q.lives||q.state==='fly'||q.state==='hurt'||q.state==='down'||q.pack?.mode!=='hunt'))b.things.held=false}this.flying(dt)}
  super.step(dt,raw,beasts);const floor=(x,z)=>this.F.arena.y(x,z);for(const q of beasts){const b=q.b;b.things.step(q.iced&&!b.things.stone?0:dt,{hands:b.r.hands(b.at3),floor})}}
 // dead up there it falls, and does not lie in the air
 ends(q,b){const up=q.b.tree?.high||0;this.leaves_(q);super.ends(q,b);if(up>.3&&!q.broke&&!q.done){if(q.fly)q.fly.up+=up;else{q.high=up;q.drops(b.way?[...b.way]:[0,0],1.6)}}}

 // what the ground shows: the places that will be struck, and the shade of what comes down on them
 show(raw){const L=[],D=[],spot=(s,A,y,p)=>({x:s[0],y,z:s[1],face:0,a:-Math.PI,b:Math.PI,r:0,R:A.r,spot:true,p:cl(p)}),y=(s,q)=>this.F.arena.y(s[0],s[1])??q.y;
  for(const q of this.beasts){const A=q.now,b=q.b;if(!q.lives||q.iced||q.caught>0||q.state!=='strike'||!A||!b.spot)continue;if(A.name==='stone'){if(q.t<A.wind)L.push([b,spot(b.spot,A,y(b.spot,q),q.t/(A.wind+A.strike))])}else if(!q.landed&&q.t<A.wind+A.strike){L.push([b,spot(b.spot,A,y(b.spot,q),q.t/(A.wind+A.strike))]);if(A.name==='drop'){const u=cl(q.t/(A.wind+A.strike));D.push({x:b.spot[0],y:y(b.spot,q),z:b.spot[1],r:mix(.28,.78,ss(u)),k:mix(.30,.88,u*u),soft:mix(.9,.35,u)})}}}
  for(const s of this.flies_){const u=cl(s.t/s.T);L.push([s.q.b,spot([s.x,s.z],s.A,s.y,(s.A.wind+s.t)/(s.A.wind+s.T))]);const x=mix(s.from[0],s.x,u),z=mix(s.from[1],s.z,u);D.push({x,y:this.F.arena.y(x,z)??s.y,z,r:mix(.17,.26,u),k:mix(.55,.85,u),soft:mix(.7,.4,u)})}
  give(this.F.fx,'ape',L,raw);this.shade?.show(D)}

 /* ---- what is heard, and what the ground shows of it ---- */
 hears(b,n,d){const q=b.q;if(!q||!this.F)return;const far=hyp(d.x-this.F.pos.x,d.z-this.F.pos.z);if(far>26)return;const at={x:d.x,z:d.z};if(n==='step'){if(b.tree)return;this.say(d.hand?'palms':'steps',q,{...at,run:d.gait==='run'});if(far<15)this.w?.trail?.press(d.x,d.z,d.hand?.07:.09,.45)}
  else if(/^slap/.test(n)){const s=Math.sin(d.yaw),c=Math.cos(d.yaw);this.say('slaps',q,at);this.earth(d.x+s*.55,d.y,d.z+c*.55,0,0,.14)}else if(/^reach/.test(n))this.say('climbs',q,at);else if(n==='cough')this.say('coughs',q,at);else if(n==='knees'||n==='body_down'){this.say('body',q,at);this.earth(d.x,d.y,d.z,0,0,n==='knees'?.25:.6);if(n!=='knees')this.w?.trail?.press(d.x,d.z,.32,.55)}}
}
export default{...APE,
 async load({ctx,n}){const [{create},{prime},{Sound}]=await Promise.all([import('./ape.js'),import('./fight-fx.js'),import('./ape-own-snd.js')]),L=[],lines=[];for(let i=0;i<n;i++){L.push(await create({assets:ctx.assets,seed:i+61}));lines.push(await ApeThings.make(ctx.assets))}const H=new Apes(L,lines);
  return{root:L[0].root,size:N0.size,Sound,enter:w=>H.enter(w,prime),begin:(F,host)=>H.begin(F,host),body:i=>H.body(i),frame:q=>q.b,step:(dt,raw,b)=>H.step(dt,raw,b),show:raw=>H.show(raw),herd:H}},
 own:{held:(q,dt)=>q.b?.herd?.held(q,dt)??null,hears:(n,q,e,v)=>q?.b?.herd?q.b.herd.told(n,q,e,v):undefined,dies:(q,b)=>q.b.herd.ends(q,b)}};
