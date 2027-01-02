// THE GLASS WINGS of a roaming place: dragonflies of the first days, as long as a man, over still water. How a pack lives and hunts is roam-pack.js, what becomes of one of them roam-beast.js, the animal itself glasswing.js, its voice glasswing-snd.js. Here is what is theirs alone:
//   THEY STAND IN THE AIR AND JUMP. They hang at his chest's height, three metres on in a third of a second, and hang again: a loose ring round him, one side open
//   THE DART: one stands quite still in line with him, folds its four wings back into an arrow, and is gone through him to the end of its lane. Everything he has reaches it, before, while it passes, and after, when it hangs there trembling
//   TWO DARTS, as long as four are left: two arrows at right angles, and where the lanes cross stands he. One step between the lanes answers both
//   ITS WINGS ARE PANES: whatever strikes it breaks them, and if it lives it will not fly again: it crawls off and hurts nobody
// WHAT THEY NEED WHERE THEY LIVE: place-sundial-reeds.js says it. place.perches=[[x,z,height],..] reeds to sit on, place.depth(x,z) for what falls on the water; both may be missing
//
// ==== THE OWNER'S NUMBERS: everything that says how hard they are. Times, places and damage are the card's (design/world/first-green/creatures.md, 16); `proposal`: the card is silent there and nobody has played it. Change them here and nowhere else ====
export const NUMBERS={
 pack:[4,5],        // so many of them (the card: 4 on the Drowned Steps, 5 in the Slow Water)
 health:24,         // one blow. The hero has 100
 size:1,            // 1: 1.8 metres long, 2.6 across
 sees:10,near:5,    // metres at which one that looks his way knows he is there; from `near` on all of them do, whichever way they look (proposal)
 hangs:1.5,         // metres: the height it hangs at. The card says 1.6; at 1.5 every weapon's blow meets its middle
 sits:2.6,          // no longer than so many seconds is it higher than he can reach, once they have seen him
 jump:3,            // metres at once
 jumps:[.55,1.25],  // seconds it hangs between two jumps (proposal)
 ring:[5,7],        // metres from him, those whose turn it is not
 open:1.6,          // radians of the ring that stay free, on the side he is going to (proposal)
 leash:12,patience:2.5, // metres beyond their own ground they follow him; seconds out there before they turn round (proposal)
 pause:[1.4,2.2],   // seconds between two attacks of the pack (proposal; never under .8)
 rests:[1.2,2.4],   // seconds one of them waits after its own dart (proposal)
 crawls:.55,        // metres a second, one whose wings are broken (proposal)
 //      warns: the whole tell   locks: for so much of its end it no longer turns   goes: seconds it is under way   rests: it hangs there trembling, open
 dart:{damage:9,push:.5/* proposal */,warns:.80,locks:.30,goes:.45,rests:.90,length:10,half:.5,from:4,to:10},
 two:{damage:9,push:.5/* proposal */,warns:1.00,locks:.35,goes:.45,rests:1.10,length:10,half:.5,from:4,to:10,alive:4/* so many must still fly */,angle:[1.15,2.0]/* radians between the two lanes; a right angle is 1.57 (proposal) */}};
// ================================================================================================================================================
import {Herd} from './roam-hog.js';import {Bed} from './roam-fordcrab.js';import {give} from './roam-marks.js';import {create} from './glasswing.js';import {Sound,hears} from './glasswing-own-snd.js';
const N=NUMBERS,R=Math.random,pn=()=>R()*2-1,TAU=Math.PI*2,hyp=Math.hypot,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),NOSE=.6;
const blow=(name,B)=>({name,air:true,times:[B.warns,B.locks,B.goes,B.rests],shape:'lane',length:B.length,half:B.half,nose:NOSE,near:B.from,from:B.to,dmg:B.damage,push:B.push,cool:N.rests});
export const GLASSWING={id:'glasswing',name:'Glass wing',r:.55,h:.5,hp:N.health,light:true,open:true,apart:2.2,varies:.05,lies:8,sinks:1.4,down:.7,rises:.5,steps:1e9,back:.6,
 pace:{walk:N.crawls,run:N.crawls,turn:5,quick:6},sight:{far:N.sees,arc:2.6,near:N.near},fly:{height:N.hangs,reach:N.sits+1.2,lies:1.1,stays:1e9,most:1,ring:6,lame:.999},
 pack:{size:N.pack,leash:N.leash,patience:N.patience,watch:[1,2],turns:0/* who darts is settled in leads() */,together:0,apart:N.pause,ring:N.ring,open:N.open,roams:[7,13],does:['idle']},
 moves:{idle:'idle',hurt:'hurt',fly:'fly',down:'down',up:'up',die:'die'},attacks:[blow('dart',N.dart),blow('two',N.two)]};
export class Flight extends Bed{
 enter(w,prime){Herd.prototype.enter.call(this,w,prime)}
 begin(F,host){Herd.prototype.begin.call(this,F,host);const P=this.place_=F.arena.w?.place;this.perches=P?.perches||[];for(const c of this.L){c.deep=(x,z)=>this.deep_(x,z);c.on((n,d)=>this.hears_(c,n,d))}return this}
 body(i){const c=this.L[i];c.herd=this;c.whole();return c}
 beds(P){let i=0;for(const q of P.live){const b=q.b;b.perch=(P.area.perches||this.perches)[i++];q.winged=true;if(b.perch&&i<=3){q.x=b.perch[0];q.z=b.perch[1];q.sits=true}q.y=q.W.y(q.x,q.z)??q.y;q.high=this.stands(q);q.face=Math.atan2(P.area.x-q.x,P.area.z-q.z)+pn()*.6}}
 meets(q){const b=q.b;b.q=q;b.whole();b.hop=null;b.wait=R();q.sits=false;q.lands=q.takesOff=()=>false;q.winged=true;q.high=N.hangs}
 stands(q){return q.sits?Math.max(.5,q.b.perch[2]):N.hangs}

 /* ---- where it goes, instead of the rules' own way ---- */
 held(q,dt){const b=q.b,S=q.state;if(!q.lives||S==='hurt'||S==='fly'||S==='down'||S==='up')return null;if(q.lame)return this.crawls(q,dt);
  if(!q.winged){q.winged=true;q.high=Math.max(q.high,.1)}if(S==='strike')return this.darts(q,dt);const hunt=q.pack?.mode==='hunt',h=q.W.hero;
  if(S==='alert'){if(q.t>=(q.wait||0)&&!q.up_){q.up_=true;q.act('alert')}q.face+=cl(turn(Math.atan2(h.x-q.x,h.z-q.z),q.face),-6*dt,6*dt);if(q.up_)q.sits=false;q.high+=cl(N.hangs-q.high,-3*dt,3*dt);if(q.t>(q.wait||0)+.45)q.free_();return[0,0]}
  /* left alone, some of them sit on the reeds with their wings out, and now and then one changes its place */q.F.height=q.sits?this.stands(q):N.hangs+(hunt?.10:.25)*Math.sin(b.life*.8+b.n);if(!hunt&&!b.hop&&(b.sitting=(b.sitting??3+R()*6)-dt)<0){b.sitting=5+R()*7;q.sits=!q.sits&&!!b.perch}
  const look=hunt?Math.atan2(h.x-q.x,h.z-q.z):b.hop&&!q.sits?Math.atan2(b.hop.x,b.hop.z):q.sits&&!b.hop?Math.atan2(q.pack.area.x-q.x,q.pack.area.z-q.z):null;if(look!==null)q.face+=cl(turn(look,q.face),-7*dt,7*dt);
  return this.hops(q,dt,hunt)}
 // it hangs, and is somewhere else
 hops(q,dt,hunt){const b=q.b;if(b.hop){const H=b.hop,k=ss((H.t+dt)/H.T)-ss(H.t/H.T);H.t+=dt;q.state='go';if(H.t>=H.T)b.hop=null;return[H.x*k,H.z*k]}q.state='stay';const drift=[Math.sin(b.life*1.7+b.n)*.10*dt,Math.cos(b.life*1.3+b.n)*.10*dt];if((b.wait-=dt*(hunt&&hyp(q.W.hero.x-q.x,q.W.hero.z-q.z)<3.2?3:1))>0)return q.sits?[0,0]:drift;
  const h=q.W.hero;let gx,gz;if(q.sits){gx=b.perch[0];gz=b.perch[1]}else if(hunt){const g=b.goal;if(!g)return drift;[gx,gz]=g}else{const a=q.pack.area,w=R()*TAU,r=a.r*.75*Math.sqrt(R());gx=a.x+Math.sin(w)*r;gz=a.z+Math.cos(w)*r}
  if(hunt){/* never through him: round, each jump a part of the way */const a=Math.atan2(q.x-h.x,q.z-h.z),r=hyp(q.x-h.x,q.z-h.z),e=a+cl(turn(Math.atan2(gx-h.x,gz-h.z),a),-.5,.5),o=cl(hyp(gx-h.x,gz-h.z),r-2,Math.max(r,2.5)+2);gx=h.x+Math.sin(e)*o;gz=h.z+Math.cos(e)*o}let x=gx-q.x,z=gz-q.z,l=hyp(x,z);if(l<(q.sits?.05:.7)){b.wait=.2;return q.sits?[0,0]:drift}const m=Math.min(1,N.jump/l);x*=m;z*=m;
  l=hyp(x,z);b.hop={x,z,t:0,T:.13+.075*l};b.wait=q.pack.between(hunt?N.jumps:[1.2,3.5]);if(l>1)this.say('jumps',q);return[0,0]}
 crawls(q,dt){const h=q.W.hero;q.winged=false;q.high=0;const a=Math.atan2(q.x-h.x,q.z-h.z);q.face+=cl(turn(a,q.face),-1.6*dt,1.6*dt);q.state='go';const v=N.crawls*(.55+.45*Math.sin(q.b.life*5));return[Math.sin(q.face)*v*dt,Math.cos(q.face)*v*dt]}
 // the ring: each keeps its own part of it, in the order in which they hang there already
 ring(P){const h=P.W.hero,L=P.live.filter(q=>q.winged&&!q.lame),way=P.way??0,A=L.map(q=>[q,(turn(Math.atan2(q.x-h.x,q.z-h.z),way)+TAU)%TAU]).sort((a,b)=>a[1]-b[1]),n=A.length;A.forEach(([q],i)=>{const a=way+N.open/2+(TAU-N.open)*(i+.5)/n+.28*Math.sin(this.t*.55+i*2),r=N.ring[0]+(N.ring[1]-N.ring[0])*(.5+.5*Math.sin(this.t*.4+i*2.3)),x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r;q.b.goal=P.W.y(x,z)===null?null:[x,z]})}

 /* ---- the darts ---- */
 // whose turn it is: one, or two at right angles. By the one clock of the place (roam-attack.js: Turns)
 leads(P,dt){const W=P.W,h=W.hero,T=W.turns;if(P.mode!=='hunt'||h.down||h.held){P.rest_=1;return}if((P.rest_=(P.rest_??.8)-dt)>0||!T||T.busy())return;
  const L=P.live.filter(q=>q.winged&&!q.lame&&q.free&&!q.iced&&q.cool<=0&&!q.b.hop&&!q.sits&&Math.abs(h.y-q.y)<.9&&q.high<N.hangs+.5),flying=P.live.filter(q=>q.winged&&!q.lame).length,of=n=>L[0]?.A.find(A=>A.name===n),way=(q,A)=>{const d=hyp(h.x-q.x,h.z-q.z);if(d<A.near||d>A.from)return null;const a=Math.atan2(h.x-q.x,h.z-q.z);return this.lane(q,a,A)>d+1?a:null};if(!L.length)return;
  const B=of('two'),go=(q,A)=>{P.note('strikes',{id:q.id,blow:A.name});q.waited=0;q.strikes(A);q.b.line=null;q.landed=false};
  if(flying>=N.two.alive&&T.fits(B.wind)){const O=L.map(q=>[q,way(q,B)]).filter(o=>o[1]!==null);let best=null,k=-1;for(let i=0;i<O.length;i++)for(let j=0;j<i;j++){const a=Math.abs(turn(O[i][1],O[j][1]));if(a<N.two.angle[0]||a>N.two.angle[1])continue;const v=O[i][0].waited+O[j][0].waited-4*Math.abs(a-Math.PI/2);if(v>k){k=v;best=[O[i][0],O[j][0]]}}
   if(best){T.says(B.wind+B.strike);T.land=W.t+B.wind+B.strike;for(const q of best)go(q,B);P.rest_=B.wind+B.strike+P.between(N.pause);return}}
  const A=of('dart');if(!T.fits(A.wind))return;/* two are wanted: a moment's patience until they hang right */if(flying>=N.two.alive&&(P.seeks=(P.seeks||0)+dt)<1.1)return;const q=L.filter(q=>way(q,A)!==null).sort((a,b)=>b.waited-a.waited)[0];if(!q)return;P.seeks=0;T.says(A.wind+A.strike);T.land=W.t+A.wind+A.strike;go(q,A);P.rest_=A.wind+A.strike+P.between(N.pause)}
 // how far its lane goes: over water, mud and grass, not into what stands
 lane(q,a,A){const s=Math.sin(a),c=Math.cos(a),{W}=q;let m=1;for(;m<A.length;m+=.5)if(W.y(q.x+s*m,q.z+c*m)===null)break;return Math.min(m,A.length)}
 darts(q,dt){const b=q.b,A=q.now,t=q.t,h=q.W.hero,E=A.wind+A.strike;b.hop=null;b.wait=.3;
  if(t<A.wind-A.lock)q.face+=cl(turn(Math.atan2(h.x-q.x,h.z-q.z),q.face),-5*dt,5*dt);else if(!b.line)b.line={x:q.x,z:q.z,face:q.face,len:this.lane(q,q.face,A)};
  const to=t<E?1.0:1.25;q.high+=cl(to-q.high,-2.2*dt,1.2*dt);q.blows=A;if(t<A.wind||t-dt>=E)return[0,0];if(!b.gone){b.gone=true;this.say('darts',q)}if(b.line){q.face=b.line.face;if(this.deep_(q.x,q.z)>.03&&R()<.8)this.wake?.drop(q.x,q.z,.30,.010,.25)/* the water shivers under it */}
  const v=(b.line.len-NOSE)/A.strike,m=v*Math.max(0,Math.min(t,E)-Math.max(t-dt,A.wind));return[Math.sin(q.face)*m,Math.cos(q.face)*m]}

 /* ---- it is struck: the panes go, and it with them ---- */
 hurt(q,b){const own=q.K.own,f=own.hurt,w=b.push?.way||b.way||[0,1],c=Math.cos(q.face),s=Math.sin(q.face),left=w[0]*c-w[1]*s<0?'L':'R',dies=q.hp-b.dmg<=0;q.sits=false;if(!q.iced){if(!q.b.bare[left]){q.b.break_(left,w[0],w[1]);this.say('breaks',q)}if(dies)q.b.break_(left==='L'?'R':'L',w[0]*.6,w[1]*.6)}q.b.line=null;own.hurt=null;try{q.hurt(b)}finally{own.hurt=f}if(q.lives)q.lame=true}
 ends(q,b){const up=q.high,F=this.F;q.sits=false;if(q.broke||F.frost?.holds(q.id))return super.ends(q,b);q.winged=false;q.high=0;const P=b.push;if(P?.v&&P.metres>.5&&!b.burnt){q.throws(P);q.fly.up+=up}else if(up>.3)q.drops(b.way?[...b.way]:[0,0],1.5);else q.go('dead');if(q.fly)q.fly.up=Math.max(q.fly.up,up);q.act('die',{fade:.08});q.rot=3*R()}
 hears_(c,n,d){const q=c.q;if(!q||!this.F||hyp(d.x-this.F.pos.x,d.z-this.F.pos.z)>20)return;if(n==='beat')this.say('beats',q,{x:d.x,z:d.z});else if(n==='step')this.say('crawls',q,{x:d.x,z:d.z});else if(n==='pane'&&d.lies){this.say('pane',q,{x:d.x,z:d.z});if(this.deep_(d.x,d.z)>.03)this.wake?.drop(d.x,d.z,.14,.012,.3)}}
 told(n,q,e,v){const b=q?.b;if(n==='draws')b.gone=false;if(n==='steps'||n==='alert'||n==='calls')return;if(n==='struck'&&e.b){const P=e.b.push,w=P?.way||e.b.way||[0,1];if(!e.iced&&!q.iced)this.bleeds(e.p||e.b.p,w,e.dies?.4:.2);b.hit(w[0],w[1],.8)}if(n==='lands')this.splash(q.x,q.z,.6,16,cl((e.v||3)/5,.5,1));hears(n,q,e,v)}

 step(dt,raw,beasts){for(const q of beasts)if(q.b.q!==q)this.meets(q);for(const P of new Set(beasts.map(q=>q.pack)))if(P){if(!P.beds_){P.beds_=true;this.beds(P);for(const q of P.live)q.b.place(q.x,q.y+q.high,q.z,q.face)}if(dt>0&&P.mode==='hunt')this.ring(P);if(dt>0)this.leads(P,dt)}
  for(const q of beasts){const c=q.b;if(!q.lives&&!q.done&&c.shed.size<20&&q.broke?.ice)c.hide()}Herd.prototype.step.call(this,dt,raw,beasts)}
 // the lanes: as long and as wide as what is hurt
 show(raw){const L=[];for(const q of this.beasts||[]){const A=q.now;if(!q.lives||q.iced||q.caught>0||q.state!=='strike'||!A||q.t>=A.wind+A.strike)continue;const l=q.b.line,x=l?.x??q.x,z=l?.z??q.z;L.push([q.b,{soft:true,x,y:this.F.arena.y(x,z)??q.y,z,face:l?.face??q.face,half:A.half,r:.9,R:l?.len??this.lane(q,q.face,A),p:cl(q.t/A.wind)}])}give(this.F.fx,'glasswing',L,raw)}
}
export default {...GLASSWING,
 async load({ctx,n}){const [{prime}]=await Promise.all([import('./fight-fx.js')]),L=[];for(let i=0;i<n;i++)L.push(await create({assets:ctx.assets,seed:i+1}));const H=new Flight(L,{...N,circles:N.ring[0],toss:null,pairs:null});
  return{root:L[0].root,size:N.size,Sound,enter:w=>H.enter(w,prime),begin:(F,host)=>H.begin(F,host),body:i=>H.body(i),frame:q=>q.b,step:(dt,raw,b)=>H.step(dt,raw,b),show:raw=>H.show(raw),herd:H}},
 own:{held:(q,dt)=>q.b?.herd?.held(q,dt)??null,hurt:(q,b)=>q.b.herd.hurt(q,b),hears:(n,q,e,v)=>q?.b?.herd?q.b.herd.told(n,q,e,v):undefined,dies:(q,b)=>q.b.herd.ends(q,b)}};
