// The Frog Medusa on her sundial: everything of the fight that is hers alone. WebGPU page only, ?enemy=medusa.
// Her rules are medusa-rules.js, plain numbers. Here: how they meet the fight (fight-foe.js), what the hero is while he is stone, and who plays her: her body js/frogmedusa.js, her sounds js/medusa-sound.js, the look and the landing circle on the ground gpu/foes/medusa-fx.js. Without the last two she still can be fought: the warnings every enemy has (fight-show.js) and the serpent's flesh and thuds stand in their place.
// cast, enter, Mind, Sound: as in fight-foe.js.
import * as THREE from 'three';
import {Foe,there} from './fight-foe.js';import {stage} from './fight-cast.js';import {FightSound} from './fight-snd.js';import {prime} from './fight-fx.js';import {Medusa,MEDUSA as W} from './medusa-rules.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const EYES=1.5/* metres over the ground: what stands higher stops a look and a tongue */,RAYS=33;
const own=async f=>await there(f)?import(f):null;
let HOME=[0,-2,0];
/* ---- her body ---- */
export let Sound;
export async function cast({ctx,place}){HOME=place.home||HOME;stage.spots=place.spots||{first:[0,10,Math.PI],again:[0,10,Math.PI]};stage.closed=true;if(place.leave)W.leave=place.leave;
 const [body,sound]=await Promise.all([own('./frogmedusa.js'),own('./medusa-sound.js')]);if(!body)throw Error('her body, js/frogmedusa.js, is missing');Sound=sound?.MedusaSound||Voice;
 const b=stage.enemy=await body.createFrogMedusa({assets:ctx.assets});stage.real.enemy=true;stage.size=1;if(!b.root.parent)place.root.add(b.root);b.root.traverse(m=>{if(m.isMesh){m.userData.dynamic=true;m.frustumCulled=false}});return[]}
export const enter=w=>{const b=stage.enemy;b.enter?.(w);prime(w,b.root);(w.wait??=[]).push(own('../gpu/foes/medusa-fx.js').then(m=>{if(!m)return;w.medusaFx=new m.MedusaFX(w);return w.medusaFx.load()}))};

export class Mind extends Foe{
 constructor(F){super(F);this.max=W.hp;this.words.over=['The vipers are still','Press R to face her again'];this.words.dead=['The sand takes you','Every soul comes back'];const A=this.arena,b=this.body,M=this;
  const height=(x,z)=>A.y(x,z);b.ground=height;
  this.m=new Medusa({rnd:R,hero:()=>({x:F.pos.x,z:F.pos.z,y:F.pos.y,vx:F.vel[0],vz:F.vel[1],face:F.face,dodge:F.state==='dodge'&&F.st<F.rule.ROLL.safe?F.st:-1,out:!!F.fallen||!!F.over}),y:height,
   stands:(x,z,r)=>{const y=A.y(x,z);if(y===null||!A.on(x,z,r))return false;for(let i=0;i<8;i++){const h=A.y(x+Math.sin(i*TAU/8)*r,z+Math.cos(i*TAU/8)*r);if(h===null||Math.abs(h-y)>.9)return false}return true},
   clear:(x,z,a,most)=>this.clearTo(x,z,a,most),keep:(p,r,was)=>A.keep(p,r,was),route:(x,z,X,Z)=>A.line(x,z,X,Z,.5)?[X,Z]:A.path(x,z,X,Z,.5),
   wound:(x,z,w)=>F.wound(x,z,w),petrify:n=>this.petrify(n),tell:(k,d)=>this.told_(k,d)},HOME);
  /* how long each clip lasts, so that it can be made to fit the rules */this.len={};for(const n of b.clips)this.len[n]=b.play(n,{fade:0,speed:1})||1;b.onEvent((n,d)=>this.heard(n,d));
  /* stone: he keeps the pose he was caught in, cloak and all */const h=F.hero,go=h.body0.bind(h);h.body0=(dt,...a)=>go(M.m.lock>0?1e-4:dt,...a);
  const hit=()=>{if(F.input.live&&!F.paused&&F.rig.mode==='game')M.m.struggle()};addEventListener('keydown',e=>{if(!e.repeat&&/^(Key[WASDJK]|Arrow\w+|Space)$/.test(e.code))hit()});F.V.r.domElement.addEventListener('mousedown',hit)}
 // metres from there along a until stone stands higher than the line from her eyes to the ground's end of it. Dunes she looks along, not through
 clearTo(x,z,a,most){const A=this.arena,s=Math.sin(a),c=Math.cos(a),y=A.y(x,z)??this.f.y,e=A.y(x+s*most,z+c*most)??y;for(let q=.3;q<most;q+=.2){const X=x+s*q,Z=z+c*q,line=y+(e-y)*q/most+EYES,g=A.y(X,Z);if(g!==null&&g>line||(g===null||!A.on(X,Z))&&A.top(X,Z)>line)return q}return most}
 reset(){const b=this.body;this.iced=false;this.m.home=HOME;this.m.reset();this.F.f=this.m.f;b.reset?.();b.tongue?.(null);b.aim?.(null);b.gaze?.(0);b.root.visible=true;this.now='';this.pose('sleep',0);this.place();this.grey(0);this.stroke=null;this.world?.medusaFx?.clear()}
 pose(n,sec=0,fade=.18,loop=false){const b=this.body;if(!(n in this.len))n=n==='turn'?'walk':n==='seized'?'stagger':'idle';this.f.clip=n;this.now=n;b.play(n,{fade,loop,speed:sec?this.len[n]/sec:1})}
 place(){const f=this.f,r=this.body.root;r.position.set(f.x,f.y+f.up,f.z);r.rotation.set(0,f.face,0);r.updateMatrixWorld(true)}
 /* ---- being hit ---- */
 // in the air no sword's length reaches her, and nobody bumps into her
 solid(){const f=this.f;return!f.dead&&(f.up<1.1||!!this.iced)}
 open(){return this.m.soft}
 mid(){return 1.2}
 shove(x,z){const f=this.f;if(f.state==='leap'||this.iced)return;f.x-=x*.15;f.z-=z*.15}
 target(){return{...super.target(),y:this.f.y+this.f.up,h:W.h*.88}}
 // her, and her tongue while it lies on the stone: the place of it that is nearest to him. One stroke through both is one blow
 targets(){const f=this.f,T=this.m.tip,L=this.m.long;if(f.dead)return[];const all=[this.target()];if(f.state==='rest'&&T&&T.k>.35&&L){const s=Math.sin(L.face),c=Math.cos(L.face),R=L.R*T.k,q=cl((this.pos.x-L.x)*s+(this.pos.z-L.z)*c,Math.min(1,R),R),x=L.x+s*q,z=L.z+c*q;all.push({id:'tongue',x,z,y:this.arena.y(x,z)??f.y,r:.34,h:.75,hp:f.hp,open:true,hurt:b=>this.suffer({...b,dmg:Math.round(b.dmg*W.tongue.soft)}),burn:d=>this.afire(d),parried:s=>this.parried(s)})}return all}
 suffer(b){const s=this.stroke;if(s&&b.strike&&s.of===b.strike&&this.clock-s.t<.4)return;this.stroke={of:b.strike,t:this.clock};super.suffer(b)}
 hurt(dmg,x,z){if(this.f.dead)return;if(!this.iced)this.body.flinch?.(x,z,1);this.woke=true;this.m.hurt(dmg,x,z,!!this.iced)}
 afire(dmg){this.m.burn(dmg)}
 thrown({from,k}){if(this.iced)return;const x=this.f.x-from.x,z=this.f.z-from.z,l=Math.hypot(x,z)||1;this.m.shaken(x/l,z/l,k)}
 parried(sec){if(!this.iced)this.m.parried(sec)}
 cut(p,o,crit){const X=this.fx,g=X.g,l=Math.hypot(...o)||1,x=o[0]/l,z=o[1]/l;X.spark=crit?.5:.3;stage.hitAt.position.copy(p);this.snd.cue?.('hit',{x:p.x,z:p.z,k:crit?1:.7});if(crit)this.snd.play('crit',{at:[p.x,p.z],w:.12,far:14});for(let i=0;i<(crit?46:26);i++)g.bit(p.x+pn()*.1,p.y+pn()*.2,p.z+pn()*.1,x*(1+R()*3.5)+pn()*1.4,.4+R()*2.8,z*(1+R()*3.5)+pn()*1.4,.35+R()*.5,.004+R()*.005,2,.9);for(let i=0;i<3;i++)g.puff(p.x+pn()*.2,p.y+pn()*.2,p.z+pn()*.2,x+pn()*.5,.2+R()*.3,z+pn()*.5,.4+R()*.3,.10+R()*.10,.14);X.cam.shake=Math.max(X.cam.shake,crit?.6:.34);X.cam.fv-=crit?14:7}
 /* ---- the hero as stone ---- */
 // he can be caught standing, walking, striking; not lying, falling, or held by something else
 petrify(n){const F=this.F;if(F.fallen||F.over||!['free','slash','hurt'].includes(F.state))return false;F.hp=Math.max(1,F.hp-n);F.state='held';F.st=0;F.far=0;F.input.act=null;F.vel=[0,0];F.kb=[0,0];F.hero.carry=null;F.safe=Math.max(F.safe,W.stone.lock+W.stone.after);this.held={x:F.pos.x,y:F.pos.y,z:F.pos.z};F.note('stone',{hp:F.hp});return true}
 grip(){return this.m.lock>0?this.held:null}
 // his cloth and iron lose their colour as her look takes him
 grey(k){if(k===this.greyed)return;this.greyed=k;if(!this.skins){this.skins=[];this.F.hero.root.traverse(m=>{for(const s of [m.material].flat()){const u=s?.uniforms;if(u?.uSat&&u.uTint&&!this.skins.some(q=>q.u===u))this.skins.push({u,sat:u.uSat.value,tint:u.uTint.value.clone()})}})}for(const s of this.skins){const t=s.tint,l=(t.x??t.r)*.3+(t.y??t.g)*.5+(t.z??t.b)*.2,w=l*.7+.25;s.u.uSat.value=s.sat*(1-.93*k);s.u.uTint.value.copy(t).lerp(t.clone().set(w*1.02,w,w*.94),k*.75)}}
 /* ---- frozen solid by the Still Heart (js/frost-bind.js) ---- */
 ices(id){super.ices?.(id);this.iced=true;this.woke=false;this.m.off();this.m.seen=0;this.drop=0;this.signs(0)}
 thaws(id){super.thaws?.(id);this.iced=false;const m=this.m,asleep=m.f.state==='sleep';m.thaws();if(asleep&&this.woke)m.wakes(.5);this.now=''}
 melts(id){super.melts?.(id);this.iced=false}
 lives(){return!this.f.dead}
 kin(){return this.targets().map(t=>t.id)}
 frame(){return this.body}
 /* ---- the Hanged Man's Hand (js/relic-hand.js): by the skull, between the vipers ---- */
 grips(){const f=this.f;if(f.dead||f.up>1)return[];const p=this.head(this.gp??=V());return[{id:'enemy',name:'skull',x:p.x,y:p.y,z:p.z,nx:0,ny:1,nz:0,r:.62,head:true}]}
 seized({to,k}){if(this.iced)return false;const f=this.f,h=this.head(this.gq??=V()),x=to.x-(h.x-f.x),z=to.z-(h.z-f.z);if(!this.m.pulled)this.lay=[x,z];return this.m.seized({x:f.x+cl(this.lay[0]-f.x,-1.2,1.2),z:f.z+cl(this.lay[1]-f.z,-1.2,1.2)},k)?.45:false}
 mired(t){this.m.mire=Math.max(this.m.mire,t)}
 head(o){const s=this.body.sockets?.head;return s?o.setFromMatrixPosition(s.matrixWorld):o.set(this.f.x+Math.sin(this.f.face)*1.1,this.f.y+this.f.up+2,this.f.z+Math.cos(this.f.face)*1.1)}

 /* ---- one moment ---- */
 step(dt,raw){void raw;const m=this.m,f=this.f,b=this.body;m.stone(dt);
  if(this.iced){if(f.up>0){this.drop+=14*dt;f.up=Math.max(0,f.up-this.drop*dt)}this.place();this.grey(m.lock>0?1:0);return}
  m.step(dt);this.plays();this.place();
  const T=m.tip;b.tongue?.(T?{x:T.x,y:(this.arena.y(T.x,T.z)??f.y)+(f.state==='lash'?.9-.55*T.k:.12),z:T.z,k:T.k}:null);const p=this.pos,e=m.eye;b.gaze?.(e?Math.max(e.warn*.8,e.live):0);b.aim?.(e?turn(e.yaw,f.face):['stalk','wake','tongue','crouch'].includes(f.state)?turn(Math.atan2(p.x-f.x,p.z-f.z),f.face):null);
  b.update(dt,{wind:this.world.wind});this.signs(dt);this.grey(m.lock>0?1:cl(m.seen)*.85)}
 // the clip for each state, as long as the state is
 plays(){const f=this.f,S=f.state,w=this.m.wind;if(S==='stalk'||S==='home'){const v=Math.hypot(f.vx,f.vz),was=this.was??f.face,k=v>.3?'walk':Math.abs(turn(f.face,was))>.006?'turn':'idle';this.was=f.face;/* not to and fro between two of them */if(k!==this.gait){this.gait=k;this.gaitT=0}this.gaitT=(this.gaitT||0)+1;if(this.now!==k&&(this.gaitT>7||!['walk','turn','idle'].includes(this.now)))this.pose(k,0,.28,true);this.ran=S;return}
  if(S===this.ran&&!(f.st===0))return;this.ran=S;const q=this.m.twice===true;({sleep:()=>this.pose('sleep',0,.8,true),wake:()=>this.pose('wake',W.wake,.2),tongue:()=>this.pose('tongue_wind',W.tongue.wind*w,.14),lash:()=>this.pose('tongue_out',W.tongue.out,.03),rest:()=>this.pose('tongue_rest',W.tongue.rest,.05),crouch:()=>this.pose('crouch',(q?W.leap.again:W.leap.wind)*w,.14),leap:()=>this.pose('leap',W.leap.fly,.05),landed:()=>this.pose('land',W.leap.rest,.04),raise:()=>this.pose('gaze_wind',W.gaze.wind*w,.16),stare:()=>this.pose('gaze',0,.12,true),blink:()=>this.pose('gaze_end',W.gaze.rest,.12),stagger:()=>this.pose('stagger',this.m.len,.06),seized:()=>this.pose('stagger',0,.12,true),die:()=>this.pose('die',0,.1)})[S]?.()}
 // what the player is warned by
 signs(dt){const m=this.m,X=this.fx,Q=this.world.medusaFx,f=this.f,e=m.eye,J=m.jump,L=m.lane;
  X.mark(L&&!this.iced?{x:L.x,y:f.y,z:L.z,face:L.face,half:L.half,r:0,R:L.R,p:L.p}:!Q&&e?{x:e.x,y:f.y,z:e.z,face:e.yaw,a:-e.half,b:e.half,r:0,R:e.range,lead:0,p:e.live?1:e.warn*.7}:null);
  if(!Q){X.tell(J?{x:J.x,y:this.arena.y(J.x,J.z)??f.y,z:J.z,R:J.r,p:J.p}:null);return}
  Q.leap(J||null);if(e){const s=this.body.sockets||{},at=k=>s[k]?V().setFromMatrixPosition(s[k].matrixWorld).toArray():[e.x,f.y+EYES+.4,e.z];Q.gaze({...e,eyes:[at('eye_l'),at('eye_r')],clip:Array.from({length:RAYS},(_,i)=>this.clearTo(e.x,e.z,e.yaw-e.half+2*e.half*i/(RAYS-1),e.range))})}else Q.gaze(null);
  Q.stone?.(m.lock>0||m.seen>0||this.freed?{x:this.pos.x,y:this.pos.y,z:this.pos.z,k:m.lock>0?1:cl(m.seen),left:m.lock,broken:!!this.freed}:null);this.freed=false}
 told_(k,d={}){const f=this.f,F=this.F,X=this.fx,at={x:f.x,z:f.z},cue=(n,o)=>this.snd.cue?.(n,{...at,k:1,...o});if(k!=='state')F.note(k,{hp:f.hp,...d});else F.note('foe',d);if(!X)return;const Q=this.world.medusaFx;
  if(k==='state'){const c={tongue:'tongue_wind',lash:'tongue_lash',crouch:'crouch',leap:'leap',raise:'gaze_wind',stare:'gaze'}[d.s];if(c)cue(c);if(d.s==='leap'){Q?.launch?.({x:f.x,z:f.z});this.dust(f.x,f.z,1.1,22)}if(d.s==='raise'&&!this.told.gaze){this.told.gaze=1;this.hud.caption('Her eyes open','Turn your back on her, or leave the light. Stone hides you.',4)}}
  else if(k==='wake'){cue('wake');cue('croak');if(!this.told.met){this.told.met=1;this.hud.caption('The Frog Medusa','When she sinks down, leave the circle. When the vipers rise, look away.',5.5)}}
  else if(k==='land'){cue('land');Q?.land({x:d.x,z:d.z,r:d.r,power:1});this.dust(d.x,d.z,d.r*.7,54);const n=cl(1-Math.hypot(this.pos.x-d.x,this.pos.z-d.z)/16);X.cam.shake=Math.max(X.cam.shake,1.05*n);X.jolt(0,1,13*n);X.booms.push({x:d.x,y:f.y,z:d.z,r:.3,k:.45,R:12})}
  else if(k==='stone'){cue('stone',{x:this.pos.x,z:this.pos.z});this.chips(10,.5);X.jolt(0,1,5);if(!this.told.stone){this.told.stone=1;this.hud.caption('Stone','Every key breaks some of it off.',2.4)}}
  else if(k==='crack'){cue('crackle',{x:this.pos.x,z:this.pos.z});this.chips(9,.8);X.jolt(pn(),pn(),2.5)}
  else if(k==='free'){this.freed=true;cue('stone_break',{x:this.pos.x,z:this.pos.z});this.chips(60,1.7)}
  else if(k==='hit'&&d.by==='tongue')cue('snap',{x:this.pos.x,z:this.pos.z})
  else if(k==='fury'){cue('croak')}
  else if(k==='dies'){F.stop=.16;F.over=1e-3;cue('die');Q?.gaze(null);Q?.leap(null);X.mark(null);X.tell(null);X.cam.shake=Math.max(X.cam.shake,.9);if(this.hud.left<9)this.hud.left=.01}}
 heard(n,d){if(!this.f||!this.fx)return;const q=d?.x!==undefined?d:this.f;if(n==='foot_down'){this.fx.foot({x:q.x,y:q.y??this.f.y,z:q.z},this.f.face);this.snd.cue?.('step',{x:q.x,z:q.z,k:d?.v??.6})}else if(n==='body_down'){this.snd.cue?.('fall',{x:q.x,z:q.z,k:1});this.dust(q.x,q.z,1.4,30);this.fx.cam.shake=Math.max(this.fx.cam.shake,.6)}else if(n==='croak')this.snd.cue?.('croak',{x:q.x,z:q.z,k:.6})}
 /* ---- sand and stone ---- */
 dust(x,z,r,n){const g=this.fx.g,y=this.arena.y(x,z)??this.f.y;for(let i=0;i<n;i++){const a=i/n*TAU+pn()*.2,s=Math.sin(a),c=Math.cos(a),v=1.6+R()*3.4;g.puff(x+s*r,y+.08+R()*.15,z+c*r,s*v,.25+R()*.9,c*v,.6+R()*.8,.16+R()*.24,.30);for(let j=0;j<3;j++)g.bit(x+s*r,y+.05,z+c*r,s*v*1.3+pn(),.8+R()*2.8,c*v*1.3+pn(),.4+R()*.6,.004+R()*.006,2,.9)}}
 chips(n,v){const g=this.fx.g,p=this.pos;for(let i=0;i<n;i++){const a=R()*TAU,h=.2+R()*1.6;g.bit(p.x+Math.sin(a)*.3,p.y+h,p.z+Math.cos(a)*.3,Math.sin(a)*v*(1+R()*1.6),R()*2.2*v,Math.cos(a)*v*(1+R()*1.6),.5+R()*.7,.006+R()*.012,2,.8)}for(let i=0;i<n/6;i++){const a=R()*TAU;g.puff(p.x+Math.sin(a)*.25,p.y+.3+R()*1.2,p.z+Math.cos(a)*.25,Math.sin(a)*v*.7,.1,Math.cos(a)*v*.7,.5+R()*.5,.12+R()*.12,.2)}}
 show(raw,dt){void raw;this.world.medusaFx?.step(dt)}
 clear(){this.world?.medusaFx?.clear()}
 crown(){const f=this.f,h=this.head(this.gc??=V());return{x:h.x,z:h.z,top:f.y+f.up+W.h+.8,low:f.y+f.up+1.4,r:1}}
 bulk(){const f=this.f;return{parts:[{x:f.x,y:f.y+f.up,z:f.z,r:W.r,h:W.h*.85}],alive:this.solid(),see:.62}}
 shown(){const f=this.f;return!['sleep','home'].includes(f.state)&&!(f.dead&&f.st>1.8)}
}
// Flesh, weight and air from the serpent's recordings, for as long as she has none of her own (js/medusa-sound.js). Nothing here is a voice
class Voice extends FightSound{
 constructor(ear){super(ear,{dir:'serpent/',list:{hide_ice:3,hurt_ice:3,lunge_ice:3,slam:2,thud:3,snap_ice:3}})}
 cue(n,{x,z,k=1}={}){const c={hit:['hide_ice',1],tongue_lash:['lunge_ice',.8],snap:['snap_ice',.8],leap:['lunge_ice',.7],land:['slam',1],fall:['slam',.9],step:['thud',.35],die:['hurt_ice',1],stone:['snap_ice',.5]}[n];if(c)this.play(c[0],{at:x===undefined?null:[x,z],g:c[1]*k,w:.10,far:12})}
}
