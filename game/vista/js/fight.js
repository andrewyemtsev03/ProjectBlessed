// The fight: the painted game's rules (game/js/game.js, input.js) on the frozen shrine: hero, blade, ground, clock. The enemy's rules and mind are in his own file (him: fight-foe.js says what is asked of him); what it looks like is fight-fx.js, who plays it fight-cast.js.
// Numbers are the painted game's, but for how fast he runs: its 6.1 m/s read as too quick in this close camera. PACE is what everything he covers with his legs was cut by; no timing changed.
// New here: the edge. Walking keeps you on stone; a roll or a blow can carry anyone over it, and the crevasse kills either side.
import * as THREE from 'three';
import {stage} from './fight-cast.js';import {FX,heights} from './fight-fx.js';import {SHAKE} from './fight-show.js';import {Hud} from './fight-hud.js';import {FightSound} from './fight-snd.js';import {FOES} from './fight-foes.js';
const ask=(k,a,b,d)=>{const v=parseFloat(new URLSearchParams(location.search).get(k));return v?Math.max(a,Math.min(b,v)):d},SPEED=ask('speed',2,9,4.6),PACE=SPEED/6.1;/* 4.6: what his run was recorded at, so that a stride covers what it shows. ?speed= tries others */
export const RULE={LIVES:100,RING:20,WAVE:10.5,SPEED,R0:.42,REACH:2.15,ARC:1.5,LUNGE:{most:1.7*PACE,going:1.05*PACE,still:.6*PACE,from:2*PACE},ROLL:{cd:.75,len:.44,v:12.5*PACE,safe:.42},
 DMG:[31,42],CRIT:{plain:.12,open:.34,by:1.8},
 SWING:{slash:{dir:1,step:.16,wind:.13,hit:.2095,cut:.245,dodge:.27,move:.38,again:.44,end:.94,far:.70},back:{dir:-1,step:.17,wind:.115,hit:.1824,cut:.235,dodge:.26,move:.37,again:.42,end:.52,far:0}}};
const L=RULE,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),TAU=Math.PI*2,rnd=Math.random;
const START={shrine:{first:[11.4,12.2,3.3],again:[5.7,3.3,4.2]},'':{first:[6.6,5.6,3.7],again:[4.6,2.9,4.2]}};
const SPRINT={k:1.63,up:5.5,down:7,skid:6},/* shift: so much quicker than his run (7.5 m/s), and how softly he comes to it and out of it. skid: how softly he stops if every key is let go, a metre instead of half of one; whatever he does next ends it */TIGHT=.10,has=(c,n)=>Array.isArray(c)?c.includes(n):c instanceof Map||c instanceof Set?c.has(n):!!c&&n in c,pick=(c,l)=>l.find(n=>has(c,n))||l[0];

/* ---- where one may stand, and what lies beyond the edge ---- */
class Arena{
 constructor(world){this.w=world;Object.assign(this,heights(world));/* N, h */this.b=world.bounds;this.sol=(world.place.solids||[]).filter(s=>s.length===3);this.box=(world.place.solids||[]).filter(s=>s.length>3);
  const C=.25,b=this.b,w=this.gw=Math.ceil((b.max.x-b.min.x)/C),h=this.gh=Math.ceil((b.max.z-b.min.z)/C);this.C=C;this.g=new Uint8Array(w*h);this.hy=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=b.min.x+(i+.5)*C,z=b.min.z+(j+.5)*C;let ok=1;for(let a=0;a<8&&ok;a++)if(!this.on(x+Math.cos(a*.785)*.38,z+Math.sin(a*.785)*.38,.3))ok=0;this.g[j*w+i]=ok;this.hy[j*w+i]=ok?this.y(x,z):0}}
 y(x,z){return this.w.ground(x,z)}
 top(x,z){const b=this.b,N=this.N,i=(x-b.min.x)/(b.max.x-b.min.x)*N|0,j=(b.max.z-z)/(b.max.z-b.min.z)*N|0;return i<0||j<0||i>=N||j>=N?-99:this.h[j*N+i]}
 on(x,z,pad=0){if(this.y(x,z)===null)return false;for(const s of this.sol){const a=x-s[0],b=z-s[1],r=s[2]+pad;if(a*a+b*b<r*r)return false}for(const s of this.box)if(x>s[0]-pad&&x<s[2]+pad&&z>s[1]-pad&&z<s[3]+pad)return false;return true}
 // open air: nothing under it for more than a man's height
 air(x,z,y){return this.y(x,z)===null&&this.top(x,z)<y-1.7}
 // metres from here until the stone ends in open air, going that way. null: it does not, or something stands there. The outermost stones are no place to walk, but one can roll across them
 brink(x,z,dx,dz,y,far=1.4){for(let s=0;s<=far;s+=.1){const X=x+dx*s,Z=z+dz*s;if(this.y(X,Z)!==null)continue;const t=this.top(X,Z);if(t>y+.55)return null;if(t<y-1.7)return s}return null}
 // direction in which the stone ends, or null
 rim(x,z,r=.35){let a=0,b=0;for(let i=0;i<16;i++){const c=Math.cos(i/16*TAU),s=Math.sin(i/16*TAU);if(this.y(x+c*r,z+s*r)===null){a+=c;b+=s}}const l=Math.hypot(a,b);return l>.01?[a/l,b/l]:null}
 // out of whatever stands there: round things, and walls and chests, which have four sides
 clear(p,R){for(const s of this.sol){const dx=p.x-s[0],dz=p.z-s[1],d=Math.hypot(dx,dz)||.01,o=s[2]+R-d;if(o>0){p.x+=dx/d*o;p.z+=dz/d*o}}
  for(const s of this.box){if(p.x<=s[0]-R||p.x>=s[2]+R||p.z<=s[1]-R||p.z>=s[3]+R)continue;const dx=p.x-cl(p.x,s[0],s[2]),dz=p.z-cl(p.z,s[1],s[3]),d=Math.hypot(dx,dz);if(d>=R)continue;if(d>1e-6){p.x+=dx/d*(R-d);p.z+=dz/d*(R-d);continue}/* he is in it: out by the nearest side */const L=[p.x-s[0],s[2]-p.x,p.z-s[1],s[3]-p.z],i=L.indexOf(Math.min(...L));p[i<2?'x':'z']+=(i%2?1:-1)*(L[i]+R)}}
 // is a body of that size pressed too far into something, and further than it was? Two things that stand close push him into each other: a hand's breadth (TIGHT) is let pass, more would let a roll through a row of them, step by step
 deep(x,z,R,was){const o=(s,x,z)=>{if(s.length===3)return s[2]+R-Math.hypot(x-s[0],z-s[1]);const d=Math.hypot(x-cl(x,s[0],s[2]),z-cl(z,s[1],s[3]));return d>1e-6?R-d:R+Math.min(x-s[0],s[2]-x,z-s[1],s[3]-z)};for(const L of [this.sol,this.box])for(const s of L){const d=o(s,x,z);if(d>TIGHT&&(!was||d>o(s,was.x,was.z)+1e-6))return true}return false}
 // keeps a body on its feet, and on the side of everything it came from
 keep(p,r,was){const R=r*.8;this.clear(p,R);this.edge(p,r);if(!was)return;for(let n=0;n<4&&this.deep(p.x,p.z,R,was);n++)this.clear(p,R);if(this.y(p.x,p.z)===null||this.deep(p.x,p.z,R,was)||/* nor over the narrowest place between two of them in one stride */this.deep((p.x+was.x)/2,(p.z+was.z)/2,R,was)){p.x=was.x;p.z=was.z}}
 // back from where the stone ends
 edge(p,r){for(let n=0;n<14;n++){let a=0,b=0;for(let i=0;i<16;i++){const c=Math.cos(i/16*TAU),s=Math.sin(i/16*TAU);if(this.y(p.x+c*r*.62,p.z+s*r*.62)===null){a-=c;b-=s}}const l=Math.hypot(a,b);if(!a&&!b)break;if(l<.01)break;p.x+=a/l*.035;p.z+=b/l*.035;}}
 // step: how high a ledge (metres) the one who asks can take; without it every height will do, as the hero's feet do
 line(ax,az,bx,bz,step=9){const n=Math.ceil(Math.hypot(bx-ax,bz-az)/.2);let was=-1;for(let i=1;i<=n;i++){const c=this.id(ax+(bx-ax)*i/n,az+(bz-az)*i/n);if(!this.g[c]||was>=0&&Math.abs(this.hy[c]-this.hy[was])>step)return false;was=c}return true}
 id(x,z){return cl((z-this.b.min.z)/this.C|0,0,this.gh-1)*this.gw+cl((x-this.b.min.x)/this.C|0,0,this.gw-1)}
 path(ax,az,bx,bz,step=9){const W=this.gw,G=this.g,near=i=>{if(G[i])return i;for(let r=1;r<9;r++)for(let a=-r;a<=r;a++)for(const [u,v] of [[a,-r],[a,r],[-r,a],[r,a]]){const q=i+u+v*W;if(G[q])return q}return -1},s=near(this.id(ax,az)),e=near(this.id(bx,bz));if(s<0||e<0)return null;const from=new Int32Array(G.length).fill(-1),q=[e];from[e]=e;for(let k=0;k<q.length&&from[s]<0;k++){const c=q[k];for(const o of [1,-1,W,-W])if(G[c+o]&&from[c+o]<0&&Math.abs(this.hy[c+o]-this.hy[c])<=step){from[c+o]=c;q.push(c+o)}}if(from[s]<0)return null;const P=[];for(let c=s;c!==e;c=from[c])P.push(c);P.push(e);const at=c=>[this.b.min.x+(c%W+.5)*this.C,this.b.min.z+((c/W|0)+.5)*this.C];let j=P.length-1;while(j>0&&!this.line(ax,az,...at(P[j]),step))j=Math.floor(j*.7);return at(P[Math.max(j,Math.min(2,P.length-1))])}
}

/* ---- how a heavy blow looks on him (wound: as). The rules know nothing of it: he slides .3 s, may roll after .20, strike after .30 and walk after .42, whatever is drawn. The clips are quick enough to have him on the ground by then; as long as the player does nothing they go on and he gets up by himself, and the first key takes him out of them ---- */
const LAID=['knocked_flying','thrown','land_hard','rise','crushed'],DOWN={speed:1.25,then:['rise',{speed:1.25}]},TAKE={flung:['knocked_flying',{speed:1.8,then:['land_hard',DOWN]}],thrown:['thrown',{speed:1.8,then:['land_hard',DOWN]}],crushed:['crushed',{speed:1.7}]};
/* ---- keys and mouse, kept for a moment: a click made early in a swing waits for it ---- */
class Input{
 constructor(el,on=()=>true){this.on=on;this.act=null;this.t=0;this.lmb=this.fresh=false;this.mx=innerWidth/2;this.my=innerHeight/2;this.live=true;addEventListener('keydown',e=>{if(e.code==='Space')e.preventDefault();if(e.repeat||!this.live)return;if(e.code==='Space')this.queue('dodge');if(e.code==='KeyJ')this.queue('slash');if(e.code==='KeyR'||e.code==='Enter')this.again=true;});
  el.addEventListener('pointermove',e=>{this.mx=e.clientX;this.my=e.clientY;this.seen=true});el.addEventListener('pointerdown',e=>{this.mx=e.clientX;this.my=e.clientY;this.seen=true;if(e.button===0&&this.on()){this.lmb=true;this.fresh=true}});addEventListener('pointerup',e=>{if(!(e.buttons&1))this.lmb=false});addEventListener('blur',()=>{this.lmb=false;this.act=null})}
 queue(a){this.act=a;this.t=a==='slash'?.46:.28}take(){const a=this.act;this.act=null;return a}tick(dt){if(this.act&&(this.t-=dt)<0)this.act=null}
}

export class Fight{
 constructor(V){this.V=V;this.world=V.world;this.rig=V.rig;this.hero=stage.hero;this.foe=stage.enemy;this.arena=new Arena(V.world);addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat)this.paused=!this.paused});this.input=new Input(V.r.domElement,()=>V.rig.mode==='game'&&!this.paused);this.snd=new (stage.foe.Sound||FightSound)(V.ear);this.hud=new Hud(FOES[stage.who].name,FOES[stage.who].marks);this.told={};this.log=[];this.rule=L;
  const q=new URLSearchParams(location.search).get('place');this.spots=FOES[stage.who].spots||stage.spots||START[q]||START[''];this.pos=this.hero.p;this.vel=[0,0];this.kb=[0,0];this.aim=new THREE.Vector3();this.ray=new THREE.Raycaster();
  this.H={};for(const [k,l] of Object.entries({slash:['slash','attack','strike','slash1'],back:['back','attack_back','slash_back','backslash','slash2','slash'],roll:['roll','dodge'],hurt:['hurt','hit'],dead:['dead','death','die'],fall:['fall','falling','hurt','hit'],held:['seized','held','hurt','hit'],pulled:['pulled']}))this.H[k]=pick(this.hero.clips,l);
  this.him=new stage.foe.Mind(this);this.fx=new FX(this,stage);this.reset(this.spots.first);this.hero.onEvent?.((n,o)=>this.snd.body(n,o));
  this.body={hold:false,get wind(){return V.world.wind},get trail(){return this.hold?null:V.world.trail},get weather(){return this.hold?null:V.world.weather},free:()=>true,ground:(x,z)=>this.state==='plunge'?this.pos1.y-9:this.arena.y(x,z)??this.pos1?.y??0};
  stage.drive=(dt,t,w,ix,iz)=>this.step(dt,t,ix,iz);const rs=V.rig.step.bind(V.rig);V.rig.step=dt=>{rs(dt);this.fx.camera(dt)};const ws=V.world.step.bind(V.world);V.world.step=(dt,...a)=>{this.fx.before(dt);ws(dt,...a);this.fx.after(dt)};}
 get E(){return this.him.E}bell(){return this.him.bell?.()??null}
 note(k,d){this.log.push({k,t:+this.clock.toFixed(3),...d});if(this.log.length>400)this.log.shift()}
 reset(s){const [x,z,f]=s;this.tow=null;this.tugged=false;this.hero.carry=null;this.brace=0;this.clock=this.clock||0;Object.assign(this,{out:false,state:'free',st:0,face:f,turn:f,hp:L.LIVES,safe:0,fallen:0,cd:0,far:0,stop:0,waves:[],over:0,sw:L.SWING.slash,lunge:0,held:0,going:0,rung:0,hush:0});this.pos.set(x,this.arena.y(x,z)??0,z);this.pos1=this.pos.clone();this.vel=[0,0];this.hero.v.set(0,0,0);this.hero.yaw=f;this.hero.on=false;this.quiet();this.input.act=null;this.V.rig.look=null;this.V.rig.cut=true;
  this.him.reset();this.fx?.clear();this.snd.drop();this.note('reset')}
 // plays a clip so that it lasts as long as the rules want. rate: the same as speed, the word hero.js uses
 perform(k,sec,fade){if(this.laid&&fade<.12)fade=.12;const h=this.hero,n=this.H[k],c=h.clips,len=(c[n]?.len??c[n]?.duration??c.get?.(n)?.duration);const s=len?len/sec:1;this.lastClip=n;h.play(n,{fade,speed:s,rate:s,loop:false})}
 // is one of those still to be seen on him
 get laid(){return LAID.includes(this.hero.playing?.name)}
 take(as){const c=TAKE[as];if(!c||!has(this.hero.clips,c[0]))return false;this.lastClip=c[0];this.hero.play(c[0],{...c[1]});return true}
 quiet(fade=.1){const h=this.hero;if(stage.real.hero&&h.stop)h.stop(fade);else h.play('idle',{loop:true,fade})}
 act(k,o){this.f.clip=k;return this.foe.play(this.E[k],o)}
 go(s){this.f.state=s;this.f.st=0;this.f.to=null;this.note('foe',{s})}

 /* ---- one moment ---- */
 step(dt,t,ix,iz){const raw=dt,I=this.input,p=this.pos;if(!(dt>0)||this.paused)return;if(this.auto)[ix,iz]=this.auto(this,dt)||[0,0];this.clock+=dt;if(this.stop>0){this.stop-=dt;dt*=.03}
  const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}if(this.fallen||this.over){if(this.fallen)ix=iz=0;if(this.fallen){I.act=null;I.fresh=false}}
  if(!this.auto){this.ray.setFromCamera(new THREE.Vector2(I.mx/innerWidth*2-1,1-I.my/innerHeight*2),this.rig.cam);const o=this.ray.ray,k=(p.y+.9-o.origin.y)/o.direction.y;if(k>0)this.aim.copy(o.direction).multiplyScalar(k).add(o.origin)}
  if(this.fallen){this.fallen+=raw;if(this.fallen>3.5||(this.fallen>1.6&&I.again))this.rise()}if(this.over){this.over+=raw;this.hush=Math.max(0,(this.hush||0)-raw);if(this.over>5&&!this.told.over&&!this.hush){this.told.over=1;this.hud.caption(...this.him.words.over,9e9)}if(this.over>2.5&&I.again){this.told.over=0;this.hud.left=.01;this.rise()}}/* R pressed too early, while he falls or the enemy dies, waits until it can be obeyed; in the middle of a fight it means nothing */if(!this.fallen&&!this.over)I.again=false;
  this.dim=this.fallen?cl((this.fallen-2.1)/1.1):Math.max(0,(this.dim||0)-raw/.9);this.safe=Math.max(0,this.safe-dt);this.cd=Math.max(0,this.cd-dt);
  if(I.fresh){I.fresh=false;if(!this.fallen)I.queue('slash')}this.held=I.lmb?this.held+raw:0;if(this.held>.38&&!I.act&&(this.state==='free'||this.state==='slash'&&this.st>this.sw.again))I.queue('slash');
  this.want=[ix,iz];I.tick(dt);this.st+=dt;if(this.far>0)this.far-=dt;
  if(I.act){const a=I.act,s=this.st,can=this.state==='free'||(this.state==='slash'&&(a==='dodge'?s<this.sw.wind*.6||s>this.sw.dodge||!!this.slips/* he has struck a planted scarecrow: field-crows.js */:s>this.sw.again))||(this.state==='dodge'&&s>.36&&a!=='dodge')||(this.state==='hurt'&&s>(a==='dodge'?.20:.30));if(can){I.take();this.begin(a)}}
  this.hero1(dt,ix,iz);this.ripple(dt);this.him.step(dt,raw);this.pose(dt,t);this.fx.update(raw,dt);this.snd.step(p,this.rig);this.hud.step(raw,{hp:this.hp/L.LIVES,foe:this.f.hp/this.him.max,on:this.him.shown(),dim:this.dim,under:this.covered()});}
 // does his face stand behind his own health bar? A little earlier in than out, so that it does not flicker
 covered(){if(!this.him.shown())return this.under=false;const c=this.him.crown(),C=this.rig.cam,[l,t,r,b]=this.box&&this.clock-this.boxed<1?this.box:(this.boxed=this.clock,this.box=this.hud.lies),k=this.under?14:4,at=y=>{const v=new THREE.Vector3(c.x,y,c.z).project(C);return[(v.x*.5+.5)*innerWidth,(.5-v.y*.5)*innerHeight]},[x,y0]=at(c.top),[,y1]=at(c.low),w=c.r*Math.abs(y1-y0)/Math.max(.1,c.top-c.low)*1.4;return this.under=x+w>l-k&&x-w<r+k&&y0<b+k&&y1>t-k}
 begin(a){const p=this.pos,f=this.f;if(a==='dodge'){if(this.cd>0)return;const d=this.want[0]||this.want[1]?Math.atan2(this.want[0],this.want[1]):this.face;this.face=d;this.state='dodge';this.st=0;this.far=0;this.cd=L.ROLL.cd;this.dd=[Math.sin(d),Math.cos(d)];this.over1=false;this.perform('roll',L.ROLL.len,.05);this.snd.dodge();this.fx.roll(p,this.dd);this.note('roll');return}
  // turn to the cursor, lean toward something worth hitting, and step just far enough to reach it
  let a0=Math.atan2(this.aim.x-p.x,this.aim.z-p.z),t=null;if(!this.input.seen&&!this.auto)a0=this.face;if(this.him.solid()){const d=Math.hypot(f.x-p.x,f.z-p.z),to=Math.atan2(f.x-p.x,f.z-p.z),o=Math.abs(diff(to,a0));if(d<3.4+this.him.reach()&&(o-.35<.55||d<1.5&&Math.hypot(f.x-this.aim.x,f.z-this.aim.z)<1.1||!this.input.seen)){t=f;a0=to}}
  // or toward what else there is of him
  const b=this.him.thing();if(b){const d=Math.hypot(b.x-p.x,b.z-p.z),to=Math.atan2(b.x-p.x,b.z-p.z);if(d<3.4&&(Math.abs(diff(to,a0))<.9||d<1.1||!this.input.seen)){t={x:b.x,z:b.z,r:0};a0=to}}
  const going=this.vel[0]*Math.sin(a0)+this.vel[1]*Math.cos(a0),gap=t?Math.hypot(t.x-p.x,t.z-p.z)-t.r-.95:9;this.lunge=Math.max(0,Math.min(gap,t?L.LUNGE.most:going>L.LUNGE.from?L.LUNGE.going:L.LUNGE.still));this.turn=a0;this.state='slash';this.st=0;this.did=this.whoosh=false;const back=this.far>0;this.sw=back?L.SWING.back:L.SWING.slash;this.far=this.sw.far;this.perform(back?'back':'slash',this.sw.end,back?.095:.07);this.fx.swing(this.sw,a0);this.note('swing',{back})}
 // shift held and a way to go. Only while his hands and feet are free: a stroke, a roll, a relic or a blow that finds him ends it at once. The camera's list of keys is emptied when the window loses the focus
 get sprints(){const K=this.rig.keys,w=this.want;return this.state==='free'&&!this.tow&&!this.fallen&&!this.paused&&!!w&&Math.hypot(...w)>.05&&(this.shift??!!(K?.has('ShiftLeft')||K?.has('ShiftRight')))}
 hero1(dt,ix,iz){{const on=this.sprints,to=on?SPRINT.k:1;this.quick=this.state==='free'?(this.quick||1)+(to-(this.quick||1))*(1-Math.exp(-dt*(on?SPRINT.up:SPRINT.down))):1}const p=this.pos;let vx=0,vz=0;this.pos1.copy(p);
  if(this.state==='plunge'){this.vy-=15*dt;p.x+=this.vel[0]*dt;p.z+=this.vel[1]*dt;p.y+=this.vy*dt;return}
  if(this.state==='held'){const h=this.him.grip(dt);if(this.state!=='held')return;if(h){p.set(h.x,h.y,h.z);if(h.yaw!==undefined)this.face=h.yaw;return}this.state='free';this.hero.carry=null;this.quiet(.2)}
  if(this.state==='free'){vx=ix*L.SPEED*this.quick;vz=iz*L.SPEED*this.quick;if(Math.hypot(ix,iz)>.05){if(!this.tow)this.face+=diff(Math.atan2(ix,iz),this.face)*Math.min(1,dt*14);if(this.laid)this.quiet(.24)}}
  else if(this.state==='dodge'){const t=this.st/L.ROLL.len;if(t>=1){this.state='free';this.fx.rollEnd(p)}else{const v=L.ROLL.v*(1-t*t*.75);vx=this.dd[0]*v;vz=this.dd[1]*v}}
  else if(this.state==='slash'){const t=this.st,w=this.sw;if(t<w.wind+.03)this.face+=diff(this.turn,this.face)*Math.min(1,dt*34);if(w.advance){const v=this.lunge*(w.advance(t)-w.advance(t-dt))/dt;vx=Math.sin(this.turn)*v;vz=Math.cos(this.turn)*v}else if(t<w.step){const v=2*this.lunge/w.step*(1-t/w.step);vx=Math.sin(this.turn)*v;vz=Math.cos(this.turn)*v}if(!this.whoosh&&t>w.hit-.115){this.whoosh=true;this.snd.swing(w.dir)}if(!this.did&&t>=w.hit){this.did=true;this.strike()}if(t>=w.move&&Math.hypot(ix,iz)>.05){this.state='free';this.quiet(.16);this.far=Math.min(this.far,.10)}else if(t>=w.end)this.state='free'}
  else if(this.state==='hurt'){const k=Math.max(0,1-this.st/.3);vx=this.kb[0]*k;vz=this.kb[1]*k;this.face+=diff(Math.atan2(-this.kb[0],-this.kb[1]),this.face)*Math.min(1,dt*(this.laid?45:16));if(this.st>.42)this.state='free'}
  else if(this.state==='fallen'){const k=Math.max(0,1-this.st/.4);vx=this.kb[0]*k;vz=this.kb[1]*k}
  const ac=this.state==='free'?Math.min(1,dt*(this.quick>1.15&&Math.hypot(ix,iz)<.05?SPRINT.skid:14)):1;this.vel[0]+=(vx-this.vel[0])*ac;this.vel[1]+=(vz-this.vel[1])*ac;/* a place without a fence (place-field.js) holds him back where it ends */if(this.world.place.verge)this.vel=this.world.place.verge(p.x,p.z,...this.vel);const n=Math.ceil(Math.hypot(...this.vel)*dt/.1)||1,f=this.f,loose=['dodge','hurt','fallen'].includes(this.state);
  for(let i=0;i<n;i++){const was={x:p.x,z:p.z};p.x+=this.vel[0]*dt/n;p.z+=this.vel[1]*dt/n;if(loose&&this.leaves(p,was,this.vel,this.left()))return this.plunge();if(this.state!=='dodge'&&this.him.solid()){const dx=p.x-f.x,dz=p.z-f.z,q=Math.hypot(dx,dz)||.01,o=L.R0+f.r-q;if(o>0&&Math.abs(p.y-f.y)<2){p.x+=dx/q*o*.6;p.z+=dz/q*o*.6;this.him.shove(dx/q*o*.4,dz/q*o*.4)}}if(!this.out)this.arena.keep(p,L.R0,was);}
  if(this.out&&this.state!=='dodge'&&this.state!=='hurt'&&this.state!=='fallen')this.out=false;const gy=this.arena.y(p.x,p.z)??p.y;p.y+=(gy-p.y)*Math.min(1,dt*18);if(Math.abs(gy-p.y)>1.2)p.y=gy}
 // metres a roll or a throw still has in it
 left(){if(this.state==='dodge'){const T=L.ROLL.len,t=cl(this.st/T);return L.ROLL.v*T*((1-t)-.25*(1-t*t*t))}const T=this.state==='hurt'?.3:.4;return Math.hypot(...this.kb)*.5*T*Math.max(0,1-this.st/T)**2}
 // over the edge: only outward, only with enough way on it, only where there is nothing below. Otherwise the feet catch the rim
 leaves(p,was,v,left){const A=this.arena,y=this.pos1.y;if(stage.closed)return false;if(this.out)return A.air(p.x,p.z,y);const l=Math.hypot(...v)||1,dx=v[0]/l,dz=v[1]/l;if(A.y(p.x+dx*.32,p.z+dz*.32)!==null)return false;const rim=A.rim(p.x,p.z,.45)||[dx,dz],to=A.brink(p.x,p.z,dx,dz,y,1.7);if(dx*rim[0]+dz*rim[1]<.5||to===null||left<to+.25)return false;this.out=true;return to<=0}
 plunge(){this.hero.carry=null;this.state='plunge';this.st=0;this.vy=1.2;const l=Math.hypot(...this.vel)||1,s=Math.min(l,5.5);this.vel=[this.vel[0]/l*s,this.vel[1]/l*s];this.hp=0;this.fallen=1e-3;this.perform('fall',2.6,.12);this.fx.over(this.pos,this.vel);this.snd.wound();setTimeout(()=>this.fallen&&this.snd.fallen(),900);this.hud.caption('The crevasse takes you','Every soul comes back',3.2);this.note('hero falls')}
 rise(){const won=this.f.dead;this.reset(this.spots.again);this.safe=2;this.dim=1;this.note('retry',{won})}

 // is it to be seen from the camera there, or does rock stand before it?
 seen(x,z,y){const C=this.rig.cam.position,dx=C.x-x,dz=C.z-z,l=Math.hypot(dx,dz)||1,up=(C.y-y)/l;for(let s=.45;s<5;s+=.3)if(this.arena.top(x+dx/l*s,z+dz/l*s)>y+s*up)return false;return true}
 /* ---- the blade ---- */
 strike(){if(this.him.struck())return;
  const p=this.pos,f=this.f,fx=Math.sin(this.face),fz=Math.cos(this.face),D=this.sw.dir,sx=fz*D,sz=-fx*D;this.fx.jolt(sx+fx,sz+fz,3.5);const d=Math.hypot(f.x-p.x,f.z-p.z);if(!this.him.solid()||d>=L.REACH+this.him.reach()||Math.abs(f.y-p.y)>=2||!(d<.9||Math.abs(diff(Math.atan2(f.x-p.x,f.z-p.z),this.face))<L.ARC))return;
  const open=this.him.open(),crit=rnd()<(open?L.CRIT.open:L.CRIT.plain),dmg=Math.max(1,Math.round((L.DMG[0]+rnd()*(L.DMG[1]-L.DMG[0]))*(crit?L.CRIT.by:1)));this.stop=.095;this.snd.hold(.095*.97);const ox=sx*.8+fx*.7,oz=sz*.8+fz*.7;this.him.hurt(dmg,ox,oz);const a=Math.atan2(f.x-p.x,f.z-p.z),r=Math.max(.7,d-f.r*.8);this.him.cut(new THREE.Vector3(p.x+Math.sin(a)*r,p.y+this.him.mid(),p.z+Math.cos(a)*r),[ox,oz],crit,D);this.fx.jolt(sx*.8+fx*.6,sz*.8+fz*.6,13);this.note('strike',{dmg,crit,open,hp:Math.max(0,f.hp)})}

 /* ---- the ring ---- */
 ripple(dt){const p=this.pos;for(const w of [...this.waves]){w.r0=w.r;w.r+=L.WAVE*dt*(1.15-.4*w.r/w.R);w.k=Math.min(1,Math.max(0,(w.R-w.r)/(w.R*.3))**.8);this.fx.pass(w);if(w.r>=w.R){this.waves.splice(this.waves.indexOf(w),1);continue}
   if(!w.done&&this.state!=='plunge'&&Math.abs(p.y-w.y)<1.4){const d=Math.hypot(p.x-w.x,p.z-w.z);if(d-.25<w.r){if(this.state==='dodge'&&this.st<L.ROLL.safe){if(d+.45<w.r){w.done=true;this.note('through')}}else{w.done=true;if(d<w.R-.15)this.wound((p.x-w.x)/(d||1),(p.z-w.z)/(d||1),w)}}}}}
 // w: big how far he is thrown, dmg how much it takes (20 if nothing is said), again: true if it reaches him although he was hurt a moment ago, as: flung, crushed or thrown, how he takes it (without it a stagger; out of a grip always thrown). Gives back whether it did
 wound(dx,dz,w){if(this.fallen||this.over||(this.safe>0&&!(w.again??this.byRing)))return false;this.byRing=true;const had=this.state==='held';this.hp=Math.max(0,this.hp-(w.dmg??L.RING));this.safe=1.15;this.kb=[dx*7.5*w.big,dz*7.5*w.big];this.state=this.hp>0?'hurt':'fallen';this.st=0;this.far=0;this.stop=.07;const as=w.as||(this.hero.carry||had?'thrown':'');this.hero.carry=null;if(!(this.hp>0&&this.take(as)))this.perform(this.hp>0?'hurt':'dead',this.hp>0?.62:2.6,.05);this.fx.wound(this.pos,[dx,dz],this.hp<=0);this.hp>0?this.snd.wound():this.snd.fallen();this.note('wound',{hp:this.hp});if(this.hp<=0){this.fallen=1e-3;this.hud.caption(...this.him.words.dead,3.2)}return true}
 // an enemy takes hold of him: he can do nothing until him.grip() gives him up or a wound throws him
 // by: the object his grip hangs at from now on (hero.carry); then grip() has only to say where the ground under it is
 seize(by=null){if(this.fallen||this.over||this.state==='plunge')return false;this.state='held';this.st=0;this.far=0;this.input.act=null;this.vel=[0,0];this.kb=[0,0];has(this.hero.clips,'seized')?(this.lastClip='seized',this.hero.play('seized')):this.perform('held',.62,.06);this.hero.carry=by;this.note('held');return true}

 /* ---- the body follows the rules ---- */
 pose(dt,t){const h=this.hero,p=this.pos,free=this.state==='free',now=p.clone(),down=this.state==='plunge',tw=free&&this.tow||null;/* dragged along by something, tow: [x,z, which way he braces himself]. His legs do only what he does himself; he faces it and digs his heels in (his clip pulled; the stand-in leans back) */{const own=has(h.clips,this.H.pulled);if(tw)this.face+=diff(tw[2],this.face)*Math.min(1,dt*11);if(own&&!!tw!==!!this.tugged){this.tugged=!!tw;tw?h.play(this.H.pulled,{loop:true,fade:.12}):free&&this.quiet(.15)}this.brace=(this.brace||0)+((tw&&!own?1:0)-(this.brace||0))*Math.min(1,dt*(tw?12:9))}this.body.hold=down;h.p.copy(this.pos1);h.yaw=this.face;if(!free)h.gone=0;
  if(stage.real.hero&&'drive' in h){const T=Math.max(dt,1e-4);h.drive={x:(now.x-this.pos1.x-(tw&&!this.tugged?tw[0]:0))/T,z:(now.z-this.pos1.z-(tw&&!this.tugged?tw[1]:0))/T,yaw:this.face};if(Math.hypot(h.drive.x,h.drive.z)>16)h.drive.x=h.drive.z=0;h.body0(dt,t,this.body,0,0,true)}
  else{const v=Math.hypot(...this.vel),k=stage.real.hero?1:.6,q=free&&v>.1?k:0;h.v.set(this.vel[0]*(free?k:.45),0,this.vel[1]*(free?k:.45));h.body0(dt,t,this.body,q?this.vel[0]/v:0,q?this.vel[1]/v:0,true)}
  const y=down?now.y:h.p.y;h.p.copy(now);h.v.set(this.vel[0]*(free?1:.3),0,this.vel[1]*(free?1:.3));h.yaw=this.face;h.root.position.set(now.x,stage.real.hero&&!down?y-.022:now.y-.035,now.z);{// the blow bends him back over his heels while he slides
   const a=this.laid?0:this.state==='hurt'?.50*Math.sin(Math.min(1,this.st/.07)*1.57)*(1-cl((this.st-.14)/.28))**1.5:.46*(this.brace||0);h.root.rotation.set(-a,this.face,0,'YXZ')}h.root.updateMatrixWorld(true)}
}
// what has to be done to the fight before it counts as ready: async (Fight) => void (fight-arms.js puts the weapons into his hands)
export const before=[];
const boot=async()=>{await new Promise(r=>setTimeout(r));while(!window.VISTA?.ready){if(document.querySelector('#load.bad'))return;await new Promise(r=>setTimeout(r,60))}const F=window.FIGHT=new Fight(VISTA);if(before.length){F.input.live=false;for(const f of before)await f(F);F.input.live=true}F.ready=true};
// B: the camera shakes, or it does not. Said in the corner of the page with the other keys
const corner=document.querySelector('#panel .k');if(corner){const b=document.createElement('b'),s=document.createElement('span'),say=()=>s.textContent=' shake '+(SHAKE.on?'on':'off');b.textContent='B';corner.append(' ',b,s);say();addEventListener('keydown',e=>{if(e.code==='KeyB'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){SHAKE.flip();say()}})}
boot().catch(e=>{console.error(e);const l=document.querySelector('#load');l.classList.remove('gone');l.classList.add('bad');l.querySelector('p').textContent='The fight could not start: '+e.message});
