// What the fight does to the place, as plain numbers: rings, warnings, booms, camera, lamps, flames, footprints, every grain that is born. No shader and no renderer in here, so it is the same on every page.
//  Nothing here decides anything: fight.js calls, this works out what light, snow, sparks, wind, chains, flames and the camera do about it.
//  ring    a front of pressed air that carries bronze light, exactly where the rules have it
//  boom    the same blow going on past its deadly reach, unseen: chains, ribbons, lanterns, flames, crows and loose snow feel it
// A renderer draws it: class FX extends Show (fight-fx.js for WebGL). What it has to bring stands at the end of Show. three.js serves only to reckon with vectors.
import * as THREE from 'three';
import {Look,LOOK} from './fight-look.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,R=Math.random,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},pn=()=>R()*2-1;
export const NR=4,GOLD=[1,.50,.145];
// everything that is laid over the picture, one block of numbers. Each {value}, so that a renderer can hand it to its shaders as it is. The letters are explained in fight-fx.js (RINGS)
export const SIGNS={uRing:{value:Array.from({length:NR},()=>new THREE.Vector4(0,-90,0,0))},uRingK:{value:Array.from({length:NR},()=>new THREE.Vector4())},uTell:{value:new THREE.Vector4(0,-90,0,1)},uTellP:{value:new THREE.Vector4()},uBand:{value:new THREE.Vector4(0,-90,0,0)},uBandK:{value:new THREE.Vector4(1,2,0,0)},uMark:{value:new THREE.Vector4(0,-90,0,0)},uMarkA:{value:new THREE.Vector4()},uMarkB:{value:new THREE.Vector4()},uEye:{value:new THREE.Vector4(0,-90,0,1)},uEyeK:{value:new THREE.Vector4()},uPulse:{value:[0,1].map(()=>new THREE.Vector4(0,-90,0,0))},uPulseK:{value:new THREE.Vector2()},uSplit:{value:new THREE.Vector4(0,-90,0,0)},uStun:{value:new THREE.Vector4()},uCeil:{value:0},uGold:{value:new THREE.Vector3(...GOLD)}},U=SIGNS;
// the hero on the screen: feet u,v, shape of the picture, his distance | head u,v, width, - | how far flames (uSeeF), things (props) and the enemy (foe) before him are dissolved
export const SEE={uSeeA:{value:new THREE.Vector4(0,0,1,0)},uSeeB:{value:new THREE.Vector4(0,0,.1,0)},uSeeF:{value:0},props:{value:0},foe:{value:0}};
// the player's own choice: does the camera shake at all. Key B (fight.js), kept for the next visit; ?shake=0 or 1 in the address goes before what was kept. Everything that shakes goes through jolt() and cam (shake, fv), and all of it is laid on in camera() alone
export const SHAKE={on:(new URLSearchParams(location.search).get('shake')??localStorage.getItem('vista-shake'))!=='0',flip(){this.on=!this.on;localStorage.setItem('vista-shake',this.on?'1':'0');return this.on}};
// how softly the camera goes with the hero (1/s), and how far it may ever be behind him (metres on the ground at the distance the place begins with; .05 are 5 pixels of a picture 1080 high). deep: it falls with him into the crevasse, [so many metres right beside him, so many more while it slows down and he goes out of sight below]
export const EYE={soft:14,late:.05,deep:[6,4]};
/* ---- the way of the blade: steel seen for as long as the eye holds it ---- */
// N cross-sections of a strip from the newest to the oldest, two points each (grip, point): P where, A how old 0..1, which end 0 or 1, how strong. on: is there anything to see
export class Blade{
 constructor(){const N=this.N=64;this.P=new Float32Array(N*2*3);this.A=new Float32Array(N*2*3);this.on=false;this.h=[]}
 add(b,t,k,T){this.h.unshift({b,t,k,T});if(this.h.length>(this.life?96:40))this.h.pop()}
 step(now,life=this.life||.10){this.h=this.h.filter(q=>now-q.T<life*1.4);const H=this.h,n=H.length;if(n<3||!H.some(q=>q.k>.01)){this.on=false;return}const {P,A}=this,cr=(a,b,c,d,f,k)=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f);/* the strip has its joints where the point went far, not where it was asked often */const W=[0];for(let j=1;j<n;j++)W.push(W[j-1]+.01+Math.hypot(H[j].t[0]-H[j-1].t[0],H[j].t[1]-H[j-1].t[1],H[j].t[2]-H[j-1].t[2]));for(let i=0,g=0;i<this.N;i++){const x=i/(this.N-1)*W[n-1];while(g<n-2&&W[g+1]<x)g++;const j=g,f=Math.min(1,(x-W[j])/(W[j+1]-W[j])),q=[H[Math.max(0,j-1)],H[j],H[j+1],H[Math.min(n-1,j+2)]],T=q[1].T+(q[2].T-q[1].T)*f,K=q[1].k+(q[2].k-q[1].k)*f;for(let s=0;s<2;s++){const o=(i*2+s)*3,k=s?'t':'b';for(let e=0;e<3;e++)P[o+e]=cr(q[0][k],q[1][k],q[2][k],q[3][k],f,e);A[o]=cl((now-T)/life);A[o+1]=s;A[o+2]=K}/* iron does not stretch: between two moments far apart its point goes round, never straight across */const len=h=>Math.hypot(h.t[0]-h.b[0],h.t[1]-h.b[1],h.t[2]-h.b[2]),o=i*6,L=len(q[1])+(len(q[2])-len(q[1]))*f,l=Math.hypot(P[o+3]-P[o],P[o+4]-P[o+1],P[o+5]-P[o+2]);if(l>1e-3)for(let e=0;e<3;e++)P[o+3+e]=P[o+e]+(P[o+3+e]-P[o+e])*L/l}this.on=true}
}

// what lies on the floor of each place, and so what a fall, a roll and a front of air throw up there. A place that is not named has the snow of the shrine, or what world.own.soil makes of it
//          puffs of it: kind, how thick | grains of it: kind, how bright
const FLOOR={ossuary:{puff:[.45,.80],bit:[2.4,1]}/* bone, ground fine */,ringers:{puff:[.3,.80],bit:[2,1]}/* the dust and splinters of the loft */,choir:{puff:[0,.38],bit:[0,.45]}/* wet stone: a little spray */};
class Floor{constructor(g,q){this.g=g;this.q=q}puff(x,y,z,vx,vy,vz,T,s,a){const q=this.q.puff;this.g.puff(x,y,z,vx,vy,vz,T,s,a*q[1],q[0])}bit(x,y,z,vx,vy,vz,T,s,k=0,a=1){const q=this.q.bit;this.g.bit(x,y,z,vx,vy,vz,T,s,q[0],a*q[1])}}

export class Show{
 get floor(){const q=FLOOR[this.world.place.id];return q?this.floors??=new Floor(this.g,q):this.g}
 constructor(f,stage){this.f=f;const w=this.world=f.V.world;this.arena=f.arena;this.stage=stage;this.n=0;this.now=0;this.rings=[];this.booms=[];this.parts=w.place.parts||{};
  /* the open fires of the place: where each burns, how far it leans (metres) and how fast it swings, how badly it was hit (p). After every after(dt) also low and hot: how much is left of its height and how much brighter it burns */this.flames=(w.place.fires||[]).map(at=>({at,pos:at.pos,x:0,z:0,vx:0,vz:0,p:0,lx:0,lz:0,low:1,hot:1,on:false}));this.brand={low:1,hot:1,seen:true};/* the same for the torch in his hand */
  this.u=SIGNS;this.draws(f);
  this.lh=w.lamps.find(l=>l.fight==='hit');this.look=new Look(this.blocks(w.place),f.rig.g.pitch);this.up0=w.lamps.map(l=>l.up??1);this.flash=0;this.spark=0;this.lit=1;this.has=stage.hero.torch?1:0;f.him.attach(this);
  // ledges that hold loose snow: posts, rims, and rock that ends above the ground, read from the height map
  this.ledge=[];for(const l of w.place.spill||[]){const n=Math.max(1,Math.round(Math.hypot(l.b[0]-l.a[0],l.b[2]-l.a[2])/.35));for(let i=0;i<n;i++){const t=(i+.5)/n;this.ledge.push([0,1,2].map(k=>l.a[k]+(l.b[k]-l.a[k])*t))}}const c=f.pos||{x:0,z:0},A=this.arena;for(let i=0;i<9000&&this.ledge.length<420;i++){const x=-4+pn()*15,z=-1+pn()*12,y=A.top(x,z);if(y<-90)continue;const a=R()*TAU,X=x+Math.cos(a)*.5,Z=z+Math.sin(a)*.5,lo=A.top(X,Z);if(y-lo>1.1&&y>-1&&y<9)this.ledge.push([X-Math.cos(a)*.15,y-.05,Z-Math.sin(a)*.15])}void c;
  this.cam={k:V(),v:V(),shake:0,fov:0,fv:0};this.clear();this.setLamps();}
 // everything of some height that he can walk behind, as plain cylinders
 blocks(place){const l=[],b=new THREE.Box3(),s=V(),c=V();place.root.updateMatrixWorld(true);place.root.traverse(m=>{if(m.isMesh&&/^(post_1|waymarker|brazier)$/.test(m.name)){b.setFromObject(m);b.getSize(s);b.getCenter(c);const q={x:c.x,z:c.z,y:b.min.y,r:Math.min(s.x,s.z)/2,h:s.y};for(const f of place.fires||[])if(Math.hypot(f.pos[0]-c.x,f.pos[2]-c.z)<.6)q.fire=(f.height||1.5)*.62;l.push(q)}});return l}
 clear(){this.look.clear();this.rings=[];this.echo=[];this.booms=[];this.g?.clear();this.edge.h=[];this.tl=null;this.tp=0;this.bl=null;this.bk=0;U.uBandK.value.z=0;this.ml=null;U.uMarkB.value.z=0;this.el=null;U.uEyeK.value.z=0;this.beats=[];U.uPulseK.value.set(0,0);U.uSplit.value.w=0;this.stun=0;this.dark=0;this.gut=0;this.flash=this.spark=0;this.dip=this.world.lamps.map(()=>0);this.f.him.clear();this.brink=null;for(const k of U.uRingK.value)k.set(0,0,0,0);U.uTellP.value.set(0,0,0,0)}
 y(x,z,d=null){return this.arena.y(x,z)??d}

 /* ---- a ring, for whoever sends one: F.waves (the rules) and rings (the picture) ---- */
 tell(q){this.tl=q}
 // a band on the ground through which steel will pass: {x,y,z,r,R,p}, or null
 band(q){this.bl=q}
 // the ground a blow will cover, before somebody who stands at x,y,z and looks along face: a lane {half,r,R} or a sector {a,b,r,R,lead}, angles from face, positive to his left hand (+x of his own). p: how far wound up. k: how strong (1). Or null
 mark(q){this.ml=q}
 // an eye that rests on the ground, and what will come down there: {x,y,z,R,beats,shut,face}, R metres, beats 0 to 5 (one claw each), shut 0 or 1 (its light is out, the place is final). Or null
 eye(q){this.el=q}
 // a ring of green light that runs out over the ground from x,y,z, R metres far, k: how strong. The last two are drawn
 pulse(x,y,z,R=3.4,k=1){this.beats.unshift({x,y,z,R,k,t:0});this.beats.length=Math.min(2,this.beats.length)}
 // stone split by nails, about a metre and a half across. It closes again slowly, or the next one takes its place
 split(x,y,z){U.uSplit.value.set(x,y,z,1);this.sp=9}
 // the ring on its way, called for each step of each ring
 pass(w){const g=this.floor,A=this.arena,k=w.k,n=Math.min(64,Math.round((w.r-w.r0)*w.r*TAU*4.4));for(let i=0;i<n;i++){const a=R()*TAU,r=w.r0+(w.r-w.r0)*R(),s=Math.sin(a),c=Math.cos(a),x=w.x+s*r,z=w.z+c*r,y=A.y(x,z);if(y===null||Math.abs(y-w.y)>1.4)continue;const v=(4.5+R()*5.5)*(.4+.6*k),q=R();if(q<.70)g.bit(x,y+.02+R()*.12,z,s*v+pn(),.8+R()*2.9*k,c*v+pn(),.5+R()*.6,.0030+R()*.0036,0,1.15);else g.puff(x-s*.15,y+.08+R()*.10,z-c*.15,s*v*.62,.25+R()*.6,c*v*.62,.35+R()*.5,.15+R()*.2,.34*k+.04)}
  const t=this.world.trail;if(t&&n&&R()<.8){const a=R()*TAU,x=w.x+Math.sin(a)*w.r,z=w.z+Math.cos(a)*w.r;if(A.y(x,z)!==null)t.press(x,z,.25+R()*.3,.16)}}
 // what is out there answers when the front gets to it
 boom(b,dt){const r0=b.r;b.r+=24*dt*(1-.4*b.r/b.R);const p=this.parts,k=b.k*Math.exp(-b.r/9),H=p.hung,h=1/120,g=this.g;
  if(H){const x=H.x,o=H.o,n=H.w.length,rope=H.rib[0]?.s??n;for(let i=0;i<n;i++){if(!H.w[i])continue;const j=i*3,dx=x[j]-b.x,dz=x[j+2]-b.z,d=Math.hypot(dx,dz);if(d<r0||d>=b.r)continue;const v=(i>=rope?6.5:3.4)*k*(.75+.5*R()),q=v/(d||1);o[j]-=dx*q*h;o[j+1]-=v*.75*h;o[j+2]-=dz*q*h}for(const c of H.chains)for(let i=0;i<c.n;i+=1){const j=(c.s+i)*3,d=Math.hypot(x[j]-b.x,x[j+2]-b.z);if(d>=r0&&d<b.r){c.rv[i]+=pn()*34*k;if(R()<.16*k)g.bit(x[j],x[j+1],x[j+2],(x[j]-b.x)/d*2,.6,(x[j+2]-b.z)/d*2,.5+R()*.5,.0035,0)}}}
  for(const s of p.swings||[]){const q=s.g.position,dx=q.x-b.x,dz=q.z-b.z,d=Math.hypot(dx,dz);if(d>=r0&&d<b.r){s.v[0]+=dx/d*7.5*k;s.v[1]+=dz/d*7.5*k}}
  this.world.lamps.forEach((l,i)=>{if(l.fight)return;const d=Math.hypot(l.p.x-b.x,l.p.z-b.z);if(d>=r0&&d<b.r)this.dip[i]=Math.max(this.dip[i],l.kind==='lantern'?.35*k:Math.min(.92,1.15*k))});
  for(const q of this.ledge){const dx=q[0]-b.x,dz=q[2]-b.z,d=Math.hypot(dx,dz);if(d<r0||d>=b.r||R()>.75*k+.1)continue;for(let i=0;i<3;i++)this.floor.bit(q[0]+pn()*.12,q[1],q[2]+pn()*.12,dx/d*k*(.4+R()*1.4),.3+R()*.8,dz/d*k*(.4+R()*1.4),.9+R()*.9,.0035+R()*.004);if(R()<.5)this.floor.puff(q[0],q[1]-.05,q[2],dx/d*k*.8,-.2,dz/d*k*.8,.9+R()*.8,.14+R()*.14,.30)}
  const T=this.torchAt();if(T){const d=Math.hypot(T.x-b.x,T.z-b.z);if(d>=r0&&d<b.r){this.shove('torch',(T.x-b.x)/d*13*k,(T.z-b.z)/d*13*k);this.gut=Math.max(this.gut,.55*k)}}for(const f of this.flames){const d=Math.hypot(f.pos[0]-b.x,f.pos[2]-b.z);if(d>=r0&&d<b.r){this.shove(f,(f.pos[0]-b.x)/d*11*k,(f.pos[2]-b.z)/d*11*k,1);for(let i=0;i<26;i++)g.bit(f.pos[0]+pn()*.15,f.pos[1]+.15+R()*.4,f.pos[2]+pn()*.15,(f.pos[0]-b.x)/d*(2+R()*4)*k+pn(),1+R()*2.6,(f.pos[2]-b.z)/d*(2+R()*4)*k+pn(),.5+R()*.9,.0026,1,.7)}}
  for(const c of p.crows?.b||[])if(c.mode==='sit'&&Math.hypot(c.p.x-b.x,c.p.z-b.z)<b.r){c.mode='fly';c.t=0;c.v.set((c.p.x-b.x)*.3,2.6,(c.p.z-b.z)*.3);p.crows.on?.(c,'up')}
  return b.r<b.R}

 /* ---- the blade ---- */
 swing(sw,a){this.sw={sw,a};}

 /* ---- the hero ---- */
 roll(p,d){this.sl={x:p.x,z:p.z,k:1};this.burst(p,d,11,.8)}
 rollEnd(p){this.sl=null;this.burst(p,this.f.dd,6,.6);this.world.trail?.press(p.x,p.z,.34,.6)}
 burst(p,d,n,k){for(let i=0;i<n;i++)this.floor.puff(p.x+pn()*.2,p.y+.08+R()*.1,p.z+pn()*.2,-d[0]*(.4+R()*1.6)*k+pn()*.9,.3+R()*.9,-d[1]*(.4+R()*1.6)*k+pn()*.9,.6+R()*.6,.14+R()*.2,.40);for(let i=0;i<n*4;i++)this.floor.bit(p.x+pn()*.2,p.y+.05,p.z+pn()*.2,-d[0]*R()*3*k+pn()*1.6,.8+R()*2.4,-d[1]*R()*3*k+pn()*1.6,.4+R()*.5,.0035+R()*.003)}
 wound(p,d,dead){this.stun=1;this.dark=dead?.8:.55;this.gut=1;const c=V(d[0],0,d[1]).applyQuaternion(this.f.rig.cam.quaternion.clone().invert()),l=Math.hypot(c.x,c.y)||1;this.side=[c.x/l,c.y/l];this.sl={x:p.x,z:p.z,k:1.2,hurt:true};this.burst(p,[-d[0],-d[1]],16,1.4);this.jolt(d[0],d[1],16);this.cam.shake=Math.max(this.cam.shake,.9)}
 over(p,v,foe){const l=Math.hypot(v[0],v[1])||1,x=v[0]/l,z=v[1]/l;for(let i=0;i<(foe?16:26);i++){const s=pn()*(foe?.9:.4);this.floor.puff(p.x-x*.3-z*s+pn()*.2,p.y+.05,p.z-z*.3+x*s+pn()*.2,x*(1+R()*2)*(foe?.5:1)+pn()*.5,.2+R()*.6-(i&1),z*(1+R()*2)*(foe?.5:1)+pn()*.5,1+R()*1.1,.18+R()*.25,foe?.22:.42)}for(let i=0;i<90;i++)this.floor.bit(p.x-x*.2+pn()*.5,p.y+.05,p.z-z*.2+pn()*.5,x*R()*3+pn(),R()*1.5,z*R()*3+pn(),1+R()*1,.0045+R()*.003);this.booms.push({x:p.x-x*.6,y:p.y,z:p.z-z*.6,r:.2,k:.5,R:3.2});if(foe)this.cam.shake=.5;else this.brink=p.y}
 // his bell strikes the rock far below. d: where, v: how hard
 deep(d,v=1){this.cam.shake=Math.max(this.cam.shake,.5*v);this.booms.push({x:this.f.f.x,y:0,z:this.f.f.z,r:.2,k:.5*v,R:16});if(d?.y===undefined)return;this.flash=Math.max(this.flash,.9*v);this.big=1;for(let i=0;i<90*v;i++){const a=R()*TAU,s=1+R()*R()*9;this.g.bit(d.x+pn()*.2,d.y+pn()*.2,d.z+pn()*.2,Math.sin(a)*s,R()*5-1,Math.cos(a)*s,.4+R()*.9,.004+R()*.003,1,1.3)}for(let i=0;i<9*v;i++)this.g.puff(d.x+pn()*.4,d.y+pn()*.3,d.z+pn()*.4,pn()*2,.3+R(),pn()*2,.8+R()*.8,.25+R()*.3,.3)}

 /* ---- the enemy ---- */
 foot(d,face){const x=d.x,z=d.z,y=this.y(x,z,d.y||0);for(let i=0;i<5;i++)this.floor.puff(x+pn()*.15,y+.06,z+pn()*.15,pn()*1.1,.2+R()*.4,pn()*1.1,.5+R()*.5,.10+R()*.12,.30);for(let i=0;i<10;i++)this.floor.bit(x+pn()*.15,y+.04,z+pn()*.15,pn()*1.5,.5+R()*1.3,pn()*1.5,.35+R()*.4,.004);this.world.trail?.press(x,z,.21*this.stage.size,.75);const D=Math.hypot(x-this.f.pos.x,z-this.f.pos.z);this.cam.shake=Math.max(this.cam.shake,.10*cl(1-D/7));void face}

 /* ---- camera ---- */
 jolt(x,z,k){this.cam.v.x+=x*k*.055;this.cam.v.z+=z*k*.055}
 // The hero in the middle, always: same angle, same height, same place on the screen, whoever fights him, wherever he is thrown and however it ends. Nearer or further is the player's wheel alone (rig.gd). A place has its own angle, distance and lens (place.camera.game); what else a view asks for, a look aside or ahead, is not listened to in a fight
 camera(dt){const c=this.cam,rig=this.f.rig;if(rig.mode!=='game'||this.still)return;const g=rig.g,C=rig.cam,p=this.f.pos,y=p.y,Y=g.yaw*Math.PI/180,a0=g.pitch*Math.PI/180,[near,more]=EYE.deep,fell=this.brink===null?0:this.brink-y,t=V(p.x+(g.ox||0),y+g.lift+(fell>near?fell-near-more*(1-Math.exp(-(fell-near)/more)):0),p.z+(g.oz||0))/* ox, oz: where the floor ends the eye stays behind (views.js) */;
  if(rig.cut||!c.at)c.at=t;else c.at.sub(t).multiplyScalar(Math.exp(-dt*EYE.soft)).clampLength(0,EYE.late*rig.gd/g.dist).add(t);C.position.set(Math.sin(Y)*Math.cos(a0),Math.sin(a0),Math.cos(Y)*Math.cos(a0)).multiplyScalar(rig.gd).add(c.at);C.lookAt(c.at);rig.lens?.(C,c.at);
  if(SHAKE.on){const h=Math.min(dt,.033);for(let i=0;i<2;i++){c.v.addScaledVector(c.k,-420*h/2).multiplyScalar(Math.exp(-13*h/2));c.k.addScaledVector(c.v,h/2*12);c.fv+=(-c.fov*300-c.fv*20)*h/2;c.fov+=c.fv*h/2}c.shake*=Math.exp(-dt*5.2);const T=rig.time*31,s=c.shake*c.shake,q=(a,b)=>Math.sin(T*a+b)*.6+Math.sin(T*a*1.73+b*2.1)*.4;C.position.add(c.k);C.position.x+=q(1,1)*.07*s;C.position.y+=q(1.1,4)*.06*s;C.rotation.z+=q(.9,7)*.012*s;C.rotation.x+=q(1.2,2)*.006*s;if(Math.abs(c.fov)>.005){C.fov+=c.fov;C.updateProjectionMatrix()}}else{c.k.set(0,0,0);c.v.set(0,0,0);c.shake=c.fov=c.fv=0}
  // what stands between him and the eye opens round him
  const k=this.look;C.updateMatrixWorld();k.see(dt,{x:p.x,y,z:p.z},this.f.him.bulk(),{yaw:Y});
  const lay=this.f.fallen?.45:1,a=V(p.x,y+.1,p.z).project(C),b=V(p.x,y+1.72*lay,p.z).project(C),D=V(p.x,y+.55/* at his knees: what covers his legs opens too */,p.z).applyMatrix4(C.matrixWorldInverse);SEE.uSeeA.value.set(a.x*.5+.5,a.y*.5+.5,C.aspect,-D.z);SEE.uSeeB.value.set(b.x*.5+.5,b.y*.5+.5,LOOK.cut.width/(2*-D.z*Math.tan(C.fov*Math.PI/360)),k.air);SEE.uSeeF.value=k.flame;SEE.props.value=k.cut;SEE.foe.value=k.foe}

 /* ---- every frame ---- */
 update(raw,dt){this.n++;this.now+=raw;const f=this.f,h=f.hero,g=this.g,p=f.pos;
  // rings. those of the fallen bell run by themselves, no rule asks after them
  this.echo=this.echo.filter(w=>{w.r0=w.r;w.r=Math.min(w.R,w.r+5.2*dt*(1.3-.9*w.r/w.R));w.k=.6*Math.min(1,(w.R-w.r)/(w.R*.6));this.pass(w);return w.r<w.R});this.rings=this.rings.filter(w=>{w.age+=dt;return w.age<1.6&&!(w.r>=w.R&&(w.out=(w.out||0)+raw)>.22)});for(let i=0;i<NR;i++){const w=this.rings[this.rings.length-1-i],a=U.uRing.value[i],k=U.uRingK.value[i];if(!w){k.set(0,0,0,0);continue}const o=w.out?1-w.out/.22:1;a.set(w.x,w.y,w.z,w.r);k.set((.25+.75*w.k)*o*ss(0,.04,w.age)*2.1*(w.out?.25:1)*(w.dim||1),w.k*o,w.age,w.seed)}
  // the warning
  if(this.tl){const q=this.tl;U.uTell.value.set(q.x,q.y,q.z,q.R);this.tp=q.p;this.tk=1;if(R()<.4+q.p)for(let i=0;i<1+q.p*7;i++){const a=R()*TAU,r=R()<.5?q.R+pn()*.05:R()*q.R,x=q.x+Math.sin(a)*r,z=q.z+Math.cos(a)*r,y=this.y(x,z);if(y!==null&&Math.abs(y-q.y)<1.2)this.floor.bit(x,y+.015,z,pn()*.3,.5+1.5*q.p*R(),pn()*.3,.25+R()*.25,.0034,0,1.3)}}else this.tk=Math.max(0,(this.tk||0)-raw*7);U.uTellP.value.set(this.tp||0,this.tk,0,0);
  if(this.bl){const q=this.bl;U.uBand.value.set(q.x,q.y,q.z,q.p);U.uBandK.value.set(q.r,q.R,1,0);this.bk=1}else if(this.bk>0){this.bk=Math.max(0,this.bk-raw*4);U.uBandK.value.z=this.bk}
  if(this.ml){const q=this.ml,lane=q.half!==undefined;U.uMark.value.set(q.x,q.y,q.z,lane?1:q.spot?3:2);U.uMarkA.value.set(q.face,q.r,q.R,q.p);U.uMarkB.value.set(lane?q.half:q.a,lane?0:q.b,q.k??1,q.lead??0)}else if(U.uMarkB.value.z>0)U.uMarkB.value.z=Math.max(0,U.uMarkB.value.z-raw*6);
  {const q=this.el,k=U.uEyeK.value;if(q&&q.shut)this.beats.length=0;if(q){U.uEye.value.set(q.x,q.y,q.z,q.R);k.set(q.beats,q.shut,Math.min(1,k.z+raw*9),q.face||0)}else if(k.z>0)k.z=Math.max(0,k.z-raw*7);this.beats=this.beats.filter(b=>(b.t+=dt)<.34);for(let i=0;i<2;i++){const b=this.beats[i],u=b?b.t/.34:1;if(b)U.uPulse.value[i].set(b.x,b.y,b.z,.3+b.R*(1-(1-u)**1.7));U.uPulseK.value.setComponent(i,b?b.k*(1-u)**1.4:0)}if(this.sp>0){this.sp-=dt;U.uSplit.value.w=cl(this.sp/3)}}
  // the marks a sliding body leaves
  const s=this.sl;if(s){const d=Math.hypot(p.x-s.x,p.z-s.z),n=Math.floor(d/.11);if(f.state==='free'||f.state==='plunge')this.sl=null;else if(n){for(let i=1;i<=n;i++){const x=s.x+(p.x-s.x)*i/n,z=s.z+(p.z-s.z)*i/n;if(this.arena.y(x,z)!==null)this.world.trail?.press(x+pn()*.03,z+pn()*.03,.25+.05*R(),.62*s.k)}const v=f.vel;for(let i=0;i<n;i++){this.floor.puff(p.x+pn()*.2,p.y+.08,p.z+pn()*.2,v[0]*.35+pn()*.8,.35+R()*.7,v[1]*.35+pn()*.8,.5+R()*.6,.13+R()*.17,.34);for(let j=0;j<4;j++)this.floor.bit(p.x+pn()*.25,p.y+.05,p.z+pn()*.25,v[0]*.5+pn()*1.6,.7+R()*2,v[1]*.5+pn()*1.6,.35+R()*.5,.0034+R()*.003)}s.x=p.x;s.z=p.z}}
  // the blade
  const S=h.sockets;if(S?.blade_tip&&S.hand_r){const q=f.state==='slash'?ss(f.sw.wind-.03,f.sw.wind+.03,f.st)*(1-ss(f.sw.cut,f.sw.cut+.07,f.st)):0;const a=V().setFromMatrixPosition(S.hand_r.matrixWorld),b=V().setFromMatrixPosition(S.blade_tip.matrixWorld);const w=h.sweep;if(w?.length&&q>0){const T=w[w.length-1].t;for(const o of w)this.edge.add([o.base.x,o.base.y,o.base.z],[o.tip.x,o.tip.y,o.tip.z],q,f.clock-Math.max(0,T-o.t))}else this.edge.add(a.clone().lerp(b,.18).toArray(),b.toArray(),q,f.clock);this.edge.step(f.clock)}
  f.him.show(raw,dt);
  // light of the bell, of the blow, and the blow to the head
  this.flash*=Math.exp(-dt*7.5);this.look.fade(dt);U.uCeil.value=this.look.ceil;this.spark*=Math.exp(-dt*15);this.stun=Math.max(0,this.stun-raw*1.9);this.dark*=Math.exp(-raw*(f.fallen?0:3.2));this.gut*=Math.exp(-raw*1.7);const z=.007*this.stun*(this.side?1:0);U.uStun.value.set((this.side?.[0]||0)*z,(this.side?.[1]||0)*z,this.stun*this.stun,this.dark);if(this.dark<.004)this.dark=0;
  g.step(dt);this.busy=this.rings.length>0||U.uTellP.value.y>0||U.uBandK.value.z>0||U.uMarkB.value.z>0||U.uEyeK.value.z>0||this.beats.length>0||U.uSplit.value.w>0||this.stun>0||this.dark>0||this.look.ceil>0;}
 // the lamps that burn here, without those of the fight, as plain data
 fires(){return this.world.lamps.filter(l=>!l.fight).map(l=>({x:l.p.x,y:l.p.y,z:l.p.z,range:l.range,light:(l.colU.value.x*.2126+l.colU.value.y*.7152+l.colU.value.z*.0722)*(l.live.value.w||0)}))}
 setLamps(){if(!this.f.f)return;const h=this.lh,k=this.look,his=this.f.him.lamps(k);h.up=this.spark*1.25;if(h.up<.03)this.stage.hitAt.position.y=-90;for(const l of [...his,h]){/* through the colour, not through up: the renderer makes a lamp whiter the higher up is */l.colU.value.set(...l.color).multiplyScalar(l.full*l.up);l.up=1}this.stage.hitAt.updateMatrixWorld();
  {const F=this.f,away=F.state==='fallen'&&F.st>.62||F.state==='dodge'&&F.st>.07&&F.st<.30;this.stage.hero.torchHeld=!(F.state==='fallen'&&this.lit<.06);this.lit+=((away?0:1)-this.lit)*(1-Math.exp(-this.dt*(away?(F.state==='fallen'?7:16):9)))}/* and only as long as one of his hands holds a torch (hero.kind) */{const h=this.stage.hero,b=h.torch&&(!h.kind||h.kind('l')==='torch'||h.kind('r')==='torch')?1:0;this.has+=(b-this.has)*(1-Math.exp(-(this.dt||0)*10))}this.world.lamps.forEach((l,i)=>{if(l.fight||l.kind==='belt')return;const t=l.kind==='torch';this.dip[i]*=Math.exp(-this.dt*(l.kind==='fire'?3.4:1.9));if(t)l.up=this.lit*this.has*(1-.78*this.gut);else l.up=this.up0[i]*(1-this.dip[i])})}
 before(dt){this.dt=dt;this.booms=this.booms.filter(b=>this.boom(b,dt));this.setLamps()}
 after(dt){for(const s of this.flames){if(!s.on)continue;const h=Math.min(dt,.033);s.vx+=(-s.x*70-s.vx*7)*h;s.vz+=(-s.z*70-s.vz*7)*h;s.x+=s.vx*h;s.z+=s.vz*h;s.p*=Math.exp(-dt*3);s.lx=cl(s.x,-1.1,1.1);s.lz=cl(s.z,-1.1,1.1);s.low=1-.45*s.p;s.hot=1+.9*s.p*Math.exp(-(1-s.p)*3)}
  const t=this.brand,l=this.lit<.98?this.lit:1,g=this.gut>.02?this.gut:0;t.seen=this.lit>.03;t.low=(.3+.7*l)*(1-.55*g);t.hot=l*(1-.5*g);this.burn()}

 /* ---- flames, for whoever pushes them ---- */
 // where the torch burns, in his hand or wherever it was put (world.torch.take), {x,z}, or null
 torchAt(){const T=this.world.torch;return T?.s&&(T.s!==this.stage.hero||this.has>.03)?T.p:null}
 // a push of vx,vz metres a second. what: one of flames, or 'torch'. p 0..1: how badly it is hit; it ducks and flares up again
 shove(what,vx,vz,p=0){if(what==='torch')return this.sway(vx,vz);what.on=true;what.vx+=vx;what.vz+=vz;what.p=Math.max(what.p,p)}

 /* ---- WHAT A RENDERER GIVES: its own FX extends Show and has these four ---- */
 // once, before anything is shown. this.g: the grains, with the calls of Dust; this.edge: a Blade, or one that extends it. u (SIGNS) and SEE are the numbers its pictures read
 draws(f){void f;this.g=new Dust();this.edge=new Blade()}
 // the torch is pushed, metres a second
 sway(vx,vz){void vx;void vz}
 // every frame, after everything has moved: flames (lx lz low hot) and brand (low hot seen) go onto what is drawn
 burn(){}
}
// the grains as the rules see them. A renderer has its own with the same calls. life T in seconds, s: size in metres, a: how thick or bright. kind k: 0 snow, 1 spark or soot, 2 bronze dust or splinters, 3 an ember that stays where it lies, 4 a straw
export class Dust{puff(x,y,z,vx,vy,vz,T,s,a,k=0){void 0}bit(x,y,z,vx,vy,vz,T,s,k=0,a=1){void 0}clear(){}step(dt){void dt}}
