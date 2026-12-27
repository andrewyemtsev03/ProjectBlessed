// Puts the weapons (weapons.js) into the hands of a Fight (fight.js) without changing a line of it: arm(FIGHT,{arsenal,assets}). Each piece says which line of fight.js it takes the place of, so that it can be moved there.
// Everything else stays the Fight's: his roll, his wounds, the edge, the enemy, the light, the pictures. A strike of a weapon has the same fields as RULE.SWING and simply stands in F.sw.
import * as THREE from 'three';
import {arsenal,TwoHands,Burning,HANDS} from './weapons.js';import {fill} from './weapons-standin.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),R=Math.random,pn=()=>R()*2-1;
export async function arm(F,o={}){const json=o.json||await fetch(new URL('./weapons.json',import.meta.url)).then(r=>r.json());const made=fill(F.hero);const A=new Armed(F,arsenal(json,F.hero.data.clips),o);A.standins=made;return A}

export class Armed{
 constructor(F,kit,o){this.F=F;this.kit=kit;this.hands=new TwoHands(kit,o.rnd);this.fire=new Burning();this.marks=[];/* others he can strike besides the enemy: {id,x,y,z,r,h,open,hurt(blow),burn(dmg)} */this.heard=new Set();this.dark=1;const h=F.hero;
  // the ends of what is in each hand. His own sockets, if he has them, else measured along his grip
  this.ends={};for(const s of HANDS){const g=h.sockets['hand_'+s],mk=()=>{const n=new THREE.Object3D();g.add(n);return n};this.ends[s]={base:mk(),tip:mk()}}
  this.bring('flare',6,'fire_flare_0','mp3');this.keys(F.V.r.domElement);this.wrap()}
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
  const go=F.hero1.bind(F);F.hero1=(dt,ix,iz)=>{if(F.fallen)H.drop();else{const s=H.step(dt,F.raw??dt,F.state,F.st);if(s)this.begin(s)}go(dt,ix,iz)};
  const st=F.step;F.step=(raw,...a)=>{F.raw=raw;st.call(F,raw,...a);if(raw>0&&!F.paused)this.after(raw)};
  // strike(): the fallen bell, and whoever stands within reach, by the old rule. The blade itself (below) meets whoever else it passes through
  F.strike=()=>{const D=F.sw.dir,x=Math.sin(F.face),z=Math.cos(F.face);if(F.him.struck())return;fx.jolt(z*D+x,-x*D+z,3.5*(F.sw.weight??1));for(const b of H.reached(F.pos,this.targets(),F.face))this.land(b)};
  const ps=F.pose.bind(F);F.pose=(dt,t)=>{ps(dt,t);this.blade(dt)};
  const rs=F.reset.bind(F);F.reset=s=>{rs(s);H.drop();H.now=null;this.fire.clear()};
  // the sound of each weapon going through the air
  const sw=F.snd.swing.bind(F.snd);F.snd.swing=d=>this.whoosh(d,sw);
  // the way of the blade in the air: steel leaves one, whichever hand it is in. The sword's own comes from the hero in finer steps
  const add=this.add=fx.edge.add.bind(fx.edge);fx.edge.add=(b,t,k,T)=>{const n=H.now;if(!n||this.native(n))add(b,t,k,T)};
  // light: without the torch in his hand there is none, only the lantern on his belt
  const L=fx.setLamps.bind(fx);fx.setLamps=()=>{L();const lit=this.lit(),w=F.world;this.dark+=((lit?1:0)-this.dark)*(1-Math.exp(-(fx.dt||.016)*(lit?7:10)));if(!lit&&this.dark<.01)this.dark=0;if(!lit)F.hero.torchHeld=false;for(const l of w.lamps)if(l.kind==='torch')l.up*=this.dark}}
 lit(){for(const h of HANDS)if(this.hands.arms(h)?.light)return true;return false}
 native(n){return n.hand==='r'&&n.weapon==='longsword'||n.two}

 /* ---- a strike begins (fight.js: begin) ---- */
 // turns to the cursor, leans toward something worth hitting, steps just far enough for this weapon to reach it
 begin(s){const F=this.F,p=F.pos,I=F.input,free=!I.seen,U=F.rule.LUNGE;let a0=Math.atan2(F.aim.x-p.x,F.aim.z-p.z),t=null,best=9;if(free&&!F.auto)a0=F.face;const from=a0;
  const look=(x,z,r,far,wide)=>{const d=Math.hypot(x-p.x,z-p.z),to=Math.atan2(x-p.x,z-p.z),o=Math.abs(diff(to,from));if(d<far&&(o-.35<wide||d<1.5&&Math.hypot(x-F.aim.x,z-F.aim.z)<1.1||free)){const k=o+d*.25;if(k<best){best=k;t={x,z,r};a0=to}}};
  if(F.him.solid())look(F.f.x,F.f.z,F.f.r,3.4+F.him.reach(),.55);for(const m of this.marks)look(m.x,m.z,m.r,3.4+m.r,.55);const b=F.him.thing();if(b)look(b.x,b.z,0,3.4,.55);
  const going=F.vel[0]*Math.sin(a0)+F.vel[1]*Math.cos(a0),gap=t?Math.hypot(t.x-p.x,t.z-p.z)-t.r-s.stand:9,[most,run,still]=s.steps,P=U.most/1.7;
  F.lunge=Math.max(0,Math.min(gap,(t?most:going>U.from?run:still)*P));F.turn=a0;F.state='slash';F.st=0;F.did=F.whoosh=false;F.sw=s;F.lastClip=s.clip;let fade=s.fade;if(F.laid&&fade<.12)fade=.12;F.hero.play(s.clip,{fade,speed:s.rate,loop:false});F.fx.swing(s,a0);
  F.note('swing',{hand:s.hand,weapon:s.weapon,clip:s.clip,how:s.how,back:s.dir<0});this.tell('swing',s)}

 /* ---- the blade meets something (fight.js: strike) ---- */
 way(h){const S=this.F.hero.sockets,w=this.hands.arms(h),e=this.ends[h],b=S['base_'+h],t=h==='l'&&w?.light&&S.torch_tip||S['tip_'+h];if(!b){e.base.position.set(0,w?.blade[0]||0,0);e.tip.position.set(0,w?.blade[1]||.3,0);e.base.updateWorldMatrix(true,false);e.tip.updateWorldMatrix(true,false)}const at=o=>V().setFromMatrixPosition(o.matrixWorld).toArray();return{base:at(b||e.base),tip:at(t||e.tip)}}
 targets(){const F=this.F,T=[...this.marks];if(F.him.solid())T.push({id:'foe',x:F.f.x,y:F.f.y,z:F.f.z,r:F.him.reach(),h:Math.max(1.2,(F.foe.height||2)*.9),open:F.him.open()});return T}
 blade(dt){const F=this.F,H=this.hands,n=H.now;if(!n||F.state!=='slash')return;const h=n.two?'r':n.hand,own=this.native(n)&&F.hero.sweep?.length>1?F.hero.sweep.map(q=>({base:q.base.toArray(),tip:q.tip.toArray()})):null,path=own||[this.way(h)],T=this.targets();
  const w=path[path.length-1];/* steel in the air */if(!own&&n.sound!=='torch'){const q=ss(n.wind-.03,n.wind+.03,F.st)*(1-ss(n.cut,n.cut+.07,F.st)),a=this.old||w;for(let i=1;i<=4;i++){const k=i/4,m=(u,v)=>u.map((x,j)=>x+(v[j]-x)*k);this.add(m(a.base,w.base),m(a.tip,w.tip),q,F.clock-dt*(1-k))}}
  if(n.sound==='torch'&&F.st>n.wind-.03&&F.st<n.cut+.06){const a=this.old||w,v=w.tip.map((x,i)=>cl((x-a.tip[i])/Math.max(dt,.004),-9,9));for(let i=0;i<5;i++){const k=R();F.fx.g.bit(a.tip[0]+(w.tip[0]-a.tip[0])*k+pn()*.05,a.tip[1]+(w.tip[1]-a.tip[1])*k+pn()*.05,a.tip[2]+(w.tip[2]-a.tip[2])*k+pn()*.05,v[0]*.35+pn()*.8,v[1]*.2+.6+R(),v[2]*.35+pn()*.8,.25+R()*.55,.0034+R()*.003,1,1)}}
  this.old=w;for(const b of H.swept(F.st,path,T,F.face))this.land(b)}
 land(b){const F=this.F,f=F.f,fx=F.fx,[ox,oz]=b.way,s=b.strike,k=b.weight;F.stop=Math.max(F.stop,b.stop);F.snd.hold(b.stop*.97);
  if(b.target==='foe'){/* a light blow counts for less towards a stagger. The enemies count strokes (poise) */if(f.poise!==undefined)f.poise+=k-1;const q=.45+.55*k;F.him.hurt(b.dmg,ox*q,oz*q);F.him.cut(V(b.p[0],F.pos.y+F.him.mid(),b.p[2]),[ox,oz],b.crit,s.dir)}
  else this.marks.find(m=>m.id===b.target)?.hurt(b);
  if(b.burn)this.fire.light(b.target,b.burn);const x=Math.sin(F.face),z=Math.cos(F.face),D=s.dir;fx.jolt((z*D*.8+x*.6),(-x*D*.8+z*.6),13*(.4+.6*k));F.note('strike',{dmg:b.dmg,crit:b.crit,open:b.open,hand:s.hand,weapon:s.weapon,target:b.target,at:+F.st.toFixed(3),hp:b.target==='foe'?Math.max(0,f.hp):undefined});this.tell('hit',b)}

 // once a frame, after everything
 after(raw){const F=this.F,H=this.hands,A=this.ask;if(A){if((A.t-=raw)<0||F.fallen)this.ask=null;else if(this.free){this.ask=null;A.fn()}}if(!H.now||F.state!=='slash')this.old=null;
  // he stands with both hands on it as long as nobody asks anything else of him
  const g=H.two&&this.kit.weapons[H.two].guard,h=F.hero,still=F.state==='free'&&!F.want?.[0]&&!F.want?.[1];if(g&&still&&!h.playing&&h.clips.includes(g)){h.play(g,{loop:true,fade:.22});this.guard=true}else if(this.guard&&(!g||!still)){if(h.playing?.name===this.guardName(g))F.quiet(.16);this.guard=false}
  for(const q of this.fire.step(raw)){const m=q.target==='foe'?F.f:this.marks.find(m=>m.id===q.target);if(!m)continue;if(q.target==='foe'){if(!F.him.solid()){this.fire.clear('foe');continue}/* fire hurts, but the last stroke is steel's */m.hp=Math.max(1,m.hp-q.dmg)}else m.burn?.(q.dmg);this.tell('burn',q)}
  for(const id of this.fire.on.keys()){const m=id==='foe'?{x:F.f.x,y:F.f.y,z:F.f.z,r:F.him.reach(),h:1.9}:this.marks.find(m=>m.id===id);if(m)for(let i=0;i<2;i++){const a=R()*6.283,y=.5+R()*(m.h-.6);F.fx.g.bit(m.x+Math.sin(a)*m.r*.8,m.y+y,m.z+Math.cos(a)*m.r*.8,pn()*.3,.9+R()*1.5,pn()*.3,.3+R()*.6,.0032+R()*.0025,1,.9)}}}
 guardName(){return this.F.hero.playing?.name?.endsWith('_guard')?this.F.hero.playing.name:''}

 // more recordings for the fight's own player (fight-snd.js): files named from+1, from+2 ...
 bring(name,n,from,end,first=1){const S=this.F.snd;if(S.list[name])return;S.list[name]=n;for(let i=0;i<n;i++)fetch(new URL('../snd/'+from+(i+first)+'.'+end,import.meta.url)).then(r=>r.arrayBuffer()).then(b=>{S.raw[name+i]=b;if(S.c)S.dec(name+i)}).catch(()=>{})}

 /* ---- sound: the fight's own recordings. Nothing musical ---- */
 whoosh(d,sword){const S=this.F.snd,n=this.hands.now,k=n?.sound;if(!n||k==='sword')return sword(d);const pick=(d>0?0:3)+(R()*3|0);if(k==='dagger')S.play('swing',{pick,g:.62,r:1.42,w:.04});else if(k==='torch'){S.play('swing',{pick,g:.75,r:.86,w:.05});S.play('flare',{g:.5,w:.04,vary:.1})}else S.play('swing',{pick,g:1.15,r:.78,w:.07})}

 /* ---- taking up and laying down ---- */
 get free(){const F=this.F;return!F.fallen&&(F.state==='free'||F.state==='slash'&&F.st>F.sw.move)}
 // straight into his hand, as a fight begins: give('l','torch'), give('r','longsword')
 give(h,id){const H=this.hands,p=this.F.pos;H.take(h,p,H.put(id,{x:p.x,y:p.y,z:p.z,yaw:0}));this.held(h)}
 // asked for in the middle of a strike it is done as soon as he can
 soon(fn){if(this.free)return fn();this.ask={fn,t:.8}}
 take(h){if(!this.free)return null;const q=this.hands.take(h,this.F.pos);if(q){this.held(h);this.tell('took',{hand:h,...q})}return q}
 lay(h){if(!this.free)return null;const F=this.F,p=F.pos,s=h==='l'?1:-1;let x=p.x+Math.cos(F.face)*.45*s+Math.sin(F.face)*.35,z=p.z-Math.sin(F.face)*.45*s+Math.cos(F.face)*.35;if(F.arena.y(x,z)===null){x=p.x;z=p.z}const t=this.hands.lay(h,{x,z,y:F.arena.y(x,z)??p.y,yaw:F.face+s*.9});if(t){this.held(h);this.tell('laid',{hand:h,thing:t})}return t}
 grip(){if(!this.free)return false;const ok=this.hands.grip();this.held('r');this.tell('grip',{ok,two:this.hands.two});return ok}
 // his body follows: Hugo's hero.hold(hand,item), as soon as there is one
 held(h){const F=this.F,b=F.hero;if(F.state==='slash')F.state='free';if(this.guard)this.guard=false;if(b.hold)for(const k of HANDS)b.hold(k,this.hands[k].thing?.id??null);const c='pickup_'+h;if(b.clips.includes(c)&&F.state==='free')b.play(c,{fade:.1});else F.quiet(.12)}
}
