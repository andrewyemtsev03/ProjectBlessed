// Puts the weapons (weapons.js) into the hands of a Fight (fight.js) without changing a line of it: arm(FIGHT,{arsenal,assets}). Each piece says which line of fight.js it takes the place of, so that it can be moved there.
// Everything else stays the Fight's: his roll, his wounds, the edge, the enemy, the light, the pictures. A strike of a weapon has the same fields as RULE.SWING and simply stands in F.sw.
import * as THREE from 'three';
import {arsenal,TwoHands,Burning,HANDS} from './weapons.js';import {weapon,enterItem} from './held.js';import {measure} from './hit-force.js';import {chosen} from './fight-foes.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),R=Math.random,pn=()=>R()*2-1;
export async function arm(F,o={}){const json=o.json||await fetch(new URL('./weapons.json',import.meta.url)).then(r=>r.json());const kit=arsenal(json,F.hero.data.clips);/* loaded now, so that none comes late into his hand */await Promise.all(Object.keys(kit.weapons).map(id=>F.hero.bring(id)));return new Armed(F,kit,o)}

const MET={dent:'bell','wheel/oak':'wood',oak:'wood','hand/handhit':'glass'};
export class Armed{
 constructor(F,kit,o){this.F=F;this.kit=kit;this.hands=new TwoHands(kit,o.rnd);this.fire=new Burning();this.marks=[];/* others he can strike besides the enemy's own (him.targets()): {id,x,y,z,r,h,open,hurt(blow),burn(dmg)} */this.heard=new Set();this.dark=1;this.items=new Map();/* what each thing of the rules looks like: uid to an Object3D of held.js, in his hand or lying in the world */
  // a torch on the ground, as the renderer wants a torch: where its flame is, which object it is, and that it burns
  this.lying={torch:new THREE.Object3D(),torchModel:null,torchHeld:true};this.ember=0;F.hero.onEvent((n,e)=>{if(n==='takes'&&this.pick?.on)this.takes();else if(n==='buries'||n==='frees')this.ground(n,e.p)});
  this.bring('flare',6,'fire_flare_0','mp3');this.bring('bury',3,'fight/door/pound','wav',0)/* the ring of a relic (weapons-plain.js) */;for(const [k,n] of Object.entries({thornswing:6,thornheave:3,thornbury:3,thornfree:3,thornbell:3,thornwood:3,thornglass:3,swordwood:3,swordglass:3,daggerbell:3,daggerwood:3,daggerglass:3,torchbell:3,torchwood:3,torchglass:3}))this.bring(k,n,'fight/weapon/'+k,'wav',0);this.on((k,d)=>{if(k==='caught')this.turned(d)});this.keys(F.V.r.domElement);this.wrap()}
 on(fn){this.heard.add(fn);return()=>this.heard.delete(fn)}
 tell(k,d){for(const f of this.heard)f(k,d)}

 /* ---- buttons (fight.js: Input) ---- */
 // mouse events, not pointer events: with one button down already, pressing the other sends no pointerdown
 keys(el){const F=this.F,I=F.input,H=this.hands,live=()=>I.live&&F.rig.mode==='game'&&!F.paused&&!F.fallen;const press=h=>{if(!live())return;if(!H.press(h))this.tell('empty',h)};this.press=press;
  I.on=()=>false;/* the old left click is ours now. The old J stays the sword's, K is the left hand */const q=I.queue.bind(I);I.queue=a=>{if(a==='slash')return press('r');if(a==='dodge'&&F.cd<=.25)H.drop();q(a)};
  el.addEventListener('mousedown',e=>{I.mx=e.clientX;I.my=e.clientY;I.seen=true;if(e.button===0)press('l');else if(e.button===2)press('r')});addEventListener('mouseup',e=>{if(e.button===0)H.release('l');if(e.button===2)H.release('r')});
  addEventListener('contextmenu',e=>e.preventDefault());addEventListener('blur',()=>{H.release('l');H.release('r');H.drop()});addEventListener('keydown',e=>{if(e.repeat||!I.live)return;if(e.code==='KeyK')press('l')});addEventListener('keyup',e=>{if(e.code==='KeyJ')H.release('r');if(e.code==='KeyK')H.release('l')})}

 wrap(){const F=this.F,H=this.hands,fx=F.fx,self=this;
  // fight.js step(): "if(I.act){...}", for strikes. The same moment, after the clock went on and before he moves
  const go=F.hero1.bind(F);F.hero1=(dt,ix,iz)=>{if(F.fallen)H.drop();else{const to=this.reaching(dt),s=H.step(dt,F.raw??dt,this.pick?'pick':F.state,F.st);if(s)this.begin(s);this.thorn?.step(dt,s);if(to){[ix,iz]=to.way;go(dt,ix,iz);if(to.slide){/* the last half metre, while he bends down */const p=F.pos,was={x:p.x,z:p.z};p.x+=to.slide[0];p.z+=to.slide[1];F.arena.keep(p,F.rule.R0,was)}return}/* he has it and walks on */if(Math.hypot(ix,iz)>.05&&F.state==='free'&&/^pickup_/.test(F.hero.playing?.name))F.quiet(.16)}go(dt,ix,iz)};
  const st=F.step;F.step=(raw,...a)=>{F.raw=raw;st.call(F,raw,...a);if(raw>0&&!F.paused)this.after(raw)};
  // strike(): the fallen bell, and whoever stands within reach, by the old rule. The blade itself (below) meets whoever else it passes through
  F.strike=()=>{const D=F.sw.dir,x=Math.sin(F.face),z=Math.cos(F.face);this.meets=F.sw.sound;this.nth=0;const lay=F.him.struck();this.meets=null;if(lay)return;fx.jolt(z*D+x,-x*D+z,3.5*(F.sw.weight??1));for(const b of H.reached(F.pos,this.targets(),F.face))this.land(b)};
  const ps=F.pose.bind(F);F.pose=(dt,t)=>{ps(dt,t);this.thorn?.posed();this.blade(dt)};
  const rs=F.reset.bind(F);F.reset=s=>{rs(s);H.drop();H.now=null;this.pick=null;this.ember=0;this.fire.clear()};
  // the sound of each weapon going through the air
  /* and into whoever is struck: his own "struck" (MET) turns into the weapon's sound on what he is made of (snd/fight/WIRING.md). The longsword on the bell is the bell's own dent; a relic has none and leaves him his. One stroke through several of them: the first is heard, the others stand behind it, each a moment later */
  const pl=F.snd.play.bind(F.snd);F.snd.play=(n,o={})=>{if(!this.meets||!MET[n])return pl(n,o);const k=this.meets+MET[n],q=this.nth?{...o,g:(o.g??1)*.5,wait:(o.wait||0)+.022*Math.min(4,this.nth)}:o;return F.snd.list[k]?pl(k,{...q,r:1,g:(q.g??1)*(this.meets==='thorn'?1.3:1)/* the weight of it */}):pl(n,q)};
  const ld=this.land.bind(this);this.land=b=>{const s=b.strike;if(this.lays!==s){this.lays=s;this.nth=0}else this.nth++;this.meets=s.sound;ld(b);this.meets=null};
  const sw=F.snd.swing.bind(F.snd);F.snd.swing=d=>this.whoosh(d,sw);
  // the way of the blade in the air: steel leaves one, whichever hand it is in. The sword's own comes from the hero in finer steps
  const add=this.add=fx.edge.add.bind(fx.edge);fx.edge.add=(b,t,k,T)=>{const n=H.now;if(!n)add(b,t,k,T-this.held);else if(this.native(n)){/* its own colour, where the renderer has one to give (gpu/fight-fx.js); else the lamps' */const g=n.two&&!n.cleave?this.kit.weapons[n.weapon].glow:null,own='arc'in fx.edge&&g?.arc||null;if('arc'in fx.edge){fx.edge.arc=own;fx.edge.life=own?.17:0}/* and it hangs in the air as long as the blow holds time: its clock stands still then, and only its head stays with the blade */if(own){if(F.stop>0&&this.froze)fx.edge.h.shift();this.froze=F.stop>0}add(b,t,k*(n.cleave?.58:own?1:g?.trail??1),T-this.held)}};
  const age=fx.edge.step.bind(fx.edge);this.held=0;fx.edge.step=(now,life)=>{if(fx.edge.arc&&F.stop>0)this.held+=(now-(this.seen??now))*.8;this.seen=now;age(now-this.held,life)};
  // light: a torch burns in his hand or where he laid it. Without any there is only the lantern on his belt
  const L=fx.setLamps.bind(fx);fx.setLamps=()=>{L();this.veins();const w=F.world,T=w.torch,at=this.torch();if(at==='none')this.dark=this.dark<.01?0:this.dark*Math.exp(-(fx.dt||.016)*10);else this.dark=1;if(T&&at!=='none'){const s=at==='held'?F.hero:this.lying;if(T.s!==s||s.torchModel!==this.burns){this.burns=s.torchModel;T.take(s)}}
   /* his roll and his fall blow on the one in his hand, not on the one that lies there */if(at==='ground')fx.lit=1;for(const l of w.lamps)if(l.kind==='torch'){/* so near the snow its light would burn a hole into the picture: it comes from the upper half of the flame, and from a wide one, which takes from it only close by */this.own??={at:l.at||[0,0,0],radius:l.radius};{const {at:a,radius}=at==='ground'?this.kit.ground:this.own;l.at=a;l.radius=radius}l.up=at==='ground'?this.kit.ground.up*(1-.78*fx.gut):l.up*this.dark}}}
 // 'held', 'ground' or 'none'
 torch(){for(const h of HANDS)if(this.hands.arms(h)?.light)return'held';const t=this.hands.things.find(t=>t.at&&this.kit.weapons[t.id].light),o=t&&this.items.get(t.uid);if(!o)return'none';this.lying.torchModel=o;return'ground'}
 native(n){return n.hand==='r'&&n.weapon==='longsword'||n.two}

 /* ---- a strike begins (fight.js: begin) ---- */
 // turns to the cursor, leans toward something worth hitting, steps just far enough for this weapon to reach it
 begin(s){const F=this.F,p=F.pos,I=F.input,free=!I.seen,U=F.rule.LUNGE;let a0=Math.atan2(F.aim.x-p.x,F.aim.z-p.z),t=null,best=9;if(free&&!F.auto)a0=F.face;const from=a0;
  const look=(x,z,r,far,wide)=>{const d=Math.hypot(x-p.x,z-p.z),to=Math.atan2(x-p.x,z-p.z),o=Math.abs(diff(to,from));if(d<far&&(o-.35<wide||d<1.5&&Math.hypot(x-F.aim.x,z-F.aim.z)<1.1||free)){const k=o+d*.25;if(k<best){best=k;t={x,z,r};a0=to}}};
  for(const m of this.targets())look(m.x,m.z,m.r,3.4+m.r,.55);const b=F.him.thing();if(b)look(b.x,b.z,0,3.4,.55);
  const going=F.vel[0]*Math.sin(a0)+F.vel[1]*Math.cos(a0),gap=t?Math.hypot(t.x-p.x,t.z-p.z)-t.r-s.stand:9,[most,run,still]=s.steps,P=U.most/1.7;
  F.lunge=Math.max(0,Math.min(gap,(t?most:going>U.from?run:still)*P));F.turn=a0;F.state='slash';F.st=0;F.did=F.whoosh=false;F.sw=s;F.lastClip=s.clip;let fade=s.fade;if(F.laid&&fade<.12)fade=.12;F.hero.play(s.clip,{fade,speed:s.rate,loop:false});F.fx.swing(s,a0);
  F.note('swing',{hand:s.hand,weapon:s.weapon,clip:s.clip,how:s.how,back:s.dir<0});/* he gets the weight moving */if(s.sound==='thorn'){F.snd.play('thornheave',{w:.04});/* the planted guard ends in a shove: the point comes out of the stone as that begins */if(this.sunk&&s.how==='stage')F.snd.play('thornfree',{g:.7,w:.06})}this.sunk=false;this.tell('swing',s)}

 /* ---- the blade meets something (fight.js: strike) ---- */
 way(h){const S=this.F.hero.sockets,at=n=>V().setFromMatrixPosition(S[n+h].matrixWorld).toArray();return{base:at('base_'),tip:at('tip_')}}
 // how much brighter than the lamps make it the way of this blade has to be drawn to reach its glint: from the lamps as plain data
 glint(n,p){if(!n.glint)return 1;return cl(n.glint/this.light(p),1,9)}
 light(p){let c=.014;for(const l of this.F.fx.fires()){const d2=(l.x-p[0])**2+(l.y-p[1])**2+(l.z-p[2])**2;if(d2<l.range*l.range)c+=l.light*.11/(d2+.10)*(1-d2/l.range**2)}return c}
 // a small blade at rest: a faint catch of light, so that it is found in his hand in the dark. Brightest when its flat side turns to the eye, nothing where the lamps show it anyway. One number into its own surface (uEmit)
 shine(){const cam=this.F.rig.cam.position;for(const [uid,o] of this.items){const t=this.hands.things.find(t=>t.uid===uid),s=this.kit.weapons[t.id].shine;if(!s)continue;const m=o.userData.steel??=(()=>{/* the blade is the part that reaches farthest from the grip */let l=null,far=-9;o.traverse(q=>{if(!q.isMesh)return;q.geometry.boundingBox||q.geometry.computeBoundingBox();const y=q.geometry.boundingBox.max.y;if(y>far){far=y;l=q}});return l?.material.uniforms?.uEmit?[l.material]:[]})();let k=0;if(t.hand){const p=V(0,.2,0).applyMatrix4(o.matrixWorld),n=V(1,0,0).transformDirection(o.matrixWorld),e=V().subVectors(cam,p).normalize();e.y+=.6;e.normalize();k=s*(1-ss(.25,.9,this.light(p.toArray())))*(.4+.6*Math.abs(n.dot(e))**4)}for(const q of m)q.uniforms.uEmit.value.set(k*.80,k*.92,k)}}
 // What lives in the cracks of a blade (weapons.json: glow), as plain numbers. ember: what the last blows left in it, 0..1. item.glow goes to its surface, on top of what the hero's own clip does to it (item.swell)
 cracks(raw){const F=this.F,n=this.hands.now;for(const [uid,o] of this.items){const t=this.hands.things.find(t=>t.uid===uid),g=this.kit.weapons[t.id].glow;if(!g||o.glow===undefined)continue;/* the eye is used to the light he stands in: beside a fire the same glow would not be seen */const rest=g.rest*(1+g.lit*ss(.25,1,this.light(V(0,.7,0).applyMatrix4(o.matrixWorld).toArray())));if(!t.hand){/* black iron on black stone: so that it is found */o.swell=1;o.glow=rest*g.lies;continue}/* it does not cool while the blow holds time */if(!(F.stop>0))this.ember*=Math.exp(-raw*g.cools);
   /* he strikes; and while it sticks in the ground it does not go dark */const st=F.st,k=this.heat=F.state==='slash'&&!n?.cleave&&n?.weapon===t.id?ss(n.wind*.5,n.hit,st)*(1-ss(n.frees?n.frees-.12:n.cut,(n.frees||n.cut)+.34,st)*1):0;o.glow=rest+g.strike*k+g.hit*this.ember;if(g.edge)o.edge=Math.min(1,Math.max(g.edge[0]*k,g.edge[1]*this.ember))}}
 // the light it throws: the one lamp a fight keeps for blows (fx.lh) goes with the blade as long as he holds it, and has its colour. The way of the blade in the air takes its colour from there
 veins(){const F=this.F,g=this.hands.two&&this.kit.weapons[this.hands.two].glow,l=F.fx.lh;if(!l)return;this.lent??={range:l.range,mist:l.mist};const on=!!g&&!!F.hero.both;/* a lamp close about the blade, and next to nothing of it in the air */l.range=on?g.range:this.lent.range;l.mist=on?.15:this.lent.mist;if(!on)return;const [rest,strike,hit]=g.lamp,at=F.fx.stage.hitAt,w=this.way('r');at.position.set(...w.base.map((v,i)=>v+(w.tip[i]-v)*.8));at.position.y+=g.up;at.updateMatrixWorld();l.colU.value.set(...g.color).multiplyScalar(rest+strike*(this.heat||0)+hit*this.ember)}
 // it goes into the ground, and he has it out again: thorn_bury. Whoever waits for either hears of it (tell)
 ground(n,q){const F=this.F,fx=F.fx,g=fx.g,p=q?[q.x,q.y,q.z]:this.way('r').tip,y=F.arena.y(p[0],p[2])??(F.arena.air(p[0],p[2],F.pos.y)?null:F.pos.y)/* beside where one can walk there is stone as well */,into=n==='buries';if(F.state!=='slash')return;this.tell(n,{p,weapon:this.hands.now?.weapon});if(into&&this.hands.now?.growth)return;if(y===null)return;const k=into?1:.55,a=F.face;fx.world.trail?.press(p[0],p[2],into?.30:.22,.9);
  for(let i=0;i<9*k;i++){const b=R()*6.283,v=.6+R()*1.5;g.puff(p[0]+Math.sin(b)*.1,y+.06,p[2]+Math.cos(b)*.1,Math.sin(b)*v,.3+R()*.8,Math.cos(b)*v,.5+R()*.5,.10+R()*.14,.34)}for(let i=0;i<70*k;i++){const b=R()*6.283,v=.5+R()*2.4;g.bit(p[0]+pn()*.08,y+.04,p[2]+pn()*.08,Math.sin(b)*v,1+R()*3.2,Math.cos(b)*v,.5+R()*.6,.004+R()*.004,0,1.2)}
  /* stone: into it he drives it, out of it he tears it, towards himself */for(let i=0;i<22*k;i++)g.bit(p[0]+pn()*.06,y+.05,p[2]+pn()*.06,(into?0:-Math.sin(a)*1.6)+pn()*2.2,1.2+R()*3,(into?0:-Math.cos(a)*1.6)+pn()*2.2,.5+R()*.6,.007+R()*.010,2,1);
  if(!this.hands.now?.cleave)this.ember=Math.max(this.ember,into?.8:.55);fx.jolt(into?0:-Math.sin(a),into?1:-Math.cos(a),into?12:6);fx.cam.shake=Math.max(fx.cam.shake,into?.55:.25);if(into)fx.cam.fv-=8;this.sunk=into;F.snd.play(into?'thornbury':'thornfree',{w:into?.10:.06})}
 get stuck(){const n=this.hands.now;return!!n?.frees&&this.F.state==='slash'&&this.F.st>n.buries&&this.F.st<n.frees}
 // whom a stroke, a lean and a fire can meet: what stands about, and the enemy's own list (fight-foe.js: targets), one or many. Nobody has a name of his own here
 targets(){return[...this.marks,...this.F.him.targets()]}
 find(id){return this.targets().find(m=>m.id===id)}
 blade(dt){const F=this.F,H=this.hands,n=H.now;if(!n||F.state!=='slash')return;const h=n.two?'r':n.hand,own=this.native(n),W=F.hero.sweep,path=W.map(q=>{const s=own?q:q[h];return{base:s.base.toArray(),tip:s.tip.toArray()}});if(!path.length)return;const T=this.targets(),w=path[path.length-1];
  /* steel in the air */if(!own&&n.sound!=='torch'){const q=ss(n.wind-.03,n.wind+.03,F.st)*(1-ss(n.cut,n.cut+.07,F.st)),t=W[W.length-1].t;if(q>0){const k=q*this.glint(n,w.tip);path.forEach((a,i)=>this.add(a.base,a.tip,k,F.clock-this.held-Math.max(0,t-W[i].t)/n.rate))}}
  if(n.sound==='torch'&&F.st>n.wind-.03&&F.st<n.cut+.06){const a=this.old||w,v=w.tip.map((x,i)=>cl((x-a.tip[i])/Math.max(dt,.004),-9,9));for(let i=0;i<5;i++){const k=R();F.fx.g.bit(a.tip[0]+(w.tip[0]-a.tip[0])*k+pn()*.05,a.tip[1]+(w.tip[1]-a.tip[1])*k+pn()*.05,a.tip[2]+(w.tip[2]-a.tip[2])*k+pn()*.05,v[0]*.35+pn()*.8,v[1]*.2+.6+R(),v[2]*.35+pn()*.8,.25+R()*.55,.0034+R()*.003,1,1)}}
  /* so long and so heavy that it drags: what lies where its point goes by is thrown up */if(n.two&&this.old&&F.st>n.wind&&F.st<n.cut+.10){const a=this.old.tip,b=w.tip,L=Math.hypot(b[0]-a[0],b[2]-a[2]),m=Math.min(14,Math.ceil(L/.10));for(let i=1;i<=m;i++){const k=i/m,x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k,z=a[2]+(b[2]-a[2])*k,G=F.arena.y(x,z);if(G===null||y-G>.42)continue;const u=(b[0]-a[0])/(L||1),v=(b[2]-a[2])/(L||1),q=1-Math.max(0,y-G)/.42;if(y-G<.16)F.world.trail?.press(x,z,.10,.5);for(let j=0;j<5*q;j++)F.fx.g.bit(x+pn()*.06,G+.03,z+pn()*.06,u*(1+R()*3)+pn()*.8,.6+R()*2.2,v*(1+R()*3)+pn()*.8,.4+R()*.5,.0036+R()*.004,0,1.15);if(R()<.35*q)F.fx.g.puff(x,G+.06,z,u*(.6+R()*1.4),.2+R()*.5,v*(.6+R()*1.4),.4+R()*.4,.09+R()*.11,.26)}}
  this.old=w;const targets=n.growth?T.filter(m=>Math.hypot(m.x-F.pos.x,m.z-F.pos.z)<n.limit+m.r):T;
  for(const b of H.swept(F.st,path,targets,F.face))this.land(b)}
 land(b){const F=this.F,fx=F.fx,[ox,oz]=b.way,s=b.strike,k=b.weight;F.stop=Math.max(F.stop,b.stop);F.snd.hold(b.stop*.97);fx.g.coals=!s.cleave&&!!this.kit.weapons[s.weapon]?.glow?.sparks;/* what flies off whoever is struck: embers, or as ever. A relic strikes without a weapon */
  measure(b,this.find(b.target),F.pos,chosen);/* how strong it is, and how far it moves whom it met (hit-force.js). Only who reads b.push is moved */
  this.find(b.target)?.hurt(b);
  if(b.burn)this.fire.light(b.target,b.burn);if(s.two&&!s.cleave)this.ember=1;const x=Math.sin(F.face),z=Math.cos(F.face),D=s.dir;fx.jolt((z*D*.8+x*.6),(-x*D*.8+z*.6),13*(.4+.6*k));F.note('strike',{dmg:b.dmg,crit:b.crit,open:b.open,hand:s.hand,weapon:s.weapon,target:b.target,at:+F.st.toFixed(3),hp:this.find(b.target)?.hp??0});this.tell('hit',b);fx.g.coals=false}

 // once a frame, after everything
 after(raw){const F=this.F,H=this.hands,A=this.ask;this.shine();this.cracks(raw);if(A){if((A.t-=raw)<0||F.fallen)this.ask=null;else if(this.free){this.ask=null;A.fn()}}if(!H.now||F.state!=='slash')this.old=null;
  for(const q of this.fire.step(raw)){const m=this.find(q.target);if(!m)continue;m.burn?.(q.dmg);this.tell('burn',q)}
  if(!F.fx.pair?.A)/* else the renderer lays the fire on him itself (gpu/pair-fx.js) */for(const id of this.fire.on.keys()){const m=this.find(id);if(m)for(let i=0;i<2;i++){const a=R()*6.283,y=.5+R()*(m.h-.6);F.fx.g.bit(m.x+Math.sin(a)*m.r*.8,m.y+y,m.z+Math.cos(a)*m.r*.8,pn()*.3,.9+R()*1.5,pn()*.3,.3+R()*.6,.0032+R()*.0025,1,.9)}}}

 // more recordings for the fight's own player (fight-snd.js): files named from+1, from+2 ...
 bring(name,n,from,end,first=1){const S=this.F.snd;if(S.list[name])return;S.list[name]=n;for(let i=0;i<n;i++)fetch(new URL('../snd/'+from+(i+first)+'.'+end,import.meta.url)).then(r=>r.arrayBuffer()).then(b=>{S.raw[name+i]=b;if(S.c)S.dec(name+i)}).catch(()=>{})}

 /* ---- sound: the fight's own recordings. Nothing musical ---- */
 whoosh(d,sword){const S=this.F.snd,n=this.hands.now,k=n?.sound;if(!n||k==='sword')return sword(d);const pick=(d>0?0:3)+(R()*3|0);if(k==='dagger')S.play('swing',{pick,g:.62,r:1.42,w:.04});else if(k==='torch'){S.play('swing',{pick,g:.75,r:.86,w:.05});S.play('flare',{g:.5,w:.04,vary:.1})}else if(k==='thorn')S.play('thornswing',{pick,w:.07});else S.play('swing',{pick,g:1.15,r:.78,w:.07})}
 // he turned a blow aside: whatever he held up is heard on what struck it, both of them if he holds two
 turned(d){const F=this.F,S=F.snd,H=this.hands,on=this.marks.find(m=>m.id===d.from)?.made/* straw men say it themselves */||(S.list.dent?'bell':S.list.oak||S.list['wheel/oak']?'wood':S.list['hand/handhit']||F.him.stones?'glass':null);if(!on)return;const held=[...new Set((H.two?['r']:HANDS).map(h=>H.arms(h)?.sound).filter(Boolean))];held.forEach((k,i)=>S.play(k==='sword'&&on==='bell'?'dent':k+on,{g:i?.7:1,w:.10,wait:i*.03}))}

 /* ---- taking up and laying down ---- */
 get free(){const F=this.F;return!F.fallen&&!this.pick&&(F.state==='free'||F.state==='slash'&&F.st>F.sw.move)}
 // straight into his hand, as a fight begins: give('l','torch'), give('r','longsword')
 give(h,id){const H=this.hands,p=this.F.pos,b=this.F.hero;if(this.kit.weapons[id].hands==='two')h='r';const t=H.put(id,{x:p.x,y:p.y,z:p.z,yaw:0});H.take(h,p,t);if(b.kind(h)!==id||this.used(b.holds[h]))b.hold(h,id);/* the hero knows only the ground of a fight, not its place: a thing that was never on that ground has to be made ready for it here, or it is drawn black */enterItem(this.F.world,b.holds[h]);this.items.set(t.uid,b.holds[h]);this.dress()}
 used(o){for(const q of this.items.values())if(q===o)return true;return false}
 // a thing that lies in the world: put('dagger',{x,z,yaw}). What he carries himself and the rules do not know of yet is taken first
 async put(id,at){const F=this.F,b=F.hero,h=HANDS.find(h=>b.kind(h)===id&&!this.used(b.holds[h])),o=h?b.hold(h,null):await weapon(b.o.as,id),t=this.hands.put(id,{...at,y:at.y??F.arena.y(at.x,at.z)??0});this.items.set(t.uid,o);this.rest(t);return t}
 // asked for in the middle of a strike it is done as soon as he can
 soon(fn){this.thorn?.cancel();if(this.free)return fn();this.ask={fn,t:.8}}
 // takes up what is nearest (or lays down what that hand holds): he goes to it, bends down, and at the moment his hand closes (his clip says when) it changes places
 take(h){const t=this.free&&this.hands.near(this.F.pos)[h];if(!t)return null;this.bend(h,t);return t}
 lay(h){const o=this.free&&this.hands[h].thing;if(!o)return null;this.bend(h,null);return o}
 bend(h,thing){const F=this.F,/* with both hands, if what he takes up or what he lays down for it needs both */k=this.hands.two||thing&&this.kit.weapons[thing.id].hands==='two'?'two':h,c=F.hero.data.clips['pickup_'+k];if(F.state==='slash')F.state='free';this.pick={h,k,thing,t:0,on:false,done:false,at:c.at,takes:c.timing.takes,free:c.timing.free,fade:c.fade}}
 // one moment of it: which way he runs, and how far he slides while he bends down
 reaching(dt){const P=this.pick,F=this.F,p=F.pos;if(!P)return null;if(F.state!=='free'){/* a roll, a wound */this.pick=null;return null}P.t+=dt;const g=P.thing?.at,[ax,az]=P.at,D=Math.hypot(ax,az),none={way:[0,0]};
  /* a weapon for both hands is long: he stands to it so that it lies the way his clip lifts it, and goes there first */const lies=P.k==='two'&&g&&this.kit.weapons[P.thing.id].hands==='two'?(g.yaw||0)-this.kit.pick.lies:null;
  if(!P.on){const sx=lies===null?0:Math.cos(lies)*ax+Math.sin(lies)*az,sz=lies===null?0:-Math.sin(lies)*ax+Math.cos(lies)*az,dx=g?g.x-sx-p.x:0,dz=g?g.z-sz-p.z:0,d=Math.hypot(dx,dz);if(g&&(lies===null?d-D>.55:d>.30)&&P.t<(lies===null?.5:.8))return{way:[dx/d,dz/d]};P.on=true;P.t=0;P.face=lies??(g&&d>.12?Math.atan2(dx,dz)-Math.atan2(ax,az):F.face);const s=Math.sin(P.face),c=Math.cos(P.face);/* where he has to stand for the thing to lie where the clip reaches */P.to=g?[g.x-(c*ax+s*az)-p.x,g.z-(-s*ax+c*az)-p.z]:[0,0];P.gone=0;F.hero.play('pickup_'+P.k,{fade:P.fade,loop:false});return none}
  F.face+=diff(P.face,F.face)*Math.min(1,dt*26);if(P.t>P.takes+.08&&!P.done)this.takes();if(P.t>=P.free){this.pick=null;return null}const k=ss(0,P.takes,P.t),q=k-P.gone;P.gone=k;return{way:[0,0],slide:[P.to[0]*q,P.to[1]*q]}}
 takes(){const P=this.pick,F=this.F,H=this.hands,p=F.pos;if(P.done)return;P.done=true;if(P.thing){const q=H.take(P.h,p,P.thing);if(q){this.dress();this.tell('took',{hand:P.h,...q})}return}
  const [ax,az]=P.at,s=Math.sin(F.face),c=Math.cos(F.face);let x=p.x+c*ax+s*az,z=p.z-s*ax+c*az;const y=F.arena.y(x,z);if(y===null||Math.abs(y-p.y)>.6){x=p.x;z=p.z}const t=H.lay(P.h,{x,z,y:F.arena.y(x,z)??p.y,yaw:F.face+(P.k==='two'?this.kit.pick.lies:P.h==='l'?.9:-.9)});if(t){this.dress();this.tell('laid',{hand:P.h,thing:t})}}
 // what the rules say is in his hands goes into them, everything else to its place on the ground
 dress(){this.thorn?.cancel();const H=this.hands,b=this.F.hero;for(const h of ['r','l']){const t=H[h].thing,o=t&&!(h==='l'&&H.r.thing===t)?this.items.get(t.uid)||null:null;if(b.holds[h]!==o)b.hold(h,o)}for(const t of H.things)if(t.at&&this.items.get(t.uid)?.userData.rests!==t.at)this.rest(t)}
 // it lies along the ground under both its ends, its flat side up
 rest(t){const o=this.items.get(t.uid),A=this.F.arena,a=t.at;if(!o)return;const w=o.userData.weapon,lo=w.name==='longsword'?-.22:w.name==='torch'?-.20:w.two?-w.left-.12:-.10,L=w.tip-lo,/* at is the middle of a thing, but the grip of one for both hands: there his hands go */mid=(w.tip+lo)/2,m=w.two?0:mid,o0=mid-m,dx=Math.sin(a.yaw||0),dz=Math.cos(a.yaw||0),g=k=>A.y(a.x+dx*k,a.z+dz*k)??a.y,ya=g(o0-L*.45),yb=g(o0+L*.45),d=V(dx*L*.9,cl(yb-ya,-.5,.5),dz*L*.9).normalize(),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d),n=V(1,0,0).applyQuaternion(q),s=V().crossVectors(d,V(0,1,0)).normalize();
  q.premultiply(new THREE.Quaternion().setFromAxisAngle(d,Math.atan2(V().crossVectors(n,s).dot(d),n.dot(s))));o.userData.rests=a;o.removeFromParent();o.visible=true;enterItem(this.F.world,o);o.scale.setScalar(1);o.quaternion.copy(q);o.position.set(a.x-d.x*m,(ya+yb)/2+(w.name==='torch'?.045:w.two?.05:.02)-d.y*mid,a.z-d.z*m);o.updateMatrixWorld(true);o.traverse(q=>q.userData.prev?.copy(q.matrixWorld));
  if(this.kit.weapons[t.id].light){const f=this.lying.torch;f.position.set(0,.46,0).applyMatrix4(o.matrixWorld);f.position.y+=.22;f.updateMatrixWorld(true)}}
}
