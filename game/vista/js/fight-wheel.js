// The Broken Wheel: everything of the fight that is his alone. His rules and every timing are the painted game's (origin/feature/enemies-polish: game/js/broken-wheel.js): he rolls, only forward, always bending toward you; digs in, comes,
// and is thrown by his own weight. Then he lies there, and that is when you hit him. Nothing stops him, no blow makes him reel.
// New here is only what the place asks for: the edge of the stone. As long as he is whole the brink is to him what a wall is. Below half his health he no longer sees it, and goes over. Dead of a stroke he flies, and that may be over the edge too.
// Mind: rules, and what the place does about them, all through fight-fx.js with plain numbers. cast: his body (Suri's brokenwheel.js, unchanged) and the light of his hot iron. Sound: his own recordings. The interface is fight-foe.js. No shader and nothing of WebGL in here.
import * as THREE from 'three';
import {Foe} from './fight-foe.js';import {stage} from './fight-cast.js';import {FightSound} from './fight-snd.js';import {prime} from './fight-fx.js';import {createBrokenWheel,WHEEL} from './brokenwheel.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),X1=V(1,0,0),Y1=V(0,1,0);
const W=WHEEL,HOME=[-6.6,-3.3,1.03],STEP=.30/* the highest ledge he rolls over, as painted */,G=20/* the weight of a thrown body: the painted game has 38 and throws him twice as hard, which looks like a tin lid on a wheel of oak and iron as high as a room */,COOL=6/* how fast his iron goes out when he hunts on */,DEEP=15/* and how things fall into the crevasse here */;
export const look={wheel:{lamp:{full:17,range:9,color:[1,.30,.05]}}};

/* ---- his body and his lamp ---- */
export async function cast({ctx}){const w=stage.enemy=await createBrokenWheel({assets:ctx.assets});stage.real.enemy=true;stage.size=1;w.clips=Object.fromEntries(w.clips.map(n=>[n,{}]));free(w);const l=look.wheel.lamp;return[{...w.lamp,color:l.color,power:1e-3,full:l.full,range:l.range,near:.05,wide:true,shadow:true,air:true,fight:'foe'}]}
export const enter=w=>{stage.enemy.enter(w);stage.enemy.live=null;/* his lamp is turned up and down by lamps() below */prime(w,stage.enemy.root)};
// thrown {p,q}: where his hub is and how he is turned, for as long as he flies. His own code has no such state yet; it is laid over the one place where he is set down (place), all else of him goes on by itself
const free=w=>{const place=w.place.bind(w),m=new THREE.Matrix4(),n=new THREE.Quaternion(),d=V();w.place=(dt,ds)=>{const t=w.thrown;if(!t)return place(dt,ds);const r=w.root.position;w.rim.position.set(0,0,0);w.rim.rotation.set(0,0,0);w.tip.matrix.compose(d.copy(t.p).sub(r),t.q,V(1,1,1));w.tip.matrixWorldNeedsUpdate=true;w.sockets.center.position.copy(t.p).sub(r);w.lampOn.position.copy(t.p).sub(r);
 /* which way is down for his limbs */d.set(0,-1,0).applyQuaternion(n.copy(t.q).invert());w.tilt=Math.asin(cl(-d.x,-1,1));w.bank=0;w.spin=Math.atan2(d.z,-d.y)}};

export class Mind extends Foe{
 constructor(F){super(F);this.max=W.hp;this.words.dead[0]='The wheel goes over you';this.words.over=['He is broken','Press R to fight him again'];for(const k of ['idle','roll','wind','charge','fall','down','rise','die'])this.E[k]=k;this.body.ground=(x,z)=>this.arena.y(x,z);this.body.onEvent(e=>this.heard(e));this.p={x:0,z:0}}
 reset(){const [x,z,face]=HOME,b=this.body;this.F.f={x,z,cx:x,cz:z,y:this.arena.y(x,z)??0,face,hp:W.hp,state:'sleep',st:0,dead:false,r:.6,sp:0,om:0,cool:0,brush:0,snag:0,away:0,seek:0,think:0,way:0,pace:1,keep:0,wedge:0,jam:0,loose:0,at:[x,z],open:true,route:null,run:0,met:false,fury:false};b.thrown=null;this.fly=null;b.reset();b.hero=this.pos;b.root.position.set(x,this.f.y,z);b.root.rotation.set(0,face,0);this.act('idle');this.stance();this.snd.hum?.(0)}
 // where a sword finds him: over the rim while he stands, over the spokes when he lies on his back
 stance(){const f=this.f,s=this.body.stance();f.x=s.x;f.z=s.z;f.r=s.r;f.mid=s.mid}
 mid(){return this.f.mid}open(){return false/* the painted game knows no weak moment of his for the dice; the strokes themselves are the reward */}shove(){}
 low(){return Math.abs(this.pos.y-this.f.y)>=1.3||!!this.F.fallen}
 near(){const f=this.f,p=this.pos;return cl(1-Math.hypot(p.x-f.x,p.z-f.z)/20)**1.4}
 jolt(x,z,px){const l=Math.hypot(x,z)||1;this.fx.jolt(x/l,z/l,px*this.near())}
 /* ---- the ground, for something as wide as he ---- */
 // pushes a point off rock, posts and brinks. Gives back what it met: {post|fire|rock|edge}
 off(p,r,y,s0=r){const A=this.arena;let met=null;for(const s of A.sol){const dx=p.x-s[0],dz=p.z-s[1],d=Math.hypot(dx,dz)||.01,o=s[2]+s0-d;if(o>0){p.x+=dx/d*o;p.z+=dz/d*o;met={x:s[0],z:s[1],r:s[2],k:s[2]<.3?'post':(this.world.place.fires||[]).some(f=>Math.hypot(f.pos[0]-s[0],f.pos[2]-s[1])<.8)?'fire':'rock'}}}
  for(let n=0;n<12;n++){let a=0,b=0,air=0,c0=0;for(let i=0;i<16;i++){const c=Math.cos(i/16*TAU),s=Math.sin(i/16*TAU),X=p.x+c*r,Z=p.z+s*r,g=A.y(X,Z);if(g===null||Math.abs(g-y)>.9){a-=c;b-=s;c0++;if(g===null?A.air(X,Z,y)||A.top(X,Z)<y+.5&&A.air(X+c*.7,Z+s*.7,y)/* the curb, and then nothing */:g<y)air++}}const l=Math.hypot(a,b);if(!c0||l<.01)break;met??={x:p.x-a/l*r,z:p.z-b/l*r,r:0,k:air*2>c0?'edge':'rock'};p.x+=a/l*.035;p.z+=b/l*.035}return met}
 shut(x,z){return!this.arena.g[this.arena.id(x,z)]}
 // is the way free from him to there? Not asked of the last half metre at either end: close to a brink or a wall one stands on ground too narrow for his whole width, and that must be no refuge
 sees(ax,az,bx,bz){const l=Math.hypot(bx-ax,bz-az),n=Math.ceil(l/.2),A=this.arena;let was=A.y(ax,az)??this.f.y;for(let i=1;i<=n;i++){const s=i/n*l,x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n;if(s<.6||s>l-.6?A.y(x,z)===null:!A.on(x,z,.14))return false;/* nor over a ledge he cannot climb */const h=A.y(x,z);if(Math.abs(h-was)>STEP)return false;was=h}return true}
 // how far he can roll on, bending this hard, before he meets a wall. The strip he already stands in does not count: he may be leaning on it
 room(om,sp,len){const f=this.f,A=this.arena;let x=f.cx,z=f.cz,a=f.face,y=f.y,out=false;for(let s=.25;s<=len;s+=.25){a+=om/sp*.25;x+=Math.sin(a)*.25;z+=Math.cos(a)*.25;const h=A.y(x,z);if(h===null||Math.abs(h-y)>.3)return s;y=h;if(this.shut(x,z)){if(out||s>.9)return s}else out=true}return len}

 /* ---- being hit ---- */
 hurt(dmg,x,z){const f=this.f;if(f.dead)return;f.hp-=dmg;if(this.iced){if(f.hp>0){this.woke=true;this.snd.cue('hit');return}this.iced=false}this.body.flinch(x,z,1);this.snd.cue('hit');if(f.hp<=0)return this.kill(x,z);if(f.state==='sleep')this.wake();this.half()}
 afire(dmg){super.afire(dmg);if(!this.iced)this.half()}
 half(){const f=this.f;if(!f.fury&&f.hp<W.hp*.5){f.fury=this.body.fury=true;this.note('fury');this.hud.caption('The Broken Wheel','Half broken, he no longer sees the edge.',4)}}
 wake(){const f=this.f;this.go('hunt');f.cool=1.4;this.act('roll',{wake:true});if(!this.told.met){this.told.met=1;this.hud.caption('The Broken Wheel','He never stops and he always turns to you. Roll through him when he charges. His own weight will throw him down.',6.5)}}
 // the killing stroke throws him the way it was going, as it does every body in the painted game (items/impact.js, slash)
 kill(){const f=this.f,F=this.F,a=Math.atan2(f.x-this.pos.x,f.z-this.pos.z),D=F.sw.dir;let x=Math.sin(a)*.22+Math.cos(a)*D,z=Math.cos(a)*.22-Math.sin(a)*D;const l=Math.hypot(x,z);x/=l;z/=l;f.dead=true;f.hp=0;F.stop=.16;F.over=1e-3;this.jolt(Math.sin(f.face),Math.cos(f.face),14);this.note('kill',{x,z});
  /* more away from the hero than along the stroke, and where there is ground to break on, if there is any: a wheel that drops out of sight at once has not been seen to die */{const b=Math.atan2(Math.sin(a)*.8+Math.cos(a)*D*.6,Math.cos(a)*.8-Math.sin(a)*D*.6),A=this.arena,ok=e=>[1,2,3,4].every(d=>{const h=A.y(f.x+Math.sin(b+e)*d,f.z+Math.cos(b+e)*d);return h!==null&&Math.abs(h-f.y)<.9}),e=[0,.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6].find(ok)??0;x=Math.sin(b+e);z=Math.cos(b+e)}
  const speed=7.4,lift=4.7;this.loosen(V(x*speed,lift,z*speed),V(z,0,-x).multiplyScalar(2.7),3.2,G);this.go('die');this.showKill();if(this.hud.left<9)this.hud.left=.01}
 // from here on he is a thing that flies
 loosen(v,w,spin,g){const b=this.body,f=this.f;b.root.updateMatrixWorld(true);const p=V().setFromMatrixPosition(b.rim.matrixWorld),q=new THREE.Quaternion().setFromRotationMatrix(b.rim.matrixWorld);w.addScaledVector(X1.clone().applyQuaternion(q),spin);this.fly={p,q,v,w,g,land:0,rest:null,still:0,gone:0};b.play('die');b.weight.reset();b.fell=true;b.fellAt=-9;b.setGone(0);b.thrown=this.fly;b.root.rotation.set(0,0,0);f.r=.9;this.snd.hum(0)}

 /* ---- one moment ---- */
 step(dt,raw){if(this.iced)return this.icy(dt,raw);const f=this.f,F=this.F,p=this.pos,b=this.body,A=this.arena;f.st+=dt;if(this.fly){this.drift(dt);b.update(dt,{wind:this.world.wind});this.embers(dt);return}
  const S=f.state,k=f.fury?W.fury:1,dx=p.x-f.cx,dz=p.z-f.cz,d=Math.hypot(dx,dz),low=this.low();f.cool=Math.max(0,f.cool-dt);f.brush=Math.max(0,f.brush-dt);
  // he aims at where you will be, not at where you are
  const lead=cl(d/Math.max(6,f.sp+2),0,.7),to=Math.atan2(dx+F.vel[0]*lead,dz+F.vel[1]*lead),off=turn(to,f.face),straight=Math.abs(turn(Math.atan2(dx,dz),f.face));let om=0,want=0,push=5,grip=9;
  if(S==='sleep'){if(!low&&d<W.see)this.wake()}
  // always moving, always bending your way. Too close to turn, he runs on past and comes round again
  else if(S==='hunt'){want=W.hunt*k;const max=W.bend*k,gone=!!F.fallen;/* only a hero who lies there is let be: whoever is on another height is followed there, by the way that leads there. The painted field knows no heights */
   let o1=off;if((f.seek-=dt)<=0){f.seek=.35;f.open=gone||this.sees(f.cx,f.cz,p.x,p.z);f.route=f.open?null:A.path(f.cx,f.cz,p.x,p.z,STEP)}if(!f.open&&f.route){o1=turn(Math.atan2(f.route[0]-f.cx,f.route[1]-f.cz),f.face);f.keep=0}
   let aim=gone?.9:cl(o1*3.2,-max,max);if(!gone&&f.keep>0){f.keep-=dt;aim=cl(off*.4,-.5,.5);if(d>5.2)f.keep=0}else if(!gone&&f.open&&d<3.4&&Math.abs(off)>.9)f.keep=1;
   // what lies ahead decides how wide he may swing: he slows and turns on a coin before he ever stops
   if((f.think-=dt)<=0){f.think=.07;f.way=aim;f.pace=1;if(this.room(aim,Math.max(3,f.sp),3)<3)if(!gone&&f.open&&f.cool<=0&&d>3.2&&d<9.3&&Math.abs(off)>.35){/* far enough for a charge, and no room to swing round into line as he would in a field: he turns to you where he is */f.keep=0;f.way=cl(off*9,-5.2,5.2);f.pace=.3}else{f.keep=0;/* past you, with run-up enough, and no room here to swing round: then he brakes and turns on the spot. In the open field of the painted game there is always room */const back=!gone&&(d>4.8||!f.open)&&Math.abs(o1)>1?Math.sign(o1):0;let best=-1e9;for(const [pace,hard] of [[1,max*1.35],[.6,3.6],[.34,5.2]])for(let i=-5;i<=5;i++){const o=i/5*hard,c=this.room(o,Math.max(1.6,want*pace),3)*2-Math.abs(o-aim)*.35-(1-pace)*2.2+(back?cl(o*back/3.6)*5:0);if(c>best){best=c;f.way=o;f.pace=pace}}}}/* and should he ever get nowhere for a moment and a half, caught on something no sum has foreseen, he is lifted over it, a hand's breadth at a time, back onto open stone */if(Math.hypot(f.cx-f.at[0],f.cz-f.at[1])>.45){f.at=[f.cx,f.cz];f.jam=0}else if((f.jam+=dt)>1.5){f.jam=0;f.loose=.8;this.note('jams',{x:+f.cx.toFixed(2),z:+f.cz.toFixed(2)})}if(f.wedge>0){f.wedge-=dt;f.way=cl(o1*9,-5.2,5.2);f.pace=.3}want*=f.pace;om=f.way;
   if(!gone&&f.cool<=0&&d>3&&d<9.5&&Math.abs(off)<.4&&!(F.safe>.4&&F.state==='hurt')&&this.sees(f.cx,f.cz,p.x,p.z)){this.go('wind');this.act('wind');f.hitYou=f.past=false;f.met=false}}
  // he digs in: the rim starts to glow, the line he will take swings with you
  else if(S==='wind'){const q=cl(f.st*k/W.wind);want=2.6;push=9;om=cl(off*9,-4.2,4.2);this.dig(dt,q,Math.min(9,d+2.2));if(q>=1){this.go('charge');f.sp=Math.max(f.sp,5);this.act('charge');this.jolt(Math.sin(f.face),Math.cos(f.face),6);this.showStart()}}
  // and he comes, still bending toward you until he is past. A roll throws him off for as long as it lasts: too early and he has you again
  else if(S==='charge'){want=W.rush*k;push=30;grip=14;if(!f.past&&straight>1.35){f.past=true;f.pastAt=f.st}if(!f.past&&!F.fallen&&F.state!=='dodge')om=cl(off*8,-W.home*k,W.home*k);if(f.past&&f.st-f.pastAt>.20||f.st>W.longest)this.topple()}
  else if(S==='fall'){want=0;push=0;f.sp*=Math.exp(-dt*(b.fell?7:2.4));om=f.om0*Math.exp(-f.st*2);if(f.st>=f.len){this.go('down');f.len=this.act('down',{length:W.down/(f.fury?W.furyDown:1)})}}
  // on his back. He lies there; then he throws himself against the straps, twice, and drops
  else if(S==='down'){f.sp=0;if(f.st>f.len){const w=low?1.6:turn(to,f.face);this.go('rise');f.len=this.act('rise',{turn:Math.abs(w)<.9?w+(w<0?-1.2:1.2):w})}}
  else if(S==='rise'){f.sp=0;if(f.st>=f.len){this.go('hunt');this.act('roll');f.om=0;f.keep=0;f.cool=f.fury?.5:1.1}}

  /* rolling: only ever forward */
  if(want>f.sp)f.sp=Math.min(want,f.sp+push*dt);else if(push)f.sp=Math.max(want,f.sp-7*dt);f.om+=(om-f.om)*Math.min(1,dt*grip);if(S!=='rise')f.face+=f.om*dt;
  if(f.loose>0&&f.state==='hunt'){f.loose-=dt;const q=f.open?[p.x,p.z]:f.route||A.path(f.cx,f.cz,p.x,p.z),x=q?q[0]-f.cx:0,z=q?q[1]-f.cz:0,l=Math.hypot(x,z);if(l>.05){const h=Math.min(l,1.8*dt),y=A.y(f.cx+x/l*h,f.cz+z/l*h);f.cx+=x/l*h;f.cz+=z/l*h;f.face+=cl(turn(Math.atan2(x,z),f.face),-5*dt,5*dt);if(y!==null)f.y+=(y-f.y)*Math.min(1,dt*14)}}
  else if(f.sp>.02&&f.state!=='sleep'){const n=Math.ceil(f.sp*dt/.12)||1,h=f.sp*dt/n;let lost=0,met=null;for(let i=0;i<n;i++){const s=Math.sin(f.face),c=Math.cos(f.face),q={x:f.cx+s*h,z:f.cz+c*h};
    // half broken he does not see the brink
    if(f.fury&&(f.state==='charge'||f.state==='fall'&&!b.fell&&f.sp>3)&&A.y(q.x+s*.45,q.z+c*.45)===null&&[0,.3,-.3].some(a=>A.brink(q.x,q.z,Math.sin(f.face+a),Math.cos(f.face+a),f.y,1.7)!==null)&&A.on(q.x,q.z,.14))return this.leave();
    const ax=q.x,az=q.z,hit=this.off(q,.26,f.y,.34),y=A.y(q.x,q.z);if(hit)met=hit;if(y===null||Math.abs(y-(A.y(f.cx,f.cz)??f.y))>.3){lost+=h;met??={x:ax+s*.5,z:az+c*.5,r:0,k:'rock'};continue}lost+=Math.hypot(q.x-ax,q.z-az);f.cx=q.x;f.cz=q.z;this.touch(low)}
   f.run+=f.sp*dt;if(lost>.5*f.sp*dt){if(f.state==='charge'){this.strikes(met,f.sp);f.sp*=.25;this.topple()}else{f.sp=Math.max(1.4,f.sp*Math.exp(-dt*9));if(f.state==='hunt')f.wedge=.45}}}
  // lying, or on the way down, all of him has to find room
  if(b.tilt>.3&&f.state!=='rise'){const s=b.stance(),q={x:s.x,z:s.z};this.off(q,.95,f.y);const e=Math.min(1,dt*9);f.cx+=(q.x-s.x)*e;f.cz+=(q.z-s.z)*e}
  if(f.state==='rise'){b.update(dt,{wind:this.world.wind});f.cx=b.root.position.x;f.cz=b.root.position.z;f.y=b.root.position.y;f.face=b.root.rotation.y}
  else{f.y+=((A.y(f.cx,f.cz)??f.y)-f.y)*Math.min(1,dt*14);b.root.position.set(f.cx,f.y,f.cz);b.root.rotation.set(0,f.face,0);b.update(dt,{wind:this.world.wind})}
  this.stance();this.embers(dt);this.snd.hum(b.fell?0:f.sp,[f.x,f.z])}
 // white-hot iron is orange here, not pink: his own colour with less blue in it
 embers(dt){if(this.fly&&!this.fly.still)this.body.ember=Math.max(this.body.ember,.9);/* the blow has blown it to a blaze: he is to be seen for as long as he flies */else if(!this.fly&&this.body.fell&&this.f.state!=='rise')this.body.ember=Math.max(this.body.ember,.46);/* and as long as he lies there his iron does not go out: that is the opening, and on the dark bank it has to be seen from afar */const b=this.body,S=this.f.state;/* while he only hunts his iron is cold and dull, whatever it was before: red iron means one thing, he is about to come */if(S==='hunt'){b.heat=Math.min(b.heat,.03);b.ember=Math.min(b.ember,.6)*Math.exp(-dt*COOL)}const hot=S==='wind'?1.55:1;for(const n of ['cleat','tyre'])for(const m of this.body.skins[n]||[]){const u=m.uniforms?.uEmit?.value;if(u){u.x*=hot;u.y*=.78*hot;u.z*=.18*hot}else if(m.emissive){m.emissive.r*=hot;m.emissive.g*=.78*hot;m.emissive.b*=.18*hot}}}
 // whatever the rim meets goes under it
 touch(low){const f=this.f,F=this.F,p=this.pos,s=Math.sin(f.face),c=Math.cos(f.face),rush=f.state==='charge';if(f.sp<2||this.body.fell||low||(rush?f.hitYou:f.brush>0))return;const X=p.x-f.cx,Z=p.z-f.cz,u=X*c-Z*s,w=X*s+Z*c,r=.34;if(!(Math.abs(u)<.34+r&&w<.95+r&&w>-.6))return;if(F.state==='dodge'&&F.st<F.rule.ROLL.safe){if(rush&&!f.met){f.met=true;this.note('through')}return}
  const e=u<0?-1:1,a=rush?1:.5,x=s*a+c*e*.8,z=c*a-s*e*.8,l=Math.hypot(x,z);if(!F.wound(x/l,z/l,{big:rush?1.6:.9,dmg:rush?W.dmg:W.brush,again:f.touched,as:rush?'flung':''}))return;if(rush)f.hitYou=true;f.brush=1.3;f.touched=true;this.body.jar=1;this.body.meets(s-c*e*.5,c+s*e*.5,rush?1.25:.55);if(rush)this.showMet(p,s,c);this.snd.cue('thud',{g:rush?1:.6});this.note('hit',{rush,hp:F.hp})}
 // he cannot hold it: the rim slides out and he goes over on his back
 topple(){const f=this.f;f.om0=cl(f.om+(R()-.5),-2.4,2.4)*1.3;this.go('fall');f.len=this.act('fall')}
 // the hero turned him aside: out of a charge he goes over, only brushing past it throws him back and takes his way from him
 parried(sec){void sec;const f=this.f;this.body.play('stagger');this.snd.cue('crash',{g:.6});f.brush=1.3;if(f.state==='charge'){f.hitYou=true;f.sp*=.3;this.topple()}else f.sp*=.25}
 // over the brink, with all the way he has on
 leave(){const f=this.f,b=this.body,s=Math.sin(f.face),c=Math.cos(f.face),v=Math.min(f.sp,9.5);f.dead=true;f.hp=0;this.F.over=1e-3;this.note('kill',{by:'crevasse'});b.root.position.set(f.cx,f.y,f.cz);this.loosen(V(s*v,2.2,c*v),V(c*f.sp/1.4*.7,.5*pn(),-s*f.sp/1.4*.7),1.5*pn(),DEEP);this.go('plunge');this.snd.cue('strain',{g:1,pick:0});this.fx.over({x:f.cx,y:f.y,z:f.cz},[s*9,c*9],true);this.wake2(f.cx,f.cz,.8,7);this.jolt(s,c,12)}


 /* ---- frozen (fight-foe.js): he comes to rest at once, and has to dig in anew. Whoever leans against him then is not run down for it. Lying or falling he goes on where he was ---- */
 ices(id){super.ices(id);const f=this.f;f.sp=f.om=0;this.snd.hum?.(0)}
 thaws(id){super.thaws(id);const f=this.f;if(f.state==='wind'||f.state==='charge'||f.state==='hunt'){if(f.state!=='hunt'){this.go('hunt');this.act('roll')}f.cool=Math.max(f.cool,1.1);f.brush=1.3;f.keep=0}else if(f.state==='sleep'&&this.woke)this.wake();this.half()}

 /* ---- thrown ---- */
 // how high his middle has to be so that no part of him is in the ground. n: his axle
 prop(n){return 1.40*Math.sqrt(Math.max(0,1-n.y*n.y))+(n.y>0?.34:.52)*Math.abs(n.y)}
 // what is under a point, brink or no brink; null: nothing to be seen
 floor(x,z){const y=this.arena.y(x,z);if(y!==null)return y;const t=this.arena.top(x,z);return t<-90?null:t}
 // rock beside him, posts, the fire: gives him back the way he came
 wall(o,y){const F=this.fly,p=F.p;let a=0,b=0;for(let i=0;i<12;i++){const c=Math.cos(i/12*TAU),s=Math.sin(i/12*TAU),t=this.floor(p.x+c*.9,p.z+s*.9);if(t!==null&&t>p.y+.35&&t>y+.6){a-=c;b-=s}}if(p.y<y+1.7)for(const s of this.arena.sol){const dx=p.x-s[0],dz=p.z-s[1],d=Math.hypot(dx,dz)||.01;if(d<s[2]+.75){a+=dx/d*2;b+=dz/d*2}}const l=Math.hypot(a,b);if(l<.5)return;a/=l;b/=l;const into=-(a*F.v.x+b*F.v.z);p.x+=a*.05;p.z+=b*.05;if(into<=0)return;if(into>6)this.bang(into,false,o);F.v.x+=1.5*into*a;F.v.z+=1.5*into*b;F.w.multiplyScalar(-.6)}
 drift(dt){const f=this.f,F=this.fly,b=this.body,n=V(),q=new THREE.Quaternion();if(F.still||F.gone){F.still+=dt;const t=F.still-2.2;if(t>0){f.gone=cl(t/1.5);b.setGone(f.gone);if(f.gone<1)this.showAsh(dt)}}
  else if(F.rest)this.ring(dt);
  else for(let i=0,N=Math.max(1,Math.ceil(dt*Math.max(120,F.v.length()/.1))),h=dt/N;i<N;i++){F.p.x+=F.v.x*h;F.p.z+=F.v.z*h;const y=this.floor(F.p.x,F.p.z);this.wall(F.p,y??-99);if(F.g===G&&F.v.y<2&&this.arena.air(F.p.x,F.p.z,f.y))F.g=DEEP;/* out over the crevasse he falls as things fall here */F.v.y-=F.g*h;if(F.g===DEEP){F.v.y=Math.max(F.v.y,-9.5);F.v.x*=1-2.4*h;F.v.z*=1-2.4*h/* the storm in the gap takes his way from him: he goes down, not across, and stays in the picture */}F.p.y+=F.v.y*h;const w=F.w.length();if(w>.01)F.q.premultiply(q.setFromAxisAngle(n.copy(F.w).divideScalar(w),w*h));if(y===null){if(F.p.y<-34){F.gone=1;F.still=9;f.gone=1;b.setGone(1);this.note('gone');break}continue}
   if(F.p.y<f.y-3&&!f.under){f.under=true;this.note('falls')}n.copy(X1).applyQuaternion(F.q);const fl=y+this.prop(n);if(F.p.y>fl)continue;if(F.v.y>0){F.p.y+=(fl-F.p.y)*Math.min(1,h*60);continue}F.p.y=fl;const hard=-F.v.y;F.land++;this.bang(hard,F.land===1);if(F.land===1&&F.g===G)this.springs();
   if(hard>5&&F.land<4){F.v.y=hard*.36;F.v.x*=.62;F.v.z*=.62;F.w.multiplyScalar(.45).addScaledVector(V(F.v.z,0,-F.v.x),.55)}
   else{/* from here on he only rings himself flat. Which face is up is whichever is nearer */const up=n.y>=0?1:-1,th=Math.acos(cl(Math.abs(n.y))),az=Math.atan2(n.x*up,n.z*up);F.rest={th:Math.max(.02,th),az,up,dir:F.w.y<0?-1:1,knock:0,base:F.q.clone().premultiply(this.tip(th,az).invert())};F.v.y=0;break}}
  f.x=f.cx=F.p.x;f.z=f.cz=F.p.z;const y=this.floor(F.p.x,F.p.z);b.root.position.set(F.p.x,y===null||F.p.y<y-1?F.p.y-1.4:y,F.p.z);if(F.p.y-F.v.y*dt>-2.4)this.sparkle(dt);if(F.hoop)this.hoop(dt)}
 // he breaks where he comes down: the shrunk iron springs off the oak, jumps, and rings itself quiet round and over what is left of him. Only on ground that carries most of it
 springs(){const F=this.fly,p=F.p,l=Math.hypot(F.v.x,F.v.z)||1,dir=F.w.y<0?1:-1,y=this.floor(p.x,p.z);if(y===null)return;let n=0,sx=F.v.x/l,sz=F.v.z/l;for(let i=0;i<12;i++){const a=i/12*TAU,s=Math.sin(a),c=Math.cos(a),h=this.arena.y(p.x+s*1.5,p.z+c*1.5);if(h!==null&&Math.abs(h-y)<.35){n++;sx+=s*.5;sz+=c*.5}}if(n<7)return;const az=Math.atan2(sx,sz);F.hoop={t:0,q:F.q.clone(),p:p.clone(),az,dir,knock:0};this.showSprung(p.x,y,p.z)}
 hoop(dt){const F=this.fly,H=F.hoop,b=this.body;H.t+=dt;const t=H.t,k=Math.exp(-2.1*t),off=.46*(1-Math.exp(-3.4*t)),th=.135+.62*k*ss(0,.12,t),az=H.az-H.dir*5.4*Math.exp(-1.9*t),x=F.p.x+Math.sin(H.az)*off,z=F.p.z+Math.cos(H.az)*off,y=this.floor(F.p.x,F.p.z)??F.p.y,q=this.tip(th,az).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),Math.PI/2)).multiply(new THREE.Quaternion().setFromAxisAngle(X1,H.dir*2.2*k)),e=ss(0,.16,t);
  const w=V(x,y+1.39*Math.sin(th)+.13*Math.cos(th)+Math.max(0,3.1*t-9*t*t),z).lerp(H.p,1-e),Q=H.q.clone().slerp(q,e),m=new THREE.Matrix4().compose(F.p,F.q,V(1,1,1)).invert().multiply(new THREE.Matrix4().compose(w,Q,V(1,1,1)));for(const o of b.loose)m.decompose(o.position,o.quaternion,V());
  if((H.knock+=10.3*k*dt)>3.1416){H.knock-=3.1416;this.snd.cue('stud',{g:cl(th*1.6,.1,.8),r:.7});const a=az,g=this.fx.g;for(let i=0;i<14;i++)g.bit(x+Math.sin(a)*1.38,y+.05,z+Math.cos(a)*1.38,Math.sin(a)*(1+R()*2)+pn(),.4+R()*2*th*3,Math.cos(a)*(1+R()*2)+pn(),.2+R()*.4,.003,1,1)}}
 tip(th,az){return new THREE.Quaternion().setFromAxisAngle(V(Math.cos(az),0,-Math.sin(az)),th)}
 // the way a dropped coin comes to rest
 ring(dt){const F=this.fly,r=F.rest,k=Math.exp(-dt*5);/* his middle is out over the edge: nothing carries him there */if(this.floor(F.p.x,F.p.z)===null){F.rest=null;F.hoop=null;F.g=DEEP;return}F.v.x*=k;F.v.z*=k;const p={x:F.p.x+F.v.x*dt,z:F.p.z+F.v.z*dt},y0=this.floor(p.x,p.z)??F.p.y;if(this.arena.y(p.x,p.z)!==null)this.off(p,.9,y0);F.p.x=p.x;F.p.z=p.z;const y=this.floor(p.x,p.z)??y0;r.th*=Math.exp(-dt*(r.th>.5?4.2:2.6));const s=Math.min(19,4.6/Math.sqrt(r.th));r.az+=r.dir*s*dt;if((r.knock+=s*dt)>3.1416){r.knock-=3.1416;if(r.th>.03){this.snd.cue('stud',{g:cl(r.th*3.2,.12,1),r:.8});this.jolt(pn(),pn(),r.th*5)}}
  F.q.copy(this.tip(r.th,r.az)).multiply(r.base);F.p.y=y+(r.up>0?.34:.52)*Math.cos(r.th)+1.40*Math.sin(r.th);if(r.th<.012){F.p.y-=.017;F.still=.001;this.note('rests')}}
 bang(v,first){const p=this.fly.p,k=this.near();if(first)this.snd.cue('crash',{g:1.1,w:.16,far:16});else this.snd.cue('thud',{g:cl(v/11,.3,1.1)});this.jolt(pn(),1,Math.min(14,v));this.note('bang',{v:+v.toFixed(1),y:+p.y.toFixed(1)});this.showLand(p.x,p.y-1,p.z,first?1:v>7?.6:.3);this.fx.cam.shake=Math.max(this.fx.cam.shake,cl(v/14)*k)}

 /* ---- what he tells of himself: sounds, tracks, blows ---- */
 heard(e){const f=this.f;if(!f)return;if(e.cue&&!(this.fly))this.snd.cue(e.cue,e.cue==='crash'?{g:e.g,w:.16,far:14}:e.cue==='stud'?{g:e.g,r:e.r,w:.05,vary:.05}:{g:e.g,pick:e.pick});
  if(e.name==='cleat'&&e.speed>.6)this.cleat(e);else if(e.name==='crashes'){this.jolt(Math.sin(f.face),Math.cos(f.face),12);this.showCrash()}else if(e.name==='heave_lands'){this.jolt(0,1,3+(e.strength-.5)*7);this.showHeave(e.strength)}else if(e.name==='stands'){this.jolt(Math.cos(f.face),-Math.sin(f.face),5);this.showLand(f.cx,f.y,f.cz,.3)}else if(e.name==='chain')this.snd.cue('stud',{g:.18*e.strength,r:1.5,w:.05});else if(e.name==='jolts')this.showJolt(e.strength);else if(e.name==='slaps'){const s=this.body.stance();this.showLand(s.x,f.y,s.z,.10+.22*e.strength)}}
 // a cloud of loose snow: many small thin ones that are gone within the second. Few big thick ones stand before him like balls of wool
 snow(x,y,z,vx,vy,vz,k=1){this.fx.g.puff(x,y,z,vx,vy,vz,.30+R()*.42,.09+R()*.15*k,.10+.05*k)}
 // he comes down from a stone he ran over: the ground feels it, and snow flies from under the rim
 showJolt(k){const f=this.f,s=Math.sin(f.face),c=Math.cos(f.face);this.jolt(0,1,2+4*k);for(let i=0;i<10+16*k;i++){const e=R()<.5?-1:1;this.fx.g.bit(f.cx+pn()*.15,f.y+.04,f.cz+pn()*.15,c*e*(1+R()*2.4)-s*R(),.6+R()*2*k,-s*e*(1+R()*2.4)-c*R(),.35+R()*.4,.004+R()*.003,i%4?0:1,1.1)}for(let i=0;i<6*k;i++)this.snow(f.cx,f.y+.06,f.cz,pn()*1.6,.3+R()*.5,pn()*1.6)}
 // the rim has met the hero
 showMet(p,s,c){const g=this.fx.g,f=this.f;for(let i=0;i<46;i++){const e=pn();g.bit(f.cx+s*.9+c*e*.2,f.y+.1+R()*.8,f.cz+c*.9-s*e*.2,s*(2+R()*5)+c*e*4,.6+R()*3.2,c*(2+R()*5)-s*e*4,.3+R()*.6,.004+R()*.004,i%3?0:1,1.1)}for(let i=0;i<14;i++){const e=pn();this.snow(p.x,f.y+.12+R()*.4,p.z,s*(1+R()*3)+c*e*2.4,.4+R(),c*(1+R()*3)-s*e*2.4)}this.wake2(p.x,p.z,.5,5)}
 // iron springs off oak: splinters stand up in a crown, the iron spits
 showSprung(x,y,z){const g=this.fx.g;for(let i=0;i<120;i++){const a=R()*TAU,v=.8+R()*3.6;g.bit(x+Math.sin(a)*1.15,y+.15+R()*.2,z+Math.cos(a)*1.15,Math.sin(a)*v,1.4+R()*3.8,Math.cos(a)*v,.6+R()*.8,i%3?.010+R()*.014:.0035,i%3?2:1,1.2)}}

 /* ---- the picture ---- */
 attach(X){this.lb=X.world.lamps.find(l=>l.fight==='foe');for(const m of this.body.meshes)if(!/chain/.test(m.name))m.userData.lamp=this.lb.i/* his light burns in the iron itself and is not shut in by it */;this.acc={grit:0,snow:0,tell:0,wind:0,steam:0,ash:0,ruts:0}}
 clear(){for(const k in this.acc)this.acc[k]=0}
 // a cleat bites: the mark it leaves, and what it strikes from the stone
 cleat(e){const T=this.world.trail,s=Math.sin(e.yaw),c=Math.cos(e.yaw),v=e.strength,rush=['wind','charge','fall'].includes(this.f.state);for(const u of [-.08,.08])T?.press(e.x+c*u,e.z-s*u,.13+.05*v,.55+.45*v);if(rush){const y=this.fx.y(e.x,e.z,this.f.y);for(let i=0;i<7;i++)this.fx.g.bit(e.x+c*(i&1?.09:-.09)+pn()*.05+s*pn()*.2,y+.02,e.z-s*(i&1?.09:-.09)+pn()*.05+c*pn()*.2,0,0,0,1.2+R()*2.6,.012+R()*.014,3,.26)/* the heat stays in the rut */}}
 // painted: so many a second from under the rim, backward and up
 grit(dt,n,k=1){const f=this.f,g=this.fx.g,a=this.acc,s=Math.sin(f.face),c=Math.cos(f.face);a.grit+=n*dt;for(;a.grit>1;a.grit--){const u=pn(),b=-3-R()*5.5,l=R();g.bit(f.cx-s*.25+c*.12*u,f.y+.05+R()*.08,f.cz-c*.25-s*.12*u,(s*b+c*u*1.7)*k,(.6+l*l*5)*k,(c*b-s*u*1.7)*k,.25+R()*R()*.85,.0026+R()*.0026,1,1.25)}}
 // the snow before him: thrown to both sides like water from a bow
 plough(dt,k){const f=this.f,g=this.fx.g,a=this.acc,s=Math.sin(f.face),c=Math.cos(f.face),v=f.sp/W.rush;a.snow+=dt*k;for(;a.snow>1;a.snow--){const e=R()<.5?-1:1,q=R(),o=.6*(R()-.2),x=f.cx+s*o+c*e*.16,z=f.cz+c*o-s*e*.16,up=(.8+R()*2.6)*v,w=e*(1.6+R()*3.4)*v,b=(R()*3-.6)*v;if(q<.80)g.bit(x,f.y+.06,z,s*b+c*w,up,c*b-s*w,.45+R()*.6,.0036+R()*.004,0,1.1);else this.snow(x,f.y+.08,z,s*b*.8+c*w*.62,.2+up*.32,c*b*.8-s*w*.62,.7+v)}}
 // digging in: he grinds on the spot, the iron takes fire, and before him the loose snow jumps along the way he will come
 dig(dt,q,L){const f=this.f,g=this.fx.g,a=this.acc,s=Math.sin(f.face),c=Math.cos(f.face);this.grit(dt,170+620*q*q,.8+.45*q);this.plough(dt,130+240*q);for(let i=0;i<2;i++)if(R()<dt*(16+44*q)){const u=pn();this.snow(f.cx-s*.6+c*u*.2,f.y+.10,f.cz-c*.6-s*u*.2,-s*(1.8+R()*4)+c*u,.5+R()*1.5,-c*(1.8+R()*4)-s*u,1.2)}a.tell+=dt*(180+620*q);for(;a.tell>1;a.tell--){const r=.8+R()*L*Math.min(1,.25+q*1.1),u=pn()*.42,x=f.cx+s*r+c*u,z=f.cz+c*r-s*u,y=this.fx.y(x,z);if(y===null)continue;g.bit(x,y+.02,z,pn()*.35,.9+2.4*q*R(),pn()*.35,.26+R()*.3,.0052,0,1.7)}this.fx.cam.shake=Math.max(this.fx.cam.shake,.30*q*this.near())}
 showStart(){const f=this.f,s=Math.sin(f.face),c=Math.cos(f.face),g=this.fx.g;for(let i=0;i<40;i++){const u=pn();this.snow(f.cx-s*.5+c*u*.4,f.y+.08,f.cz-c*.5-s*u*.4,-s*(2+R()*5.5)+c*u*2,.3+R()*1.3,-c*(2+R()*5.5)-s*u*2,1.2)}for(let i=0;i<160;i++){const u=pn(),v=3+R()*7,j=R()*.07;g.bit(f.cx-s*(.4+v*j)+c*u*3*j,f.y+.08+j*2,f.cz-c*(.4+v*j)-s*u*3*j,-s*v+c*u*3,.5+R()*4,-c*v-s*u*3,.3+R()*.8,.003+R()*.002,1,1.3)}this.wake2(f.cx,f.cz,.45,6)}
 // the air he drags with him: chains, ribbons, lanterns, flames near him feel it
 wake2(x,z,k,R0){this.fx.booms.push({x,y:this.f.y,z,r:.2,k,R:R0})}
 // he has run into something in the middle of the rush
 strikes(m,v){const f=this.f,s=Math.sin(f.face),c=Math.cos(f.face),x=f.cx+s*1.25,z=f.cz+c*1.25,k=v/W.rush;m??={k:'rock',x,z};this.jolt(-s,-c,12);this.body.impact(x,z,cl(.6+.5*k));this.note('impact',{by:m.k,v:+v.toFixed(1)});this.showImpact(m,x,z,s,c,k)}
 showImpact(m,x,z,s,c,k){const g=this.fx.g,y=this.f.y,X=this.fx;X.cam.shake=Math.max(X.cam.shake,1.15*this.near());X.cam.fv-=14*this.near();X.spark=1.6;stage.hitAt.position.set(x-s*.4,y+1.1,z-c*.4);
  if(m.k==='edge'){/* the cleats bite into the lip: snow and splinters of stone go down into the dark */for(let i=0;i<46;i++){const u=pn();this.snow(x+c*u,y+.05,z-s*u,s*(1+R()*4)+pn()*.8,.4+R()*1.3,c*(1+R()*4)+pn()*.8,1.4)}for(let i=0;i<150;i++){const u=pn()*.6,v=2+R()*6;g.bit(x-s*.4,y+.04,z-c*.4,s*v+c*u*4,.4+R()*3,c*v-s*u*4,.6+R()*1.2,.004+R()*.003,i%3?0:1,1.2)}}
  else{for(let i=0;i<170;i++){const a=R()*TAU,v=1.5+R()*R()*9;const A=-s*v*.6+Math.sin(a)*v*.6,B=R()*5-.5,C=-c*v*.6+Math.cos(a)*v*.6,j=R()*.08;g.bit(x+A*j,y+.5+R()*1.0+B*j,z+C*j,A,B,C,.25+R()*R()*1.0,.0028+R()*.0026,1,1.3)}for(let i=0;i<20;i++)this.snow(x+pn()*.6,y+.1+R()*1.1,z+pn()*.6,-s*(1+R()*3.4)+pn()*3,.1+R()*.8,-c*(1+R()*3.4)+pn()*3)}
  if(m.k==='rock')/* the cliff lets go of its snow */for(let i=0;i<46;i++){const u=pn()*1.8,h=1.6+R()*2.2;g.puff(x+c*u+s*.5,y+h,z-s*u+c*.5,-s*(.5+R())+pn()*.4,-.8-R(),-c*(.5+R())+pn()*.4,.6+R()*.5,.14+R()*.18,.20);for(let j=0;j<4;j++)g.bit(x+c*u,y+h,z-s*u,-s*R()*2+pn(),-R(),-c*R()*2+pn(),.9+R()*.6,.006+R()*.006,j?0:2,1)}
  if(m.k==='post')for(let i=0;i<60;i++)g.bit(m.x+pn()*.15,y+.7+R()*.6,m.z+pn()*.15,s*R()*3+pn()*1.4,.4+R()*2,c*R()*3+pn()*1.4,.7+R()*.7,.005,i%4?0:2,1);
  if(m.k==='fire'){/* the brazier rings and spills its coals */X.dip.forEach((_,i)=>{const l=this.world.lamps[i];if(l.kind==='fire'&&Math.hypot(l.p.x-m.x,l.p.z-m.z)<1.2)X.dip[i]=.8});for(let i=0;i<260;i++){const a=R()*TAU,v=1+R()*3.6;g.bit(m.x+pn()*.35,y+1.0+R()*.4,m.z+pn()*.35,s*(1+R()*3)+Math.sin(a)*v*.7,1.5+R()*4.2,c*(1+R()*3)+Math.cos(a)*v*.7,.8+R()*1.8,.004+R()*.005,1,1.4)}for(let i=0;i<70;i++){const a=R()*TAU,r=.7+R()*1.4,q=m.x+Math.sin(a)*r,w=m.z+Math.cos(a)*r,h=this.fx.y(q,w);if(h!==null)g.bit(q,h+.03,w,0,0,0,2+R()*4,.012+R()*.016,3,.35)}}
  this.wake2(m.x,m.z,m.k==='edge'?.7:1.1,m.k==='edge'?8:11);for(let i=0;i<10;i++)this.world.trail?.press(x+pn()*.7,z+pn()*.7,.25+R()*.25,.5)}
 // his whole weight comes down flat
 showCrash(){const f=this.f,s=this.body.stance(),T=this.world.trail;this.fx.cam.shake=Math.max(this.fx.cam.shake,1.0*this.near());this.fx.cam.fv-=10*this.near();this.showLand(s.x,f.y,s.z,1);for(let i=0;i<20;i++){const a=i/20*TAU;T?.press(s.x+Math.sin(a)*1.3,s.z+Math.cos(a)*1.3,.26,.9)}for(let i=0;i<12;i++)T?.press(s.x+pn()*.8,s.z+pn()*.8,.4,.4)}
 showHeave(k){const s=this.body.stance();this.showLand(s.x,this.f.y,s.z,.28+.3*(k-.5))}
 // snow driven out from under a ring of iron as wide as he is
 showLand(x,y,z,k){const g=this.fx.g;y=this.fx.y(x,z,y);for(let i=0;i<70*k;i++){const a=R()*TAU,v=(2+R()*4.6)*(.5+.5*k);this.snow(x+Math.sin(a)*1.3,y+.06,z+Math.cos(a)*1.3,Math.sin(a)*v,.15+R()*.55*k,Math.cos(a)*v,1.2)}for(let i=0;i<290*k;i++){const a=R()*TAU,v=1.2+R()*4.4*k;g.bit(x+Math.sin(a)*1.3,y+.05,z+Math.cos(a)*1.3,Math.sin(a)*v,.8+R()*3.2*k,Math.cos(a)*v,.5+R()*.8,.0044+R()*.003,i%7?0:2,1.1)}for(let i=0;i<46*k;i++){const a=R()*TAU,v=1+R()*4;g.bit(x+Math.sin(a)*1.35,y+.05,z+Math.cos(a)*1.35,Math.sin(a)*v,R()*2.6,Math.cos(a)*v,.25+R()*.5,.0026,1,1)}this.wake2(x,z,.55*k,9)}
 // steel into wood and iron
 cut(p,o,crit,D){const f=this.f,X=this.fx,g=X.g,l=Math.hypot(...o)||1,x=o[0]/l,z=o[1]/l,low=this.body.fell;void D;if(low)p.y=f.y+.62;X.spark=crit?1.5:1;stage.hitAt.position.set(p.x+(this.pos.x-p.x)*.35,p.y+.3,p.z+(this.pos.z-p.z)*.35);
  for(let i=0;i<(crit?80:48);i++){const v=2+R()*R()*10;g.bit(p.x,p.y,p.z,x*v*.8+pn()*1.9,R()*4.2-.4,z*v*.8+pn()*1.9,.2+R()*R()*.7,.0024+R()*.0022,1,crit?1.2:.9)}for(let i=0;i<(crit?34:20);i++)g.bit(p.x+pn()*.12,p.y+pn()*.12,p.z+pn()*.12,x*(1+R()*3.4)+pn()*1.3,.6+R()*2.6,z*(1+R()*3.4)+pn()*1.3,.5+R()*.6,.007+R()*.008,2,1);for(let i=0;i<26;i++)g.bit(p.x+pn()*.4,p.y+pn()*.3,p.z+pn()*.4,x*(1+R()*2)+pn(),R()*1.5,z*(1+R()*2)+pn(),.5+R()*.6,.0045,0);
  X.cam.shake=Math.max(X.cam.shake,crit?.62:.36);X.cam.fv-=crit?16:8;this.snd.cue('oak',{w:.08,far:14,g:1,r:this.F.sw.dir>0?1:.95});if(crit)this.snd.play('crit',{at:[f.x,f.z],w:.12,far:14})}
 showKill(){const X=this.fx,p=this.fly.p;X.cam.shake=1.1;X.cam.fv-=24;X.spark=1.8;stage.hitAt.position.copy(p);for(let i=0;i<150;i++){const a=R()*TAU,v=1+R()*8;X.g.bit(p.x,p.y+pn()*.4,p.z,Math.sin(a)*v,R()*6-1,Math.cos(a)*v,.4+R()*1.1,i%3?.003:.009,i%3?1:2,1.1)}this.wake2(this.f.x,this.f.z,.8,12)}
 // what the hot iron loses on its way through the air
 sparkle(dt){const F=this.fly,g=this.fx.g,h=this.body.heat+this.body.ember*.5;if(F.rest||F.still)return;this.acc.grit+=dt*(40+160*h);for(;this.acc.grit>1;this.acc.grit--){const a=V(0,Math.sin(R()*TAU),0);a.z=Math.cos(R()*TAU);a.setLength(1.35).applyQuaternion(F.q);g.bit(F.p.x+a.x,F.p.y+a.y,F.p.z+a.z,F.v.x*.5+pn(),F.v.y*.3+pn(),F.v.z*.5+pn(),.3+R()*.7,.0028,R()<.6?1:0,1)}}
 showAsh(dt){const F=this.fly,g=this.fx.g;this.acc.ash+=dt*150;for(;this.acc.ash>1;this.acc.ash--){const a=R()*TAU,r=1.4*Math.sqrt(R());if(R()<.8)g.bit(F.p.x+Math.sin(a)*r,F.p.y+.1+R()*.3,F.p.z+Math.cos(a)*r,pn()*.4,.5+R()*1.2,pn()*.4,1+R()*1.2,.004,R()<.25?1:2,.6);else g.puff(F.p.x+Math.sin(a)*r,F.p.y+.2,F.p.z+Math.cos(a)*r,pn()*.2,.4,pn()*.2,1.6,.2,.24,1)}}
 show(raw,dt){if(this.iced)return;const f=this.f,b=this.body,S=f.state,g=this.fx.g,a=this.acc;if(dt>0)this.fx.mark(this.lane());if(this.fly||dt<=0)return;
  if(S==='hunt'&&f.sp>1){this.plough(dt,26*f.sp/W.hunt);if(f.fury)this.grit(dt,26,.45)}
  if(S==='charge'){this.grit(dt,330);this.plough(dt,420*f.sp/W.rush);if((a.wind-=dt)<=0){a.wind=.11;this.wake2(f.cx,f.cz,.34,3.4)}const n=this.near();this.fx.cam.shake=Math.max(this.fx.cam.shake,.55*n)}
  if(S==='fall'&&!b.fell){this.grit(dt,f.sp*26,.9);this.plough(dt,f.sp*34)}
  // lying: the hot iron hisses in the snow
  if(S==='down'||S==='fall'&&b.fell){a.steam+=dt*(8+34*b.ember);for(;a.steam>1;a.steam--){const q=R()*TAU,x=f.x+Math.sin(q)*1.36,z=f.z+Math.cos(q)*1.36;g.puff(x,this.fx.y(x,z,f.y)+.12,z,pn()*.15,.7+R()*.7,pn()*.15,.9+R()*.9,.10+R()*.14,.20*(.3+b.ember));if(R()<.7)g.bit(x,this.fx.y(x,z,f.y)+.06,z,pn()*.5,.4+R()*1.2,pn()*.5,.4+R()*.5,.0028,1,.9)}}}
 // the way he will take, on the ground: as wide as he strikes, from his rim to a little past you. It turns with him while he digs in, and burns out when he is past
 lane(){const f=this.f,S=f.state,p=this.pos;if(this.fly||f.dead||S!=='wind'&&!(S==='charge'&&!f.past))return null;const d=Math.hypot(p.x-f.cx,p.z-f.cz);return{x:f.cx,y:(f.y+p.y)/2,z:f.cz,face:f.face,half:.68,r:.9,R:Math.min(9,d+2.2),p:S==='wind'?.3+.7*cl(f.st*(f.fury?W.fury:1)/W.wind):1,go:S==='charge'?1:0,k:1.8}}
 bulk(){const f=this.f,b=this.body,low=b.fell;const s=Math.sin(f.face),c=Math.cos(f.face);return{parts:low?[{x:f.x,y:f.y,z:f.z,r:1.2,h:.9}]:[0,.95,-.95].map(u=>({x:f.x+s*u,y:f.y,z:f.z+c*u,r:.62,h:u?2:2.6})),alive:!f.dead,see:.92}}
 lamps(){const f=this.f,b=this.body,l=this.lb,X=this.fx,h=Math.max(b.heat,b.ember*(b.fell?.8:.55)),burn=b.gone>0?.5*ss(0,.1,b.gone)*(1-ss(.55,1,b.gone)):0;l.up=(Math.max(h,this.fly&&!b.gone?.62:0)*1.1*(1-b.gone))**2*(1+.10*Math.sin(X.now*31)*Math.sin(X.now*17))+burn;const on=l.up>.01&&f.y>-34;if(this.slot===undefined||l.slot>=0)this.slot=l.slot;l.slot=on?this.slot:-1;
  return[l]}
}

/* ---- his sounds: iron, stone, a rusty strap, weight. The takes, their loudness and pitch are what the painted game plays ---- */
export class Sound extends FightSound{
 constructor(ear,more={}/* what the small ones have besides: fight-pack.js */){super(ear,{dir:'wheel/',list:{bed:1,stud:6,crash:2,thud:3,strain:3,hit:3,dig:1,oak:3,...more}})}
 cue(n,o={}){const f=window.FIGHT?.f;return this.play(n,{at:f?[f.x,f.z]:null,w:.10,far:11,...o})}
 // one loop that follows his speed. Each moment only pays for the next quarter of a second, so when the game stands still it dies away by itself
 hum(v,at){const c=this.c;if(!c||!this.buf.bed0||!this.out)return;const T=c.currentTime;let u=this.bed;if(!u){const s=c.createBufferSource(),F=c.createBiquadFilter(),G0=c.createGain(),P=c.createStereoPanner(),S=c.createGain();s.buffer=this.buf.bed0;s.loop=true;F.type='lowpass';F.Q.value=.3;G0.gain.value=0;S.gain.value=.08;s.connect(F);F.connect(G0);G0.connect(P);P.connect(this.out);P.connect(S);S.connect(this.send);s.start(T,R()*6);u=this.bed={s,F,G:G0,P}}
  const dx=at?at[0]-this.x:0,dz=at?at[1]-this.z:0;u.P.pan.setTargetAtTime(cl((dx*this.rx+dz*this.rz)/11,-.6,.6)||0,T,.08);u.G.gain.cancelScheduledValues(T);u.G.gain.setTargetAtTime(cl(v/12)**1.2/(1+(Math.hypot(dx,dz)/9)**1.8),T,.07);u.G.gain.setTargetAtTime(0,T+.25,.12);u.s.playbackRate.setTargetAtTime(.86+v*.018,T,.1);u.F.frequency.setTargetAtTime(900+v*420,T,.1)}
}
