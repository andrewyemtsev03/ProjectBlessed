// Our Lady of the Fallen Window, the boss: everything of the fight that is hers alone. Her rules and every timing are the painted game's (origin/feature/bosses-lady-polish: game/js/lady.js); the numbers live once, in Greta's lady.js (RULES, ARENA), and she walks, seats herself, charges and turns by the same file's sums.
// 3600 health, three phases of 1200; no blow skips one. She weeps burning tears where you are going, whirls her skirt, charges at 17 m/s, and every third or fourth time she goes to the far rim, lifts her head, and it looks: 5 health every quarter of a second, wherever no pillar stands between. Her look wears pillars down. Charging into one breaks it, and she reels for 3.3 s: every blow counts half as much again.
// Phase 2: panes that fly, a glance that sweeps the floor once, two charges in a row. Phase 3: the head leaves her hands, hangs over the middle and turns by itself with its own light, while she waltzes and charges three times.
// Water: the floor of her place lies under 5 to 12 cm of water. Nothing of that changes a rule; every step, drag, tear, pane and pillar says where it touches it.
// Mind: rules, and what the place does about them, all through calls with plain numbers. cast: her body (Greta's lady.js, unchanged) and her pillars. Sound: her own recordings. The interface is fight-foe.js. No shader and nothing of WebGL in here.
/* WHAT A RENDERER GETS, calls on the show (fx). Metres, seconds, radians (0 looks along +z, angles grow towards +x), y is the ground. On the old page fight-lady-fx.js draws a stand-in for each; a renderer that has a method of that name draws it itself.
 Told anew every frame, or null / [] when there is nothing:
  tell   {x,y,z, R, p}                     (there already) a circle she is about to fill, p 0..1 how far wound up. R 3.7 the turn, 2.8 the waltz (p stays 1 as long as she whirls), 5 the breaking of a phase
  mark   {x,y,z, face, half:1.5, r:0, R, p}  (there already) the lane of a charge, R as far as it will go (.5 to 20). Until p .62 it follows him, then it stays
  gaze   {x,y,z, yaw, half, near, bx,bz, range:24, strength, warn, fan, detached, colour, hits, shades:[{x,z,a,w,open,far,used,wear}]}
         everything between yaw-half and yaw+half burns, out to range, and all within near of bx,bz (her body). strength 0..1.25: how bright, above .05 it burns; warn 0..1: it is about to open there, draw the outline. fan -1/1: that way the glance will sweep. detached: it is the head over the middle, 4.4 m up. hits: it is on the hero now
         shades: where a pillar makes him safe. It begins at x,z (the pillar), w metres to either side, runs away from the light along a, widens by `open` radians on either side (half as wide as w + d tan open after d metres), and never ends before he can go no further (far). It must be dark to its end, or he will not trust it: a pillar 3.3 m tall throws too short a shadow by itself
         half 1.2 the regard, .24 the glance (fan 1.1 while it warns), .36 the head
  tears  [{x,y,z, r:1.35, pool:.95, p, down, left}]   p 0..1: a tear is on its way there, .95 s; down: it lies there and burns whoever stands in the pool, left 1..0 over 3.4 s
  panes  [{x,y,z, dx,dz, p, fly, left, r:.62, tint}]  tint: the colour of its glass. p 0..1: a pane hangs before her and points along dx,dz; fly: on its way, 9.5 m/s, left metres to go of 13
  stones [{x,y,z, r:.82, up, wear, heat, used}]       pillars: up 0..1 how far out of the water, wear 0..1 (at 1 it falls), heat 0..1 her light on it, used: he stands in its shadow and it wears three times as fast
  sun    {x,y,z, R:11, strength, spread}              she is dead: the round window in the floor lights up, spread 0..1 from the middle out, strength 0..1 and out again within 11.5 s
  wake   {id, x,z, vx,vz, w, k, spin}                 something dragged through the water, w metres to either side: 'hero', 'lady' (her hem; spin: radians/s it turns)
 Said once:
  ripple {x,z, r, R, v, k}       a ring on the water from r to R at v metres/s, k 0..2.4 how high. Steps .3, tears .55, pillars .7, a charge into stone 1.4, a phase 2
  splash {x,z, dx,dz, n, v, up, k}   n drops thrown off the water: v outward, up upward, all of them carried along dx,dz
  steam  {x,z, n, r, k}          where something burning goes out in the water
  sparks {x,y,z, dx,dy,dz, n, v, up, T, k}    dust {x,y,z, n, r, h, v, up, dx,dz, k}
 And of Greta's body as she says in her file: lady.lamps, gaze, window, sun, tears, shards. */
import * as THREE from 'three';
import {Foe} from './fight-foe.js';import {stage} from './fight-cast.js';import {FightSound} from './fight-snd.js';import {prime,seeThrough} from './fight-fx.js';import {install,forget} from './fight-lady-fx.js';import {createLady,createPillar,RULES,ARENA} from './lady.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),EPS=1e-9;
const W=RULES,SAFE=.42/* a roll hides him that long */,POOL=6;

/* ---- the place she is fought in ---- */
// Everything the fight measures. A: the artists' own list (assets/choir/anchors.json), handed over by the place as `anchors`; edge: how far from the middle he can stand (place.edge), without it as far as the water goes. No list: Greta's ARENA
// Gives C the middle, home [x, z, facing], turn: the slabs a pillar can come up through (bearing of the first, step from one to the next, radians), edge, seats, spots
export const measure=(A,edge,spots)=>{const q=A?.fight,h=A?.hero_entry,g=q?.pillar_ring,d=Math.PI/180,C=q?[q.centre[0],q.centre[2]]:[0,0],sea=(A?.water?.outline||[]).map(p=>Math.hypot(p[0]-C[0],p[1]-C[1]));
 return{C,home:q?[q.home[0],q.home[2],q.home_rotationY||0]:[C[0]+ARENA.home[0],C[1]+ARENA.home[1],ARENA.home[2]],turn:g?.step?[(g.first_bearing||0)*d,g.step*d]:null,edge:edge||(sea.length?Math.max(...sea)+.3:ARENA.R+1),seats:ARENA.seats.map(s=>[C[0]+s[0],C[1]+s[1]]),
  spots:spots||(h?{first:[h.position[0],h.position[2],h.rotationY],again:[h.into_fight[0],h.into_fight[2],Math.PI]}:{first:[C[0],C[1]+9.4,Math.PI],again:[C[0],C[1]+9.4,Math.PI]})}};

/* ---- her body, her pillars ---- */
export async function cast({ctx,place}){const at=stage.measure=measure(place.anchors,place.edge,place.spots);stage.spots=at.spots;stage.closed=true;/* a vault: no one rolls out of it into the open air (fight.js: leaves) */const l=stage.enemy=await createLady({assets:ctx.assets});stage.stones=[];for(let i=0;i<POOL;i++)stage.stones.push(await createPillar({assets:ctx.assets}));l.pillars=stage.stones;stage.real.enemy=true;stage.size=1;
 // she is six metres tall: how far off the camera stands says BIG (camera.js)
 return l.lamps.map(q=>Object.assign(q,{fight:'foe'}))}
export const enter=w=>{const l=stage.enemy,{C,home:h}=stage.measure;l.setArena(...C);l.root.position.set(h[0],w.ground(h[0],h[1])??0,h[1]);l.reset();l.enter(w);prime(w,l.root);for(const p of stage.stones){p.enter(w);p.root.userData.soon=p===stage.stones[0];/* world.js: shaders. The others are made of the same */p.root.traverse(m=>m.isMesh&&seeThrough(m.material))}};

export class Mind extends Foe{
 constructor(F){super(F);this.max=W.hp;this.words={over:['The window remembers the sun','Press R to face her again'],dead:['She lowers her head','Every soul comes back']};this.O=stage.measure;this.stones=[];this.at=V();this.body.ground=(x,z)=>this.arena.y(x,z);this.still=F.arena.sol.slice();this.steps=0;
  this.body.onEvent(e=>this.heard(e));for(const p of stage.stones){p.onEvent(e=>this.stone(e));p.worn=p.tick=0}}
 reset(){const [x,z,face]=this.O.home,b=this.body;this.hush();for(const p of stage.stones){p.reset();p.worn=p.tick=0}this.stones=[];
  this.F.f={x,z,y:this.arena.y(x,z)??0,face,hp:W.hp,state:'sleep',st:0,T:9e9,dead:false,r:W.r,phase:1,count:0,saw:0,after:0,last:'',chain:1,chain0:1,long:false,did:false,far:0,lonely:0,burnT:0,shelter:null,seen:false,volley:0,beat:0,roarT:0,scraped:0,told2:0};
  b.root.position.set(x,this.f.y,z);b.root.rotation.set(0,face,0);b.setPhase(1);b.reset();this.act('sleep');this.wall();if(this.fx?.calls)forget(this.fx)}
 act(k,o){this.f.clip=k;return this.body.play(k,o)}
 get phase(){return this.f.phase}
 get slip(){return this.F.state==='dodge'&&this.F.st<SAFE}
 // the stair he comes down by (2.1 m) is no refuge from her light, her tears or her glass
 level(){return Math.abs(this.pos.y-this.f.y)<3}
 // she has no one before her. A fight he stays in never heals her, one he leaves starts over (fight-foe.js). Out of her vault no way leads, so only his death makes her forget: as long as he lives she neither sleeps nor heals, wherever he goes
 low(){return!!this.F.fallen||this.F.state==='plunge'}
 near(){const f=this.f,p=this.pos;return cl(1-Math.hypot(p.x-f.x,p.z-f.z)/22)**1.2}
 jolt(x,z,px){const l=Math.hypot(x,z)||1;this.fx.jolt(x/l,z/l,px)}
 punch(k){this.fx.cam.fv-=k*11;this.fx.cam.shake=Math.max(this.fx.cam.shake,Math.min(1,k*.55))}
 mid(){return 1.35}
 open(){return false/* the painted dice know no weak moment of hers; the harm itself grows */}
 solid(){return!this.f.dead}
 // he leans on her with his whole weight, but neither out of the window nor into a pillar
 shove(x,z){const P=this.body.root.position;this.body.go(-x,-z);this.f.x=P.x;this.f.z=P.z}
 shown(){const f=this.f;return f.state!=='sleep'&&!(f.dead&&f.st>1.4)}

 /* ---- pillars ---- */
 standing(){return this.stones.filter(p=>!p.go)}
 // a pillar that comes up under her shoulders her aside, and a charge that ended on the rim does not begin the next one there
 aside(dt){const P=this.body.root.position,[cx,cz]=this.O.C,m=5*dt;let x=P.x-cx,z=P.z-cz;const l=Math.hypot(x,z),o=Math.min(m,l-(ARENA.R-.6));if(o>0){x-=x/l*o;z-=z/l*o}for(const p of this.stones)if(p.up>0&&!p.go){const a=cx+x-p.x,b=cz+z-p.z,q=Math.hypot(a,b)||.01,k=Math.min(m,p.r+1.5-q);if(k>0){x+=a/q*k;z+=b/q*k}}P.x=cx+x;P.z=cz+z}
 // what stands in his way: a pillar as soon as it comes out of the floor, until it breaks or sinks
 wall(){const A=this.arena,L=this.still.slice();for(const p of this.stones)if(p.up>0&&!p.go)L.push([p.x,p.z,p.r+.1]);A.sol=L}
 raise(a0=R()*TAU){const [cx,cz]=this.O.C,T=this.O.turn;if(T)a0=T[0]+Math.round((a0-T[0])/T[1])*T[1];for(const p of this.stones)p.sinkAway();const free=stage.stones.filter(p=>p.state==='down').concat(stage.stones.filter(p=>p.state==='rubble').sort((a,b)=>b.t-a.t),stage.stones.filter(p=>p.state==='sink').sort((a,b)=>a.up-b.up));ARENA.pillars(a0).forEach((q,i)=>{const p=free[i];this.stones=this.stones.filter(o=>o!==p);p.place(cx+q.x,this.arena.y(cx+q.x,cz+q.z)??this.f.y,cz+q.z,R()*TAU);p.rise(q.wait);p.worn=p.tick=0;this.stones.push(p)});this.snd.cue('grind',{at:[cx,cz],g:1.1,far:20});this.note('raise')}
 // her light eats stone, and the one he hides behind three times as fast. It never takes the last one
 wear(dt){const f=this.f;for(const p of this.standing())if(p.up>.9){p.worn+=dt*(p===f.shelter?1:.3);const k=p.wear=cl(p.worn/W.pillar.wear);if(k>.3&&k*9>p.tick+3){p.tick=k*9-2;this.snd.cue('tick',{at:[p.x,p.z],g:.7+k*.5,far:16});p.shake=.10;this.fx.dust({x:p.x,y:f.y+1.2+R()*1.4,z:p.z,n:3,r:.8,up:-.2,v:.4});this.fx.sparks({x:p.x,y:f.y+1+R()*1.5,z:p.z,n:5,v:2,up:2.4,T:.4});this.note('ticks',{wear:+k.toFixed(2)})}if(p.worn>W.pillar.wear&&this.standing().length>1){const G=this.body.gaze.origin;this.fell(p,p.x-G.x,p.z-G.z,.8);this.note('eaten')}}}
 fell(p,x,z,k){const X=this.fx,l=Math.hypot(x,z)||1;p.break({x:x/l,z:z/l},k);if(this.f.shelter===p)this.f.shelter=null;this.wall();this.snd.cue('stone',{at:[p.x,p.z],g:1.25,far:20});X.dust({x:p.x,y:this.f.y+.3,z:p.z,n:14,r:.9,h:2.2,v:1.8});X.ripple({x:p.x,z:p.z,r:.6,R:4,v:8,k:.6});X.splash({x:p.x,z:p.z,dx:x/l*k,dz:z/l*k,n:14,v:3,up:3.4});X.booms.push({x:p.x,y:this.f.y,z:p.z,r:.2,k:.35,R:8})}
 stone(e){const f=this.f,p=e.pillar,X=this.fx;if(!f||!X)return;if(e.name==='rises'){this.wall();X.ripple({x:p.x,z:p.z,r:.8,R:3,v:5,k:.7})}else if(e.name==='stands'){X.ripple({x:p.x,z:p.z,r:.9,R:3.4,v:8,k:.6});X.dust({x:p.x,y:f.y+.1,z:p.z,n:5,r:1.2});this.snd.cue('chunk',{at:[p.x,p.z],g:.8,far:18});this.jolt(0,1,3*this.near())}
  else if(e.name==='thuds'){const q=e.position;if(this.clock>(this.thudT||0)){this.thudT=this.clock+.07;this.snd.cue('chunk',{at:[q.x,q.z],g:Math.min(.9,.25+e.strength*.09),far:16})}X.splash({x:q.x,z:q.z,n:6,v:1.6,up:1+e.strength*.3});X.ripple({x:q.x,z:q.z,r:.2,R:1.6,v:3,k:.35})}
  else if(e.name==='gone'&&p.state==='down')this.stones=this.stones.filter(o=>o!==p)}
 stir(dt){const f=this.f,b=this.body,hot=b.lit>.05;for(const p of stage.stones){if(p.state==='down')continue;p.heat+=((hot&&!p.go?(p===f.shelter?1:.55):0)-p.heat)*Math.min(1,dt*(hot?5:1.1));p.update(dt);if((p.state==='rise'&&p.up>0||p.state==='sink')&&R()<dt*34){const a=R()*TAU,s=Math.sin(a),c=Math.cos(a);this.fx.splash({x:p.x+s*1.05,z:p.z+c*1.05,dx:s*1.4,dz:c*1.4,n:2,v:.6,up:2});if(R()<.4)this.fx.dust({x:p.x+s*1.05,y:f.y+.1,z:p.z+c*1.05,n:1,r:.1,dx:s,dz:c})}}
  // in the last phase nothing else brings them back
  if(f.phase===3&&!f.dead&&this.standing().length<2){f.lonely+=dt;if(f.lonely>5){f.lonely=0;this.raise()}}else f.lonely=0;this.wall()}

 /* ---- being hit ---- */
 hurt(dmg,x,z){const f=this.f,b=this.body,F=this.F;if(f.dead)return;if(this.iced&&f.state==='sleep'){this.woke=true;return}if(f.state==='sleep')return this.wake();if(['wake','break','release'].includes(f.state)){this.snd.cue('crack',{g:.5});this.note('bite',{dmg:0});return}
  const soft=f.state==='stagger'?W.soft.stagger:f.state==='spent'?W.soft.spent:1,was=f.hp,floor=f.phase<3?W.hp*(1-f.phase/3):0;f.hp-=dmg*soft;if(this.iced){if(f.hp>floor||f.phase<3){/* a phase ends when the ice does */f.hp=Math.max(f.hp,floor);this.woke=true;this.snd.cue('crack',{far:16,g:.9});this.note('bite',{dmg:dmg*soft,soft});b.setHealth(cl((f.hp-floor)/(W.hp/3)));return}this.iced=false}b.flinch(x,z,1);this.snd.cue('crack',{far:16,g:.9});this.note('bite',{dmg:dmg*soft,soft});
  if((was/W.hp*30|0)!==(Math.max(0,f.hp)/W.hp*30|0)){b.chip(7,x*2,z*2,1.4,3);b.tremble=1.6;this.snd.cue('shat',{g:.5,r:1.25})}
  if(f.hp<=floor){f.hp=floor;if(f.phase<3)this.breaks();else return this.kill()}
  b.setHealth(cl((f.hp-floor)/(W.hp/3)));void F}
 breaks(){this.fx.mark(null);this.hush();this.enterState('break');this.snd.cue('wind',{r:.8});this.snd.cue('open',{g:.8,r:.85,far:22})}
 // fire ends no phase either: that takes a blow
 afire(dmg){const f=this.f;if(f.dead||['sleep','wake','break','release'].includes(f.state))return;const floor=f.phase<3?W.hp*(1-f.phase/3):0;f.hp=Math.max(Math.min(f.hp,floor+1),f.hp-dmg);this.body.setHealth(cl((f.hp-floor)/(W.hp/3)))}
 wake(){const f=this.f;this.enterState('wake');this.snd.cue('grind',{g:1.1,pick:0});this.raise(.5+R());f.mid1=false;if(!this.told.met){this.told.met=1;this.hud.caption('Our Lady of the Fallen Window','The saint of the Drowned Choir',4.2)}}
 kill(){const f=this.f,F=this.F,X=this.fx;f.dead=true;f.hp=0;this.hush();X.tell(null);X.mark(null);this.enterState('die');F.over=1e-3;this.note('kill');this.snd.cue('fall',{g:1.3,far:24});this.snd.cue('out',{g:1.1,far:24});X.ripple({x:f.x,z:f.z,r:1,R:12,v:16,k:1.4});for(const p of this.stones)p.sinkAway();this.wall();if(this.hud.left<9)this.hud.left=.01}
 strike(dmg,x,z,big,o={}){const F=this.F;if(this.slip){this.f.passed||(this.f.passed=1,this.note('through',{by:this.f.state}));return false}if(F.safe>0||F.fallen||!this.level())return false;const l=Math.hypot(x,z)||1;this.f.did=true;const s=F.wound(x/l,z/l,{big,dmg,...o});if(s)this.note('hit',{by:o.by||this.f.state,hp:F.hp});return s}

 /* ---- her light ---- */
 // is this spot in it? Greta's sum is the painted one. The pillar that hides him is his shelter
 sees(x,z){const f=this.f,b=this.body;if(!b.inGaze(x,z,[]))return false;f.shelter=b.behind(x,z);return!f.shelter}
 // light does not throw him. It takes a little, four times a second, for as long as it sees him
 // while her look or a pool of her tears takes anything from him he burns, and a quarter of a second more (gpu/pair-fx.js: own)
 get ablaze(){const left=(this.hot||0)-this.F.clock;return left>0&&!this.slip&&!this.F.fallen?{left,beat:this.bit===this.F.hp?0:(this.bit=this.F.hp,1)}:null}
 burn(dt){const f=this.f,F=this.F,p=this.pos,X=this.fx,G=this.body.gaze.origin,on=f.seen=!F.fallen&&this.level()&&this.sees(p.x,p.z);if(on){const l=Math.hypot(G.x-p.x,G.z-p.z)||1,ux=(p.x-G.x)/l,uz=(p.z-G.z)/l;if(R()<dt*40)X.sparks({x:p.x+pn()*.25,y:p.y+.4+R()*1.3,z:p.z+pn()*.25,dx:ux*2.2,dz:uz*2.2,n:1,v:.5,up:1.6,T:.5});if(R()<dt*9)X.dust({x:p.x+ux*.2,y:p.y+1.2,z:p.z+uz*.2,n:1,r:.2,up:1.3,dx:ux*1.1,dz:uz*1.1,k:.7})}
  if(on&&!(F.safe>0||F.over||this.slip))this.hot=F.clock+.25;f.burnT-=dt;if(!on||f.burnT>0)return;f.burnT=W.regard.every;if(F.safe>0||F.over||this.slip)return;const n=W.regard.burn;if(F.hp<=n*1.6){if(F.wound((p.x-f.x)/9,(p.z-f.z)/9,{big:.6,dmg:n*1.6}))this.note('hit',{by:'gaze',hp:F.hp});return}this.scald(n,'gaze');f.sizz=(f.sizz||0)+1;if(f.sizz%2)this.snd.cue('tear',{at:[p.x,p.z],g:.5,far:12})}
 // harm that does not stop him
 scald(n,by){const F=this.F,X=this.fx,p=this.pos;F.hp=Math.max(1,F.hp-n);X.stun=Math.max(X.stun,.42);X.side??=[1,0];X.gut=Math.max(X.gut,.35);this.note('burn',{by,hp:F.hp});X.sparks({x:p.x,y:p.y+1,z:p.z,n:5,v:1,up:2.6,T:.5})}
 roar(at,o){this.hush();this.voice=this.snd.cue('blaze',{at,vary:0,...o})}
 hush(){const s=this.voice;this.voice=null;if(s)try{const t=s.context.currentTime;s.vol.setTargetAtTime(0,t,.12);s.stop(t+.8)}catch{/* already over */}}

 /* ---- what she does ---- */
 enterState(s,clip=s,o={}){const f=this.f;this.F.go(s);f.passed=0;f.did=false;this.fx.tell(null);if(s!=='aim')this.fx.mark(null);f.T=this.act(clip,o);return f.T}
 reel(T){this.enterState('reel','reel',{T})}
 // the hero turned her aside, whirling or charging: she reels, and is soft. Her light and her panes come from too far off for that
 parried(sec){if(!['turn','waltz','rush'].includes(this.f.state))return;this.enterState('stagger','stagger',{T:Math.max(sec,1.2)});this.snd.cue('shat',{g:.8})}
 // for tests and films: the next things she does, by name
 next=[];
 choose(d){const f=this.f,P=f.phase;f.chain=f.chain0=P;f.long=false;let s=this.next.shift();if(!s){if(P<3&&++f.count>(f.saw?3:2)){f.count=0;f.saw=1;return this.toSeat()}
   const L=d<3.9?['coil','coil','aim']:d<7?['aim','weep','aim']:['aim','weep','weep'];if(P>1)L.push('loosen','loosen');if(P===2)L.push('glint','glint');if(P===3){L.push('waltz','waltz');L.splice(0,L.length,...L.filter(k=>k!=='weep'))}for(let i=0;i<6;i++){s=L[R()*L.length|0];if(s!==f.last||s==='coil')break}}
  f.last=s;this.note('does',{what:s});if(s==='seat')return this.toSeat();if(s==='glint')return this.glint();if(s==='waltz'){f.long=true;this.enterState('coil','waltz_wind')}else if(s==='aim')this.aim();else{this.enterState(s);if(s==='loosen')f.volley=0}if(s!=='weep')this.snd.cue('wind',{g:1.35})}
 glint(){this.enterState('glint','glint',{dir:R()<.5?-1:1});this.snd.cue('glint',{g:1.1,far:20});if(!this.told.glance){this.told.glance=1;this.hud.caption('A glance','Her light sweeps the floor once. Roll through it, or let stone take it.',4)}}
 // always one of the two seats furthest from him, on the far side of the picture, so that the shadows fall towards him
 toSeat(){const p=this.pos,L=this.O.seats.slice().sort((a,b)=>Math.hypot(b[0]-p.x,b[1]-p.z)-Math.hypot(a[0]-p.x,a[1]-p.z)),to=L[R()*2|0];if(this.standing().length<2)this.raise();this.enterState('seat','seat',{to})}
 aim(){const f=this.f;this.enterState('aim','aim',{chained:f.chain<f.chain0})}
 // how far a charge that way goes before the rim ends it. (The painted game gives her 2.5 m at least; from the rim outward that would carry her into the wall.)
 wayOut(a,want){const f=this.f,x=f.x-this.O.C[0],z=f.z-this.O.C[1],s=Math.sin(a),c=Math.cos(a),b=x*s+z*c,m=ARENA.R-.4,q=b*b-(x*x+z*z-m*m);return Math.min(want,Math.max(.5,-b+Math.sqrt(Math.max(0,q))))}

 /* ---- one moment ---- */
 step(dt,raw){if(this.iced)return this.icy(dt,raw);const f=this.f,F=this.F,p=this.pos,b=this.body,A=this.arena,P=b.root.position;f.st+=dt;this.at.set(p.x,p.y+1.1,p.z);b.lookAt(this.at);if(f.dead)return this.drift(dt);
  const S=f.state,low=this.low();let d=Math.hypot(p.x-f.x,p.z-f.z);const x0=P.x,z0=P.z;this.crashed=null;
  if(S==='sleep'){if(!low&&d<W.wake)this.wake()}
  else if(S==='stand'){const go=d>4.4;if(go!==(b.name==='walk'))this.act(go?'walk':'stand',{to:true})}
  else if(S==='aim'&&f.st/f.T<.62){const a=b.beamYaw;f.far=this.wayOut(a,d+4.5)}
  b.update(dt,{viewer:this.rig.cam});if(this.f!==f||f.dead)return;if(S!=='sleep'&&S!=='rush')this.aside(dt);
  f.x=P.x;f.z=P.z;f.y=A.y(P.x,P.z)??f.y;f.face=b.root.rotation.y;const moved=Math.hypot(f.x-x0,f.z-z0),dx=p.x-f.x,dz=p.z-f.z;d=Math.hypot(dx,dz);const D=d||1,q=f.st/f.T,over=f.st>=f.T-EPS;
  if(S==='rush')this.ram(x0,z0,dt);
  if(this.crashed){this.crash(this.crashed);this.after(dt,moved);return}
  if(f.state!==S&&S!=='sleep'){this.after(dt,moved);return}
  if(S==='wake'){this.jolt(pn(),pn(),3.2*this.near()*(1-q*.6)*dt*30);if(over){this.enterState('stand');this.hud.caption('She carries her own head','When its eyes open, stand in the shadow of a pillar.',6.5)}}
  else if(S==='stand'){if(b.name==='walk'){f.scraped+=moved;if(f.scraped>2.4){f.scraped=0;this.snd.cue('drag',{g:.5,far:10})}}if(f.st>[0,.95,.7,.5][f.phase]*(1-f.after*.7)&&!low){f.after=0;this.choose(d)}}
  else if(S==='seat'){f.scraped+=moved;if(f.scraped>2.4){f.scraped=0;this.snd.cue('drag',{g:.5,far:10})}if(b.ended||f.st>3){this.enterState('raise');this.snd.cue('open',{g:1.1,far:22});this.fx.ripple({x:f.x,z:f.z,r:.6,R:6,v:9,k:.8});if(!this.told.regard){this.told.regard=1;this.hud.caption('Its eyes are opening','Get behind a pillar and stay in its shadow. The shadow moves when she does.',5)}}}
  else if(S==='raise'){if(over){this.enterState('blaze','blaze',{drift:true});this.roar([f.x,f.z],{g:1.15,far:24});this.punch(1.2);this.jolt(-dx,-dz,11);this.fx.ripple({x:f.x,z:f.z,r:1,R:13,v:24,k:1.5});this.fx.booms.push({x:f.x,y:f.y,z:f.z,r:.2,k:.7,R:18});f.burnT=.12}}
  else if(S==='blaze'){this.wear(dt);this.burn(dt);if(over){this.enterState('spent');this.hush();this.snd.cue('out',{g:.9});f.seen=false}}
  else if(S==='spent'){if(over)this.enterState('stand')}
  else if(S==='weep'){if(over){f.after=f.phase>1?1:0;this.enterState('stand')}}
  else if(S==='coil'){if(over){if(f.long){this.enterState('waltz','waltz',{chase:true});f.beat=0;this.snd.cue('waltz',{g:1.15,vary:0})}else{this.enterState('turn');this.snd.cue('turn',{g:1.15});this.fx.ripple({x:f.x,z:f.z,r:1,R:W.turn.r+.8,v:11,k:1});this.fx.booms.push({x:f.x,y:f.y,z:f.z,r:.2,k:.3,R:7})}}}
  else if(S==='turn'){if(!f.did&&d<W.turn.r+.1&&q<.8)this.strike(W.turn.dmg,(dx+dz)/D,(dz-dx)/D,1.3,{as:'flung'});if(over){if(f.phase===2&&d>4&&R()<.55)this.glint();else this.reel(W.turn.after)}}
  else if(S==='waltz'){const k=ease(f.st/.3)*ease((f.T-f.st)/.5);if(f.st>f.beat){f.beat+=.52;f.did=false;this.fx.ripple({x:f.x,z:f.z,r:1,R:W.waltz.r+.6,v:9,k:.55});this.jolt(pn(),pn(),3*this.near())}if(!f.did&&k>.5&&d<W.waltz.r+.1)this.strike(W.waltz.dmg,dx/D,dz/D,1.2);if(over)this.reel(W.waltz.after)}
  else if(S==='glint'){if(over){this.enterState('glance');this.snd.cue('glance',{g:1.15,far:20})}}
  else if(S==='glance'){if(!f.did&&!F.fallen&&this.level()&&d<W.glance.far&&this.sees(p.x,p.z)){const s=Math.cos(b.beamYaw)*b.dir,c=-Math.sin(b.beamYaw)*b.dir;if(this.strike(W.glance.dmg,s,c,.9))this.fx.sparks({x:p.x,y:f.y+1.2,z:p.z,dx:s*4,dy:1,dz:c*4,n:18})}if(over)this.reel(.75)}
  else if(S==='aim'){if(over){this.enterState('rush','rush',{dist:f.far});this.snd.cue('rush',{g:1.15});this.fx.ripple({x:f.x,z:f.z,r:1,R:4.5,v:14,k:.8});this.fx.dust({x:f.x,y:f.y+.1,z:f.z,n:7,r:1.2});this.jolt(Math.sin(b.beamYaw),Math.cos(b.beamYaw),5*this.near());this.note('rush',{far:+f.far.toFixed(1)})}}
  else if(S==='rush'){if(b.ended)this.brake(d,low)}
  else if(S==='reel'||S==='stagger'){if(over)this.enterState('stand')}
  else if(S==='loosen'){if(over){this.snd.cue('shed',{g:1.2});this.fx.ripple({x:f.x,z:f.z,r:1,R:4,v:12,k:.8});this.jolt(dx,dz,5*this.near());if(++f.volley<(f.phase===3?2:1))this.enterState('loosen');else{f.volley=0;this.reel(.7)}}}
  else if(S==='break'){if(f.st<1.5)this.jolt(pn(),pn(),3.4*f.st/1.5*this.near()*dt*30);if(over){this.raise();if(f.phase===3){this.enterState('release');this.snd.cue('open',{g:1.2,far:22});this.snd.cue('leak',{g:1,far:20});this.hud.caption('She lets go','The head turns over the window by itself. Keep a pillar between you and its eyes.',5.5)}else{this.hud.caption('Her panes come loose','What flies can be stopped by stone. So can she.',4.5);this.enterState('stand')}}}
  else if(S==='release'){if(over){this.enterState('stand');const [x,z]=this.O.C;this.fx.ripple({x,z,r:.5,R:12,v:14,k:1.2});this.fx.booms.push({x,y:f.y,z,r:.2,k:.6,R:16})}}
  this.after(dt,moved)}
 // everything that goes on beside what she does: the head by itself, tears, panes, pillars
 after(dt,moved){const f=this.f,b=this.body,F=this.F;void moved;
  if(f.phase===3&&b.free>0&&b.lampOn&&!f.dead){if(F.fallen){f.seen=false;this.hush()}else{if(!this.voice||this.clock>f.roarT){f.roarT=this.clock+4.2;this.roar(this.O.C,{g:.55,far:20,w:.1})}this.wear(dt*.45);this.burn(dt)}}else if(f.state!=='blaze')f.seen=false;
  this.missiles(dt);this.stir(dt)}
 missiles(dt){const f=this.f,F=this.F,b=this.body,p=this.pos,X=this.fx,A=this.arena;
  for(const t of b.tears)if(t.down&&this.level()&&!F.fallen&&Math.hypot(p.x-t.to.x,p.z-t.to.z)<.95){if(!(F.safe>0||this.slip||F.over)&&F.hp>6)this.hot=F.clock+.25;t.b=(t.b||0)+dt;if(t.b>.4){t.b=0;if(!(F.safe>0)&&!this.slip&&!F.over&&F.hp>6){this.scald(4,'pool');this.snd.cue('tear',{at:[p.x,p.z],g:.35});X.sparks({x:p.x,y:p.y+.2,z:p.z,n:6,up:3})}}}
  for(const s of [...b.shards]){if(s.wait)continue;const u=p.x-s.x,w=p.z-s.z;if(!this.slip&&!F.fallen&&this.level()&&Math.hypot(u,w)<.62){if(!(F.safe>0))this.strike(W.shed.dmg,s.dx,s.dz,.7,{by:'pane'});b.breakPane(s);continue}if(A.y(s.x,s.z)===null||this.still.some(q=>Math.hypot(q[0]-s.x,q[1]-s.z)<q[2]))b.breakPane(s,true);else if((s.skip=(s.skip||0)+9.5*dt)>1.5){s.skip=0;X.ripple({x:s.x,z:s.z,r:.1,R:.9,v:2.4,k:.16})}}}
 // seventeen metres a second, looked at every thirty centimetres
 ram(x0,z0){const f=this.f,b=this.body,p=this.pos,s=Math.sin(b.beamYaw),c=Math.cos(b.beamYaw),P=b.root.position,ex=P.x+(this.crashed?s*.5:0),ez=P.z+(this.crashed?c*.5:0),l=Math.hypot(ex-x0,ez-z0),n=Math.max(1,Math.ceil(l/.3));for(let i=1;i<=n-(this.crashed?1:0)&&!f.did;i++){const X=p.x-(x0+(ex-x0)*i/n),Z=p.z-(z0+(ez-z0)*i/n);if(Math.hypot(X,Z)<W.rush.w+.45){const side=Math.sign(X*c-Z*s)||1;this.strike(W.rush.dmg,s*.75+c*side*.6,c*.75-s*side*.6,1.35,{as:'flung'});if(this.slip)break}}
  f.wakeD=(f.wakeD||0)+l;if(f.wakeD>.42){f.wakeD=0;for(const k of [-1,1]){this.fx.splash({x:ex+c*k*1.3-s*.6,z:ez-s*k*1.3-c*.6,dx:c*k*3.4,dz:-s*k*3.4,n:6,v:1,up:2.4});this.fx.dust({x:ex+c*k-s,y:f.y+.1,z:ez-s*k-c,n:1,dx:c*k*1.2,dz:-s*k*1.2})}}}
 brake(d,low){const f=this.f,b=this.body,X=this.fx,s=Math.sin(b.beamYaw),c=Math.cos(b.beamYaw);this.snd.cue('drag',{g:.9,r:.8});this.snd.cue('step',{g:.8});X.ripple({x:f.x,z:f.z,r:1,R:4.5,v:11,k:.9});X.dust({x:f.x+s,y:f.y+.1,z:f.z+c,n:7,r:.9,dx:s*2,dz:c*2});X.splash({x:f.x+s*1.2,z:f.z+c*1.2,dx:s*5,dz:c*5,n:18,v:1.6,up:2.4});this.jolt(s,c,5*this.near());
  f.chain--;if(f.chain>0&&!low)this.aim();else if(f.phase===2&&d>4.5&&R()<.4)this.glint();else this.enterState('reel','brake')}
 // into stone. The one great opening of the fight
 crash({pillar:p,dir}){const f=this.f,F=this.F,X=this.fx,{x:s,z:c}=dir;F.go('stagger');f.clip='stagger';f.T=W.rush.crash;X.tell(null);X.mark(null);this.note('crash');this.fell(p,s,c,3.4);this.snd.cue('shat',{g:1.2,far:20});X.ripple({x:p.x,z:p.z,r:.8,R:8,v:15,k:1.4});X.sparks({x:p.x-s*.8,y:f.y+1.6,z:p.z-c*.8,n:30,v:6,up:4,T:.5});X.booms.push({x:p.x,y:f.y,z:p.z,r:.2,k:.8,R:18});this.punch(1.3);F.stop=Math.max(F.stop,.09);this.jolt(s,c,20);if(!this.told.crash){this.told.crash=1;this.hud.caption('She reels','Strike now. But there is one shadow less.',3.5)}}


 /* ---- frozen (fight-foe.js): her light goes out, her tears and panes are gone or fall as broken glass. The pillars are the place's: they rise and sink meanwhile ---- */
 ices(id){super.ices(id);const f=this.f,b=this.body,G=b.gaze;this.hush();f.seen=false;b.lit=b.warn=G.strength=G.warn=0;b.spinV=b.lampV=0;b.vel.fill(0);for(const s of [...b.shards])b.breakPane(s);b.tears.length=0}
 // what is loose already falls on
 icy(dt){const b=this.body,m=(this.inv??=new THREE.Matrix4()).copy(b.frame.matrixWorld).invert();b.loose.run(b,dt,m);b.bitsL.visible=b.bitsG.visible=b.loose.on;b.drops.run(b,dt,m);b.gold.visible=b.drops.on;this.stir(dt);return 0}
 thaws(id){super.thaws(id);const f=this.f,S=f.state,floor=f.phase<3?W.hp*(1-f.phase/3):0;f.burnT=.6;f.volley=0;if(f.phase<3&&f.hp<=floor&&S!=='break')this.breaks();else if(['seat','raise','blaze','weep','coil','turn','waltz','glint','glance','aim','rush','loosen'].includes(S)){this.reel(.7)}else if(S==='sleep'&&this.woke)this.wake()}

 /* ---- the end of her ---- */
 drift(dt){const f=this.f,b=this.body,F=this.F;b.update(dt,{viewer:this.rig.cam});if(this.f!==f)return;f.x=b.root.position.x;f.z=b.root.position.z;f.y=this.arena.y(f.x,f.z)??f.y;if(f.st<1.6)this.jolt(pn(),pn(),5*f.st/1.6*this.near()*dt*30);if(f.st>3.3&&!(f.told2&1)){f.told2|=1;this.snd.cue('pour',{g:1.2,far:24})}if(f.st>3.4&&!(f.told2&2)){f.told2|=2;F.told.over=1;this.hud.caption(...this.words.over,9e9)}this.stir(dt)}

 /* ---- what her body tells ---- */
 heard(e){const f=this.f,X=this.fx,n=e.name,q=e.position,b=this.body;if(!f||!X?.calls)return;
  if(n==='crashes')this.crashed=e;
  else if(n==='glass_lights'){this.snd.cue('shed',{g:.9,r:.8});this.snd.cue('open',{g:.6,r:1.1,far:22});X.ripple({x:f.x,z:f.z,r:1,R:11,v:12,k:1});this.punch(.8)}
  else if(n==='step'){this.snd.cue('step',{at:[q.x,q.z],g:.85,far:15});X.splash({x:q.x,z:q.z,n:9,v:1.8,up:2.6});X.ripple({x:q.x,z:q.z,r:.25,R:2.2,v:5,k:.45});this.jolt(pn(),.6,2.4*this.near())}
  else if(n==='sets')(this.toes??=[]).push([q.x,q.z,e.v]);/* her foot, set down again: shown in show(), after the rules have thrown their dice */
  else if(n==='tear'){this.snd.cue('tear',{g:.5,r:1.3});X.sparks({x:q.x,y:q.y+.3,z:q.z,n:5,up:3,T:.4});this.note('tear',{n:e.n})}
  else if(n==='tear_lands'){this.snd.cue('tear',{at:[q.x,q.z],g:1.1,far:13});X.sparks({x:q.x,y:f.y+.1,z:q.z,n:16,v:3.4,up:4.6,T:.55,k:1.6});X.ripple({x:q.x,z:q.z,r:.3,R:2.4,v:6,k:.55});X.steam({x:q.x,z:q.z,n:7,r:.7});X.splash({x:q.x,z:q.z,n:8,v:2,up:2.6});const p=this.pos,u=p.x-q.x,w=p.z-q.z,l=Math.hypot(u,w);if(l<W.weep.r&&!this.F.over)this.strike(W.weep.dmg,u,w,.6,{by:'tear'})}
  else if(n==='panes_loosen')this.snd.cue('shed',{g:.6,r:1.25});
  else if(n==='pane_breaks'){X.splash({x:q.x,z:q.z,n:5,v:1.6,up:1.8});X.ripple({x:q.x,z:q.z,r:.15,R:1.4,v:3,k:.3});if(e.stone){X.dust({x:q.x,y:q.y,z:q.z,n:2});X.sparks({x:q.x,y:q.y,z:q.z,n:5,T:.3})}if(e.stone||R()<.4)this.snd.cue('crack',{at:[q.x,q.z],g:.5,r:1.2})}
  else if(n==='clinks'){this.snd.cue('crack',{at:[q.x,q.z],g:.16+.10*R(),far:10});if(R()<.5)X.ripple({x:q.x,z:q.z,r:.05,R:.5,v:1.4,k:.12})}
  else if(n==='glass_bursts'){this.snd.cue('shat',{g:f.dead?1.4:1.35,far:f.dead?24:22});if(f.dead){this.snd.cue('glance',{g:1,far:24,r:.7});this.F.stop=Math.max(this.F.stop,.16);this.punch(1.6);this.jolt(0,1,18);X.ripple({x:f.x,z:f.z,r:1,R:14,v:20,k:2.4});X.ripple({x:f.x,z:f.z,r:1,R:9,v:9,k:1.2})}else this.shatter();
   X.sparks({x:f.x,y:f.y+1.5,z:f.z,n:50,v:8,up:5,T:.7,k:1.7});X.dust({x:f.x,y:f.y+.2,z:f.z,n:14,r:1.6,v:3.4});X.splash({x:f.x,z:f.z,n:30,v:7,up:4});X.booms.push({x:f.x,y:f.y,z:f.z,r:.2,k:1,R:22})}
  else if(n==='head_lands'){this.snd.cue('crack',{at:[q.x,q.z],g:1,r:.7});this.snd.cue('step',{at:[q.x,q.z],g:1.1});this.jolt(0,1,6);X.ripple({x:q.x,z:q.z,r:.4,R:4,v:9,k:.8});X.splash({x:q.x,z:q.z,n:16,v:3,up:3})}
  else if(n==='head_leaves')this.note('head leaves')}
 // the end of a phase: her glass goes, the pillars sink, and whoever stands within five metres is thrown
 shatter(){const f=this.f,F=this.F,p=this.pos,X=this.fx,P=this.body.root.position,dx=p.x-P.x,dz=p.z-P.z,d=Math.hypot(dx,dz);f.phase=this.body.phase;f.count=f.after=0;this.note('phase',{n:f.phase});this.snd.cue('pour',{g:1,far:22});this.punch(1.5);F.stop=Math.max(F.stop,.10);X.ripple({x:f.x,z:f.z,r:1,R:13,v:19,k:2});X.ripple({x:f.x,z:f.z,r:1,R:8,v:9,k:1});this.jolt(dx,dz,16*this.near());f.did=false;if(d<5)this.strike(14,dx,dz,1.6,{as:'flung'});for(const q of this.stones)q.sinkAway();this.wall()}

 /* ---- the picture ---- */
 attach(X){install(X);/* her pillars are props he can stand behind, seen from the camera: they open round him like any other (fight-look.js: blocks) */this.blocks=stage.stones.map(()=>({x:0,z:0,y:-90,r:1,h:0}));X.look?.blocks.push(...this.blocks);this.lamp1=this.body.live?.[1]}
 clear(){this.steps=0;if(this.fx?.calls)forget(this.fx)}
 // what is said anew every frame
 show(raw,dt){const f=this.f,b=this.body,X=this.fx,S=this.iced?'':f.state,G=b.gaze,p=this.pos,F=this.F;X.runRings(dt);stage.stones.forEach((q,i)=>Object.assign(this.blocks[i],{x:q.x,z:q.z,r:q.r,y:q.up>0&&!q.go?q.y??f.y:-90,h:q.height*q.up}));this.hud.burn(f.dead?0:S==='stagger'?1-ease((f.st-3.05)/.25):S==='spent'?.45*(1-ease((f.st-2.45)/.25)):0);
  const at={x:f.x,y:f.y,z:f.z};X.tell(f.dead?null:S==='coil'?{...at,R:(f.long?W.waltz.r:W.turn.r)+.1/* as far as it strikes */,p:cl(f.st/f.T)}:S==='waltz'?{...at,R:W.waltz.r+.1,p:1}:S==='break'&&f.st<1.5?{...at,R:5,p:f.st/1.5}:null);
  X.mark(S==='aim'&&!f.dead?{...at,face:b.beamYaw,/* ram(): it strikes whoever comes so near her way, at its end too */half:W.rush.w+.45,r:0,R:f.far+W.rush.w+.45,p:cl(f.st/f.T)}:null);
  const wn=S==='raise'||S==='glint'?Math.max(G.warn,.04)/* from the first moment */:G.warn;X.gaze(G.strength>.01||wn>.03?{x:G.origin.x,y:G.origin.y,z:G.origin.z,yaw:G.yaw,half:S==='glint'?W.glance.fan-.1+W.glance.half/* all it will sweep */:G.half,near:G.near,bx:f.x,bz:f.z,range:S==='glint'||S==='glance'?W.glance.far:G.range,strength:G.strength,warn:wn,fan:G.fan,detached:G.detached,colour:G.colour,hits:!!f.seen,shades:this.shades()}:null);
  X.tears(b.tears.map(t=>({x:t.to.x,y:t.to.y,z:t.to.z,r:W.weep.r,pool:.95,p:cl(t.t/t.T),down:!!t.down,left:t.down?cl(1-(t.t-t.T)/W.weep.pool):1})));
  for(const [x,z,v] of this.toes?.splice(0)||[]){X.splash({x,z,n:4+Math.min(5,v),v:1.1+v*.15,up:1.5});X.ripple({x,z,r:.2,R:1.5,v:4,k:.28})}
  /* what burns in the air leaves something behind it */if(dt>0)for(const t of b.tears)if(!t.down&&t.position&&!this.iced){const p=t.position,s=t.t/t.T;if(R()<dt*55)X.sparks({x:p.x,y:p.y,z:p.z,dx:t.velocity.x*.22,dy:(t.velocity.y-18*s/t.T)*.15,dz:t.velocity.z*.22,n:1,v:.5,up:.4,T:.45});if(R()<dt*16)X.dust({x:p.x,y:p.y,z:p.z,n:1,r:.05,h:.05,v:.15,up:.35,k:.55})}
  X.panes(b.shards.map(s=>({x:s.x,y:f.y+s.y,z:s.z,dx:s.dx,dz:s.dz,p:s.wait?s.h:1,fly:!s.wait,left:W.shed.far-s.l,r:.62,tint:b.info.tints?.[s.cut]})));
  X.stones(stage.stones.filter(q=>q.up>0||q.state==='rubble').map(q=>({x:q.x,y:q.y??f.y,z:q.z,r:q.r,up:q.state==='rubble'?0:q.up,wear:q.wear,heat:q.heat,used:q===f.shelter})));
  X.sun(b.sun.strength>0?{x:this.O.C[0],y:this.arena.y(...this.O.C)??f.y,z:this.O.C[1],R:ARENA.R,strength:b.sun.strength,spread:b.sun.spread}:null);if(dt<=0)return;
  // the water
  X.wake({id:'lady',x:f.x,z:f.z,vx:b.vel[0],vz:b.vel[1],w:1.45,k:f.dead?0:S==='rush'?1.3:.7,spin:b.spinV});{const v=Math.abs(b.spinV);if(v>2&&!f.dead)for(let i=R()<dt*46?1:0;i--;){const a=R()*TAU,s=Math.sin(a),c=Math.cos(a),w=Math.sign(b.spinV)*Math.min(5,v*.5);X.splash({x:f.x+s*1.75,z:f.z+c*1.75,dx:s*2+c*w,dz:c*2-s*w,n:4,v:.6,up:1.8});X.sparks({x:f.x+s*1.55,y:f.y+.08,z:f.z+c*1.55,dx:c*w*1.4,dz:-s*w*1.4,n:3,v:1,up:1.8,T:.4})}}
  const v=Math.hypot(F.vel[0],F.vel[1]);X.wake({id:'hero',x:p.x,z:p.z,vx:F.vel[0],vz:F.vel[1],w:.24,k:F.state==='dodge'?1.2:.28,spin:0});if(F.state==='free'||F.state==='dodge'){this.steps+=v*dt;if(this.steps>(F.state==='dodge'?.7:1.05)){this.steps=0;X.ripple({x:p.x,z:p.z,r:.14,R:1.3,v:2.6,k:F.state==='dodge'?.5:.3});X.splash({x:p.x,z:p.z,dx:F.vel[0]*.2,dz:F.vel[1]*.2,n:F.state==='dodge'?6:3,v:.8,up:1.1,k:.8})}}
  // light drawn in towards the face, before it looks, before she breaks, before it leaves her hands
  const draw=S==='raise'?40*f.st/f.T:S==='break'&&f.st<1.5?46*f.st/1.5:S==='release'?30:0;if(R()<dt*draw){const a=R()*TAU,r=1.6+R()*1.6,h=(R()-.4)*2.2,H=b.headAt;X.sparks({x:H.x+Math.sin(a)*r,y:H.y+h,z:H.z+Math.cos(a)*r,dx:-Math.sin(a)*r*2.4,dy:-h*2.4,dz:-Math.cos(a)*r*2.4,n:1,v:.1,up:.1,T:.42})}
  if(f.dead&&f.st<1.6&&R()<dt*60){const a=R()*TAU,s=Math.sin(a),c=Math.cos(a);X.sparks({x:f.x+s*1.4,y:f.y+.4+R()*3,z:f.z+c*1.4,dx:s*6,dy:1,dz:c*6,n:2,v:.5,T:.45})}}
 // where stone keeps her light off the floor: behind each pillar, between the two lines from the light that pass it at r + .12, as the rule has it, to where he can go no further
 shades(){const G=this.body.gaze,o=[];for(const p of this.stones){if(p.up<.55||p.go)continue;const x=p.x-G.origin.x,z=p.z-G.origin.z,l=Math.hypot(x,z)||1,a=Math.atan2(x,z);if(Math.abs(turn(a,G.yaw))>G.half+.3&&!(G.near>0&&l<G.near+2))continue;const open=Math.asin(Math.min(.8,(p.r+.12)/l)),w=l*Math.tan(open),far=this.edge(p.x,p.z,x/l,z/l);o.push({x:p.x,z:p.z,a,w,open,far,used:p===this.f.shelter,wear:p.wear})}return o}
 edge(x,z,s,c){x-=this.O.C[0];z-=this.O.C[1];const m=this.O.edge,b=x*s+z*c;return-b+Math.sqrt(Math.max(0,b*b-(x*x+z*z-m*m)))}
 cut(p,o,crit,D){void D;const f=this.f,X=this.fx,l=Math.hypot(...o)||1,x=o[0]/l,z=o[1]/l,soft=f.state==='stagger'||f.state==='spent',u=this.pos.x-f.x,w=this.pos.z-f.z,m=Math.hypot(u,w)||1;X.spark=crit?1:soft?.7:.4;stage.hitAt.position.set(p.x+u/m*.35,p.y+.2,p.z+w/m*.35);X.sparks({x:p.x,y:p.y,z:p.z,dx:u/m*2+x*1.5,dy:.4,dz:w/m*2+z*1.5,n:crit?22:12,v:1.6,up:2.4,T:.35});X.cam.shake=Math.max(X.cam.shake,crit?.6:soft?.5:.28);X.cam.fv-=crit?14:soft?11:6;/* what struck her, on thick glass (weapons-fight.js: MET); her own crack is hurt()'s */this.snd.play('lady/pane',{at:[f.x,f.z],g:.8,w:.12,far:15});if(crit)this.snd.play('crit',{at:[f.x,f.z],w:.12,far:14})}

 /* ---- eye and light ---- */
 crown(){const h=this.body.headAt;return{x:h.x,z:h.z,top:h.y+1.6,low:h.y-.7,r:.8}}
 bulk(){const f=this.f,b=this.body,H=b.headAt,on=b.free<.02;/* with the head held up she is five metres tall and hides him from further off; let go of, it flies by itself */return{parts:[{x:f.x,y:f.y,z:f.z,r:1.25,h:on?Math.max(3.4,H.y-f.y+.5):3.4,far:8},{x:H.x,y:H.y-.6,z:H.z,r:.7,h:1.2,far:8}],alive:!f.dead||f.st<4,see:1}}
 lamps(){const f=this.f,b=this.body,l=this.lamp1,G=b.gaze;
  // the shadow of a pillar has to be dark as far as it keeps him safe. So the lamp of her look is let down until it is no higher than that
  if(l&&b.b?.eye){const want=G.strength>.02&&!G.detached?cl(G.strength*4):0;this.drop=(this.drop||0)+(want-(this.drop||0))*.3;const e=b.b.eye;e.updateWorldMatrix(true,false);const w=V(0,0,.10).applyMatrix4(e.matrixWorld),y=f.y+this.lampY();if(w.y>y)w.y+=(y-w.y)*this.drop;e.worldToLocal(w);l.at=[w.x,w.y,w.z]}
  return[]}
 lampY(){const G=this.body.gaze.origin;let y=9;for(const p of this.stones)if(p.up>.55&&!p.go){const a=Math.hypot(p.x-G.x,p.z-G.z),D=a+this.edge(p.x,p.z,(p.x-G.x)/a,(p.z-G.z)/a),h=p.height*Math.min(1,p.up)-.12;y=Math.min(y,h*D/Math.max(.1,D-a-p.r))}return Math.max(2.6,y)}
}

/* ---- her sounds: glass, stone, wet air, heat, never a note and never a voice. Takes, loudness, pitch and distance are what the painted game plays ---- */
export class Sound extends FightSound{
 constructor(ear){super(ear,{dir:'',list:Object.fromEntries(Object.entries({blaze:1,chunk:4,crack:6,drag:4,fall:1,glance:2,glint:3,grind:2,leak:1,open:1,out:1,pour:4,rush:4,shat:4,shed:4,step:6,stone:2,tear:3,tick:4,turn:4,waltz:2,wind:4}).map(([k,n])=>['lady/lady'+k,n]))})}
 cue(n,o={}){const f=window.FIGHT?.f;return this.play('lady/lady'+n,{at:f?[f.x,f.z]:null,w:.16,far:15,...o})}
}
