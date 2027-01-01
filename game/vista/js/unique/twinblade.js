// THE TWIN BLADES, two Uniques for both hands: a haft with a blade at each end, and a spin that has no end. The spin is the same in both. Everything else is each one's own. gpu-fight.html?enemy=pack&arsenal=1&hold=twinchaos   (&hold=twingrace)
//   recruit(json) prepare(F) equip(A)   as in arsenal.js, which calls them, so all of it exists only with ?arsenal=1
//   right held    THE SPIN: he goes round with it for as long as the button is down and walks while he does, where the keys say. Let go and it carries him out, a step too far
// RUINWHEEL, Chaos, two crescents. They hook: what they cut comes nearer
//   left click    the reap, wide across from his right; the same way back, low at their legs; then, when they stand close, the haft turned over once upright beside him, one blade after the other
//   left click in the spin   THE HAUL: a crescent into the ground before the cursor, the fire runs on under it, and he tears it back: whoever stands there comes with it
// VESPER HALO, Grace, two straight swords. They go the way they point, through everyone on the line
//   left click    a thrust along a line; without turning round the other blade back along it, into who stands behind him; that one over the top and straight down before him
//   left click in the spin   THE LANCE: a long run behind the point, through everyone on the line
// Air: twinblade-fx.js. Clips: assets/twinblade/moves.json (tools/vista/weapons/twinblade/clips.mjs). Models, sizes, how to change them: TWINBLADE-PLAN.md
// Nothing is imported at the head: arsenal.js waits for this file, and must never wait for itself

/* ==== THE OWNER'S NUMBERS ==== metres, seconds. All first guesses, to be set by playing. Nothing of them stands anywhere else */
export const NUMBERS={
 /* THE SPIN */spin:{
  walk:.95,          // how fast he goes while he spins, as a share of his run (4.6 m/s)
  turns:3.2,         // whole turns a second. Every turn strikes everyone in the circle twice, once with each blade
  damage:[12,17],    // of one blade going through somebody
  reach:2.4,         // from his middle to the skin of whoever it meets
  drags:.55,         // so many metres every pass drags along whoever lives, round with the rim and a little outward. The heavier he is the less; who dies of it is flung away
  weight:.9,         // how hard each pass strikes
  winds:.30,         // from the click until he goes round
  out:.95,frees:.50, // letting go: how long the stagger out of it is, and from when he may walk off
  cost:0},           // nothing. There is no stamina in this game
 /* RUINWHEEL. pull: so many metres a blow draws whoever lives through it toward him, and never nearer than near. Who is too heavy for it stays (hit-force.js: drawn) */twinchaos:{
  reap:{damage:[30,38],pull:.9},low:{damage:[30,38],pull:.7},near:1.2,
  mill:{damage:[31,40]},          // twice, once with each blade
  haul:{bite:[24,32],             // the crescent itself as it goes in
   damage:[60,78],reach:3.9,wide:.75,near:1.35}},// torn back: who stands within so many metres before him and so far to either side (radians), and how near they come
 /* VESPER HALO */twingrace:{
  thrust:{damage:[38,48]},back:{damage:[38,48]},cleave:{damage:[46,58]},
  lance:{damage:[78,98],runs:3.6}}};// runs: metres
/* ==== how it feels ==== */
const FEEL={
 /* a blade that goes through somebody in the spin: the fight does not stand still for it (it would stutter twice a turn and never end), the turn drags instead: so much slower, so long */drag:{by:.07,T:.05},
 /* how eagerly he changes his way while he spins, 1/s (his run: 14) */steer:7,
 /* the disc dips and he leans toward where he goes, radians */dip:.13,lean:.15,
 /* boots in a turn, how high they lift, how long one is in the air as a share of its step: a quick pivot from ball to ball */steps:3,lift:.07,air:.84,
 /* how far the fire of a thrust runs ahead of the point, metres */ahead:1.1,
 /* released: so far he still goes round, radians, and in what time he stops */stops:[.50,.85],
 /* a click in the spin: so far still to the cursor, and in what time */wheel:[2.8,5.7],lands:{twinchaos:.40,twingrace:.27},
 /* the haul, seconds into it: the fire runs out under the ground, he tears it back, it has come home. Then the lance: when he runs */rut:[.55,.80],rips:.83,home:1.04,runs:[.28,.56]};
// what belongs to each. about: how far the file is turned about its haft, radians, so that blade A bulges to +X
export const TWINS={
 twinchaos:{name:'Ruinwheel',element:'Chaos',model:'assets/weapons/twinblade-chaos/twinblade.glb',about:Math.PI,color:[.42,.035,1],ends:'Left click drives a crescent into the ground and hauls everyone before you to your feet.',says:['<b>Left click</b> reaps: two hooking cuts that draw them in, then the wheel.','<b>Left click in the spin</b> hauls in whoever stands before you.'],
  moves:N=>{const M=N.twinchaos,near=M.near;return{l:[{clip:'twin_reap',dir:1,damage:M.reap.damage,draws:{to:near,most:M.reap.pull}},{clip:'twin_low',dir:-1,damage:M.low.damage,draws:{to:near,most:M.low.pull}},{clip:'twin_mill',dir:1,damage:M.mill.damage,weight:2.3}],f:[{clip:'twin_haul',dir:1,damage:M.haul.bite,weight:1.6,far:0,fade:.09}]}}},
 twingrace:{name:'Vesper Halo',element:'Bless',model:'assets/weapons/twinblade-grace/twinblade.glb',about:0,color:[1,.74,.36],ends:'Left click ends it with a long thrust through everyone on the line.',says:['<b>Left click</b> thrusts forward, then back, then cleaves.','<b>Left click in the spin</b> runs them through, all on one line.'],
  moves:N=>{const M=N.twingrace;return{l:[{clip:'twin_thrust',dir:1,damage:M.thrust.damage,arc:.30},{clip:'twin_back',dir:1,damage:M.back.damage,reach:0},{clip:'twin_cleave',dir:1,damage:M.cleave.damage,weight:2.3,arc:.45}],f:[{clip:'twin_lance',dir:1,damage:M.lance.damage,weight:2.8,far:0,fade:.09,arc:.30}]}}}};
// where the blades are, metres up the haft from his right fist: the fists are LEFT apart, the middle of the haft between them
const LEFT=.40,HALF=LEFT/2,A_=[.43,.95],B_=[-.83,-1.35];
// which blade a blow strikes with, and from when: 0 the one beyond his right fist, 1 the other. Where it is not written it is 0
const WITH={twin_mill:[[0,0],[.53,1]],twin_back:[[0,1]],twin_cleave:[[0,1]]},POINTS=/^twin_(thrust|back|lance)$/,blades=s=>WITH[s.clip]||[[0,0]];
const hold=new URLSearchParams(location.search).get('hold'),HELD=Object.hasOwn(TWINS,hold)?hold:null;
const PI=Math.PI,R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=(a,b=0)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const isTwin=w=>!!w&&Object.hasOwn(TWINS,w);
const entry=id=>{const T=TWINS[id],N=NUMBERS,S=N.spin,M=T.moves(N);return{name:T.name,hands:'two',keep:.62,tap:.25,sound:'thorn',thick:.30,grace:.30,stand:1.05,step:[1.3,.9,.7],damage:M.l[0].damage,weight:1.8,stop:.08,arc:1.7,walk:true,
 glow:{rest:.55,lit:.45,lies:1,strike:1.1,hit:.8,cools:3,color:T.color,lamp:[.03,.45,.4],range:1.4,up:.1},
 special:{name:'Endless Turn',button:'Hold right click',get says(){return`Spin for as long as you hold, and walk while you do. Each blade strikes everyone around you, ${S.damage.join(' to ')} damage a pass, ${(S.turns*2).toFixed(1)} passes a second. ${T.ends}`}},
 moves:{l:M.l,
  /* its blade is not followed by the rules of weapons.js but by turns() below; the times here are for the card only */r:[{clip:'twin_wind',dir:-1,damage:S.damage,weight:S.weight,reach:S.reach,again:.5/S.turns,hit:99,cut:0,flow:99,move:99,end:99,dodge:.05,wind:.1,step:.01,far:0,fade:.10}],
  /* never on a button of its own: a left click in the spin */f:M.f}}};
export function recruit(json){for(const id in TWINS)json.weapons[id]=entry(id);return json}
export async function prepare(F){const h=F.hero;if(!h.film.twin_reap){const M=await fetch(new URL('../../assets/twinblade/moves.json',import.meta.url)).then(r=>r.json());for(const [n,c] of Object.entries(M.frames)){const T=Object.entries(c.tracks).filter(([k])=>h.slot.has(h.b[k])).map(([k,v])=>({b:h.b[k],n:k,rot:true,v:Float32Array.from(v)}));T.push({b:h.b.Hips,n:'Hips',rot:false,v:Float32Array.from(c.hips)});const f={T,F:c.frames,len:c.seconds,only:undefined};/* how he stands and goes with it, in place of his own two_ clips (carries) */if(c.carry){(h.twins??={})[n]=f;continue}h.film[n]=f;h.data.clips[n]=c.data;h.clips.push(n)}}
 const {ITEMS}=await import('../held.js');for(const [id,T] of Object.entries(TWINS))ITEMS[id]??={url:T.model,base:A_[0],tip:A_[1],two:true,left:LEFT,glow:id==='twingrace'?4:1/* its channel is narrow */,turn:T.about,grow:{from:0,fit:v=>{v.y-=HALF}},o:{snow:.04,glaze:0,porous:0,film:.08,vary:.10,ground:false}}}
export async function equip(A){const F=A.F;if(!F.V.r.isWebGPURenderer)return null;const {TwinFx}=await import('./twinblade-fx.js'),fx=await TwinFx.load(F.world,(x,z)=>F.arena.y(x,z)),K=new Twin(A,fx);A.twin=K;feet(K);bears(K);
 /* out of the bag, which is filled only after this */if(HELD){const asks=setInterval(()=>{if(!A.bag?.restored)return;const c=A.bag.cells().findIndex(t=>t?.id===HELD);if(c<0||A.bag.equip(c,'r').ok)clearInterval(asks)},100)}return K}

class Twin{
 constructor(A,fx){this.A=A;this.fx=fx;this.F=A.F;this.go=[0,0];this.v=A.F.hero.v.clone();this.rest();const F=this.F,H=A.hands,self=this;
  A.on((k,d)=>{if(k==='swing'&&isTwin(d.weapon))this.begins(d);else if(k==='swing')this.s=null;else if(k==='hit'&&!d.event&&this.held&&isTwin(d.strike?.weapon))this.bites(d)});
  // the third set of moves: what a left click is while he spins
  const begin=H.begin;H.begin=function(h,state){const w=this.strikes(h),n=this.now;if(h!=='l'||!w||!isTwin(w.id)||state!=='slash'||!n||!n.spins)return begin.call(this,h,state);const l=w.moves.l;w.moves.l=w.moves.f;this.l.mem=0;try{const s=begin.call(this,h,state);if(s)s.ends=true;return s}finally{w.moves.l=l;this.l.mem=0}};
  /* a hooking blow */const land=A.land;A.land=function(b){const d=b.strike?.draws;if(d&&!b.event&&isTwin(b.strike.weapon)){/* whoever dies of it flies as ever; who has no health to measure by (the great ones) is not moved */const g=this.find(b.target),p=this.F.pos;if(g?.max>0&&g.hp>b.dmg){const x=p.x-g.x,z=p.z-g.z,l=Math.hypot(x,z)||1;b.draw=d;b.way=[x/l,z/l]}}return land.call(this,b)};
  const may=F.walkable.bind(F);F.walkable=(w=F.sw)=>!isTwin(w?.weapon)?may(w):w.ends?false:w.spins?!F.hero.giant:may({walk:true});
  const treads=F.treads.bind(F);F.treads=(w=F.sw)=>w?.spins?NUMBERS.spin.walk:treads(w);
  const go=F.hero1.bind(F);F.hero1=(dt,ix,iz)=>{if(this.turning)[ix,iz]=this.turns(dt,ix,iz);go(dt,ix,iz)};
  const ps=F.pose.bind(F);F.pose=(dt,t)=>{ps(dt,t);this.step(dt,F.raw??dt)};
  const rs=F.reset.bind(F);F.reset=s=>{rs(s);this.rest();fx?.clear()};
  // which of the two blades a blow of the chain strikes with: the rules follow the other one where it is that one's turn
  const blade=A.blade;A.blade=function(dt){const s=F.sw,W=F.hero.sweep;if(self.held&&F.state==='slash'&&s&&s===this.hands.now&&isTwin(s.weapon)&&!s.spins){const B=blades(s);if(!s.second&&B[1]&&F.st>=B[1][0]){s.second=true;s.struck.clear();H.last=null;A.whoosh(1,()=>{})}if(self.other(s))for(const q of W){const at=y=>q.base.clone().lerp(q.tip,(y-A_[0])/(A_[1]-A_[0]));[q.base,q.tip]=[at(B_[0]),at(B_[1])]}}return blade.call(this,dt)}}
 rest(){this.s=null;this.spin=null;this.ending=null;this.go[0]=this.go[1]=0;this.ang=null;this.met=new Map();this.cutting=[false,false]}
 get held(){return isTwin(this.A.hands.two)}
 other(s){const B=blades(s);return B[s.second?1:0][1]===1}
 // he goes round: in the spin, and in the first moments of the blow that ends it
 get turning(){const F=this.F;return F.state==='slash'&&(this.spin?.s===F.sw||this.ending?.s===F.sw&&F.st<this.ending.T)}
 begins(s){const F=this.F,was=this.spin;this.s=s;s.draws=TWINS[s.weapon].moves(NUMBERS).l.find(m=>m.clip===s.clip)?.draws;this.met.clear();
  if(s.hand==='r'){/* it has no end: whatever could follow waits until he lets go */const yaw=F.face;Object.assign(s,{spins:()=>true,hit:99,cut:0,flow:99,again:99,move:99,end:99,dodge:.05,steered:true,near:null});F.turn=yaw;F.lunge=0;this.spin={s,yaw,w:0,spun:0,part:'wind',drag:0,whirr:0};this.go=[F.vel[0]/4.6,F.vel[1]/4.6];this.ending=null;return}
  this.spin=null;if(s.ends&&was){const yaw=was.yaw,left=this.ahead(yaw),T=FEEL.lands[s.weapon];F.turn=F.face=yaw;s.spins=()=>F.st<T;this.ending={s,yaw,from:yaw,left,w:was.w,T,t:0};if(s.clip==='twin_lance'){F.lunge=NUMBERS.twingrace.lance.runs;s.advance=t=>ss(...FEEL.runs,t)}else F.lunge=Math.min(F.lunge,.6)}else{this.ending=null;/* a thrust: he goes as the blade goes, and the one behind him takes him back a little */if(s.clip==='twin_thrust')s.advance=t=>ss(.14,.38,t);if(s.clip==='twin_back'){F.lunge=-.45;s.advance=t=>ss(.08,.32,t)}}}
 // how far round he still has to go (he only goes to his left) until he looks at the cursor
 ahead(yaw){const F=this.F,p=F.pos,goal=F.input.seen||F.auto?Math.atan2(F.aim.x-p.x,F.aim.z-p.z):yaw+2.5;return((goal-yaw)%(2*PI)+2*PI)%(2*PI)}
 // before every step of the rules: which way he faces now, and the keys with the weight of it on them
 turns(dt,ix,iz){const F=this.F,S=this.spin,N=NUMBERS.spin,H=this.A.hands,top=N.turns*2*PI;if(!(dt>0))return[ix,iz];
  // coming to rest at the cursor: on from the speed he has, to none
  const slows=q=>{q.t=Math.min(q.T,q.t+dt);const u=q.t/q.T,l=q.left,m=q.w*q.T;const a=(u**3-2*u*u+u)*m+(3*u*u-2*u**3)*l;q.now=((3*u*u-4*u+1)*m+(6*u-6*u*u)*l)/q.T;return q.from+a};
  if(!S){const q=this.ending;q.yaw=slows(q);F.face=F.turn=q.yaw;return[ix,iz]}
  const s=S.s,st=F.st,k=1-Math.exp(-dt*FEEL.steer);this.go[0]+=(ix-this.go[0])*k;this.go[1]+=(iz-this.go[1])*k;
  const down=H.r.down&&H.r.at===s.press;
  if(S.part==='wind'&&st>=N.winds-.012){S.part='round';s.clip=F.lastClip='twin_spin';F.hero.play('twin_spin',{fade:.10,loop:true})}
  if(S.part!=='out'){/* he gets it moving, it does not jump to its speed */S.drag=Math.max(0,S.drag-dt);const want=top*ss(.12,N.winds+.30,st)*(S.drag>0?1-FEEL.drag.by:1);S.w+=(want-S.w)*(1-Math.exp(-dt*(S.drag>0?40:18)));S.yaw+=S.w*dt;S.spun+=S.w*dt;
   const left=this.ahead(S.yaw),within=([a,b])=>left>=a&&left<=b;/* a click of the other button: as soon as it comes out at the cursor */s.flow=S.part==='round'&&S.w>top*.6&&within(FEEL.wheel)?0:99;
   if(!down&&S.part==='round'&&S.spun>2*PI*.62){/* to the cursor, with as many whole turns before it as it takes to lose that speed */let l=left;while(2*l/Math.max(S.w,1)<FEEL.stops[0])l+=2*PI;const T=cl(2*l/Math.max(S.w,1),...FEEL.stops);S.stop={from:S.yaw,left:l,w:S.w,T,t:0};S.part='out';s.clip=F.lastClip='twin_out';F.hero.play('twin_out',{fade:.14});s.flow=st+Math.max(N.frees,T*.85)*.8;s.again=s.move=st+Math.max(N.frees,T*.85);s.end=Math.max(st+N.out,s.again+.3);S.goes=[...this.go]}}
  else{S.yaw=slows(S.stop);S.w=Math.max(0,S.stop.now);if(S.stop.t>=S.stop.T&&!S.still){S.still=true;s.spins=()=>F.st<s.again}}
  if(S.part==='out'){/* it carries him on, a step farther than he meant to */const q=1-ss(.05,.55,S.stop.t/S.stop.T),d=this.go,l=Math.hypot(...S.goes),x=l>.15?S.goes[0]/l:Math.sin(S.stop.from),z=l>.15?S.goes[1]/l:Math.cos(S.stop.from),v=Math.max(.45,l)*q;F.face=F.turn=S.yaw;return[x*v+d[0]*(1-q)*.3,z*v+d[1]*(1-q)*.3]}
  if(F.hero.act?.name==='twin_spin')F.hero.act.speed=Math.max(.3,S.w*.8/(2*PI));F.face=F.turn=S.yaw;return[...this.go]}
 // his own way of standing and walking with it
 carries(){const h=this.F.hero,on=this.held;if(on===!!this.worn||!h.twins)return;this.worn=on;if(on)this.own=Object.fromEntries(Object.keys(h.twins).map(n=>[n,h.film[n]]));Object.assign(h.film,on?h.twins:this.own);/* where the blade goes in a clip is reckoned once and kept (hero.js: track) */if(h.tracks)for(const n in h.twins)h.tracks.delete(n);h.pure=null}
 // a place on the haft, so many metres up it from his right fist
 at(y){const o=this.F.hero.both;return o?o.localToWorld(this.v.set(0,y,0)).toArray():null}
 says(n,o){this.F.snd.play(n,{w:.06,...o})}
 step(dt,raw){this.carries();const F=this.F,fx=this.fx;if(fx)fx.held=this.held;if(!this.held){fx?.step(raw);return}if(fx)fx.element=TWINS[this.A.hands.two].element;const s=this.s,live=s&&F.state==='slash'&&F.sw===s;if(!live){this.spin=this.ending=null;this.ang=null}F.hero.both?.updateWorldMatrix(true,false);
  const ends=F.hero.both?[A_,B_].map(([a,b])=>[this.at(a-.10*Math.sign(a)),this.at(b)]):null,p=F.pos,S=this.spin;
  /* a thrust has no width: it leaves a spear of fire along its way, and that runs on a little ahead of the point */const point=live&&ends&&POINTS.test(s.clip);if(fx&&point&&dt>0&&F.st>s.wind-.02&&F.st<s.cut+.05){const long=s.clip==='twin_lance',[a,b]=ends[this.other(s)?1:0],l=Math.hypot(...b.map((v,i)=>v-a[i]))||1,u=b.map((v,i)=>(v-a[i])/l),far=FEEL.ahead*ss(s.wind-.02,s.hit+.02,F.st);s.root0??=b.map((v,i)=>v-u[i]*(long?.6:1.5));fx.line(s,s.root0,b.map((v,i)=>v+u[i]*far),long?.32:.25,long?.80:.60);this.throws(a,b,u.map(v=>v*(long?16:13)),dt);if(F.st>s.hit-.05)this.pierces(s,b,u,far*.6)}
  /* which blades burn now, and how long it hangs */let on=[false,false],life=.26;if(live&&ends)if(S){const k=S.w/(NUMBERS.spin.turns*2*PI);on=[k>.35,k>.35];/* no more than half a turn behind each: the rest is the body of fire */life=Math.min(.36,2.6/Math.max(S.w,1))}else{const o=this.other(s)?1:0;if(!point&&F.st>s.wind-.02&&F.st<s.cut+.07)on[o]=true;/* the one that goes up behind him as the other comes down */if(s.clip==='twin_mill'&&F.st>s.wind&&F.st<s.cut)on[1-o]=true}
  const walks=!!S;if(fx&&ends&&dt>0)for(const i of [0,1]){if(on[i]){const [a,b]=ends[i],L=this.last?.[i],w=L?[0,1,2].map(k=>(b[k]-L[k])/dt):null,V=w?Math.hypot(...w):0;if(V>4){fx.cut(i,a,b,walks?[p.x,p.z]:null,life);this.cutting[i]=true;this.throws(a,b,w,dt)}else if(this.cutting[i]&&!walks){fx.lift(i);this.cutting[i]=false}}else if(this.cutting[i]){fx.lift(i);this.cutting[i]=false}}
  /* what is in the blades wakes while they go round, and lights him and the ground a little: else black iron is lost in the dark */const warm=S?S.w/(NUMBERS.spin.turns*2*PI):0;/* and the gold down the middle of Vesper Halo's blades gathers before a blow, flares as it goes and cools slowly; at rest it breathes */const gold=this.A.hands.two==='twingrace',lit=gold&&live&&!S?(F.st<s.wind?1.8*ss(0,s.wind,F.st):F.st<s.cut+.04?4.5:0):warm*(gold?2.6:2.2);this.warm=(this.warm||0)+(lit-(this.warm||0))*(1-Math.exp(-raw*(lit>(this.warm||0)?22:gold?3.2:8)));if(F.hero.both)F.hero.both.swell=1+this.warm+(gold?.16*Math.sin(F.clock*1.7):0);if(fx&&warm>.35&&(this.shone=(this.shone||0)-raw)<0){this.shone=.10;fx.lamp([p.x,p.y+1.5,p.z],15*warm,.24,.07)}
  if(fx&&S&&dt>0&&S.w>3){const v=F.vel,k=cl(S.w/(NUMBERS.spin.turns*2*PI));fx.whirl({p:[p.x,p.y,p.z],k:ss(.15,.95,k),w:S.w,yaw:F.face,R:NUMBERS.spin.reach-.05,lean:[-v[0]*.028,-v[1]*.028],cloak:ss(.45,.95,k)});/* it is felt as long as it runs (and not with the shaking off) */F.fx.cam.shake=Math.max(F.fx.cam.shake||0,.20*k*k)}
  if(dt>0)this.last=ends?.map(q=>q[1]);if(live&&S&&dt>0)this.round(ends,dt);if(live&&s.clip==='twin_haul'&&dt>0)this.hauls(s,dt);if(live&&s.clip==='twin_cleave'&&dt>0&&!s.burst&&F.st>=s.cut-.03)this.splits(s,ends?.[1][1]);if(fx)fx.step(raw)}
 // what tears off a blade that goes by
 throws(a,b,v,dt){const fx=this.fx,V=Math.hypot(...v),K=Math.min(1,26/V);this.bits=(this.bits||0)+V*dt*5;while(this.bits>1){this.bits--;const k=.45+.55*Math.sqrt(R()),u=R(),q=[0,1,2].map(i=>a[i]+(b[i]-a[i])*k-v[i]*dt*u),w=(.10+R()*R()*.45)*K;fx.bit(...q,v[0]*w+pn()*1.1,v[1]*w*.5+pn()*.9+.6,v[2]*w+pn()*1.1,.16+R()*.30,.0020+R()*R()*.0042,.5+R()*.5,.014+R()*.010)}}
 // the cleave comes down: the ground before him opens along the line, as far as the blow reaches
 splits(s,b){s.burst=true;if(!b)return;const F=this.F,fx=this.fx,g=F.fx.g,p=F.pos,f=F.face,x=Math.sin(f),z=Math.cos(f),on=(d,o=0)=>{const X=b[0]+x*d+z*o,Z=b[2]+z*d-x*o;return[X,F.arena.y(X,Z)??p.y,Z]},q=on(0),e=on(1.0);for(let i=0;i<26;i++){const d=R()*1.1-.3,w=on(d,pn()*.06),v=.8+R()*2.2,o=pn();g.bit(...w,z*o*v+x*1.5,1.4+R()*3.2,-x*o*v+z*1.5,.35+R()*.4,.005+R()*.012,2,1)}F.world.trail?.press(q[0],q[2],.22,.8);F.fx.jolt(x*.3,z*.3,14);F.fx.cam.shake=Math.max(F.fx.cam.shake||0,.35);if(!fx)return;const a=on(-.55);fx.line({},[a[0],a[1]+.10,a[2]],[e[0],e[1]+.10,e[2]],.24,.55);fx.tear([q[0],q[1]+.12,q[2]],[x*.7,.9,z*.7],{n:34,hot:1,speed:9,wide:.9,thick:2,life:.34});fx.lamp([q[0],q[1]+.7,q[2]],12,.18,.04)}
 // A THRUST goes through everyone on its line, from him to a little ahead of the point, each once, whether the blade itself came by him or not (who stands close is beside it, not before it)
 pierces(s,b,u,far){const F=this.F,p=F.pos,l=Math.hypot(u[0],u[2])||1,x=u[0]/l,z=u[2]/l,end=(b[0]-p.x)*x+(b[2]-p.z)*z+far;for(const [k,[,g]] of this.foes()){if(s.struck.has(g.id)||[...s.struck].some(id=>this.ids.get(id)===k)||g.y+g.h<p.y-.8||g.y>p.y+2)continue;const a=(g.x-p.x)*x+(g.z-p.z)*z;if(a<.05||a-g.r>end)continue;/* the line lies a little to his left: whatever is between it and him counts */const o=(g.x-p.x)*z-(g.z-p.z)*x,w=(b[0]-p.x)*z-(b[2]-p.z)*x;if(o<Math.min(0,w)-.16-g.r||o>Math.max(0,w)+.16+g.r)continue;s.struck.add(g.id);const h=this.A.hands.blow(s,g,[g.x-x*g.r*.6,Math.max(g.y+.2,Math.min(g.y+g.h*.8,b[1])),g.z-z*g.r*.6],g.r,F.face);h.way=[x,z];h.goes=[x,.06,z];this.A.land(h)}}
 // one creature is one enemy, however many places it can be struck in: the nearest is taken
 foes(){const F=this.F,p=F.pos,kin=F.him.kin?.()||[],one=new Map(),ids=this.ids=new Map();for(const g of this.A.targets()){if(g.hp<=0)continue;const k=kin.includes(g.id)||g.of&&kin.includes(g.of)?'one of it':g.one??g.id,d=Math.hypot(g.x-p.x,g.z-p.z)-g.r,o=one.get(k);ids.set(g.id,k);if(!o||d<o[0])one.set(k,[d,g])}return one}
 // the spin: whoever one of the blades has gone over since the last picture is struck by it, in that very picture. So everyone in the circle twice in a turn
 round(ends,dt){const F=this.F,A=this.A,S=this.spin,s=S.s,N=NUMBERS.spin,p=F.pos,az=ends.map(([,b])=>Math.atan2(b[0]-p.x,b[2]-p.z)),was=this.ang;this.ang=az;const quick=S.w/(N.turns*2*PI);if(!was||quick<.35)return;
  /* the air it goes through, once for each blade that passes before him */S.whirr+=S.w*dt;if(S.whirr>2*PI){S.whirr-=2*PI;this.says('thornswing',{g:.55+.35*quick,r:.80+.55*quick,w:.05,pick:(S.beat=(S.beat||0)+1)%2?R()*3|0:3+(R()*3|0)});}
  this.sweeps(p,S,quick,dt);
  let n=0;for(const [k,[d,g]] of this.foes()){if(d>N.reach||g.y+g.h<p.y-.8||g.y>p.y+2.1)continue;const a=Math.atan2(g.x-p.x,g.z-p.z);for(const i of [0,1]){const way=turn(az[i],was[i]),o=turn(a,was[i]);if(way<=0||o<=0||o>way)continue;const last=this.met.get(k);if(last!==undefined&&F.clock-last<.45*PI/(N.turns*2*PI))break;this.met.set(k,F.clock);
    const e={do:'ring',reach:N.reach,damage:N.damage,weight:N.weight,stop:0,high:1.0},b=A.hands.blast(e,p,F.face,g,s),w=[Math.cos(a)*.85+Math.sin(a)*.6,-Math.sin(a)*.85+Math.cos(a)*.6];/* round with the rim, and a little out: a crowd comes apart. Who dies of it flies */if(g.max>0&&g.hp>b.dmg){const u=[Math.cos(a)*.93+Math.sin(a)*.37,-Math.sin(a)*.93+Math.cos(a)*.37];b.way=u;b.draw={way:u,most:N.drags}}else b.way=w;b.goes=[w[0],.08,w[1]];b.stop=0;A.land(b);S.drag=FEEL.drag.T;
    if(n++<3)this.nicks([g.x-Math.sin(a)*g.r*.7,Math.min(g.y+g.h*.8,p.y+1.05),g.z-Math.cos(a)*g.r*.7],w);break}}}
 // what the spin tears along: grit off the ground, drawn in and up under the rim; embers off the rim; dust about his feet
 sweeps(p,S,quick,dt){const F=this.F,g=F.fx.g,fx=this.fx,Q=NUMBERS.spin.reach,vx=F.vel[0],vz=F.vel[1];if(quick<.5)return;this.owes=(this.owes||0)+dt*60*quick;while(this.owes>=1){this.owes--;for(let i=0;i<4;i++){const a=R()*2*PI,d=Q*(.72+R()*.32),s=Math.sin(a),c=Math.cos(a),x=p.x+s*d,z=p.z+c*d,y=F.arena.y(x,z);if(y===null||y===undefined)continue;const v=4+R()*4;g.bit(x,y+.03,z,c*v-s*1.6+vx*.6,1.2+R()*3.4,-s*v-c*1.6+vz*.6,.35+R()*.45,.004+R()*R()*.012,i?0:2,1.1);if(i===0&&R()<.30)g.puff(x,y+.08,z,c*v*.5+vx*.5,.5+R()*.7,-s*v*.5+vz*.5,.35+R()*.3,.16+R()*.16,.26)}
   if(fx)for(let i=0;i<5;i++){const a=R()*2*PI,d=Q*(.86+R()*.14),s=Math.sin(a),c=Math.cos(a),v=6+R()*7;fx.bit(p.x+s*d,p.y+1.0+pn()*.22,p.z+c*d,c*v+s*(1+R()*2.5)+vx*.7,.3+R()*2.6,-s*v+c*(1+R()*2.5)+vz*.7,.22+R()*.38,.0026+R()*R()*.006,.55+R()*.5,.016)}}}
 // in the spin: sparks where it goes in, no burst of its own, there would be six a second of them
 nicks(q,w){const fx=this.fx;if(!fx)return;fx.tear(q,[w[0],.3,w[1]],{n:12,hot:1,speed:11,wide:.6,thick:1.8,life:.28})}
 // where a blade goes in: a short burst of its fire, sparks along the cut
 marks(q,w,k){const fx=this.fx;if(!fx)return;const a=Math.atan2(w[0],w[1]);fx.burst(q,a,{fire:1.25*k,smoke:.85*k,tan:.85,secs:.36});fx.tear(q,[w[0],.25,w[1]],{n:Math.round(18*k),hot:.95,speed:10,wide:.7,thick:1.7,life:.28});fx.lamp(q,(fx.element==='Bless'?7:13)*k,.14,.03)}
 bites(b){const F=this.F,g=this.A.find(b.target);if(!g)return;const w=b.way,p=b.p,big=b.strike.ends;if((b.strike.marks=(b.strike.marks||0)+1)<=3)this.marks(p,w,big?1.9:1.35);if(F.him.chips&&b.strike.marks<4)F.him.chips(p[0],p[1],p[2],w,big?14:7,1.3)}
 // THE HAUL. The crescent is in the ground; its fire runs on under it, as far as it reaches; then he tears it back, and whoever stands in that wedge is torn along to his feet
 hauls(s,dt){const F=this.F,A=this.A,N=NUMBERS.twinchaos.haul,p=F.pos,fx=this.fx,g=F.fx.g,f=F.face,st=F.st,put=(d,o=0)=>{const a=f+o,x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;return[x,F.arena.y(x,z)??p.y,z]},near=1.25;
  if(!s.burst&&st>=s.cut-.005){s.burst=true;const q=put(near);this.says('thornbury',{g:1,w:.08});F.fx.jolt(Math.sin(f)*.3,1,16);F.fx.cam.shake=Math.max(F.fx.cam.shake||0,.55);F.fx.cam.fv-=6;F.stop=Math.max(F.stop,.05);F.world.trail?.press(q[0],q[2],.30,.9);for(let i=0;i<30;i++){const a=R()*2*PI,v=1.2+R()*2.8;g.bit(q[0]+Math.sin(a)*.12,q[1]+.05,q[2]+Math.cos(a)*.12,Math.sin(a)*v,1.6+R()*3.6,Math.cos(a)*v,.4+R()*.4,.006+R()*.014,2,1)}if(fx){fx.burst([q[0],q[1]+.30,q[2]],f,{fire:2.2,smoke:1.5,tan:.95,secs:.42});fx.tear([q[0],q[1]+.15,q[2]],[Math.sin(f)*.6,.8,Math.cos(f)*.6],{n:46,hot:1,speed:11,wide:1,thick:2.1,life:.36});fx.lamp([q[0],q[1]+.8,q[2]],26,.20,.04)}}
  /* out: three cracks under the ground, one before him and one to either side */if(st>=FEEL.rut[0]&&st<FEEL.rips){const was=s.ran??near,d=s.ran=near+(N.reach-near)*ss(...FEEL.rut,st);if(d>was)for(const o of [-.62,0,.62])for(let k=0;k<5;k++){const q=put(was+(d-was)*R(),o*N.wide+pn()*.05);g.bit(...[q[0]+pn()*.05,q[1]+.03,q[2]+pn()*.05],pn()*.5,1.0+R()*2.2,pn()*.5,.3+R()*.35,.005+R()*.009,2,1);fx?.bit(q[0],q[1]+.04,q[2],pn()*.7,.8+R()*1.9,pn()*.7,.28+R()*.3,.003+R()*.005,.9,.02)}
   if(fx&&d>(s.glows??=near+.9)){s.glows+=.95;for(const o of [-.55,.05,.6]){const q=put(d,o*N.wide);fx.tear([q[0],q[1]+.06,q[2]],[0,1,0],{n:12,hot:1,speed:5,wide:.5,thick:2,life:.34})}fx.lamp([...put(d)].map((v,i)=>i===1?v+.5:v),12,.16,.03)}}
  if(!s.torn&&st>=FEEL.rips){s.torn=true;s.back=N.reach;let n=0;const e={do:'cone',reach:N.reach,damage:N.damage,weight:2.4,stop:0,high:.9};for(const [,[,h]] of this.foes()){const dx=h.x-p.x,dz=h.z-p.z,l=Math.hypot(dx,dz)||1;if(l-h.r>N.reach||l>.9&&Math.abs(turn(Math.atan2(dx,dz),f))>N.wide+h.r/l||h.y+h.h<p.y-.8||h.y>p.y+2)continue;const b=A.hands.blast(e,p,f,h,s),w=[-dx/l,-dz/l];b.way=w;b.goes=[w[0],.15,w[1]];b.stop=0;b.draw={to:N.near,most:N.reach,dead:true};A.land(b);if(n++<2)this.marks([h.x+w[0]*h.r,Math.min(h.y+h.h*.6,p.y+.95),h.z+w[1]*h.r],w,1.5)}
   this.says('thornfree',{g:1.2,w:.06});this.says('thornswing',{g:1,r:.86,w:.06,pick:R()*3|0});if(n)F.stop=Math.max(F.stop,.08);F.fx.jolt(-Math.sin(f),-Math.cos(f),22);F.fx.cam.shake=Math.max(F.fx.cam.shake||0,.8);F.fx.cam.fv+=5}
  /* and back: what was under the ground comes up and after the blade */if(s.torn&&st<FEEL.home+.02&&s.back>near){const was=s.back,d=s.back=N.reach+(near-.15-N.reach)*ss(FEEL.rips,FEEL.home,st),x=-Math.sin(f),z=-Math.cos(f);for(let k=0;k<16;k++){const o=pn()*N.wide*.85,q=put(d+(was-d)*R(),o),v=4+R()*5;g.bit(q[0],q[1]+.05,q[2],x*v+pn(),1+R()*3.2,z*v+pn(),.35+R()*.35,.006+R()*.015,2,1)}
   if(fx){for(let k=0;k<14;k++){const q=put(d+(was-d)*R(),pn()*N.wide*.8),v=7+R()*6;fx.bit(q[0],q[1]+.1+R()*.5,q[2],x*v,.5+R()*2,z*v,.16+R()*.24,.003+R()*.006,1,.016)}while(d<(s.lit??=N.reach-.5)){s.lit-=.85;const o=(s.side=-(s.side||1))*.30*N.wide,q=put(Math.max(1.5,s.lit+.6),o);fx.burst([q[0],q[1]+.22,q[2]],f+PI,{fire:1.5,smoke:.8,tan:.72,secs:.30});fx.lamp([q[0],q[1]+.8,q[2]],17,.14,.03)}}}}
}

// HIS BODY IN THE SPIN. The clip only holds the haft out level before him; that he goes round is his whole body, here: seen as the rules have it in every picture, the disc dipped and his back bent toward where he goes
function bears(K){const h=K.F.hero,V=()=>h.v.clone().set(0,0,0),Q=()=>h.root.quaternion.clone().identity(),on=()=>K.turning&&K.held,own={comes:h.comes,wields:h.wields,aimed:h.aimed,body0:h.body0,throws:h.throws},d={x:0,z:0,k:0};
 h.comes=function(dt,a,yaw,jump){if(!on()||jump)return own.comes.call(this,dt,a,yaw,jump);this.turnV=0;return this.shown=yaw};
 h.wields=function(dt,a,world,jump){if(on()&&!jump)this.yawB=this.yaw;return own.wields.call(this,dt,a,world,jump)};
 h.aimed=function(a,t){const o=own.aimed.call(this,a,t);if(!K.spin||!d.k||!/^twin_(spin|wind|out)$/.test(a?.name||''))return o;/* about the level line across his way, seen from him */const q=Q().setFromAxisAngle(V().set(d.z,0,-d.x).applyAxisAngle(V().set(0,1,0),-this.yaw),FEEL.dip*d.k),y=o.c.y;o.x.applyQuaternion(q);o.y.applyQuaternion(q);o.c.y=0;o.c.applyQuaternion(q);o.c.y+=y;return o};
 h.body0=function(dt,...a){if(K.spin&&on()){/* his boots are feet()'s, not those of his walk */this.walkSword=false;const v=K.F.vel,l=Math.hypot(...v),k=cl(l/2.3)*cl(K.spin.w/5),e=1-Math.exp(-(dt||0)*7);if(l>.1){d.x+=(v[0]/l-d.x)*e;d.z+=(v[1]/l-d.z)*e;const m=Math.hypot(d.x,d.z)||1;d.x/=m;d.z/=m}d.k+=(k-d.k)*e}else d.k=0;return own.body0.call(this,dt,...a)};
 // before his feet are set and the haft is taken: his hips lead, his back leans after them
 h.throws=function(dt,a,...r){own.throws.call(this,dt,a,...r);if(!K.spin||!on()||!(d.k>.01))return;const ax=V().set(d.z,0,-d.x),T=(n,k)=>this.rot(this.b[n],Q().setFromAxisAngle(ax,FEEL.lean*d.k*k));T('Hips',.5);T('Spine',.6);T('Spine2',.3);T('Head',-.7)}}

// HIS BOOTS IN THE SPIN, one after the other round him and along his way. A boot that is down stays where it is and turns on its ball no farther than it must; the next is put where his body will be when it bears him. Nothing slides
function feet(K){const h=K.F.hero,own=h.stands,V=()=>h.v.clone().set(0,0,0),Q=()=>h.root.quaternion.clone(),UP=V().set(0,1,0),TWIST=.45;let S=null;
 h.stands=function(dt,a,world,jump){const sp=K.spin;if(!sp||!K.turning||jump||!K.held||S?.done===sp){if(S&&!S.done){/* handed back where they are: the clip takes them on from there (f.seen) */S=null;if(a)for(const f of this.feet)delete a['foot'+f.i]}return own.call(this,dt,a,world,jump)}
  const here=(x,z)=>world.ground(x,z)??this.y??0,p=this.p,at=b=>V().setFromMatrixPosition(b.matrixWorld),ahead=y=>V().set(Math.sin(y),0,Math.cos(y)),vx=dt>0?this.v.x:0,vz=dt>0?this.v.z:0,w=sp.w;
  const L=this.feet.map(f=>{const o=at(f.ankle),t=at(f.toe).sub(o);return{f,o,yaw:Math.atan2(t.x,t.z),high:o.y-p.y,ball:Math.hypot(t.x,t.z)}});
  if(S?.sp!==sp)S={sp,k:0,next:1/* the right one goes first: he turns to his left */,feet:L.map(q=>{const o=q.f.seen?q.f.seen.clone():q.o.clone();return{yaw:q.yaw,ball:o.clone().addScaledVector(ahead(q.yaw),q.ball),up:null}})};
  /* how much of a step has gone by: by what he turns, and by what he walks */const rate=Math.max(w*FEEL.steps/(2*PI),Math.hypot(vx,vz)/.62),T=1/Math.max(rate,.01);S.k+=rate*dt;
  if(sp.still){/* he stands: one boot and then the other to where the clip has them, and it may have them */if(!S.feet.some(q=>q.up)){const off=i=>{const b=L[i].o.clone().sub(p).addScaledVector(ahead(L[i].yaw),L[i].ball).add(p);return Math.hypot(b.x-S.feet[i].ball.x,b.z-S.feet[i].ball.z)>.025},j=off(S.next)?S.next:off(1-S.next)?1-S.next:-1;if(j<0){S={done:sp};if(a)for(const f of this.feet)delete a['foot'+f.i];return own.call(this,dt,a,world,jump)}const q=S.feet[j];q.up={t:0,T:.14,from:q.ball.clone(),yaw:q.yaw};S.next=1-j}}
  else if(S.k>=1&&!S.feet.some(q=>q.up)){S.k%=1;const q=S.feet[S.next];q.up={t:0,T:Math.min(.34,T*FEEL.air),from:q.ball.clone(),yaw:q.yaw};S.next=1-S.next}
  L.forEach((q,i)=>{const s=S.feet[i],f=q.f;let lift=0;if(s.up){const u=s.up;u.t+=dt;const k=cl(u.t/u.T),left=sp.still?0:Math.max(0,u.T-u.t)+.55*T/* until it stands right under him */,y=this.yaw+w*left,own_=q.o.clone().sub(p).applyAxisAngle(UP,-this.yaw);own_.y=0;/* a little wider than he stands */const to=own_.multiplyScalar(sp.still?1:1.05-.35*cl(w/14))/* narrow, at speed: he turns over one boot, then the other */.applyAxisAngle(UP,y);to.x+=p.x+vx*left;to.z+=p.z+vz*left;const goal=y+turn(q.yaw,this.yaw);to.addScaledVector(ahead(goal),q.ball);const e=k*k*(3-2*k);s.ball.lerpVectors(u.from,to,e);s.yaw=u.yaw+turn(goal,u.yaw)*e;lift=Math.sin(PI*k)*FEEL.lift;
    if(k>=1){s.up=null;const b=s.ball,gy=here(b.x,b.z);this.trod(f,b.clone());this.onStep?.(b.x,gy,b.z,true);world.trail?.foot(b.x,b.z,s.yaw,.95,f.s);/* and only every other one throws up dust: nothing may hide him */if(i)world.weather?.kick?.(b.x,gy+.03,b.z);this.tell('foot_down',{side:f.i?'right':'left',clip:a?.name,time:a?.t||0,p:V().set(b.x,gy,b.z)})}}
   else{/* down: it turns with him only past what a leg can be twisted, on its ball */const goal=this.yaw+turn(q.yaw,this.yaw),o=turn(s.yaw,goal);if(Math.abs(o)>TWIST)s.yaw=goal+cl(o,-TWIST,TWIST)}
   const twist=turn(s.yaw,q.yaw),t=s.ball.clone().addScaledVector(ahead(s.yaw),-q.ball);/* a twisted boot stands on its ball */t.y=p.y+q.high+here(s.ball.x,s.ball.z)-(this.y??p.y)+lift+(s.up?0:.05*cl(Math.abs(twist)-.35));
   this.rot(f.hip,Q().setFromAxisAngle(UP,twist*.45));const hip=at(f.hip),max=this.long*.985,out=Math.hypot(t.x-hip.x,t.z-hip.z);/* the ground falls away under it: it rather hangs a hand above it than slides in toward him */if(out<max)t.y=Math.max(t.y,Math.min(t.y+.16,hip.y-Math.sqrt(max*max-out*out)+.002));const dy=t.y-hip.y,r=Math.sqrt(Math.max(.01,max*max-dy*dy)),l=Math.hypot(t.x-hip.x,t.z-hip.z);if(l>r){t.x=hip.x+(t.x-hip.x)*r/l;t.z=hip.z+(t.z-hip.z)*r/l;if(!s.up){const b=t.clone().addScaledVector(ahead(s.yaw),q.ball);s.ball.x=b.x;s.ball.z=b.z}}
   this.leg(f,t,0);const n=at(f.toe).sub(at(f.ankle));this.rot(f.ankle,Q().setFromAxisAngle(UP,turn(s.yaw,Math.atan2(n.x,n.z))));if(f.err)f.err.set(0,0,0);f.held=null})}}
