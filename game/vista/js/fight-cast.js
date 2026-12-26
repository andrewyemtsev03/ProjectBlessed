// Who and what is on stage in the fight. fight.html points place.js, place-shrine.js and subject.js at this file (import map), so main.js boots as it is and gets
// the real place with the fight's lamps and the Bellwraith in it, and the hero as its subject. As long as hero.js or bellwraith.js are missing, stand-ins with the same interface play them.
import * as THREE from 'three';
import * as Original from './place.js';import {Subject as Wanderer} from './subject.js';
import {surface} from './material.js';import {Hanging,Swing} from './life.js';
import {MAXL} from './glsl.js';import {block,lathe,lump,tube,at,smooth,n3,rng} from './kit.js';import {mergeGeometries} from '../lib/addons/utils/BufferGeometryUtils.js';
export const {atmosphere,kindle,PROPS,DRESS}=Original;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=new URLSearchParams(location.search),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),es=x=>{x=cl(x);return x*x*(3-2*x)};
export const stage={};// what the rules (fight.js) pick up: place, hero, enemy, lamps, real:{hero,enemy}
const there=async f=>Q.has('standins')?false:fetch(new URL(f,import.meta.url),{method:'HEAD'}).then(r=>r.ok,()=>false);
const make=async(m,names,...a)=>{for(const n of names){const f=m[n];if(!f)continue;return f.make?await f.make(...a):/^create/.test(n)?await f(...a):new f(...a)}throw Error('no maker among '+names)};

/* ---- the place ---- */
export async function build(ctx){const place=await(Q.get('place')==='shrine'||!Original.build?await import('./place-shrine.js'):Original).build(ctx);stage.place=place;stage.ctx=ctx;
 if((Q.get('place')==='shrine'||!Original.build)&&!place.parts?.hung)await dress(ctx,place);
 // listed almost dark (power), so that baked light and reflections do not count on them; fight-fx.js turns them up to so many times full.
 // the bell and the blows light the place like any lamp. on: they follow these points
 const bell=stage.bellAt=new THREE.Object3D(),hit=stage.hitAt=new THREE.Object3D(),edge=stage.edgeAt=new THREE.Object3D();place.root.add(bell,hit,edge);
 place.lights=[...place.lights.slice(0,MAXL-5),{pos:[0,-90,0],on:bell,color:[1,.33,.066],power:1e-3,full:25,radius:.10,range:13,kind:'steady',near:.05,each:1,wide:true,shadow:true,fight:'bell'},{pos:[0,-90,0],on:hit,color:[1,.45,.14],power:1e-3,full:9,radius:.05,range:6,kind:'steady',near:.04,each:1,shadow:false,fight:'hit'},
  // the pale of the storm behind him: an edge of cold light on yoke, bell and shoulders, too short to reach the ground
  {pos:[0,-90,0],on:edge,color:[.68,.81,1],power:1e-3,full:4.2,radius:.25,range:2.8,kind:'steady',near:.04,each:1,shadow:false,air:false,fight:'edge'}];
 stage.real={hero:false,enemy:false};
 if(await there('./bellwraith.js')){const m=await import('./bellwraith.js');stage.enemy=await make(m,['createBellwraith','default'],{assets:ctx.assets});stage.real.enemy=true;}else stage.enemy=new StandInWraith();
 // bellwraith.js hands over one object, {name, position, strength ..}; the rules take (name, {x, y, z, v, t})
 const e0=stage.enemy,on=e0.onEvent.bind(e0);e0.onEvent=f=>on((n,d)=>typeof n==='object'?f(n.name,{...n,...(n.position?{x:n.position.x,y:n.position.y,z:n.position.z}:{}),v:n.strength}):f(n,d));
 const e=stage.enemy;/* clean bronze only mirrors, and here there is little but night to mirror. Old and weathered it takes the light of torch and brazier */e.root.traverse(m=>{const u=m.isMesh&&/_(bell|clapper)$/.test(m.name)&&m.material.uniforms;if(u?.uMetal){u.uMetal.value=.62;u.uRough.value*=1.12;u.uTint.value.multiplyScalar(1.5)}});if(!e.root.parent)place.root.add(e.root);e.root.traverse(m=>{if(m.isMesh){m.userData.dynamic=true;m.frustumCulled=false}});return place}

// The real terrain comes bare. Until its place brings chains of its own (parts.hung), the rest of the artists' rock, posts, frozen chains, ribbons and lanterns are set here by anchors.json
async function dress({assets:A},place){const D='assets/shrine/',rock={},rag=DRESS.ribbon_a;const [j,cliffs,rocks,ice,post,rust,lj,...p]=await Promise.all([A.json(D+'anchors.json'),A.glb(D+'cliffs.glb',rock),A.glb(D+'rocks.glb',rock),A.glb(D+'snow_ice.glb'),A.glb(D+'props/post.glb',PROPS.post),A.set('rust_coarse_01'),A.json(D+'props/lantern.json'),...['ribbon_a','ribbon_b','ribbon_c'].map(k=>A.glb(D+`props/${k}.glb`,rag)),A.glb(D+'props/lantern.glb',DRESS.lantern,DRESS.lantern.mats),A.glb(D+'props/lantern_bracket.glb',DRESS.lantern_bracket)]);
 const root=place.root,R=rng(77);root.add(cliffs,rocks,ice);const iron=surface({...rust,scale:.4,tint:[.12,.10,.092],metal:.7,rough:.8,normalScale:1.3,snow:.55,glaze:0,vary:.3}),ringOf=(a,b)=>{const g=new THREE.TorusGeometry(.036,.0125,a,b);g.scale(1.55,1,1);return g},mIce=surface({ice:true,vary:0,porous:0,snow:.7});
 const ici=smooth(lathe([[0,.02],[1.4,.02],...[...Array(9)].map((_,i)=>{const t=(i+1)/10;return[(1-t)**.8*(1+.13*Math.sin(t*19)),-t]}),[0,-1]].reverse(),8)),hung=new Hanging({link:ringOf(8,20),simple:ringOf(4,9),iron,cloths:p.slice(0,3),ice:mIce,icicle:ici});place.spill??=[];place.posts=[];
 const chain=(a,b,sag)=>{const c=hung.chain(a,b,sag);for(let i=0,m=1+(R()*2.4|0);i<m;i++){const t=.18+.64*(i+R()*.7)/m;for(let r=0;r<1+(R()*1.7|0);r++)hung.ribbon({chain:c,i:Math.round(t*c.n)+r},r?2:R()*1.99|0,.62+R()*.30,R);hung.drop(c,Math.round((t+.09)*c.n),.10+R()*.12,.008);}};
 for(const run of j.chains){let last=null;for(const q of run.posts){const g=post.clone(true),[x,y,z]=q.position,ry=q.rotationY;g.position.set(x,y,z);g.rotation.y=ry;root.add(g);place.posts.push([x,y,z]);place.spill.push({a:[x,y+1.05,z],b:[x,y+1.05,z],k:2.2,w:.1});if(!q.on_bridge||1)place.solids.push([x,z,.13]);const rings=[1,-1].map(s=>[x+Math.cos(ry)*.235*s,y+.675,z-Math.sin(ry)*.235*s]);
   if(last){let m=[1e9];for(const a of last)for(const b of rings){const d=Math.hypot(a[0]-b[0],a[2]-b[2]);if(d<m[0])m=[d,a,b];}chain(m[1],m[2],.4);}last=rings;}}
 // two lanterns where the bridge begins and ends
 const swings=[],flames=[],lamps=[];for(const [x,y,z,dx,dz] of [[-3.392,-.011,-3.629,.62,.78],[4.749,-.003,1.458,-.55,.83]]){const ry=Math.atan2(dx,dz),X=x-dx*.0,Z=z-dz*.0,c=p[4].clone(true);c.position.set(X+dx*.33,y,Z+dz*.33);c.rotation.y=ry;c.traverse(m=>{if(m.isMesh){m.userData.thin=true;m.userData.fine=true}});root.add(c);const pv=new THREE.Group();pv.position.set(X+dx*.93,y+2.4,Z+dz*.93);const m=p[3].clone(true);pv.add(m);root.add(pv);pv.updateMatrixWorld(true);const inv=pv.matrixWorld.clone().invert();
  m.traverse(o=>{if(!o.isMesh)return;if(o.userData.glass){o.userData.pivot=pv;o.userData.local=inv.clone().multiply(o.matrixWorld);o.userData.dirt=.8}else o.userData={dynamic:true,thin:true};if(o.material.userData.o?.glow){const g=o.geometry=o.geometry.clone(),q=g.attributes.position,a=new Float32Array(q.count),f=lj.flames[0];for(let i=0;i<q.count;i++)a[i]=Math.exp(-Math.max(0,f.pos[1]-q.getY(i))/.024);g.setAttribute('aGlow',new THREE.BufferAttribute(a,1));}});
  swings.push(new Swing(pv,.36));flames.push({pos:lj.flames[0].pos,height:.085,power:34,on:pv});lamps.push({pos:[pv.position.x,pv.position.y-.325,pv.position.z],on:pv,at:[0,-.315,0],color:[1,.32,.057],power:4.6,radius:.006,range:8,kind:'lantern',body:[.07,.10,3],near:.03,wide:true});}
 hung.build(root);place.lights.push(...lamps);place.flames=[...(place.flames||[]),...flames];place.parts={...(place.parts||{}),hung,swings};
 place.solids.push([-10.0,-6.1,1.2],[-10.562,-7.021,1.2]);
 const st=place.start,up=place.update;place.start=w=>{st?.(w);hung.settle(w.wind)};place.update=(t,dt,w)=>{up?.(t,dt,w);hung.step(dt,t,w.wind);for(const s of swings)s.step(dt,t,w.wind);};}

/* ---- the hero ---- */
export class Subject{static async make(A,place){let h;if(await there('./hero.js')){const m=await import('./hero.js');h=await make(m,['Hero','Subject','createHero','default'],A,place);stage.real.hero=true;}else h=await StandInHero.make(A,place);
  // main.js steps the subject with the keys; the rules take that over (stage.drive) and step the body themselves
  const own=h.step.bind(h);h.body0=own;h.step=(...a)=>stage.drive?stage.drive(...a):own(...a);const b=h.b||{};h.sockets??={hand_r:b.hand_r,hand_l:b.hand_l,belt_lantern:b.belt_lantern};if(h.sockets.sword_tip)h.sockets.blade_tip=h.sockets.sword_tip;if(h.sockets.hand_r&&!h.sockets.blade_tip){const t=new THREE.Object3D();t.position.y=h.reach||1.1;h.sockets.hand_r.add(t);h.sockets.blade_tip=t}h.onEvent??=()=>{};stage.hero=h;return h}}

// the wanderer with a sword in his free hand and the few poses the rules ask for
class StandInHero extends Wanderer{
 static async make(A,place){const w=await Wanderer.make(A,place);Object.setPrototypeOf(w,StandInHero.prototype);const sw=await A.glb('assets/shrine/props/sword_a.glb',{snow:0,glaze:0,porous:.1,film:.6});w.init(sw);return w}
 init(sw){this.clips=['idle','run','slash','back','roll','hurt','dead','fall'];this.fn=[];this.act=null;const arm=this.arms[1].g,h=this.grip=new THREE.Group();h.position.set(-.02,-.505,.108);arm.add(h);
  const b=new THREE.Box3().setFromObject(sw);sw.position.y=-b.max.y+.16;const flip=new THREE.Group();flip.add(sw);flip.rotation.x=0;const s=flip.scale.setScalar(1.05);h.add(flip);sw.traverse(m=>{if(m.isMesh){m.userData.dynamic=true;m.frustumCulled=false}});void s;
  const tip=new THREE.Object3D();tip.position.y=(b.min.y-b.max.y+.16)*1.05;h.add(tip);const l=new THREE.Object3D();this.arms[0].g.add(l);const belt=new THREE.Object3D();belt.position.set(-.18,1,.08);this.body.add(belt);this.sockets={hand_r:h,hand_l:l,belt_lantern:belt,blade_tip:tip};this.tilt=0;}
 onEvent(f){this.fn.push(f)}
 play(n,o={}){const len={slash:.94,back:.52,roll:.44,hurt:.5,dead:2.6,fall:3}[n]||1;if(!len||n==='idle'||n==='run'){this.act=null;return 1}this.act={n,t:0,len,s:o.speed||1,loop:o.loop};return len/(o.speed||1)}
 step(dt,...a){super.step(dt,...a);const q=this.act,g=this.arms[1].g,b=this.body;g.rotation.y=0;b.rotation.y=0;b.position.set(0,b.position.y,0);this.grip.rotation.set(-.55,0,0);const near=this.legs;
  if(q){q.t+=dt*q.s;const t=q.t;if(q.n==='slash'||q.n==='back'){const d=q.n==='slash'?1:-1,hit=.21,w=es(t/.13),c=es((t-.13)/.13),r=es((t-.42)/.45);// cocked, across, held, back to rest
    const yaw=d>0?-1.25*w+2.75*c:1.35*w-2.9*c;g.rotation.x+=(-1.45-g.rotation.x)*Math.max(w,c)*(1-r);g.rotation.y=yaw*(1-r)*.55;g.rotation.z=(d>0?-.9*w+1.0*c:.35*w-1.15*c)*(1-r);b.rotation.y=yaw*.5*(1-r);b.rotation.x+=.24*c*(1-r);this.grip.rotation.set(-.55-1.0*Math.max(w,c)*(1-r),0,0);near[0].hip.rotation.x-=.55*w*(1-r);near[1].hip.rotation.x+=.45*w*(1-r);near[1].knee.rotation.x+=.35*w*(1-r);if(t>.86&&d>0||t>.5&&d<0)this.act=null;void hit;}
   else if(q.n==='roll'){const k=cl(t/.44),a=k*Math.PI*2,y=.62-.12*Math.sin(k*Math.PI);b.rotation.x=a;b.position.set(0,y-.80*Math.cos(a)+.18*(1-Math.abs(2*k-1)),-.80*Math.sin(a));b.position.y=y-Math.cos(a)*.62;b.position.z=-Math.sin(a)*.62;const tuck=Math.sin(k*Math.PI);for(const l of near){l.hip.rotation.x=-1.9*tuck;l.knee.rotation.x=2.0*tuck;}if(k>=1)this.act=null;}
   else if(q.n==='hurt'){const k=1-es(t/.5);b.rotation.x=-.65*k;b.position.y-=.12*k;g.rotation.x+=-1.1*k;near[0].hip.rotation.x-=.8*k;if(k<=0)this.act=null;}
   else if(q.n==='dead'){const k=es(t/.55);b.rotation.x=-1.5*k;b.position.y=.02+.16*k;b.rotation.y=.3*k;g.rotation.z=-.9*k;for(const l of near)l.hip.rotation.x=.12*k;}
   else if(q.n==='fall'){b.rotation.x=-t*2.1;b.position.y=.9;g.rotation.z=-1.6;for(const l of near)l.hip.rotation.x=Math.sin(t*9+l.s)*.7;}}
  this.root.updateMatrixWorld(true);}
}

/* ---- the enemy ---- */
// a hooded mass of wet cloth under an iron yoke with a bronze bell, and an arm with a mallet. Same interface as bellwraith.js
class StandInWraith{
 constructor(){this.root=new THREE.Group();this.radius=.55;this.height=2.95;this.bellComesOff=true;/* fight-fx.js lets the bell fall and roll when he dies */this.clips=['idle','walk','sleep','wake','toll','dizzy','stagger','die','fall'];this.fn=[];this.cr=0;this.gl=0;this.act={n:'sleep',t:0,s:1,loop:true};this.th=this.thv=this.ph=this.phv=0;this.t=0;this.walk=0;this.lean=V();this.old=V();
  const cloth={tint:[.055,.05,.047],rough:.92,snow:.55,glaze:0,porous:.3,film:.25,vary:.8,doubleSided:true},mCloth=surface(cloth),mIron=surface({tint:[.12,.105,.095],metal:.85,rough:.55,snow:.45,glaze:0,porous:0,vary:.6}),mBronze=surface({tint:[.34,.205,.085],metal:.95,rough:.36,snow:.18,glaze:0,porous:0,vary:.7,film:0,doubleSided:true}),mSkin=surface({tint:[.16,.13,.11],rough:.7,snow:.25,glaze:0,vary:.6});
  const add=(to,m,...g)=>{g=g.flat().map(x=>{x=x.index?x.toNonIndexed():x;for(const k in x.attributes)if(!['position','normal','uv'].includes(k))x.deleteAttribute(k);return x});const q=new THREE.Mesh(g.length>1?mergeGeometries(g):g[0],m);to.add(q);return q},bend=(g,f)=>{const p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);f(v);p.setXYZ(i,v.x,v.y,v.z)}return smooth(g)},G=(to,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);to.add(g);return g};
  const hips=this.hips=G(this.root,0,0,0),fold=(v,k)=>{const a=Math.atan2(v.x,v.z),r=1+k*(.10*Math.sin(a*9+n3(a*2,1,v.y*2,3)*4)+.09*Math.sin(a*17+v.y*3));v.x*=r;v.z*=r*.82};
  this.skirt=add(hips,mCloth,bend(lathe([[.66,.04],[.60,.10],[.56,.35],[.48,.75],[.40,1.10],[.34,1.32],[0,1.4]],96),v=>{const k=cl(1.4-v.y);fold(v,k);if(v.y<.3)v.y+=.13*n3(Math.atan2(v.x,v.z)*4,2,2,8)}));
  const torso=this.torso=G(hips,0,1.24,0);add(torso,mCloth,bend(lathe([[.36,-.12],[.42,.12],[.52,.48],[.54,.70],[.42,.90],[.20,1.0],[0,1.02]],72),v=>{fold(v,.35);v.z+=.06*cl(v.y)}),...[1,-1].map(s=>at(bend(new THREE.SphereGeometry(.27,30,20),v=>{v.y*=.85;const n=n3(v.x*7,v.y*7,v.z*7,4);v.multiplyScalar(.92+.2*n)}),s*.48,.74,0)));
  add(torso,mIron,tube([[-.52,.62,.0],[-.50,1.05,-.02],[-.40,1.55,-.04],[0,1.80,-.04],[.40,1.55,-.04],[.50,1.05,-.02],[.52,.62,0]],.038,60,8),tube([[-.56,.66,.18],[0,.72,.36],[.56,.66,.18]],.03,30,8),tube([[-.56,.60,.0],[0,.46,.44],[.56,.60,.0]],.024,30,8),at(block(.16,.12,.14,{r:.02,bump:.006}),0,1.78,-.04),...[0,1,2,3,4,5,6].map(i=>at(new THREE.TorusGeometry(.05,.013,6,14),-.34+i*.11,.40-.05*Math.sin(i/6*3.14),.47,.3,(i&1)*1.5,0)));
  // the bell: turns about its crown
  const bell=this.bell=G(torso,0,1.70,-.04),pr=[[.02,-.02],[.13,-.03],[.19,-.08],[.215,-.18],[.235,-.36],[.27,-.52],[.33,-.66],[.375,-.72],[.38,-.755],[.345,-.76],[.30,-.70],[.24,-.52],[.205,-.34],[.18,-.16],[.10,-.09],[0,-.08]];this.bellM=add(bell,mBronze,bend(lathe(pr.slice().reverse(),80),v=>{const n=n3(v.x*9,v.y*9,v.z*9,6)-.5;v.x*=1+n*.03;v.z*=1+n*.03}),...[-.20,-.56,-.60].map(y=>at(new THREE.TorusGeometry(y>-.3?.222:y>-.58?.290:.306,.007,6,72),0,y,0,Math.PI/2)));this.bellM.name='bell';
  this.hot=add(bell,surface({tint:[.02,.012,.006],emissive:[0,0,0],rough:1,snow:0,glaze:0,porous:0,film:0,vary:0,doubleSided:true}),at(new THREE.CircleGeometry(.24,40),0,-.50,0,Math.PI/2));this.hot.name='hot';
  // the cracks: jagged strips laid on the bronze, more of them the more he is hurt
  const rad=y=>{for(let i=1;i<9;i++)if(y>=pr[i][1]){const [r0,y0]=pr[i-1],[r1,y1]=pr[i];return r0+(r1-r0)*(y-y0)/(y1-y0)}return .38},R=rng(9);this.cracks=[];for(let c=0;c<5;c++){let a=.5+c*1.31,y=-.745,side=0;const P=[],n=9-c%3;const pts=[];for(let i=0;i<=n;i++){pts.push([a,y,.013*(1-i/n)+.002]);y+=.058+R()*.025;a+=(R()-.5)*.36;}const U=(a,y,o)=>{const r=rad(y)*1.008+.004;return[Math.sin(a+o/r)*r,y,Math.cos(a+o/r)*r]};for(let i=0;i<n;i++){const [a0,y0,w0]=pts[i],[a1,y1,w1]=pts[i+1],A=U(a0,y0,-w0),B=U(a0,y0,w0),C=U(a1,y1,-w1),D=U(a1,y1,w1);P.push(...A,...B,...C,...B,...D,...C);if(i%3===1){const E=U(a1+.16*(R()>.5?1:-1),y1+.035,0),F=U(a1,y1+.012,0);P.push(...C,...D,...E,...D,...F,...E);}}void side;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(P.length/3*2),2));g.computeVertexNormals();const m=add(bell,surface({tint:[.01,.006,.004],emissive:[0,0,0],rough:.8,snow:0,glaze:0,porous:0,film:0,vary:0,doubleSided:true}),g);m.name='crack';m.userData.full=P.length/3;m.userData.noShadow=true;this.cracks.push(m);}
  const clap=this.clap=G(bell,0,-.10,0);add(clap,mIron,tube([[0,0,0],[0,-.3,0],[0,-.6,0]],.014,10,8),at(lump(.055,3,{detail:4}),0,-.62,0));
  // arms: the left hangs, the right swings the mallet
  const limb=(to,s)=>{const sh=G(to,s*.56,.74,.02);add(sh,mCloth,bend(lathe([[.15,-.52],[.17,-.3],[.16,-.05],[0,.05]].slice(),24),v=>fold(v,.3)));const el=G(sh,0,-.50,0);add(el,mSkin,lathe([[.045,-.46],[.06,-.3],[.075,-.08],[.07,0],[0,.03]],16),at(lump(.075,5+s,{detail:3}),0,-.50,.01));add(el,mIron,at(new THREE.TorusGeometry(.066,.016,8,20),0,-.38,0,Math.PI/2));return[sh,el]};
  this.L=limb(torso,1);this.R=limb(torso,-1);const hand=G(this.R[1],0,-.50,.01),mal=this.mal=G(hand,0,0,0);add(mal,mIron,at(tube([[0,-.25,0],[0,.3,0],[0,.85,0]],.022,10,8),0,0,0),at(block(.19,.20,.36,{r:.02,bump:.012,f:9}),0,.90,0),...[-.12,.12].map(z=>at(block(.215,.225,.035,{r:.01,bump:.004}),0,.90,z)));
  const S=(to,x,y,z)=>{const o=new THREE.Object3D();o.position.set(x,y,z);to.add(o);return o};this.sockets={mallet_head:S(mal,0,.90,0),bell_rim:S(bell,-.27,-.70,.25),bell_center:S(bell,0,-.50,0),chest:S(torso,0,.5,.4)};this.feet=0;}
 onEvent(f){this.fn.push(f)}say(e,d){for(const f of this.fn)f(e,d)}
 play(n,o={}){const len={toll:1.6,dizzy:2.6,stagger:.8,die:2.4,wake:.95}[n]||2;this.from=this.pose?{...this.pose}:null;this.blend=0;this.bt=o.fade??.18;this.act={n,t:0,s:o.speed||1,loop:o.loop,len,done:{}};return len/(o.speed||1)}
 setCracks(k){this.cr=k}setGlow(k){this.gl=k}
 step(p){// joints: torso x,y,z tilt, sink, shoulder x,y,z and elbow of both arms, mallet
  const q=this.act,t=q.t,P={x:.06,y:0,z:0,d:0,rx:-.15,rz:-.16,ry:0,re:-.35,rm:1.35,lx:-.10,lz:.14,le:-.30,f:0};const b=Math.sin(this.t*1.4);P.x+=.02*b;P.rx+=.03*b;
  if(q.n==='sleep'){P.x=.55+.02*b;P.d=.28;P.rx=-.7;P.re=-.1;P.lx=-.62;P.rm=2.0;}
  if(q.n==='wake'){const k=es(t/.6);P.x=.55-.62*k+.14*es((t-.6)/.35);P.d=.28*(1-k);P.rx=-.7+.5*k;P.z=.05*Math.sin(t*14)*(1-k);}
  if(q.n==='toll'){const s=t/1,k=es(s/.9),h=cl((s-.895)/.105),hh=h*h,r=es((s-1)/.5);// up behind him, then into the bronze exactly at t=1
   P.x+=-.30*k+(.62*hh)*(1-r)+.28*r*0;P.y=-.42*k+.80*hh-.38*r;P.rx+=(-2.35*k-.10*hh)*(1-r)-.3*r;P.rz+=(-.75*k+.55*hh)*(1-r);P.ry=(.35*k+.75*hh)*(1-r);P.re+=(-.55*k-1.30*hh)*(1-r);P.rm+=(.35*k-.75*hh)*(1-r);P.lx+=-.35*k*(1-r);P.lz+=.35*k*(1-r);P.d=.10*k*(1-r)+.05*hh;P.x+=.012*Math.sin(this.t*46)*k*(1-hh);if(s>=1&&!q.done.hit){q.done.hit=1;this.thv+=9;this.phv-=12;this.say('mallet_hits_bell')}}
  if(q.n==='dizzy'){const k=es(t/.35),o=es((t-2.1)/.5),m=k*(1-o);P.x=.06+.50*m+.10*Math.sin(t*3.1)*m;P.z=.20*Math.sin(t*2.6)*m;P.y=.25*Math.sin(t*2.1+1)*m;P.d=.30*m;P.rx=-.15-.35*m;P.re=-.35-.1*m;P.rm=1.35+.9*m;P.lx=-.10-2.1*m;P.lz=.14-.12*m;P.le=-.3-1.2*m;}// the free hand gropes for the bell
  if(q.n==='stagger'){const k=es(t/.08)*(1-es((t-.25)/.5));P.x=-.45*k;P.d=.12*k;P.rz-=.5*k;P.lz+=.7*k;P.z=.18*k;}
  if(q.n==='die'){const k=es(t/.9),f=es((t-.75)/.55);P.x=.15+.5*k*0-.25*es(t/.2)*(1-k)+.75*k;P.d=.42*k;P.rx=-.3-.4*k;P.lx=-.5*k;P.rm=2.1;P.f=f;P.z=.10*Math.sin(t*7)*(1-f);if(t>1.12&&!q.done.fall){q.done.fall=1;this.say('falls')}}
  if(q.n==='fall'){P.x=-.4;P.lx=-2.6;P.lz=.8;P.rx=-2.4;P.rz=-.8;P.f=0;P.z=.3*Math.sin(t*5);}
  if(this.walk>.02){const s=Math.sin(this.ph0*6.283),w=this.walk;P.z+=.075*s*w;P.y+=.10*s*w;P.d+=.05*Math.abs(Math.cos(this.ph0*6.283))*w;P.rx+=.22*s*w;P.lx-=.22*s*w;P.x+=.10*w;}
  return P}
 update(dt,{wind}={}){this.t+=dt;const q=this.act;q.t+=dt*q.s;const p=this.root.position,v=V().subVectors(p,this.old).divideScalar(Math.max(dt,1e-3));this.old.copy(p);const sp=v.length()<8?Math.hypot(v.x,v.z):0;this.walk+=(cl(sp/1.2)*(q.n==='walk'||q.n==='idle'?1:0)-this.walk)*(1-Math.exp(-dt*8));this.ph0=(this.ph0||0)+sp*dt/1.5;const st=Math.floor(this.ph0*2);if(st!==this.feet){this.feet=st;if(this.walk>.3){const c=Math.cos(this.root.rotation.y),s=Math.sin(this.root.rotation.y),k=st&1?.22:-.22;this.say('foot_down',{x:p.x+c*k,y:p.y,z:p.z-s*k,side:st&1?1:-1})}}
  let P=this.step();if(this.from&&this.blend<1){this.blend=Math.min(1,this.blend+dt/Math.max(.01,this.bt));const k=es(this.blend);for(const i in P)P[i]=this.from[i]+(P[i]-this.from[i])*k;}this.pose=P;
  this.hips.rotation.x=1.42*P.f;this.hips.position.set(0,-P.d+.10*P.f,.2*P.f);this.skirt.scale.set(1+P.d*.25,1-P.d*.35,1+P.d*.25);this.skirt.position.y=P.d*.98*(1-P.f);this.torso.rotation.set(P.x,P.y,P.z,'YXZ');this.R[0].rotation.set(P.rx,P.ry,P.rz,'YXZ');this.R[1].rotation.x=P.re;this.mal.rotation.x=P.rm;this.L[0].rotation.set(P.lx,0,P.lz,'YXZ');this.L[1].rotation.x=P.le;
  const w=wind?wind.gust(p.x,p.z)*.12:0,n=Math.ceil(dt/.006)||1,h=dt/n;for(let i=0;i<n;i++){this.thv+=(-30*Math.sin(this.th+P.x*.8-w)-this.thv*1.1)*h;this.th+=this.thv*h;this.phv+=(-46*Math.sin(this.ph)-this.phv*.8)*h;this.ph+=this.phv*h;const r=this.ph-this.th*.6;if(Math.abs(r)>.42){this.ph=this.th*.6+Math.sign(r)*.42;this.phv*=-.4}}this.bell.rotation.x=cl(this.th,-.7,.7);this.clap.rotation.x=cl(this.ph-this.th,-.45,.45);
  for(let i=0;i<5;i++){const m=this.cracks[i],k=cl(this.cr*1.5-i*.16);m.visible=k>.02;m.geometry.setDrawRange(0,Math.floor(m.userData.full/6*Math.sqrt(k))*6);const e=(.25+this.gl*1.6)*(.5+this.cr)*3;m.material.uniforms.uEmit.value.set(e,e*.36,e*.07);}
  const e=.10+this.gl*4;this.hot.material.uniforms.uEmit.value.set(e,e*.42,e*.10);this.root.updateMatrixWorld(true);}
}
