// The Sting-Tailed Beast on the sundial (design/approved/boss-sting-tailed-beast.png; id: scorpion): everything of the fight that is its alone. WebGPU page only, ?enemy=scorpion.
// Its rules are scorpion-rules.js, plain numbers, and there stands SHAPE, all they know of its body. Here: how they meet the fight (fight-foe.js), and who plays it: its body js/scorpion.js, moved by scorpion-pose.js (if its model cannot be loaded the plain stand-in, scorpion-plain.js, which also says what a body has to bring), its sounds js/scorpion-sound.js, what sand and sun do about it gpu/foes/scorpion-fx.js. Without the last two it can be fought all the same: the serpent's thuds and the warnings every enemy has (fight-show.js) stand in their place.
// cast, enter, Mind, Sound: as in fight-foe.js.
import * as THREE from 'three';
import {Foe,there} from './fight-foe.js';import {stage} from './fight-cast.js';import {FightSound} from './fight-snd.js';import {prime} from './fight-fx.js';import {Scorpion,SCORPION as W,SHAPE} from './scorpion-rules.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const own=async f=>await there(f)?import(f):null;
let HOME=[0,-2,0],stone=(x,z)=>Math.hypot(x,z)<13;
/* ---- its body ---- */
export let Sound;
export async function cast({ctx,place}){HOME=place.home||HOME;stage.spots=place.spots||{first:[0,10,Math.PI],again:[0,10,Math.PI]};stage.closed=true;if(place.leave)W.leave=place.leave;if(place.stone)stone=place.stone;
 const [body,sound]=await Promise.all([own('./scorpion.js').then(m=>m||import('./scorpion-plain.js')),own('./scorpion-sound.js')]);Sound=sound?.ScorpionSound||Voice;
 const b=stage.enemy=await body.createScorpion({assets:ctx.assets});stage.real.enemy=true;stage.size=1;if(!b.enter&&!b.root.parent)place.root.add(b.root);b.root.traverse(m=>{if(m.isMesh){m.userData.dynamic=true;m.frustumCulled=false}});return[]}
export const enter=w=>{const b=stage.enemy;b.enter?.(w);prime(w,b.root);(w.wait??=[]).push(own('../gpu/foes/scorpion-fx.js').then(m=>{if(!m)return;w.scorpionFx=new m.ScorpionFX(w);return w.scorpionFx.load()}))};

// the clip for each state of the rules, and how many seconds of it the rules want (0: as it is; a function: of the rules)
const CLIP={sleep:['sleep',0,.8,true],wake:['wake',()=>W.wake,.2],snap:['bite_wind',m=>(m.second?W.snap.again:W.snap.wind)*m.wind,.12],snapping:['bite',()=>W.snap.out,.02],snapped:['bite_rest',m=>m.rested(W.snap.rest),.08],rake:['rake_wind',m=>(m.second?W.rake.again:W.rake.wind)*m.wind,.14],raking:['rake',()=>W.rake.out,.03],raked:['rake_rest',m=>m.rested(W.rake.rest),.10],lash:['lash_wind',m=>W.lash.wind*m.wind,.14],lashing:['lash',()=>W.lash.out,.03],lashed:['lash_rest',m=>m.rested(W.lash.rest),.10],
 sting:['sting_wind',m=>m.second?null/* it goes on with the one that runs */:W.sting.wind*m.wind,.14],stab:['sting',()=>W.sting.out,.02],stuck:['sting_stuck',m=>m.len+W.sting.pull,.05],prick:['sting_again',m=>W.triple.pull+W.triple.again*m.wind,.12],crouch:['pounce_wind',m=>(m.second?W.pounce.again:W.pounce.wind)*m.wind,.14],leap:['pounce',()=>W.pounce.fly,.04],landed:['pounce_rest',m=>m.rested(W.pounce.rest),.05],brace:['charge_wind',m=>(m.second?m.run.again:m.run.wind)*m.wind,.14],rush:['charge',0,.06,true],spent:['charge_rest',m=>m.len,.10],stagger:['stagger',m=>m.len,.08],seized:['held',0,.15,true],roar:['roar',()=>W.roar.len,.16],coil:['whirl_wind',m=>W.whirl.wind*m.wind,.14],whirl:['whirl',()=>W.whirl.out,.03],whirled:['whirl_rest',m=>m.rested(W.whirl.rest),.05],rear:['rear_wind',m=>W.rear.wind*m.wind,.14],slam:['sting',()=>W.rear.out,.02],gape:['gape_wind',m=>W.gape.wind*m.wind,.14],grab:['grab',()=>W.gape.out,.02],worry:['worry',()=>W.gape.each*(W.gape.bites+1),.05],missed:['bite_rest',m=>m.rested(W.gape.rest),.08],tossed:['toss_rest',m=>m.rested(W.gape.rest),.06],
 dig:['dig',()=>W.dig.wind,.14],skid:['skid',()=>W.stampede.skid,.06],dazed:['dazed',()=>W.stampede.wall,.05],die:['die',0,.12]};

export class Mind extends Foe{
 constructor(F){super(F);this.max=W.hp;this.words.over=['It lies still','Press R to face it again'];this.words.dead=['The sand takes you','Every soul comes back'];const A=this.arena,b=this.body,y=(x,z)=>A.y(x,z);b.ground=y;
  this.m=new Scorpion({rnd:R,hero:()=>({x:F.pos.x,z:F.pos.z,y:F.pos.y,vx:F.vel[0],vz:F.vel[1],face:F.face,dodge:F.state==='dodge'&&F.st<F.rule.ROLL.safe?F.st:-1,safe:F.safe>0,out:!!F.fallen||!!F.over}),y,stone,
   stands:(x,z,r)=>{const q=y(x,z);if(q===null||!A.on(x,z,r))return false;for(let i=0;i<8;i++){const h=y(x+Math.sin(i*TAU/8)*r,z+Math.cos(i*TAU/8)*r);if(h===null||Math.abs(h-q)>.9)return false}return true},
   keep:(p,r,was)=>A.keep(p,r,was),route:(x,z,X,Z)=>A.line(x,z,X,Z,.7)?[X,Z]:A.path(x,z,X,Z,.7),grab:()=>this.takes(),frees:()=>{},wound:(x,z,w)=>F.wound(x,z,{again:false/* hurt once, he is safe a while, as in fight-door.js; its throw out of the jaws says otherwise */,...w}),harm:n=>this.harm(n),tell:(k,d)=>this.hears(k,d)},HOME);
  /* how long each clip lasts, so that it can be made to fit the rules */this.len={};for(const n of b.clips)this.len[n]=b.play(n,{fade:0,speed:1})||1;b.onEvent((n,d)=>this.heard(n,d))}
 get Q(){return this.world.scorpionFx}
 reset(){const b=this.body;this.iced=false;this.m.home=HOME;this.m.reset();this.F.f=this.m.f;b.reset?.();b.root.visible=true;this.now=this.ran='';this.stroke=this.burner=null;this.claw=0;this.sting=null;this.act('sleep',0,0,true);this.place();this.Q?.clear();this.snd?.drop?.()}
 act(n,sec=0,fade=.18,loop=false){if(!(n in this.len))n='idle';this.f.clip=this.now=n;this.body.play(n,{fade,loop,speed:sec?this.len[n]/sec:1})}
 place(){const f=this.f,r=this.body.root;r.position.set(f.x,f.y+(f.air||0),f.z);r.rotation.set(0,f.face,0);r.updateMatrixWorld(true)}
 // it has him: he hangs in its jaws, across them, until it throws him (scorpion-rules.js: worry). The rules let go by has=false, and then grip() does
 takes(){const o=this.fang??=new THREE.Object3D(),h=this.body.sockets?.head;if(!h)return false;if(o.parent!==h.parent)h.parent.add(o);o.position.copy(h.position);o.position.y-=.12;o.updateWorldMatrix(true,false);this.held0=this.F.face;return this.F.seize(o)}
 grip(dt){void dt;const m=this.m;if(this.iced||!m.has)return null;const f=this.f,o=this.fang.getWorldPosition(this.vg??=V());return{x:o.x,y:this.arena.y(o.x,o.z)??f.y,z:o.z,yaw:f.face+Math.PI/2*m.side}}
 // the poison, as the serpent's fire (fight-serpent.js: scald): no push, no pause, and the last of it can kill
 harm(n){const F=this.F,X=this.fx;if(F.fallen||F.over)return;if(F.hp<=n)F.wound(0,1,{big:.3,dmg:n+1,again:true,guard:false});else{F.hp-=n;X.stun=Math.max(X.stun,.22);X.side??=[1,0]}this.note('venom',{amount:n,hp:F.hp})}

 /* ---- being hit ---- */
 solid(){const f=this.f;return!f.dead&&f.state!=='leap'&&f.state!=='worry'}
 open(){return this.m.soft}
 mid(){return 1.2}
 shove(x,z){if(this.iced||['rush','leap','snapping','grab','worry','whirl','skid'].includes(this.f.state))return;this.f.x-=x*.12;this.f.z-=z*.12}
 // body, haunches, head, tail: each where it is now, and one health behind them (scorpion-rules.js: SHAPE). None says how much health it has in full (max), so no blow throws it: hit-force.js
 targets(){const f=this.f;const A=this.body.at;return this.m.zones().map(q=>{/* where the real body has it now. Stuck, the tail lies open by the sting */const a=A?.[q.id];if(a&&!(q.id==='tail'&&this.m.stuck)){q.x=a[0];q.z=a[2];if(q.id==='head'||q.id==='tail')q.y=Math.max(f.y,a[1]-(q.id==='head'?.85:1.3))}return q}).map(q=>({id:q.id==='body'?'enemy':q.id,one:'beast'/* weapons.js: single */,x:q.x,y:q.y,z:q.z,r:q.r,h:q.h,hp:f.hp,open:q.open,hurt:b=>this.met(b,q),burn:d=>this.afire(d,q.id),parried:s=>this.parried(s)}))}
 // one stroke through several parts is one blow, for as much as the best of them counts
 met(b,q){const s=this.stroke,same=s&&b.strike&&s.of===b.strike&&this.clock-s.t<.5;if(same){if(q.takes>s.takes){const more=Math.round(s.dmg*(q.takes-s.takes));s.takes=q.takes;this.note('part',{id:q.id,takes:q.takes,more});if(more>0&&!this.f.dead)this.m.hurt(more,0,0,true)}return}this.stroke={of:b.strike,t:this.clock,takes:q.takes,dmg:b.dmg};this.spot=q;this.note('part',{id:q.id,takes:q.takes});this.suffer({...b,dmg:Math.max(1,Math.round(b.dmg*q.takes))})}
 hurt(dmg,x,z){if(this.f.dead)return;this.woke=true;if(!this.iced)this.body.flinch?.(x,z,1,this.spot?.id);this.m.hurt(dmg,x,z,!!this.iced)}
 // fire on two parts of it burns it once
 afire(dmg,id='body'){const b=this.burner;if(b&&b.id!==id&&this.clock-b.t<1.1)return;this.burner={id,t:this.clock};this.m.burn(dmg)}
 thrown({k}){if(!this.iced)this.m.shaken(k)}
 parried(sec){if(!this.iced)this.m.parried(sec)}
 cut(p,o,crit){const X=this.fx,g=X.g,l=Math.hypot(...o)||1,x=o[0]/l,z=o[1]/l;X.spark=crit?.5:.3;stage.hitAt.position.copy(p);this.snd.cue?.('hit',{x:p.x,z:p.z,k:crit?1:.7,open:this.m.soft,tail:this.spot?.id==='tail',iced:this.iced});if(crit)this.snd.play('crit',{at:[p.x,p.z],w:.12,far:14});for(let i=0;i<(crit?46:26);i++)g.bit(p.x+pn()*.1,p.y+pn()*.2,p.z+pn()*.1,x*(1+R()*3.5)+pn()*1.4,.4+R()*2.8,z*(1+R()*3.5)+pn()*1.4,.35+R()*.5,.004+R()*.005,2,.9);for(let i=0;i<3;i++)g.puff(p.x+pn()*.2,p.y+pn()*.2,p.z+pn()*.2,x+pn()*.5,.2+R()*.3,z+pn()*.5,.4+R()*.3,.10+R()*.10,.14);X.cam.shake=Math.max(X.cam.shake,crit?.6:.34);X.cam.fv-=crit?14:7}
 /* ---- frozen solid by the Still Heart (js/frost-bind.js asks for these) ---- */
 ices(id){super.ices?.(id);this.iced=true;this.woke=false;this.m.off();this.snd.drop?.();this.signs()}
 thaws(id){super.thaws?.(id);this.iced=false;const m=this.m,slept=m.f.state==='sleep';m.thaws();if(slept&&this.woke)m.wakes(.5);this.ran=''}
 melts(id){super.melts?.(id);this.iced=false}
 lives(){return!this.f.dead}
 kin(){return this.targets().map(t=>t.id)}
 frame(){return this.body}
 /* ---- the Hanged Man's Hand (js/relic-hand.js): they hold its head down. It is drawn a little way, its feet stay under it ---- */
 grips(){const f=this.f;if(f.dead||f.state==='leap')return[];const [x,z]=this.m.at(SHAPE.zones.head);return[{id:'enemy',name:'head',x,y:f.y+1.75,z,nx:0,ny:1,nz:0,r:.5,head:true}]}
 seized({to,k}){if(this.iced)return false;const f=this.f;if(!this.m.pulled)this.lay=[f.x+cl(to.x-f.x,-1,1),f.z+cl(to.z-f.z,-1,1)];return this.m.seized({x:this.lay[0],z:this.lay[1]},k)?.45:false}
 mired(t){this.m.mire=Math.max(this.m.mire,t)}

 /* ---- one moment ---- */
 step(dt){const m=this.m,b=this.body;m.poison(dt);if(this.iced){this.place();b.still?.();this.apart();this.tellsVenom();return}
  m.step(dt);this.snd.beds?.(m,dt);this.plays();this.place();this.apart();this.guides(dt);b.update(dt,{wind:this.world.wind});this.signs();this.trails()}
 plays(){const f=this.f,S=f.state;if(S==='stalk'||S==='home'){const v=Math.hypot(f.vx,f.vz),k=v>.35?'walk':Math.abs(turn(f.face,this.was??f.face))>.008?'turn':'idle';this.was=f.face;/* not to and fro between two of them */if(k!==this.gait){this.gait=k;this.gaitN=0}this.gaitN++;if(this.now!==k&&(this.gaitN>7||!['walk','turn','idle'].includes(this.now)))this.act(k,0,.22,true);this.ran=S;return}
  const key=S+(this.m.second?2:'');if(key===this.ran)return;this.ran=key;const c=CLIP[S],sec=c&&(typeof c[1]==='function'?c[1](this.m):c[1]);if(c&&sec!==null)this.act(c[0],sec,c[2],!!c[3])}
 // it is long: before and behind its middle (fight.js knows only that) nobody walks through it either
 apart(){const F=this.F,p=F.pos,f=this.f;if(f.dead||F.state==='dodge'||F.fallen||F.state==='held'||['rush','leap','whirl','worry'].includes(f.state)||Math.abs(p.y-f.y)>2)return;for(const [x,z,r] of this.m.bumps()){const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz)||.01,o=r+F.rule.R0-d;if(o>0){const was={x:p.x,z:p.z};p.x+=dx/d*o;p.z+=dz/d*o;this.arena.keep(p,F.rule.R0,was)}}}
 // what no clip can know: where the claw or the tail is, where the sting has to be, how high it flies
 guides(dt){const m=this.m,f=this.f,S=f.state,P=m.spot||m.stuck,at=(x,z)=>this.arena.y(x,z)??f.y;if(m.sector)this.claw=m.sector.lead;
  if(P){const y=at(P.x,P.z);if(S==='sting'){const o=this.Q?.over?.(P.x,P.z,P.p),q=.72;this.sting={x:o?.x??f.x+(P.x-f.x)*q,y:o?.y??y+3.6,z:o?.z??f.z+(P.z-f.z)*q,k:.85*cl(P.p*2.2)};this.high={...this.sting}}else if(S==='stab'){const k=cl(f.st/W.sting.out)**1.6,h=this.high||{x:P.x,y:y+3,z:P.z};this.sting={x:h.x+(P.x-h.x)*k,y:h.y+(y-.1-h.y)*k,z:h.z+(P.z-h.z)*k,k:1}}else this.sting={x:P.x,y:y-.12,z:P.z,k:1}}else if(this.sting&&(this.sting.k-=dt*3)<=0)this.sting=null;
  const h=this.pos,look=S==='sleep'||f.dead?0:cl(turn(Math.atan2(h.x-f.x,h.z-f.z),f.face),-1.15,1.15);this.body.guide?.({side:m.side,claw:this.claw,sting:this.sting,at:P?{x:P.x,y:at(P.x,P.z),z:P.z}:null,look,to:{x:h.x,z:h.z},air:f.air||0,pain:f.dead?0:[0,.55,1][m.phase]||0})}
 // what the player is warned by. scorpion-fx.js draws it in sand, shadow and light; what it does not have is marked on the ground as with every other enemy
 signs(){const m=this.m,X=this.fx,Q=this.Q,f=this.f,S=f.state,q=m.sector,L=m.lane,P=m.spot,B=m.land;let mark=null,spot=null;
  const sect=q&&S!=='gape'&&S!=='coil'&&{x:q.x,z:q.z,yaw:q.face+(q.a+q.b)/2,half:(q.b-q.a)/2,r0:q.r,r1:q.R,p:q.p,locked:q.locked},own={snap:'snap',rake:'sweep',lash:Q?.lash?'lash':'sweep'}[S];
  for(const n of ['snap','sweep','lash'])Q?.[n]?.(n===own&&sect?sect:null);/* the grab warns like the bite, and wider */if(Q&&S==='gape'&&q)Q.snap({x:q.x,z:q.z,yaw:q.face,half:q.b,r0:q.r,r1:q.R,p:q.p,locked:q.locked});Q?.whirl?.(S==='coil'&&q?{x:q.x,z:q.z,yaw:0,r0:q.r,r1:q.R,p:q.p,locked:q.locked}:null);const great=S==='rear'||S==='slam';Q?.fissure?.(great&&m.kind==='fissure'&&L?{x:L.x,z:L.z,yaw:L.face,half:L.half,len:L.R,fan:L.fan,p:L.p,locked:L.locked}:null);Q?.quake?.(great&&m.kind==='quake'&&P?{x:P.x,z:P.z,r:P.r+.4,R:W.quake.len,p:P.p,locked:P.locked}:null);
  Q?.bursts?.(m.waves.length?m.waves.filter(v=>v.t>0).map(v=>({id:v.id,kind:v.kind,x:v.x,z:v.z,yaw:v.face||0,at:v.at,R:v.R})):m.waves);{const v=m.veil;Q?.veil?.(v?{x:v.x,z:v.z,r:v.r,k:Math.min(1,v.t/1.2)}:null)}if(own&&q&&!Q?.[own])mark={x:q.x,y:f.y,z:q.z,face:q.face,a:q.a,b:q.b,r:q.r,R:q.R,lead:q.lead,p:q.p};
  Q?.scrape?.(S==='whirl'&&q?{x:q.x,z:q.z,yaw:q.face+q.lead,r0:q.r,r1:q.R,dir:m.side}:(S==='raking'||S==='lashing')&&q?{x:q.x,z:q.z,yaw:q.face+q.lead,r0:q.r,r1:S==='raking'?3.12-.35*q.lead**2/* so that the outer grooves lie under its paw, scorpion-pose.js raked() */:q.R,dir:-m.side}:null);
  if(Q?.charge)Q.charge(S==='brace'&&L?{x:L.x,z:L.z,yaw:L.face,half:L.half,len:L.R,p:L.p,locked:L.locked}:null);else if(L)mark={x:L.x,y:f.y,z:L.z,face:L.face,half:L.half,r:0,R:L.R,p:L.p};
  Q?.wake?.(S==='rush'?{x:f.x,z:f.z,yaw:f.face,speed:m.run.speed,half:m.run.half}:null);
  if(Q?.sting)Q.sting(S==='sting'&&P&&!great?{...P,bx:f.x,bz:f.z}:null);else if(P)spot={x:P.x,z:P.z,R:P.r,p:P.p??1};
  if(Q?.pounce)Q.pounce(B?{...B,bx:f.x,bz:f.z}:null);else if(B)spot={x:B.x,z:B.z,R:B.r,p:B.p};
  X.mark(mark);X.tell(spot&&{...spot,y:this.arena.y(spot.x,spot.z)??f.y});this.tellsVenom()}
 tellsVenom(){const p=this.pos,v=this.m.venom;this.Q?.venom?.(v>0?{x:p.x,y:p.y,z:p.z,k:v/W.venom.last}:null)}
 // what goes on for a while: the roar shakes everything as long as it lasts
 // the sand behind the charge, where nobody else draws it
 trails(){const f=this.f,m=this.m,X=this.fx,hold=v=>{X.cam.shake=Math.max(X.cam.shake,v*this.near(26))};if(f.state==='roar'){const k=m.called?cl((1.65-f.st)/.35):0;hold(.62*k);this.hot=Math.max(this.hot||0,k)}for(const v of m.waves)if(v.t>0)hold(.42);if(f.state==='rush'&&m.run===W.stampede)hold(.34);if(f.state==='worry')hold(.30);if(this.hot>0){/* its bar burns while it roars */this.hud.burn?.(this.hot);this.hot-=.02;if(this.hot<=0)this.hud.burn?.(0)}if(f.state==='rush'&&!this.Q?.wake)this.dust(f.x-Math.sin(f.face)*1.5,f.z-Math.cos(f.face)*1.5,.8,4)}
 near(r){const f=this.f,p=this.pos;return cl(1-Math.hypot(p.x-f.x,p.z-f.z)/r)}
 // what the rules tell, as it happens
 hears(k,d={}){const f=this.f,F=this.F,X=this.fx,p=this.pos,Q=this.Q;if(!f||!X)return;this.body.told?.(k,d);/* a sound of its own follows the rules by itself */this.snd.told?.(k,d,this.m,W);const cue=(n,o)=>{if(!this.snd.told)this.snd.cue?.(n,{x:f.x,z:f.z,k:1,...o})},shake=(v,r=16)=>{X.cam.shake=Math.max(X.cam.shake,v*this.near(r))};if(k==='state')F.note('foe',d);else F.note(k,{hp:f.hp,...d});
  if(k==='state'){const c={snap:'snap_wind',snapping:'snap',rake:'rake_wind',raking:'rake',lash:'rake_wind',lashing:'rake',sting:'sting_wind',stab:'sting',crouch:'pounce_wind',leap:'charge',brace:'charge_wind',rush:'charge',stagger:'stagger'}[d.s];if(c)cue(c);if(d.s==='snapped'||d.s==='snap'&&d.again){const e=SHAPE.nose;Q?.snapped?.({x:f.x+Math.sin(f.face)*e,z:f.z+Math.cos(f.face)*e,yaw:f.face,r:.7});shake(.4,9)}if(d.s==='lashed')shake(.4,10);if(d.s==='missed'){const e=SHAPE.nose;Q?.snapped?.({x:f.x+Math.sin(f.face)*e,z:f.z+Math.cos(f.face)*e,yaw:f.face,r:.9});shake(.5,10)}if(d.s==='whirl')shake(.45,14);if(d.s==='rush'&&this.m.run===W.stampede)Q?.kicked?.(f.face);if(d.s==='skid')shake(.6);if(d.s==='dazed'){const x=f.x+Math.sin(f.face)*3.7,z=f.z+Math.cos(f.face)*3.7;Q?.crash?.({x,z,yaw:f.face});if(!Q?.crash)this.dust(x,z,.8,24);X.cam.shake=Math.max(X.cam.shake,1.1*Math.max(.4,this.near(26)));X.jolt(-Math.sin(f.face),-Math.cos(f.face),12*this.near(18))}if(d.s==='spent'){shake(d.wall?.9:.4);if(d.wall)this.dust(f.x+Math.sin(f.face)*3.6,f.z+Math.cos(f.face)*3.6,.8,24)}}
  else if(k==='wake'){cue('wake');if(!this.told.met){this.told.met=1;this.hud.caption('The Sting-Tailed Beast','It has no eyes. Roll as it strikes, and cut the tail while the sting is stuck in the stone.',5.5)}}
  else if(k==='land'){cue('erupt',{x:d.x,z:d.z});const w={...d,power:1};if(Q?.land)Q.land(w);else Q?.hit?.(w);if(!Q?.land)this.dust(d.x,d.z,d.r*.45,d.stone?18:46);shake(1);X.jolt(0,1,10*this.near(13));X.booms.push({x:d.x,y:f.y,z:d.z,r:.3,k:.4,R:9})}
  else if(k==='roars'){Q?.roars?.({x:f.x,z:f.z,yaw:f.face,k:1});const n=this.near(24);X.cam.shake=Math.max(X.cam.shake,1.15*Math.max(.5,n));X.cam.fv-=10;const a=Math.atan2(p.x-f.x,p.z-f.z);X.jolt(Math.sin(a),Math.cos(a),14*n)}
  else if(k==='settles'){Q?.settles?.(d);shake(.7,16)}
  else if(k==='bursts'){Q?.burst?.(d);X.cam.shake=Math.max(X.cam.shake,1.15*Math.max(.45,this.near(22)));X.cam.fv-=8;X.jolt(0,1,12*this.near(16))}
  else if(k==='shakes'){Q?.shakes?.({x:f.x+Math.sin(f.face)*3,z:f.z+Math.cos(f.face)*3,yaw:f.face,side:d.n%2?1:-1});X.cam.shake=Math.max(X.cam.shake,.55);X.jolt(Math.cos(f.face)*(d.n%2?1:-1),-Math.sin(f.face)*(d.n%2?1:-1),9)}
  else if(k==='struck'){cue(d.stone?'struck_stone':'struck_sand',{x:d.x,z:d.z});Q?.struck?.(d);if(!Q?.struck)this.dust(d.x,d.z,.3,d.stone?10:20);if(d.stone)for(let i=0;i<26;i++)X.g.bit(d.x+pn()*.1,f.y+.05,d.z+pn()*.1,pn()*2.6,1+R()*3,pn()*2.6,.4+R()*.5,.006+R()*.01,2,.9);shake(d.quick?.85:1,14);X.cam.fv-=d.quick?3:5;X.jolt(0,1,(d.quick?7:9)*this.near(12));X.booms.push({x:d.x,y:f.y,z:d.z,r:.3,k:d.quick?.45:.6,R:d.great?14:8})}
  else if(k==='hit')cue('hits',{x:p.x,z:p.z})
  else if(k==='venom'){cue('venom',{x:p.x,z:p.z});if(!this.told.venom){this.told.venom=1;this.hud.caption('Poison','A roll shakes it off.',3)}}
  else if(k==='fury')cue('fury')
  else if(k==='dies'){F.stop=.16;F.over=1e-3;cue('die');if(!this.iced)this.signs();shake(.9,30);if(this.hud.left<9)this.hud.left=.01}}
 heard(n,d){if(!this.f||!this.fx)return;const q=d?.x!==undefined?d:this.f;if(n==='foot_down'){this.Q?.foot?.({x:q.x,z:q.z,yaw:d?.yaw??this.f.face,k:d?.v});this.fx.world.trail?.press(q.x,q.z,.12,.6);this.snd.cue?.('step',{x:q.x,z:q.z,k:d?.v??.4,stone:stone(q.x,q.z)})}else if(n==='claws_up'){this.Q?.claws_up?.(d);this.snd.cue?.('digs',{x:q.x,z:q.z,stone:stone(q.x,q.z)})}else if(n==='ploughs')this.Q?.ploughs?.(d);else if(n==='snarl')this.snd.cue?.('snarl',{x:q.x,z:q.z,T:d.T});else if(n==='tail_down'){/* the last of it: k is how heavy */this.Q?.tail_down?.(d);this.snd.cue?.('fall',{x:q.x,z:q.z,k:.45})}else if(n==='body_down'){this.Q?.body_down?.({...q,yaw:this.f.face});this.snd.cue?.('fall',{x:q.x,z:q.z,k:1})}}
 dust(x,z,r,n){const g=this.fx.g,y=this.arena.y(x,z)??this.f.y;for(let i=0;i<n;i++){const a=i/n*TAU+pn()*.2,s=Math.sin(a),c=Math.cos(a),v=1.4+R()*3.2;g.puff(x+s*r,y+.08+R()*.15,z+c*r,s*v,.25+R()*.9,c*v,.6+R()*.8,.16+R()*.22,.30);for(let j=0;j<3;j++)g.bit(x+s*r,y+.05,z+c*r,s*v*1.3+pn(),.8+R()*2.8,c*v*1.3+pn(),.4+R()*.6,.004+R()*.006,2,.9)}}
 show(raw,dt){void raw;this.Q?.step(dt)}
 clear(){this.Q?.clear()}
 crown(){const f=this.f,h=this.body.height;return{x:f.x,z:f.z,top:f.y+h+1.9,low:f.y+h*.5,r:SHAPE.r}}
 bulk(){const f=this.f;const h=this.body.height*.85,at=a=>{const [x,z]=this.m.at({ahead:a});return{x,y:f.y+(f.air||0),z,r:SHAPE.r,h}};return{parts:[at(0),at(1.6),at(-1.6)],alive:this.solid(),see:1}}
 shown(){const f=this.f;return!['sleep','home'].includes(f.state)&&!(f.dead&&f.st>1.8)}
}
// Flesh, weight and air from the serpent's recordings, for as long as it has none of its own (js/scorpion-sound.js). Nothing here is a voice
class Voice extends FightSound{
 constructor(ear){super(ear,{dir:'serpent/',list:{hide_ice:3,lunge_ice:3,slam:2,thud:3,snap_ice:3}})}
 cue(n,{x,z,k=1}={}){const c={hit:['hide_ice',1],snap:['snap_ice',.9],rake:['lunge_ice',.8],sting:['lunge_ice',.9],struck_stone:['thud',1],struck_sand:['thud',.6],charge:['lunge_ice',.7],erupt:['slam',1],hits:['thud',.8],die:['slam',.9],fall:['slam',.9],step:['thud',.12]}[n];if(c)this.play(c[0],{at:x===undefined?null:[x,z],g:c[1]*k,w:.10,far:12})}
}
