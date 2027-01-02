// The Quarry King (id: quarryking) in the fight: his clips, what his body cannot know by itself, his marks and what he does to the floor. His rules and THE OWNER'S NUMBERS: quarryking-rules.js. How they meet the fight: fight-great.js. cast, enter, Mind, Sound: as in fight-foe.js.
import {GreatMind,castGreat,enterGreat} from './fight-great.js';import {QuarryKing,LENGTH} from './quarryking-rules.js';import {cl} from './great-rules.js';import {KingSound} from './quarryking-own-snd.js';import {stage} from './fight-cast.js';
export {KingSound as Sound};
const R=Math.random,pn=()=>R()*2-1,TAU=Math.PI*2;
export const cast=async o=>{const L=await castGreat(o,'quarryking','createQuarryking');for(const b of[...stage.enemy.rope.b,stage.enemy.slab])b.root.traverse(m=>{if(m.isMesh){m.userData.dynamic=true;m.frustumCulled=false}});return L};
let floor=null;
export const enter=w=>{enterGreat(w);/* the line the block ploughs, and the holes: the WebGPU page alone can draw them */floor=null;if(w.g&&w.lays)import('../gpu/king-ground.js').then(async m=>{floor=await new m.KingGround(w).load()})};
const K={Rules:QuarryKing,LENGTH,one:'quarryking',falls:0,
 // [clip, seconds the rules want it to last (0: as it is), loop, fade]
 clip(m){const S=m.f.state,n=m.f.move;if(S==='sleep')return['sit',0,true];if(S==='wake')return['wake',m.W.wake];if(S==='dazed')return['dazed',0,true];if(S==='stagger')return['reel',m.len];if(S==='seized')return['held',0,true];if(S==='die')return['die',0];if(S==='wind')return[n+'_wind',m.T];if(S==='strike')return[n,n==='run'?0:m.out,n==='run'];return[n+'_rest',m.len]},
 guide(m){const f=m.f,S=f.state,n=f.move,q=m.hit,turns=n==='round'||n==='short';return{phase:m.phase,bearing:turns&&q&&S==='strike'?q.face+q.lead:undefined,spot:n==='down'&&q?{x:q.x,z:q.z}:n==='down'?null:undefined,lead:n==='slab'&&S==='strike'?q?.lead:0}}};
export class Mind extends GreatMind{
 constructor(F){super(F,K);const A=this.arena;this.body.free=(x,z)=>A.on(x,z,.42);this.line=0}
 // he never heals: who goes home keeps his wounds, his torn rope and the holes. Only a new fight finds him whole
 settle(at,back){if(back&&!this.f.dead){this.keep=true}super.settle(at,back)}
 reset(){const m=this.m;if(this.keep){this.keep=false;m.keep_={hp:m.f.hp}}else{m.whole();floor?.clear()}super.reset();m.keep_=null;this.body.reset(m.phase)}
 get holes(){return this.m.holes}get floor(){return floor}
 /* two fists come down at one moment: two places, each with a mark of its own */
 signs(){const q=this.m.hit,S=this.f.state;if(!q?.parts||S!=='wind'&&S!=='strike')return super.signs();const y=this.arena.y(q.x,q.z)??this.f.y,one=p=>({x:p.x,y,z:p.z,face:0,a:-Math.PI,b:Math.PI,r:0,R:p.R,spot:true,p:q.p});this.fx.mark({...one(q.parts[0]),and:one(q.parts[1])});this.marked=true}
 step(dt){const B=this.body.rope,m=this.m;m.block={x:B.at.x,z:B.at.z,air:B.mode==='led'||B.mode==='falls'};super.step(dt);if(this.iced)return;this.drags(dt)}
 // the block over the floor: a pale line, a little dust close to the ground, the grinding
 drags(dt){const r=this.body.rope,v=r.ploughs,X=this.fx,g=X.g,b=r.at;if(v>.06){floor?.line(b.x,b.z,cl(v/2.5,.5,1));this.line+=v*dt;const y=b.y-.4;if(R()<dt*(8+v*5)){const a=R()*TAU;g.puff(b.x+Math.sin(a)*.45,y+.06,b.z+Math.cos(a)*.45,Math.sin(a)*.5,.18+R()*.25,Math.cos(a)*.5,.5+R()*.4,.08+R()*.09,.26,.3)}if(R()<dt*v*9)g.bit(b.x+pn()*.4,y+.03,b.z+pn()*.4,pn()*1.2,.5+R()*1.4,pn()*1.2,.3+R()*.3,.004+R()*.006,2,1)}else floor?.lifts();
  /* in the air it drags a thread of dust, that shows its way for a moment */if(r.mode==='led'&&r.speed>14&&R()<dt*40)g.puff(b.x,b.y-.2,b.z,pn()*.4,-.2,pn()*.4,.35+R()*.25,.10+R()*.08,.16,.3);this.snd.drags?.(v,b,r,dt);floor?.step(dt,this.holes)}
 // low and thrown outward: he himself and the block stay in the picture
 dust(x,z,r,n){const g=this.fx.g,y=this.arena.y(x,z)??this.f.y;for(let i=0;i<n;i++){const a=i/n*TAU+pn()*.2,s=Math.sin(a),c=Math.cos(a),v=2.2+R()*3.2;g.puff(x+s*r*1.1,y+.06+R()*.08,z+c*r*1.1,s*v,.12+R()*.35,c*v,.5+R()*.5,.10+R()*.13,.24,.3);for(let j=0;j<3;j++)g.bit(x+s*r,y+.05,z+c*r,s*v*1.2+pn(),1+R()*3,c*v*1.2+pn(),.4+R()*.5,.005+R()*.009,2,1)}}
 chips(x,y,z,n,up=3){const g=this.fx.g;for(let i=0;i<n;i++){const a=R()*TAU,v=.6+R()*3;g.bit(x+pn()*.3,y+.05+R()*.2,z+pn()*.3,Math.sin(a)*v,1+R()*up,Math.cos(a)*v,.4+R()*.6,.007+R()*.017,2,1)}}
 sand(){const m=this.m,f=this.f,X=this.fx;for(const v of m.rings){X.pass({x:v.x,y:this.arena.y(v.x,v.z)??f.y,z:v.z,r0:v.was,r:v.at,k:1});this.wall(v)}if(f.state==='strike'&&f.move==='run')X.cam.shake=Math.max(X.cam.shake,.3*this.near())}
 // the ring that runs out from the block is grit, as high as a knee, and gone at once
 wall(v){const g=this.fx.g,n=Math.round(v.at*7);for(let i=0;i<n;i++){const a=R()*TAU,s=Math.sin(a),c=Math.cos(a),x=v.x+s*v.at,z=v.z+c*v.at,y=this.arena.y(x,z);if(y===null)continue;if(i%4)g.bit(x,y+R()*.25,z,s*3+pn()*.6,1+R()*2,c*3+pn()*.6,.25+R()*.25,.006+R()*.010,2,1);else g.puff(x,y+.10+R()*.1,z,s*2.6,.3+R()*.3,c*2.6,.25+R()*.18,.12+R()*.10,.30,.3)}}
 hears(k,d={}){super.hears(k,d);const f=this.f,X=this.fx;if(!f||!X)return;const shake=(v,r=22)=>{X.cam.shake=Math.max(X.cam.shake,v*this.near(r))};
  if(k==='wake'&&!this.told.quarryking){this.told.quarryking=1;this.hud.caption('The Quarry King','Where the line points, the stone comes from.',4.5)}
  else if(k==='tears'){floor?.hole(d);const y=this.arena.y(d.x,d.z)??f.y;this.chips(d.x,y,d.z,60,4);this.dust(d.x,d.z,.9,14);shake(.7);this.snd.cue?.('tears',{x:d.x,z:d.z,k:1})}
  else if(k==='sticks'){this.chips(d.x,this.arena.y(d.x,d.z)??f.y,d.z,70,5);floor?.dent(d.x,d.z)}
  else if(k==='state'&&d.s==='strike'&&(d.move==='round'||d.move==='short'))shake(.25)}
 heard(n,d){if(!this.f||!this.fx)return;const X=this.fx,q=d?.x!==undefined?d:this.f,shake=(v,r=22)=>{X.cam.shake=Math.max(X.cam.shake,v*this.near(r))};
  if(n==='foot_down'){X.world?.trail?.press(q.x,q.z,d.hand?.22:.30,.7);this.snd.cue?.(d.hand?'knuckle':'step',{x:q.x,z:q.z,k:d.v});shake(.13*d.v,14);return}
  if(n==='touches'){const y=this.arena.y(q.x,q.z)??this.f.y;this.chips(q.x,y,q.z,12);this.snd.cue?.('touches',{x:q.x,z:q.z,k:d.v??.7});shake(.35);return}
  if(n==='parted'){const c=this.body.rope.A;this.chips(c.x,c.y,c.z,26,2);X.jolt(0,1,9*this.near(20))}
  if(n==='roar'){shake(.9,34);X.jolt(Math.sin(this.f.face),Math.cos(this.f.face),10*this.near(26))}
  if(n==='chest'||n==='pound'||n==='pound2')shake(.35);if(n==='slab_lands'){const y=this.arena.y(q.x,q.z)??this.f.y;this.chips(q.x,y+.2,q.z,90,4);this.dust(q.x,q.z,.5,12);shake(.6)}
  super.heard(n,d)}
}
