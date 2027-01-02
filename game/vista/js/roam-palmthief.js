// THE PALM THIEVES of a roaming place: round blue-black crabs along the tide line, the easiest to throw on their backs. The animal is fordcrab.js in another coat (kind 'palmthief'), how a pack finds him and gives up is roam-pack.js, what becomes of one of them roam-beast.js, its voice palmthief-snd.js. Here is what is theirs alone:
//   SIDEWAYS: five metres a second across, and they stop dead; straight ahead they can hardly walk
//   THE HALF CIRCLE: they stand round him on the side of the land, so the sea stays open. Two strike at once, never more
//   PINCH: one comes close, all the tapping stops, the large claw goes up and open. The small one does nothing
//   SCUTTLE: one turns its flank to him, knocks three times on the ground, and runs six metres sideways along its lane
//   ON ITS BACK: the blow that kills, or any push, throws one on its back. There everything counts double, and its neighbours stumble over it
// WHAT THEY NEED WHERE THEY LIVE: the same as the Ford crabs (roam-fordcrab.js): a waterline, and some 10 m of open sand beside it
//
// ==== THE OWNER'S NUMBERS: everything that says how hard they are. Times, places and damage are the card's (design/world/first-green/creatures.md, 11); `proposal`: the card is silent there and nobody has played it. Change them here and nowhere else ====
export const NUMBERS={
 pack:[7,7],        // so many of them
 health:30,         // one blow from the side, two from the front. The hero has 100
 shell:.6,          // so much of a blow counts from the front
 front:.9,          // radians to each side that are its front (proposal)
 back:2,            // so many times a blow counts as long as it lies on its back
 lies:2.2,          // seconds it lies there (proposal)
 tips:.4,           // metres a blow must push to throw it over (proposal: any push worth the name)
 stumbles:{within:1.5,sec:.7},  // neighbours so near trip over it, and stand so long (proposal)
 size:1,            // 1: a shell .95 wide, .9 high on its legs, 1.7 across them
 finds:9,hears:3,   // metres at which one that looks his way sees him (proposal)
 side:5,ahead:1.5,  // metres a second, sideways and forward
 strolls:1.1,       // the same, sideways, as long as they know nobody (proposal)
 turns:5,           // radians a second (proposal)
 leash:12,patience:3,           // metres from the water they follow him; seconds out there before they turn round (proposal)
 keeps:4.6,half:1.25,           // metres from him, and radians to each side of the land: their half circle (proposal)
 pause:[1.5,2.2],   // seconds between two attacks of the pack (proposal; never under .8)
 rests:[2.4,3.8],   // seconds one of them waits after its own blow (proposal)
 pairs:.7,          // in so many of ten attacks two strike together, within .30 s (proposal: .7 is seven of ten)
 //      warns: the whole tell   locks: for so much of its end the place no longer moves   lands: the blow itself   rests: it is open
 pinch:{damage:6,push:.3/* proposal */,warns:.65,locks:.20,lands:.12,rests:.80,from:1.8,inner:.5,reach:2.0,arc:.4},
 scuttle:{damage:7,push:1.0,warns:.70,locks:.24,lands:.70,rests:.90,near:3,from:6,long:6,half:.7}};
// ================================================================================================================================================
import {Herd} from './roam-hog.js';import {Bed} from './roam-fordcrab.js';import {NEAR} from './roam-attack.js';import {give,free} from './roam-marks.js';import {create} from './fordcrab.js';import {Sound,hears} from './palmthief-own-snd.js';
const N=NUMBERS,R=Math.random,hyp=Math.hypot,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),some=([a,b])=>a+(b-a)*R(),does=(q,n)=>q.state==='strike'&&q.now?.name===n,A_=(q,n)=>q.A.find(A=>A.name===n),BODY=.55/* from its middle to the end of its legs, where it stops */;
const over=q=>q.lives&&(q.state==='fly'||q.state==='down');
export const PALMTHIEF={id:'palmthief',name:'Palm thief',r:.48,h:.9,hp:N.health,light:true,open:true,apart:1.25,varies:.06,back:.8,bowls:0,lies:8,sinks:1.6,down:N.lies,rises:.55,alert:.45,steps:1e9/* its feet tell for themselves */,
 pace:{walk:N.strolls,run:N.side,turn:N.turns,quick:30},sight:{far:N.finds,arc:2.2,near:N.hears},
 pack:{size:N.pack,leash:N.leash,patience:N.patience,from:'water',watch:[0,1],turns:2,together:0,ring:[N.keeps,N.keeps+.4],open:1.6,call:[11,.3],roams:[12,22],does:['feed','feed','idle']},
 moves:{idle:'idle',feed:'feed',hurt:'hurt',fly:'fly',down:'down',up:'up',die:'die'},
 attacks:[{name:'pinch',times:[N.pinch.warns,N.pinch.locks,N.pinch.lands,N.pinch.rests],at:.05,near:99/* never chosen by one of them for itself: Thieves.blows */,inner:N.pinch.inner,reach:N.pinch.reach,arc:N.pinch.arc,dmg:N.pinch.damage,push:N.pinch.push,cool:N.rests},
  {name:'scuttle',times:[N.scuttle.warns,N.scuttle.locks,N.scuttle.lands,N.scuttle.rests],shape:'lane',length:N.scuttle.long,half:N.scuttle.half,nose:0,near:99,dmg:N.scuttle.damage,push:.05/* the metre is pushed here: moved */,cool:N.rests}]};
class Thieves extends Bed{
 constructor(L,O){super(L,O);this.moved=[];this.last=-9;this.pause=.6;this.still_=0}
 body(i){const c=this.L[i];c.herd=this;c.deep=0;c.fresh=true;c.curl=0;c.flipped=false;return c}
 // along the tide line, each some way from the next
 seats(P){const a=P.area,W=P.W,L=P.live,n=L.length;P.settle=()=>this.seats(P);const far=(x,z)=>W.water?.(x,z)??1,e=.4,gx=(far(a.x+e,a.z)-far(a.x-e,a.z))/(2*e),gz=(far(a.x,a.z+e)-far(a.x,a.z-e))/(2*e),l=hyp(gx,gz)||1,ux=gz/l,uz=-gx/l;L.forEach((b,i)=>{const s=(i-(n-1)/2)*1.75+(W.rnd()-.5)*.5,w=.5+1.5*W.rnd();let x=a.x+ux*s,z=a.z+uz*s;const k=w-far(x,z);x+=gx/l*k;z+=gz/l*k;const q=W.on(x,z,.5)?[x,z]:P.place(x,z);b.seat=q;b.sat=false;b.role=P.pass();b.out=Math.atan2(-gx,-gz)+(W.rnd()-.5);b.shift=4+6*W.rnd()})}

 /* ---- where it goes ---- */
 held(q,dt){const S=q.state;if(!q.lives||S==='hurt'||S==='fly'||S==='down'||S==='up'||S==='alert')return null;if(does(q,'scuttle'))return this.scuttles(q,dt);if(S==='strike')return null;const b=q.b,o=q.order,hunt=q.pack?.mode==='hunt';
  if(hunt&&b.post){/* to its place in the half circle: round him, never through him */const h=q.W.hero,x=q.x-h.x,z=q.z-h.z,d=hyp(x,z)||.01,a=Math.atan2(x,z),e=turn(b.post[0],a),r=b.post[1],w=a+cl(e,-.6,.6),m=d<2.2&&Math.abs(e)>.5?Math.max(d+.6,2.4):Math.abs(e)>.6?Math.max(r,2.8):r,tx=h.x+Math.sin(w)*m-q.x,tz=h.z+Math.cos(w)*m-q.z;return this.runs(q,dt,tx,tz,.28,true)}
  const ex=o?.x!==undefined?o.x-q.x:0,ez=o?.x!==undefined?o.z-q.z:0;if(o&&o.pose){if(o.look!==null&&o.look!==undefined&&!b.goes)q.face+=cl(turn(o.look,q.face),-1.2*dt,1.2*dt)}return this.runs(q,dt,ex,ez,o?.stop||.3,false)}
 // sideways where it is to go, as fast as its flank lies that way; it starts and stops at once
 runs(q,dt,ex,ez,stop,hunt){const b=q.b,W=q.W,h=W.hero,e=hyp(ex,ez),far=e>stop+(b.goes?0:.3)&&!(hunt&&this.still_>0);b.goes=far;q.state=far?'go':'stay';let a=Math.atan2(ex,ez);if(far&&e>1.5){if((q.asks=(q.asks||0)-dt)<=0){const w=W.line(q.x,q.z,q.x+ex,q.z+ez)?null:W.path(q.x,q.z,q.x+ex,q.z+ez);if(w!==undefined){q.way=w;q.asks=.4}}if(q.way)a=Math.atan2(q.way[0]-q.x,q.way[1]-q.z)}
  const to=Math.atan2(h.x-q.x,h.z-q.z);let look=null;if(far&&e>.5){const l=a+Math.PI/2,r=a-Math.PI/2,k=hunt?to:q.face;look=Math.abs(turn(k,l))<Math.abs(turn(k,r))?l:r}else if(hunt)look=to;if(look!==null)q.face+=cl(turn(look,q.face),-N.turns*dt,N.turns*dt);
  const s=Math.abs(Math.sin(a-q.face)),want=far?hyp((hunt?N.side:N.strolls)*s*s,Math.min(N.ahead,hunt?9:.6)*(1-s))*cl(e/.35,.35,1):0;q.speed=far?q.speed+cl(want-q.speed,-30*dt,30*dt):0;return[Math.sin(a)*q.speed*dt,Math.cos(a)*q.speed*dt]}
 // which way the land lies from him: where they stand
 landward(W,h){if(!W.water)return 0;const e=.6,x=W.water(h.x+e,h.z)-W.water(h.x-e,h.z),z=W.water(h.x,h.z+e)-W.water(h.x,h.z-e);return Math.atan2(x,z)}
 stands(k,dt){if((k.spots_=(k.spots_||0)-dt)>0)return;k.spots_=.2;const h=k.W.hero,W=k.W,L=k.live.filter(q=>!over(q)),mid=this.landward(W,h),S=L.map(q=>[q,turn(Math.atan2(q.x-h.x,q.z-h.z),mid)]).sort((a,b)=>a[1]-b[1]),n=S.length,gap=Math.min(.46,2*N.half/Math.max(1,n-1));
  /* one of them at a time comes near enough to pinch */const ok=q=>q&&q.lives&&!over(q)&&q.cool<=.4&&q.pack===k;if(!ok(k.nips)||(k.nipT=(k.nipT||0)-.2)<0){const C=S.map(s=>s[0]).filter(ok);k.nips=C.length?C[C.length*R()|0]:null;k.nipT=4.5}
  S.forEach(([q],i)=>{const a=mid+(i-(n-1)/2)*gap;let r=q===k.nips?1.45:N.keeps+(i%2)*.35;for(;r>2&&!W.on(h.x+Math.sin(a)*r,h.z+Math.cos(a)*r,.4);)r-=.4;q.b.post=[a,r]})}

 /* ---- the blows ---- */
 room(q,a,most){const s=Math.sin(a),c=Math.cos(a);let y=q.y;for(let d=.4;d<=most;d+=.25){const h=q.W.y(q.x+s*d,q.z+c*d);if(h===null||Math.abs(h-y)>.55||!q.W.on(q.x+s*d,q.z+c*d,.2))return d-.25;y=h}return most}
 speed_(){return(N.scuttle.long-BODY)/N.scuttle.lands}
 // whose turn it is, by the one clock of the place (roam-attack.js: Turns). Two of them reach him within .30 s of each other, from sides apart
 blows(k){const W=k.W,h=W.hero,T=W.turns;if(!T||h.down||h.held||T.busy()||this.beasts.some(q=>q.b.due_)||W.t-this.last<this.pause||free(this.F.fx)<1)return;const P=N.pinch,S=N.scuttle,L=[];
  for(const q of k.live){if(!q.free||q.iced||q.cool>0||Math.abs(h.y-q.y)>.9)continue;const x=h.x-q.x,z=h.z-q.z,d=hyp(x,z),a=Math.atan2(x,z);if(d<=P.from&&Math.abs(turn(a,q.face))<.6)L.push({q,a,A:A_(q,'pinch'),on:P.warns+.05});else if(d>=S.near&&d<=S.from-BODY&&this.room(q,a,S.long)>=Math.min(S.long,d+1))L.push({q,a,A:A_(q,'scuttle'),on:S.warns+Math.max(.05,(d-NEAR-.3)/this.speed_())})}
  if(!L.length)return;L.sort((a,b)=>(a.A.name==='pinch'?-9:0)-(b.A.name==='pinch'?-9:0)||b.q.waited-a.q.waited);if(R()<.35)L.push(L.shift());const a=L[0],b=R()<N.pairs&&free(this.F.fx)>1?L.slice(1).find(o=>Math.abs(turn(o.a,a.a))>.55&&!(o.A.name==='pinch'&&a.A.name==='pinch')):null,both=b?[a,b]:[a],last=Math.max(...both.map(o=>o.on)),first=b?last-.12:last;if(!T.fits(first)||W.t+first<(T.land??-9)+.8)return;
  T.says(last+.12);T.land=W.t+last;this.last=W.t+last;this.pause=some(N.pause);both.forEach((o,i)=>{o.q.b.due_={t:W.t+last-o.on-(i?.12*R():0),A:o.A};o.q.waited=0});this.starts(k)}
 starts(k){const W=k.W;for(const q of k.all){const d=q.b.due_;if(!d||W.t<d.t)continue;q.b.due_=null;if(!q.free||q.iced||k.mode!=='hunt'||W.hero.down)continue;k.note('strikes',{id:q.id,blow:d.A.name});q.b.run=null;q.strikes(d.A);if(d.A.name==='pinch')this.still_=N.pinch.warns}}
 // flank to him, three knocks, and along its lane. The place is fixed when the lock begins
 scuttles(q,dt){const b=q.b,A=q.now,t=q.t,h=q.W.hero,E=A.wind+A.strike;if(!b.run){const to=Math.atan2(h.x-q.x,h.z-q.z),side=turn(q.face,to)>0?1:-1;b.run={side,way:to,x:q.x,z:q.z,at:0,len:0};b.lead=-side}const c=b.run;
  if(t<A.wind-A.lock){c.way=Math.atan2(h.x-q.x,h.z-q.z);c.x=q.x;c.z=q.z;c.len=this.room(q,c.way,N.scuttle.long)}q.face+=cl(turn(c.way+c.side*Math.PI/2,q.face),-9*dt,9*dt);if(t<A.wind)return[0,0];
  const s=Math.sin(c.way),co=Math.cos(c.way);if(t>=E){if(!q.landed){q.landed=q.done_=true;q.W.note?.('lands',{id:q.id,yes:false})}if(t>=A.len){b.run=null;return null}return t-dt<E?[0,0]:[0,0]}
  const was=c.at,end=Math.max(.2,c.len-BODY),at=c.at=Math.min(end,c.at+this.speed_()*dt),on=(h.x-c.x)*s+(h.z-c.z)*co,off=Math.abs((h.x-c.x)*co-(h.z-c.z)*s);
  if(!q.done_&&!h.down&&Math.abs(h.y-q.y)<=1&&off<=A.half+NEAR&&on>was-.2&&on<=Math.min(c.len,at+BODY)+NEAR){q.done_=q.landed=true;q.W.note?.('lands',{id:q.id,yes:true});const hp=this.F.hp;q.wounds(A,c.way);if(this.F.hp<hp)this.moved.push({x:s,z:co,m:N.scuttle.push,T:.22,t:0});if(q.state!=='strike'){b.run=null;return[0,0]}}
  /* one that lies on its back in the lane: it goes over it, and lies there as well */for(const o of q.W.near(q))if(o!==q&&o.b?.herd===this&&over(o)&&hyp(o.x-c.x-s*at,o.z-c.z-co*at)<.8){b.run=null;this.tips(q,[s,co],2.2);return[0,0]}
  if(R()<dt*30)this.silt(q.x,q.z,.5,.8,1);return[c.x+s*at-q.x,c.z+co*at-q.z]}

 /* ---- it is struck ---- */
 hurt(q,b){const own=q.K.own,f=own.hurt,h=q.W.hero,lay=over(q),k=lay?N.back:Math.abs(turn(Math.atan2(h.x-q.x,h.z-q.z),q.face))<N.front?N.shell:1,P=b.push,m=P?.metres||0;if(k!==1){const e=Object.create(b);Object.defineProperty(e,'dmg',{value:b.dmg*k});b=e}own.hurt=null;try{q.hurt(b)}finally{own.hurt=f}
  if(q.lives&&!q.iced&&!(q.caught>0)&&!lay&&m>=N.tips)this.tips(q,P.way||b.way||[0,1],cl(1.4+m*1.1,1.8,5),P.kind==='thrown'?P.v:null)}
 // over it goes, on its back
 tips(q,w,v,V=null){q.b.run=q.b.due_=null;q.stops();q.landed=true;q.throws({way:[w[0],w[1]],v:V?[...V]:[w[0]*v,3.0,w[1]*v],metres:1,kind:'thrown'});this.F.note('tipped',{id:q.id});this.trips(q)}
 trips(q){for(const o of q.pack?.live||[])if(o!==q&&!over(o)&&hyp(o.x-q.x,o.z-q.z)<N.stumbles.within&&o.free)o.flinches({sec:N.stumbles.sec,back:.35},q)}
 told(n,q,e,v){const b=q?.b;if(n==='steps')return;if(n==='struck'&&e.b){const P=e.b.push,w=P?.way||e.b.way||[0,1];if(!e.iced&&!q.iced)this.bleeds(e.p||e.b.p,w,e.dies?.7:.35);if(!e.dies)b.hit(w[0],w[1],cl(.6+(P?.metres||0)*.3,.5,1.4))}
  if(n==='dies'&&b){b.due_=b.run=null;if(!e.b?.iced&&!q.iced){b.flipped=true;this.trips(q)}}if(n==='lands')this.splash(q.x,q.z,.55,10,cl((e.v||3)/6,.4,1));hears(n,q,e,v)}
 treads(c,d){if(this.still_>0)return;super.treads(c,d)}

 step(dt,raw,beasts){for(const q of beasts)if(q.b.q!==q){q.b.q=q;q.b.deep=0;q.b.fresh=true;q.b.on_||=(q.b.on((n,d)=>{if(n==='tap'&&q.b.q?.lives){this.say('taps',q.b.q,{x:d.x,z:d.z});this.silt(d.x,d.z,.05,.7,1)}}),true)}
  for(const P of new Set(beasts.map(q=>q.pack))){if(!P)continue;if(!P.seats_){P.seats_=true;this.seats(P);for(const b of P.live){b.x=b.seat[0];b.z=b.seat[1];b.y=b.W.y(...b.seat)??b.y;b.face=b.out;b.sat=true;b.b.place(b.x,b.y,b.z,b.face)}}if(dt>0){if(P.mode==='hunt'){this.stands(P,dt);this.starts(P);this.blows(P)}else for(const q of P.all)q.b.post=q.b.due_=null}}
  if(dt>0){this.still_=Math.max(0,this.still_-dt);for(const q of beasts){const b=q.b;if(does(q,'pinch')&&q.t>=q.now.lands&&!b.clapped){b.clapped=true;this.say('claps',q)}if(!does(q,'pinch'))b.clapped=false;if(q.lives&&q.state==='down'&&(b.rocks=(b.rocks||0)-dt)<0){b.rocks=.42;this.say('rocks',q)}}
   this.moved=this.moved.filter(m=>{const a=ss(m.t/m.T);m.t+=dt;const d=m.m*(ss(m.t/m.T)-a);if(!this.F.fallen)beasts[0]?.W.shove(m.x*d,m.z*d);return m.t<m.T})}
  Herd.prototype.step.call(this,dt,raw,beasts)}
 // the reach of the one claw, and the lane
 show(raw){const L=[];for(const q of this.beasts||[]){const A=q.now,b=q.b;if(!q.lives||q.iced||q.caught>0||q.state!=='strike'||!A||q.landed)continue;if(A.name==='scuttle'){const c=b.run;if(c&&q.t<A.wind+A.strike)L.push([b,{soft:true,x:c.x,y:q.y,z:c.z,face:c.way,half:A.half,r:.5,R:c.len,p:cl(q.t/A.wind)}])}else if(q.t<A.lands)L.push([b,{soft:true,x:q.x,y:q.y,z:q.z,face:q.face,a:-A.arc,b:A.arc,r:A.inner,R:A.reach,p:cl(q.t/A.lands)}])}give(this.F.fx,'palmthief',L,raw)}
}
export default {...PALMTHIEF,
 async load({ctx,n}){const [{prime}]=await Promise.all([import('./fight-fx.js')]),L=[];for(let i=0;i<n;i++)L.push(await create({assets:ctx.assets,seed:i+1,kind:'palmthief'}));const H=new Thieves(L,{...N,circles:N.keeps,toss:null,pairs:null});
  return{root:L[0].root,size:N.size,Sound,enter:w=>H.enter(w,prime),begin:(F,host)=>H.begin(F,host),body:i=>H.body(i),frame:q=>q.b,step:(dt,raw,b)=>H.step(dt,raw,b),show:raw=>H.show(raw),herd:H}},
 own:{held:(q,dt)=>q.b?.herd?.held(q,dt)??null,hurt:(q,b)=>q.b.herd.hurt(q,b),hears:(n,q,e,v)=>q?.b?.herd?q.b.herd.told(n,q,e,v):undefined,dies:(q,b)=>q.b.herd.ends(q,b)}};
