// THE CHAOS HARVESTER, a Unique for both hands: every blow of it calls Death, who does the same a moment later behind the hero, far larger. gpu-fight.html?enemy=dead&arsenal=1&hold=harvester
//   recruit(json) prepare(F) equip(A)   as in arsenal.js, which calls them, so all of it exists only with ?arsenal=1
// The hero's own cut is an ordinary strike of weapons.js. Death's is a second blow with its own damage (REAP), reckoned here: it goes round with his blade, and whoever it passes is struck once. Figure: harvester-death.js. Air and ground: harvester-fx.js
import {Death,LATE} from './harvester-death.js';import {HarvestFx} from './harvester-fx.js';
export const ID='harvester',HELD=new URLSearchParams(location.search).get('hold')===ID;
// by the number of the blow: damage of Death, metres, half its arc in radians
//   lane: he does not go round but comes down, on everyone in a strip so wide to either side, and drags them home to the hero
export const REAP=[{damage:[92,118],reach:7,arc:1.75,weight:2.4},{damage:[92,118],reach:7,arc:1.75,weight:2.4},{damage:[140,176],reach:7.8,lane:1.7,weight:3,big:true},{damage:[132,166],reach:7.8,arc:Math.PI,weight:3.2,big:true}];
const ENTRY={name:'Chaos Harvester',hands:'two',keep:.62,tap:.25,sound:'thorn',thick:.34,grace:.45,stand:1.5,step:[1.7,1.1,.95],damage:[46,60],weight:2,stop:.09,arc:1.9,special:{name:'Summon Death',button:'Every attack',says:'Death rises from the blades and reaps with you, three times as far.'},
 moves:{l:[{clip:'harvest_1',dir:1},{clip:'harvest_2',dir:-1},{clip:'harvest_3',dir:1,damage:[62,78],weight:2.6,arc:.9}],r:[{clip:'harvest_4',dir:1,damage:[62,78],weight:2.6,arc:3.2,far:0}]}};
export function recruit(json){json.weapons[ID]=ENTRY;json.pairs[ID]={name:'Summon Death',kind:'independent',says:'every attack calls him',stages:[]};return json}
export async function prepare(F){const h=F.hero;if(!h.film.harvest_1){const M=await fetch(new URL('../../assets/harvester/moves.json',import.meta.url)).then(r=>r.json());for(const [n,c] of Object.entries(M.frames)){const T=Object.entries(c.tracks).filter(([k])=>h.slot.has(h.b[k])).map(([k,v])=>({b:h.b[k],n:k,rot:true,v:Float32Array.from(v)}));T.push({b:h.b.Hips,n:'Hips',rot:false,v:Float32Array.from(c.hips)});h.film[n]={T,F:c.frames,len:c.seconds,only:undefined};h.data.clips[n]=c.data;h.clips.push(n)}}
 const {ITEMS}=await import('../held.js'),{CHAOS}=await import('../maw-fx.js'),T=(await import('three')).TSL;
 // at rest the edges only smoulder; H.heat wakes them
 const heat=T?.uniform(.35);ITEMS[ID]??={url:'assets/harvester/scythe.glb',base:.50,tip:1.24,two:true,left:.42,o:{snow:.04,glaze:0,porous:0,film:.08,vary:.12,ground:false,...(F.V.r.isWebGPURenderer?{paint:({al,em,N,Vw,PN,n3,s})=>{const {vec3,smoothstep,dot}=T,b=vec3(...CHAOS.body),h=vec3(...CHAOS.hot),iron=smoothstep(.62,.84,PN.y).mul(smoothstep(.10,.26,PN.x)).toVar(),n=n3(PN.mul(5).add(vec3(0,s.time.mul(-.35),0))).r.toVar(),f=dot(N,Vw).abs().oneMinus();em.addAssign(b.mul(f.mul(f).mul(1.1).add(n.mul(.22))).add(h.mul(smoothstep(.52,.78,n.add(f.mul(.35)))).mul(.30)).mul(iron).mul(heat))}}:{})}};ITEMS[ID].heat=heat}
export async function equip(A){const F=A.F;if(!F.V.r.isWebGPURenderer)return null;const [death,fx]=await Promise.all([Death.load(F),HarvestFx.load(F.world,(x,z)=>F.arena.y(x,z))]),K=new Harvester(A,death,fx);K.heat=(await import('../held.js')).ITEMS[ID].heat;if(HELD)A.give('r',ID);A.harvester=K;return K}

const R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const FORMS=.24,SLOW=.55/* before the great turn he gathers for as long as the hero does */,STAYS=.60,GOES=.55;
class Harvester{
 constructor(A,death,fx){this.A=A;this.death=death;this.fx=fx;this.F=A.F;this.form=0;this.s=null;this.idle=9;this.owe=0;A.on((k,d)=>{if(k==='swing'&&d.weapon===ID)this.begin(d)});const F=this.F,ps=F.pose.bind(F);F.pose=(dt,t)=>{ps(dt,t);this.step(dt,F.raw??dt)};const rs=F.reset.bind(F);F.reset=s=>{rs(s);this.form=0;this.s=null;this.idle=9;this.death.past.length=0;this.fx?.clear()}}
 get held(){return this.A.hands.two===ID}
 begin(s){this.s=s;this.no=s.hand==='r'?3:s.no;this.reap=REAP[this.no];this.met=new Set();this.idle=0;this.done=false}
 // a point of the scythe in the hero's hands
 mine(x,y){const o=this.F.hero.both;return o?o.localToWorld(this.death.heart.clone().set(x,y,0)).toArray():null}
 step(dt,raw){const F=this.F,D=this.death,fx=this.fx;if(!this.held){this.form=0;D.pose(0,dt);fx?.step(raw);return}D.keep(dt);const s=this.s,live=s&&F.state==='slash'&&F.sw===s,t=live?F.st-LATE:9;
  if(live)this.idle=0;else this.idle+=dt;const up=live||this.idle<STAYS;this.form=cl(this.form+(up?raw/(this.no===3?SLOW:FORMS):-raw/GOES));if(this.heat)this.heat.value+=((live?1.5:.35)-this.heat.value)*(1-Math.exp(-raw*8));
  D.pose(ss(0,1,this.form),dt);fx?.step(raw);if(fx)this.smokes(up,raw);
  if(!live){if(!this.done){this.done=true;fx?.lift()}return}
  // his edge as it really goes round: it burns and cuts from the wind-up's end until it slows
  const [x,y,z]=D.blade.outer,l=this.last,v=l&&dt>0?Math.hypot(x-l.x,z-l.z,y-l.y)/dt:0,on=t>s.wind-.02&&t<s.cut+.36&&v>(this.done?9:2.5)&&dt>0;if(on){this.done=false;fx?.cut(D.blade.inner,D.blade.outer);if(this.reap.lane)this.falls(s,t,l,y);else{if(fx)this.wake(l,x,z);this.reaps(s,l,x,z)}}else if(!this.done&&dt>0&&raw>0){this.done=true;fx?.lift()}if(dt>0)this.last={x,y,z}}
 smokes(up,raw){const fx=this.fx,D=this.death,f=this.form;if(f<=.01||f>=1&&up&&this.idle===0&&R()>.35)return;this.owe+=raw*(up?(f<1?150:14):120);while(this.owe>1){this.owe--;const from=this.mine(.15+R()*.6,.8+R()*.45);if(!from)return;const H=(up&&R()<.5?D.heart:D.hem),q=[H.x+pn()*.8,H.y+pn()*.9,H.z+pn()*.8];up?fx.smoke(from,q,{T:.34+R()*.3,size:.35+R()*.65,edge:1.2,swing:.5}):fx.smoke(q,from,{T:.40+R()*.35,size:.35+R()*.55,edge:1.4,swing:.7})}}
 // the fire on the ground stands under the way of the point, close enough together to be one line
 wake(l,x,z){const n=Math.min(24,Math.ceil(Math.hypot(x-l.x,z-l.z)/.24));for(let i=1;i<=n;i++){const u=i/n,p=this.F.pos,X=l.x+(x-l.x)*u+pn()*.12-p.x,Z=l.z+(z-l.z)*u+pn()*.12-p.z;/* past the rim of the rock it runs along the rim */let c=1;while(c>.4&&(this.F.arena.y(p.x+X*c,p.z+Z*c)??null)===null)c-=.06;if(c>.4)this.fx.burn(p.x+X*c,p.z+Z*c,{wide:.6,high:this.reap.big?2.1:1.6,secs:this.reap.big?1.8:1.3})}}
 // the third blow of the chain: the giant blade falls before him, the ground burns under the length of it, and whoever stood there is pulled in
 falls(s,t,l,y){const F=this.F,A=this.A,q=this.reap,p=F.pos,G=F.arena.y(p.x,p.z)??p.y;if(s.reaped||t<s.hit-.06||y-G>2.2&&t<s.cut)return;s.reaped=true;const fx=Math.sin(F.face),fz=Math.cos(F.face),e={do:'cone',reach:q.reach,arc:1,damage:q.damage,weight:q.weight};F.fx.cam.shake=Math.max(F.fx.cam.shake||0,.6);
  if(this.fx){this.fx.lamp([p.x+fx*4,p.y+.9,p.z+fz*4],40,.4,.05);for(let d=1.6;d<q.reach;d+=.17)for(const w of [-1,0,1]){const o=w*.62*(1-d/q.reach*.35)+pn()*.14,x=p.x+fx*d+fz*o,z=p.z+fz*d-fx*o;if((F.arena.y(x,z)??null)!==null&&(w||R()<.6))this.fx.burn(x,z,{wide:.5,high:w?1.5:2.3,secs:1.6})}}
  for(const g of A.marks){if(this.met.has(g.id)||g.hp<=0)continue;const dx=g.x-p.x,dz=g.z-p.z,a=dx*fx+dz*fz,o=dx*fz-dz*fx;if(a<-.2||a-g.r>q.reach||Math.abs(o)-g.r>q.lane||g.y+g.h<p.y-1.2||g.y>p.y+3)continue;this.met.add(g.id);const b=A.hands.blast(e,p,F.face,g,s),k=a>2?-1:.4;b.way=[fx*k,fz*k];b.goes=[fx*k*.8-fz*o*.1,.35,fz*k*.8+fx*o*.1];b.stop=this.met.size>1?.012:.07;A.land(b)}}
 // whoever his blade has gone over since the last picture, out to its reach and inward to the hero's feet
 reaps(s,l,x,z){const F=this.F,A=this.A,q=this.reap,p=F.pos,e={do:'cone',reach:q.reach,arc:q.arc,damage:q.damage,weight:q.weight},az=(X,Z)=>Math.atan2(X-p.x,Z-p.z),a0=az(l.x,l.z),da=turn(az(x,z),a0),sd=da<0?-1:1;
  if(!s.reaped&&Math.abs(turn(az(x,z),F.face))<.7){s.reaped=true;F.fx.cam.shake=Math.max(F.fx.cam.shake||0,q.big?.55:.28);this.fx?.lamp([x+(p.x-x)*.35,p.y+.9,z+(p.z-z)*.35],q.big?40:20,.35,.05)}
  for(const g of A.marks){if(this.met.has(g.id)||g.hp<=0)continue;const dx=g.x-p.x,dz=g.z-p.z,d=Math.hypot(dx,dz);if(d-g.r>q.reach||g.y+g.h<p.y-1.2||g.y>p.y+3)continue;const a=Math.atan2(dx,dz),o=turn(a,a0)*sd;if(Math.abs(turn(a,F.face))>q.arc||o<-.10||o>Math.abs(da)+.10)continue;this.met.add(g.id);const b=A.hands.blast(e,p,F.face,g,s),w=[Math.cos(a)*sd*.8+Math.sin(a)*.7,-Math.sin(a)*sd*.8+Math.cos(a)*.7];b.way=w;b.goes=[w[0],.12,w[1]];b.stop=this.met.size>1?.012:.05;A.land(b)}}
}
