// THE FORD CRABS of a roaming place: flat broad crabs that lie in the sand of a ford with only their eyes out. How a pack lives and hunts is roam-pack.js, what becomes of one of them roam-beast.js, the animal itself fordcrab.js, its voice fordcrab-snd.js. Here is what is theirs alone:
//   THEY LIE IN THE SAND, apart from each other, and know nobody who is more than a step away. Who lies there cannot be struck. They wake one after the other
//   OUT OF THE SAND: he stands close to one that lies: a ring trembles in the sand and follows him, stands still, and it comes up there, with its back to him
//   BOTH CLAWS, once it is out: it goes sideways, turns badly, and its shell holds off part of a blow from the front. Its flank and its back do not
//   LEFT ALONE they go back to where they lay and dig in again
// WHAT THEY NEED WHERE THEY LIVE: sand under 0 to .4 m of water for their ground, a waterline (anchors: water, or place.water(x,z)), 6 m of open sand beside it. place.depth(x,z) if the splashes are to lie on the water
//
// ==== THE OWNER'S NUMBERS: everything that says how hard they are. Times, places and damage are the card's (design/world/first-green/creatures.md, 10); `proposal`: the card is silent there and nobody has played it. Change them here and nowhere else ====
export const NUMBERS={
 pack:[3,4],        // so many of them
 health:80,         // the hero has 100
 shell:.6,flank:1,  // so much of a blow counts from the front, and from the side or behind
 front:.9,          // radians to each side that are its front (proposal: as far as its claws reach round)
 size:1,            // 1: 1.6 metres wide, 2.6 across its legs
 finds:1.5,         // metres at which one in the sand knows he is there. Farther off it does not see him (proposal: the card gives this distance for the blow)
 wakes:1.5,         // seconds between the waking of one and of the next
 rises:.8,          // seconds one needs that comes out without a blow (proposal)
 digs:1.2,          // seconds until it is gone in the sand
 water:3,land:2,    // metres a second, sideways
 turns:1.5,         // radians a second (proposal: "it turns slowly")
 leash:6,patience:2.5,       // metres from the water they follow him; seconds out there before they turn round (patience: proposal)
 keeps:[3.2,4.2],   // metres from him, those whose turn it is not (proposal)
 pause:[1.2,1.8],   // seconds between two attacks of the pack (proposal; never under .8)
 rests:[1.4,2.4],   // seconds one of them waits after its own blow (proposal)
 //      warns: the whole tell   locks: for so much of its end the place no longer moves   lands: the blow itself   rests: it is open
 sand:{damage:13,push:.6/* proposal */,warns:.90,locks:.30,lands:.18,rests:1.20,spot:1.4/* metres across */,creeps:2.6/* metres a second the ring follows him with (proposal) */},
 claws:{damage:11,push:.5/* proposal */,warns:.75,locks:.26,lands:.14,rests:.90,from:2.2,inner:.6,reach:2.4,arc:.9}};
// ================================================================================================================================================
import {Herd} from './roam-hog.js';import {Beast} from './roam-beast.js';import {give} from './roam-marks.js';import {create} from './fordcrab.js';import {Sound,hears} from './fordcrab-own-snd.js';
const N=NUMBERS,R=Math.random,pn=()=>R()*2-1,TAU=Math.PI*2,hyp=Math.hypot,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),WHITE=.02/* water that flies (gpu/fight-fx.js) */,LIES=Object.getOwnPropertyDescriptor(Beast.prototype,'lies').get;
const does=(q,n)=>q.state==='strike'&&q.now?.name===n;
export const FORDCRAB={id:'fordcrab',name:'Ford crab',r:.62,h:.55,hp:N.health,open:true,apart:2.3,varies:.07,lies:8,sinks:1.6,down:1.1,rises:.5,alert:N.rises,steps:1e9/* its feet tell for themselves */,
 pace:{walk:N.land,run:N.water,turn:N.turns,quick:12},sight:{far:N.finds,arc:3.2,near:N.finds},
 pack:{size:N.pack,leash:N.leash,patience:N.patience,from:'water',watch:[0,0],turns:1,together:0,apart:N.pause,ring:N.keeps,open:1.6,roams:[1e6,1e6]/* each stays where it lies */,does:['idle']},
 moves:{idle:'idle',hurt:'hurt',fly:'fly',down:'down',up:'up',die:'die'},
 attacks:[{name:'claws',times:[N.claws.warns,N.claws.locks,N.claws.lands,N.claws.rests],at:.07,from:N.claws.from,inner:N.claws.inner,reach:N.claws.reach,arc:N.claws.arc,dmg:N.claws.damage,push:N.claws.push,cool:N.rests},
  {name:'out',times:[N.sand.warns,N.sand.locks,N.sand.lands,N.sand.rests],shape:'spot',r:N.sand.spot/2,near:99/* never the pack's to choose: comes() */,dmg:N.sand.damage,push:N.sand.push,cool:N.rests}]};
export class Bed extends Herd{
 enter(w,prime){super.enter(w,prime);for(const c of this.L)w.own?.sea?.wake?.who?.push({o:c.root,hips:c.bones.Body,L:[['l1foot','r2foot'].map(n=>({j:c.bones[n],r:.14}))]})}
 begin(F,host){super.begin(F,host);this.place_=F.arena.w?.place;for(const c of this.L)c.on((n,d)=>this.treads(c,d));return this}
 body(i){const c=this.L[i];c.herd=this;c.deep=1;c.fresh=true;c.curl=0;c.flipped=false;return c}
 frame(q){return q.b}
 apart(){}near(){}
 deep_(x,z){return this.place_?.depth?.(x,z)??0}
 get wake(){return this.w?.own?.sea?.wake}
 // each has its own place in the sand, and they lie well apart
 beds(P){const a=P.area,W=P.W,L=P.live,at=W.rnd()*TAU,S=[];P.settle=()=>{};L.forEach((b,i)=>{let q=null;for(let k=0;k<30&&!q;k++){const w=at+i/L.length*TAU+k*.7,r=Math.min(a.r,3.4)*(.62+.38*W.rnd())*(1-k*.02),x=a.x+Math.sin(w)*r,z=a.z+Math.cos(w)*r;if(W.on(x,z,.6)&&!(W.water?.(x,z)>-.5)&&S.every(o=>hyp(o[0]-x,o[1]-z)>2.6))q=[x,z]}q??=P.place(a.x+Math.sin(at+i/L.length*TAU)*2.4,a.z+Math.cos(at+i/L.length*TAU)*2.4);S.push(q);b.seat=q;b.x=q[0];b.z=q[1];b.y=W.y(...q)??b.y;b.role='idle';b.sat=true})}
 meets(q){const b=q.b;b.q=q;b.deep=1;b.fresh=true;Object.defineProperty(q,'lies',{configurable:true,get(){return LIES.call(this)||this.lives&&b.deep>.45}})}

 /* ---- where it goes, instead of the rules' own way ---- */
 held(q,dt){const b=q.b,S=q.state;if(!q.lives||S==='hurt'||S==='fly'||S==='down'||S==='up')return null;if(S==='alert')return this.wakes(q,dt);if(does(q,'out'))return this.under(q,dt);if(S==='strike')return null;const o=q.order,hunt=q.pack?.mode==='hunt',ex=o?.x!==undefined?o.x-q.x:0,ez=o?.x!==undefined?o.z-q.z:0,e=hyp(ex,ez),far=e>(o?.stop||.4)+(b.goes?0:.25);
  if(!hunt&&!far){/* left alone it digs itself in where it lies */b.goes=false;q.state='stay';if(b.deep<1){if(!(b.deep>0))this.say('digs',q);b.deep=Math.min(1,b.deep+dt/N.digs);if(R()<dt*16)this.silt(q.x,q.z,.95,.6,1);if(b.deep>=1)this.say('closes',q)}return[0,0]}
  if(b.deep>0){b.deep=Math.max(0,b.deep-dt/N.rises);this.stirs(q,dt);return[0,0]}
  return this.sideways(q,dt,far,ex,ez,e,hunt)}
 // sideways where it is to go; with its claws towards him when it is there, or near him
 sideways(q,dt,far,ex,ez,e,hunt){const b=q.b,W=q.W,h=W.hero,dx=h.x-q.x,dz=h.z-q.z,d=hyp(dx,dz),to=Math.atan2(dx,dz);b.goes=far;q.state=far?'go':'stay';let a=Math.atan2(ex,ez);if(far&&e>1.5){if((q.asks=(q.asks||0)-dt)<=0){const o=q.order,w=W.line(q.x,q.z,o.x,o.z)?null:W.path(q.x,q.z,o.x,o.z);if(w!==undefined){q.way=w;q.asks=.4}}if(q.way)a=Math.atan2(q.way[0]-q.x,q.way[1]-q.z)}
  let look=null;if(far&&!(hunt&&d<2.9)){const l=a+Math.PI/2,r=a-Math.PI/2;look=Math.abs(turn(hunt?to:q.face,l))<Math.abs(turn(hunt?to:q.face,r))?l:r}else if(hunt)look=to;if(look!==null)q.face+=cl(turn(look,q.face),-N.turns*dt,N.turns*dt);
  const top=(W.water?.(q.x,q.z)??1)<0?N.water:N.land,want=far?top*Math.max(.35,Math.abs(Math.sin(a-q.face)))*cl(e/.7,.4,1):0;q.speed+=cl(want-q.speed,-12*dt,12*dt);b.way=far?a:b.way??a;return[Math.sin(b.way)*q.speed*dt,Math.cos(b.way)*q.speed*dt]}
 // its turn to wake has come: it rises out of the sand where it lies, unless he stands close by
 wakes(q,dt){const b=q.b;if(b.deep<=0){if(q.t>.35)q.free_();return[0,0]}if(this.comes(q))return[0,0];if(q.t<(b.wait||0))return[0,0];if(!q.up_){q.up_=true;q.act('alert');this.say('digs',q)}b.deep=Math.max(0,b.deep-dt/N.rises);this.stirs(q,dt);if(b.deep<=0){b.goes=false;q.free_()}return[0,0]}
 // he stands over it. One of them at a time, and never so that it meets him together with another's blow
 comes(q){const W=q.W,h=W.hero,T=W.turns,A=q.A.find(a=>a.name==='out');if(q.b.deep<.9||h.down||h.held||hyp(h.x-q.x,h.z-q.z)>N.finds||Math.abs(h.y-q.y)>.9||this.beasts.some(o=>does(o,'out')&&!o.landed)||T&&(T.busy()>1||!T.fits(A.lands)))return false;T?.says(A.lands);if(T)T.land=W.t+A.lands;q.pack.note('strikes',{id:q.id,blow:'out'});q.strikes(A);q.tired=true;q.face=Math.atan2(q.x-h.x,q.z-h.z);return true}
 // under the sand after him, still, and up
 under(q,dt){const b=q.b,A=q.now,h=q.W.hero,t=q.t,E=A.wind+A.strike,dx=h.x-q.x,dz=h.z-q.z,d=hyp(dx,dz);q.blows=A;if(t<A.wind-A.lock){if(d>.35)q.face=Math.atan2(-dx,-dz);this.trembles(q,dt);const v=Math.min(N.sand.creeps*dt,d);return d>.02?[dx/d*v,dz/d*v]:[0,0]}
  if(!q.spot){const k=Math.min(1,.5/(d||1));q.spot=[q.x+dx*k,q.z+dz*k];if(q.W.y(...q.spot)===null||!q.W.on(...q.spot,.3))q.spot=[q.x,q.z]}
  if(t<A.wind){this.trembles(q,dt);return[0,0]}if(!b.burst){b.burst=true;b.deep=0;this.say('bursts',q);this.splash(q.spot[0],q.spot[1],.8,26,1.3)}
  if(t<E){const k=Math.min(1,dt/Math.max(dt,E-t));return[(q.spot[0]-q.x)*k,(q.spot[1]-q.z)*k]}return[0,0]}

 /* ---- it is struck: the shell holds, the flank does not ---- */
 hurt(q,b){const own=q.K.own,f=own.hurt,h=q.W.hero,k=Math.abs(turn(Math.atan2(h.x-q.x,h.z-q.z),q.face))<N.front?N.shell:N.flank;if(k!==1){const e=Object.create(b);Object.defineProperty(e,'dmg',{value:b.dmg*k});b=e}own.hurt=null;try{q.hurt(b)}finally{own.hurt=f}}

 /* ---- what sand and water show of it ---- */
 splash(x,z,r,n,k=1){const g=this.F.fx?.g,y=this.F.arena.y(x,z)??this.place_?.ground?.(x,z)??0,d=this.deep_(x,z);if(d<.03)return this.earth(x,y,z,0,0,k);this.wake?.drop(x,z,Math.max(.25,r),Math.min(.15,.07*k),.8*k);if(g)for(let i=0;i<n;i++){const a=R()*TAU,s=Math.sin(a),c=Math.cos(a),q=r*(.4+R()*.7),v=(.5+R()*1.5)*k;g.puff(x+s*q,y+d+.03,z+c*q,s*v,(1+R()*2.4)*k,c*v,.35+R()*.35,.03+R()*.07,.5,WHITE)}}
 silt(x,z,r,k,n=2){const a=R()*TAU,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r,d=this.deep_(X,Z),y=this.F.arena.y(X,Z);if(y===null)return;if(d>.03)this.wake?.drop(X,Z,.20,.018*k,.55*k);else this.earth(X,y,Z,Math.sin(a)*.3,Math.cos(a)*.3,.10*k);const g=this.F.fx?.g;if(g&&d>.03)for(let i=0;i<n;i++)g.puff(X,y+d+.02,Z,pn()*.3,.35+R()*.7*k,pn()*.3,.3+R()*.2,.02+R()*.035,.4,WHITE)}
 stirs(q,dt){if(R()<dt*26)this.silt(q.x,q.z,.85,1)}
 trembles(q,dt){const u=cl(q.t/q.now.wind);if(R()<dt*(18+30*u))this.silt(q.x,q.z,N.sand.spot/2*(.8+.25*R()),.6+.8*u);if(R()<dt*6)this.say('trembles',q)}
 treads(c,d){const q=c.q;if(!q||!this.F||c.deep>.3)return;const far=hyp(d.x-this.F.pos.x,d.z-this.F.pos.z);if(far>20)return;if(this.deep_(d.x,d.z)>.03){if(d.sp>.8&&R()<.5)this.wake?.drop(d.x,d.z,.16,.012,.35)}else this.w?.trail?.press(d.x,d.z,.06,.6);if(R()<.5)this.say('steps',q,{x:d.x,z:d.z})}
 say(n,q,e={}){hears(n,q,e,q.voice||this.voice)}
 told(n,q,e,v){const b=q?.b;
  if(n==='calls'){/* one has him: the others wake after it, one by one, the nearest first */const h=q.W.hero,L=q.pack.live.filter(o=>o!==q&&o.b.deep>.5).sort((a,c)=>hyp(a.x-h.x,a.z-h.z)-hyp(c.x-h.x,c.z-h.z));b.wait=0;L.forEach((o,i)=>{o.b.wait=(i+1)*N.wakes});return}
  if(n==='draws'){b.burst=false;if(q.now?.name==='claws')b.goes=false}if(n==='alert'||n==='steps')return;
  if(n==='struck'&&e.b){const P=e.b.push,w=P?.way||e.b.way||[0,1];if(!e.iced&&!q.iced)this.bleeds(e.p||e.b.p,w,e.dies?.7:.35);if(!e.dies)b.hit(w[0],w[1],cl(.6+(P?.metres||0)*.3,.5,1.4))}
  if(n==='lands')this.splash(q.x,q.z,.7,14,cl((e.v||3)/5,.5,1.1));hears(n,q,e,v)}

 step(dt,raw,beasts){for(const q of beasts)if(q.b.q!==q){this.meets(q)}for(const P of new Set(beasts.map(q=>q.pack)))if(P&&!P.beds_){P.beds_=true;this.beds(P);for(const b of P.live)b.b.place(b.x,b.y,b.z,b.face)}
  for(const q of beasts){const b=q.b;if(q.lives){/* what lies in the sand no weapon finds */q.stands=!(b.deep>.9&&!(does(q,'out')&&q.t>.45));if(does(q,'claws')&&q.t>=q.now.lands&&!b.clapped){b.clapped=true;this.say('claps',q)}if(!does(q,'claws'))b.clapped=false;/* thrown, held or struck it is out of the sand */if(b.deep>0&&(q.state==='fly'||q.state==='down'||q.state==='hurt'||q.caught>0))b.deep=Math.max(0,b.deep-dt*5)}else b.deep=Math.max(0,b.deep-dt*5)}
  super.step(dt,raw,beasts)}
 // what the ground shows: the ring that follows him and stands, and the reach of the two claws
 show(raw){const L=[];for(const q of this.beasts||[]){const A=q.now,b=q.b;if(!q.lives||q.iced||q.caught>0||q.state!=='strike'||!A||q.t>=A.lands)continue;if(A.name==='out'){const s=q.spot||[q.x,q.z];L.push([b,{x:s[0],y:this.F.arena.y(...s)??q.y,z:s[1],face:0,a:-Math.PI,b:Math.PI,r:0,R:A.r,spot:true,soft:true,p:cl(q.t/A.lands)}])}else L.push([b,{soft:true/* it is sand and water here */,x:q.x,y:q.y,z:q.z,face:q.face,a:-A.arc,b:A.arc,r:A.inner,R:A.reach,p:cl(q.t/A.lands)}])}give(this.F.fx,'fordcrab',L,raw)}
}
export default {...FORDCRAB,
 async load({ctx,n}){const [{prime}]=await Promise.all([import('./fight-fx.js')]),L=[];for(let i=0;i<n;i++)L.push(await create({assets:ctx.assets,seed:i+1}));const H=new Bed(L,{...N,circles:N.claws.from*.86,toss:null,pairs:null});
  return{root:L[0].root,size:N.size,Sound,enter:w=>H.enter(w,prime),begin:(F,host)=>H.begin(F,host),body:i=>H.body(i),frame:q=>q.b,step:(dt,raw,b)=>H.step(dt,raw,b),show:raw=>H.show(raw),herd:H}},
 own:{held:(q,dt)=>q.b?.herd?.held(q,dt)??null,hurt:(q,b)=>q.b.herd.hurt(q,b),hears:(n,q,e,v)=>q?.b?.herd?q.b.herd.told(n,q,e,v):undefined,dies:(q,b)=>q.b.herd.ends(q,b)}};
