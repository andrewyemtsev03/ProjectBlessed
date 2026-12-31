// Who and what is on stage in the fight. The enemy is whoever fight-foes.js says was chosen; what he brings stands in his own file (fight-foe.js). fight.html points place.js, place-shrine.js and subject.js at this file (import map), so main.js boots as it is and gets
// the real place with the fight's lamps and the enemy in it, and the hero as its subject. As long as hero.js is missing, a stand-in with the same interface plays him.
import * as THREE from 'three';
import * as Original from './place.js';import {Subject as Wanderer} from './subject.js';
import {surface} from './material.js';import {Hanging,Swing} from './life.js';
import {MAXL} from './glsl.js';import {LOOK} from './fight-look.js';import {seeThrough,ready} from './fight-fx.js';import {lathe,smooth,rng} from './kit.js';import {FOES,chosen} from './fight-foes.js';import {there,make} from './fight-foe.js';
export const {atmosphere,kindle,PROPS,DRESS}=Original;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=new URLSearchParams(location.search),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),es=x=>{x=cl(x);return x*x*(3-2*x)};
export const stage={size:1};// what the rules (fight.js) pick up: place, hero, enemy, lamps, real:{hero,enemy}, foe: the enemy's module, who: his name in the list, size: how big he is against his file
// He moves, swings, strikes and tumbles in the size he was made in, and is drawn smaller about the point he stands on. So whatever meets in his file (iron and bronze, sole and stone, rim and snow) meets here as well.
// The ground is handed to him as he would see it from there. toWorld: a place he names, as it is on the stage
export const sized=(e,k)=>{const R=e.root,P=R.position,up=e.update.bind(e);stage.size=k;e.radius*=k;e.height*=k;const toWorld=v=>v.sub(P).multiplyScalar(k).add(P);
 e.update=(dt,o)=>{const G=e.ground,first=e.first;if(G)e.ground=(x,z)=>{const y=G(P.x+(x-P.x)*k,P.z+(z-P.z)*k);return y===null||y===undefined?null:P.y+(y-P.y)/k};R.scale.setScalar(1);up(dt,o);e.ground=G;R.scale.setScalar(k);R.updateMatrixWorld(true);
  /* where every point was a frame ago is reckoned from this */const b=e.bend,m=R.matrixWorld.elements;if(b){b.last.set(m);if(first){const X=b.pos.array,Z=b.prev.array;for(let i=0;i<X.length;i+=3)for(let j=0;j<3;j++)Z[i+j]=m[j]*X[i]+m[4+j]*X[i+1]+m[8+j]*X[i+2]+m[12+j]}}};return toWorld};

// his numbers laid over LOOK
const own=(b,a=LOOK)=>{for(const k in b||{})if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k])own(b[k],a[k]);else a[k]=b[k]};
/* ---- the place ---- */
export async function build(ctx){const own1=FOES[chosen].place,place=await(own1?await import(own1):Q.get('place')==='shrine'||!Original.build?await import('./place-shrine.js'):Original).build(ctx);stage.place=place;stage.ctx=ctx;
 if(!own1&&(Q.get('place')==='shrine'||!Original.build)&&!place.parts?.hung)await dress(ctx,place);
 if(globalThis.VISTA_PLACE==='shrine'&&location.pathname.endsWith('/gpu-fight.html'))await (await import('./shrine-chest.js')).mountChest(ctx.assets,place);
 // listed almost dark (power), so that baked light and reflections do not count on them; fight-fx.js turns them up to so many times full.
 // he and the blows light the place like any lamp. on: they follow these points
 const foe=stage.foe=await import(FOES[chosen].file);stage.who=chosen;stage.listed=FOES[chosen];stage.real={hero:false,enemy:false};own(foe.look);const mine=new Set();place.root.traverse(m=>mine.add(m));const his=await foe.cast({ctx,place,stage});/* what came in with them and stands still, a carcass, is not of the place: its baked file fits all the same (gpu/shadows.js) */place.root.traverse(m=>{if(!mine.has(m))m.userData.guest=true});if(place.id==='field'&&chosen==='serpent')/* effigies in the wheat round her */stage.planted=await(await import('./field-crows.js')).Crows.make(ctx,place);const hit=stage.hitAt=new THREE.Object3D();place.root.add(hit);
 // tall props dissolve around the hero when he stands behind them
 place.root.traverse(m=>{if(m.isMesh&&!m.userData.dynamic&&/^(post|waymarker|lantern_bracket|brazier|coals?)(_|$)/.test(m.name||(m.parent?.children[0]?.name==='brazier'?'coals':'')))seeThrough(m.material)});
 place.lights=[...place.lights.slice(0,MAXL-3-his.length),...his,{pos:[0,-90,0],on:hit,color:[1,.45,.14],power:1e-3,full:9,radius:.05,range:6,kind:'steady',near:.04,each:1,shadow:false,fight:'hit'}];
 const st=place.start;place.start=w=>{st?.(w);foe.enter?.(w,stage);stage.planted?.enter(w);ready(w)};return place}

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
