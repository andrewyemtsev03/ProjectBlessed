// The Foreman (id: foreman) in the fight: his clips, the eight as targets of their own, the sledge nobody walks through, every mark on the ground, and what stone does to stone. His rules and THE OWNER'S NUMBERS: foreman-rules.js. How they meet the fight: fight-great.js. cast, enter, Mind, Sound: as in fight-foe.js.
import * as THREE from 'three';import {GreatMind,castGreat,enterGreat} from './fight-great.js';import {Foreman,LENGTH,SLEDGE,FOREMAN} from './foreman-rules.js';import {cl} from './great-rules.js';import {ForemanSound} from './foreman-own-snd.js';import {stage} from './fight-cast.js';import {prime} from './fight-fx.js';import {give} from './roam-marks.js';
export {ForemanSound as Sound};
const R=Math.random,pn=()=>R()*2-1,TAU=Math.PI*2,hyp=Math.hypot,V=(...a)=>new THREE.Vector3(...a);
export const cast=async o=>{const L=await castGreat(o,'foreman','createForeman');for(const b of stage.enemy.bodies)b.root.traverse(m=>{if(m.isMesh){m.userData.dynamic=true;m.frustumCulled=false}});return L};
let floor=null;
export const enter=w=>{enterGreat(w);for(const b of stage.enemy.bodies)prime(w,b.root);prime(w,stage.enemy.sledge);/* the tracks: the WebGPU page alone can draw them */floor=null;if(w.g&&w.lays)import('../gpu/foreman-ground.js').then(async m=>{floor=await new m.ForemanGround(w).load()})};
const K={Rules:Foreman,LENGTH,one:'foreman',falls:0,like:{turn_l:'idle',turn_r:'idle'},
 // [clip, seconds the rules want it to last (0: as it is), loop, fade]
 clip(m){const S=m.f.state,n=m.f.move;if(S==='sleep')return[m.phase?'idle':'stand',0,true];if(S==='wake')return['wake',m.W.wake];if(S==='dazed')return['dazed',m.len];if(S==='kneel')return['kneel',m.len];if(S==='stagger')return['reel',m.len];if(S==='seized')return['held',0,true];if(S==='die')return['die',0];if(S==='wind')return[n+'_wind',m.T];if(S==='strike')return[n,n==='run'?0:m.out,n==='run'];return[n+'_rest',m.len]},
 guide(m){return{phase:m.phase}}};
export class Mind extends GreatMind{
 constructor(F){super(F,K);this.body.m=this.m;this.tight_=0}
 // he never heals, nor do the eight: who only gave up is found as he was, and the sledge where it stood. Only a new fight finds him whole
 settle(at,back){if(back&&!this.f.dead)this.keep=true;super.settle(at,back)}
 reset(){const m=this.m,keep=this.keep;this.keep=false;if(keep)m.keep_={hp:m.f.hp};else{m.whole();floor?.clear();this.burst=null}this.body.m=m;this.body.keep=keep;super.reset();m.keep_=null;if(this.fx)give(this.fx,'foreman',[],1)}
 // on his way home: on the sledge he has the eight stop, on foot he goes back to its side
 homeward(){const m=this.m,D=m.D;if(!m.phase){m.homing=true;if(D.v<.05&&m.f.state==='home'){return true}return false}if(!this.went){const k=m.on(m.f.x,m.f.z).u<0?-1:1;this.went=[D.x+Math.cos(D.yaw)*k*2.7,D.z-Math.sin(D.yaw)*k*2.7,D.yaw];this.old=m.home;m.home=this.went}const r=super.homeward();if(r){m.home=this.old;this.went=null}return r}
 act(n,...a){if(!this.m?.phase&&/^(idle|walk|turn_)/.test(n))n='stand';super.act(n,...a)}
 place(){super.place();const r=this.body.root;if(this.m.up){r.position.y+=this.m.up;r.updateMatrixWorld(true)}}

 /* ---- whom a blow can meet: on the sledge nobody reaches him, but the eight; the rope between two of them as well ---- */
 targets(){const m=this.m,L=m.phase?super.targets():[];for(const q of m.eight)if(q.lives)L.push({id:q.id,light:true,x:q.x,y:q.y,z:q.z,r:.40,h:1.75,hp:q.hp,max:FOREMAN.eight.hp,open:q.mode==='down'||q.act==='reel'||/_rest$/.test(q.act),hurt:b=>this.strikes_(q,b),burn:d=>m.struck_(q,d),parried:()=>{},thrown:()=>{}});
  const P=m.P;if(P&&P.st!=='run'&&!P.a.iced&&!P.b.iced){const p=this.pos,o=this.body.pair.near(p.x,p.z);L.push({id:'rope',light:true,x:o.x,y:o.y-.25,z:o.z,r:.20,h:.5,hp:1,max:1,open:false,hurt:()=>m.cuts(true),burn:()=>m.cuts(true),parried(){},thrown(){}})}return L}
 strikes_(q,b){const was=q.lives,w=b.way||[0,1];this.spot=null;if(was&&b.p)this.cut(V(b.p[0],q.y+1.15,b.p[2]),w,b.crit);this.m.struck_(q,b.dmg,w[0],w[1]);/* Fate leaves nothing of a man, and the ice takes him with it */if(!q.lives&&(b.fate==='executed'||q.iced))this.body.men[q.i].hide()}
 // a boss's own part: the ice, which takes each of them by himself
 q_(id){return this.m.eight.find(q=>q.id===id)}
 ices(id){const q=this.q_(id);if(!q)return super.ices(id);q.iced=true;if(q.mode==='run'||q.mode==='wind'||q.mode==='pair')this.m.leaves(q);q.strip=null}
 melts(id){const q=this.q_(id);if(!q)return super.melts(id);q.iced=false}
 thaws(id){const q=this.q_(id);if(!q)return super.thaws(id);q.iced=false;if(q.lives&&this.m.phase){if(!(this.m.P&&(this.m.P.a===q||this.m.P.b===q)))q.mode='free';q.cool=Math.max(q.cool||0,.8);this.m.does(q,'ready')}}
 lives(id){const q=this.q_(id);return q?q.lives:id!=='rope'&&!this.f.dead}
 kin(id){return[id??'enemy']}
 frame(id){const q=this.q_(id);return q?this.body.men[q.i].b:this.body}

 /* ---- one moment ---- */
 step(dt){const m=this.m;if(this.iced){/* the others go on */m.crew(dt,m.H.hero())}super.step(dt);if(this.iced){this.body.still(dt);this.signs()}this.raw=dt;this.grinds(dt)}
 // nobody walks through the sledge, and the eight do not step aside
 apart(){const F=this.F,p=this.pos,m=this.m,f=this.f,r=F.rule.R0;if(F.fallen||F.state==='held'||Math.abs(p.y-f.y)>1.6)return super.apart();const was={x:p.x,z:p.z},b=m.beside(p.x,p.z,r);if(b){const l=hyp(...b),k=Math.min(1,.34/l);p.x+=b[0]*k;p.z+=b[1]*k}
  if(F.state!=='dodge'&&!(f.state==='strike'&&f.move==='run'))for(const q of m.eight){if(!q.lives||q.mode==='run')continue;const x=p.x-q.x,z=p.z-q.z,d=hyp(x,z)||.01,o=Math.min(.34+r-d,.10);if(o>0){p.x+=x/d*o;p.z+=z/d*o}}if(p.x!==was.x||p.z!==was.z)this.arena.keep(p,r,was);super.apart()}
 // every blow shows its ground: his own, the strip of the two with the rope, and of one with his shoulder. Two at a time have room (roam-marks.js), his first
 signs(){const m=this.m,f=this.f,S=f.state,q=m.hit,L=[],at=(x,z)=>this.arena.y(x,z)??f.y,wide={face:0,a:-Math.PI,b:Math.PI,r:0};if(!this.iced&&q&&(S==='wind'||S==='strike')&&q.kind){const y=at(q.x,q.z);L.push([m,q.kind==='lane'?{x:q.x,y,z:q.z,face:q.face,half:q.half,r:q.r,R:q.R,p:q.p}:q.kind==='sector'?{x:q.x,y,z:q.z,face:q.face,a:q.a,b:q.b,r:q.r,R:q.R,lead:q.lead,p:q.p}:{x:q.x,y,z:q.z,...wide,R:q.R,spot:true,p:q.p,ring:m.A?.ring?.R}])}
  const v=!L.length&&m.rings.at(-1);if(v)L.push([m,{x:v.x,y:at(v.x,v.z),z:v.z,...wide,R:v.r,spot:true,p:1,ring:v.R,out:v.at}]);const P=m.P;if(P?.strip)L.push([P,{...P.strip,y:at(P.strip.x,P.strip.z)}]);for(const o of m.eight)if(o.lives&&!o.iced&&o.strip&&L.length<2)L.push([o,{...o.strip,y:at(o.strip.x,o.strip.z)}]);give(this.fx,'foreman',L.slice(0,2),this.raw||.016)}
 // the beams over the chips: two furrows, chips before the runners, the grinding
 grinds(dt){const D=this.m.D,g=this.fx?.g,v=D.drag;if(!g||!(dt>0))return;if(v>.15){const s=Math.sin(D.yaw),c=Math.cos(D.yaw),turns=this.f.move==='round';if(turns)floor?.lifts();else floor?.tracks(D.x,D.z,D.yaw,cl(.55+v/8));
   for(const k of[1,-1]){if(R()<dt*(3+v*3.2)){/* low, and gone behind it */const w=turns?pn()*2.4:2.3-R()*4,u=k*(turns?1.3:1),x=D.x+s*w+c*u,z=D.z+c*w-s*u,y=this.arena.y(x,z)??this.f.y;g.puff(x,y+.08,z,c*k*.9+pn()*.3-s*v*.1,.25+R()*.35,-s*k*.9+pn()*.3-c*v*.1,.55+R()*.45,.12+R()*.06+v*.02,.34,.3)}if(R()<dt*v*7){const x=D.x+s*(turns?pn()*2.4:2.5)+c*k,z=D.z+c*(turns?pn()*2.4:2.5)-s*k,y=this.arena.y(x,z)??this.f.y;g.bit(x+pn()*.2,y+.05,z+pn()*.2,c*k*1.5+s*v*.3+pn(),.6+R()*1.8,-s*k*1.5+c*v*.3+pn(),.35+R()*.4,.006+R()*.012,2,1)}}
   if(v>3)this.tears(v,dt,turns);
   if(v>4)this.fx.cam.shake=Math.max(this.fx.cam.shake,.045*v*this.near(26));this.snd.drags?.(v,D.x,D.z,dt)}else floor?.lifts();floor?.step(dt);const l=this.body.chain;if(l.P)this.snd.chain?.(l.move,l.P[20].x,l.P[20].z,dt)}
 // run or swung it tears the floor up. The dust is the place's own (gpu/sundial.js: lit by the sun, and it covers): a shade darker than the floor, out from under both beams, left behind in the furrows. Chips fly out of it, pale ones that catch the sun and dark ones. All of it is gone within a second and a half
 tears(v,dt,turns){const D=this.m.D,g=this.fx.g,A=this.fx.world?.weather,h=cl(v/8),s=Math.sin(D.yaw),c=Math.cos(D.yaw),n=q=>{const w=q*dt*(.4+.6*h);return Math.floor(w)+(R()<w%1?1:0)},
   at=(w,u)=>{const x=D.x+s*w+c*u,z=D.z+c*w-s*u;return[x,(this.arena.y(x,z)??this.f.y),z]};if(!A?.puff||!A.grain)return;
  for(const k of[1,-1]){const e=turns?1.35:1.05;
   for(let i=n(120);i--;){const[x,y,z]=at(2.2-R()*4.8,k*(e+R()*.3)),o=k*(.8+R()*1.7),b=-R()*.9;A.puff(x,y+.10,z,c*o*1.3+s*b,.45+R()*1.3,c*b-s*o*1.3,.42+R()*.42,.95+R()*.5,.97,-1/* stone */)}
   for(let i=n(420);i--;){const[x,y,z]=at(turns?pn()*2.5:2.5-R()*3.4,k*(e+R()*.1)),o=k*(1+R()*3.2),f=(turns?.15:.35)*v*R();A.grain(x,y+.05,z,c*o+s*f,1.8+R()*3.4,c*f-s*o,.014+R()*R()*.042+(R()<.6?4:6)/* chips, pale or dark */)}
   for(let i=n(60);i--;){const[x,y,z]=at(turns?pn()*2.5:2.5-R()*2,k*e),o=k*(1+R()*3),f=.35*v*R();g.bit(x,y+.06,z,c*o+s*f,1.4+R()*3.2,c*f-s*o,.35+R()*.4,.014+R()*.016,2.4,1)}}}
 // nothing of the lane's wave of sand here: the sledge does it itself
 sand(){const X=this.fx;for(const v of this.m.rings){X.pass({x:v.x,y:this.arena.y(v.x,v.z)??this.f.y,z:v.z,r0:v.was,r:v.at,k:1});this.wall(v)}}
 // the ring of his staff is chips, as high as a knee, and gone at once
 wall(v){const g=this.fx.g,n=Math.round(v.at*7);for(let i=0;i<n;i++){const a=R()*TAU,s=Math.sin(a),c=Math.cos(a),x=v.x+s*v.at,z=v.z+c*v.at,y=this.arena.y(x,z);if(y===null)continue;if(i%4)g.bit(x,y+R()*.25,z,s*3+pn()*.6,1+R()*2.2,c*3+pn()*.6,.25+R()*.25,.007+R()*.012,2,1);else g.puff(x,y+.10+R()*.1,z,s*2.6,.3+R()*.3,c*2.6,.25+R()*.18,.12+R()*.10,.34,.3)}}
 dust(x,z,r,n){const g=this.fx.g,y=this.arena.y(x,z)??this.f.y;for(let i=0;i<n;i++){const a=i/n*TAU+pn()*.2,s=Math.sin(a),c=Math.cos(a),v=1.8+R()*3;g.puff(x+s*r*1.1,y+.06+R()*.08,z+c*r*1.1,s*v,.14+R()*.4,c*v,.5+R()*.5,.11+R()*.14,.30,.3);for(let j=0;j<3;j++)g.bit(x+s*r,y+.05,z+c*r,s*v*1.2+pn(),1+R()*3,c*v*1.2+pn(),.4+R()*.5,.006+R()*.011,2,1)}}
 chips(x,y,z,n,up=3){const g=this.fx.g;for(let i=0;i<n;i++){const a=R()*TAU,v=.6+R()*3;g.bit(x+pn()*.3,y+.05+R()*.2,z+pn()*.3,Math.sin(a)*v,1+R()*up,Math.cos(a)*v,.4+R()*.6,.007+R()*.017,2,1)}}
 hears(k,d={}){if(k==='state'&&d.s==='rest'&&d.move==='run')floor?.lifts();super.hears(k,d);const f=this.f,X=this.fx;if(!f||!X)return;const y=(x,z)=>this.arena.y(x,z)??f.y,shake=(v,r=24)=>{X.cam.shake=Math.max(X.cam.shake,v*this.near(r))},cue=(n,o)=>this.snd.cue?.(n,{x:f.x,z:f.z,k:1,...o});
  if(k==='wake'&&!this.told.foreman){this.told.foreman=1;this.hud.caption('The Foreman','One knock, and the stone moves.',4.5)}
  else if(k==='crash'){this.chips(d.x,y(d.x,d.z)+.5,d.z,70,4)}
  else if(k==='knock'){this.chips(d.x,y(d.x,d.z)+.6,d.z,110,5);this.dust(d.x,d.z,.9,18);shake(1,34);cue('knocks',{x:d.x,z:d.z})}
  else if(k==='parts'){this.chips(d.x,y(d.x,d.z)+1,d.z,40,2);cue('parts',{x:d.x,z:d.z})}
  else if(k==='land'){floor?.dent(d.x,d.z);this.chips(d.x,y(d.x,d.z),d.z,50,4)}
  else if(k==='cut')cue('cut',{x:d.x,z:d.z});else if(k==='down'){this.dust(d.x,d.z,.5,14);shake(.5);cue('down')}
  else if(k==='fell'&&d.q){this.snd.cue?.('h_knees',{x:d.q.x,z:d.q.z,k:1})}}
 heard(n,d){if(!this.f||!this.fx)return;const X=this.fx,q=d?.x!==undefined?d:this.f,cue=(n,k=1)=>this.snd.cue?.(n,{x:q.x,z:q.z,k}),shake=(v,r=22)=>{X.cam.shake=Math.max(X.cam.shake,v*this.near(r))};
  if(n.startsWith('h_')){if(n==='h_step'){if(this.near(18)>0)X.world?.trail?.press(q.x,q.z,.10,.5);cue(n,d.v??.5)}else if(n==='h_breath'){if((d.v??0)>.3)cue(n,d.v)}else{if(n==='h_stamp'&&!this.m.phase&&this.clock-(this.tight_||-9)>.5){this.tight_=this.clock;cue('tight')}if(n==='h_body_down')this.chips(q.x,q.y??this.f.y,q.z,10,1.5);cue(n==='h_shoves'?'shoves':n)}return}
  if(n==='foot_down'){if(this.m.phase)X.world?.trail?.press(q.x,q.z,.18,.6);cue('step',d.v??.5);return}
  if(n==='knock'){const o=this.body.foot||q;this.chips(o.x,o.y,o.z,16,2);X.g.puff(o.x,o.y+.06,o.z,0,.3,0,.5,.18,.34,.3);shake(.35,30);cue(n);return}
  if(n==='body_down'){this.dust(q.x,q.z,.9,22);shake(.6,26);this.snd.cue?.('fall',{x:q.x,z:q.z,k:1});return}
  if(n==='knees'){this.chips(q.x,this.f.y,q.z,22,1.5);shake(.3)}cue(n,d?.v??1)}
 crown(){const f=this.f,y=f.y+this.m.up;return{x:f.x,z:f.z,top:y+2.95,low:y+1.5,r:.7}}
 // the Hanged Man's Hand takes him by the shoulders, and only on foot
 grips(){const f=this.f;return f.dead||!this.m.phase?[]:[{id:'enemy',name:'back',x:f.x,y:f.y+1.9,z:f.z,nx:0,ny:1,nz:0,r:.4}]}
}
