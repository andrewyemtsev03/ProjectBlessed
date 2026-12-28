// The Hanged Man's Hand as one sees it: the black water (relic-flood.js), the arms (relic-arm.js), earth and drops (relic-bits.js). Its rules and its clock are js/relic-hand.js, and nothing here changes them.
//   const h=await RelicHand.load(world);  h.follow(hands)       hands: the Hands of js/relic-hand.js. In a fight that is all: fight-fx.js loads it, weapons-skills.js steps the rules
// Light and shadow are the place's own: arms are bodies like any other (material.js, shadows.js), the water mirrors the last finished picture. While no hand is called nothing is drawn, no pass runs and no arm is bent.
import * as THREE from 'three';import {frame} from './frame.js';import {surface} from './material.js';import {vec3,float,mix,smoothstep,normalize} from 'three/tsl';import {aim,TIME} from '../js/relic-hand.js';import {Arm,model,skin} from './relic-arm.js';import {Flood,FILES as F1} from './relic-flood.js';import {Bits,FILES as F2,WATER,EARTH,STRAW} from './relic-bits.js';
export const FILES=[...F1,...F2];
const R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2;
export class RelicHand{
 // kinds: which arms are made ready. Everything is loaded and built before the fight begins
 static async load(w,kinds=['a']){const g=w.g;if(!FILES.every(f=>g.files[f]))await g.load(FILES.filter(f=>!g.files[f]));const as=(await 0,w.subject?.o?.as);const M=await Promise.all(kinds.map(k=>model(as,k)));return new RelicHand(w,M)}
 constructor(w,M){this.w=w;this.flood=new Flood(w);this.bits=new Bits(w);const mats=new Map(),mat=(m,rope)=>{if(!mats.has(m))mats.set(m,skin(m,rope));return mats.get(m)};this.arms=M.map(m=>{const a=new Arm(w,m,mat);a.heap=heap();a.busy=null;a.age=0;w.join({root:a.root,softs:a.softs});w.join({root:a.heap});a.root.userData.relic=a.heap.userData.relic=true;return a});this.t=w.t;this.v=V();this.fresh=true;
  w.early.push(()=>this.step());w.shine.push((p,tD)=>this.bits.draw(p,tD))}
 follow(H){this.H=H;H.on((k,d)=>this.told(k,d))}
 // one of its arms for one of the rules'
 take(a){let q=this.arms.find(x=>x.busy===a)||this.arms.find(x=>!x.busy);if(q&&!q.busy){q.busy=a;q.age=0;q.first=true;q.more=undefined;for(const r of q.ropes)r.live=false}return q}
 told(k,d){const f=this.flood,c=this.H.now,fx=this.w.fx;
  if(k==='flood'){f.begin(d.at,d.e.reach??14);const s=Math.sin(d.yaw),q=Math.cos(d.yaw),x=d.at.x+s*.45,z=d.at.z+q*.45,y=this.y(x,z,d.at.y);this.quake(d.at,.5);f.drop(x,z,.5,.10);this.splash(x,y,z,.35,46,2.6,18)}
  else if(k==='breaks'){const b=d.arm.base,q=this.take(d.arm);if(q)q.broke=0;this.quake(b,.75);f.drop(b.x,b.z,.95,.16);f.drop(b.x,b.z,.45,.10);this.splash(b.x,b.y,b.z,.62,620,10.5,560);for(let i=0;i<10;i++)fx?.g?.puff(b.x+pn()*.6,b.y+.2,b.z+pn()*.6,pn()*1.2,.8+R(),pn()*1.2,.7+R()*.6,.3+R()*.25,.25)}
  else if(k==='lands'){const g=d.arm.grip,y=this.y(g.x,g.z,d.arm.base.y);this.quake(g,.8);f.drop(g.x,g.z,.9,.10);this.splash(g.x,y,g.z,Math.min(1.1,g.r+.4),70,3.4,30)}
  else if(k==='sinks'){const b=d.arm.base;f.drop(b.x,b.z,.8,.05)}
  else if(k==='gone'){const b=d.arm.base;f.drop(b.x,b.z,.7,.10);this.splash(b.x,b.y,b.z,.4,26,1.9,6);for(const q of this.arms)if(q.busy===d.arm){q.busy=null;q.show(false);q.heap.visible=false}}
  else if(k==='over'){f.end();for(const q of this.arms){q.busy=null;q.show(false);q.heap.visible=false}if(d.cut)this.bits.clear()}}
 y(x,z,or){return this.w.ground(x,z)??or}
 quake(p,k){const fx=this.w.fx,s=this.w.subject?.p;if(!fx?.cam||!s)return;fx.cam.shake=Math.max(fx.cam.shake,k*cl(1.25-Math.hypot(p.x-s.x,p.z-s.z)/14))}
 // it breaks through: a crown of black water, clods that go up nearly straight and fall round about
 splash(x,y,z,r,water,v,earth){const B=this.bits,soil=this.w.own?.soil;for(let i=0;i<water;i++){const a=R()*TAU,q=r*(.75+.45*R()),s=Math.sin(a),c=Math.cos(a),k=R()**1.2,up=v*(.22+.70*k),o=v*(.10+.24*R())*(1.15-.5*k);B.throw(WATER,x+s*q,y+.05,z+c*q,s*o+pn()*.3,up,c*o+pn()*.3,.010+.044*R()**2.2,y)}
  for(let i=0;i<earth;i++){const a=R()*TAU,q=r*(.3+.9*R()),s=Math.sin(a),c=Math.cos(a),k=R()**1.3,up=v*(.22+.72*k),o=v*(.08+.26*R())*(1.2-.6*k),big=R()**3.2,straw=soil&&R()<.16;B.throw(straw?STRAW:EARTH,x+s*q,y+.1,z+c*q,s*o,up,c*o,straw?.012+.016*R():soil?.024+.15*big:.018+.10*big,y+.02,.12)}}

 // before each picture
 step(){const w=this.w,t=w.t,dt=Math.min(.05,Math.max(0,t-this.t));this.t=t;if(this.fresh){this.fresh=false;for(const q of this.arms){q.show(false);q.heap.visible=false}}
  const c=this.H?.now;if(!c||!this.flood.on){this.bits.flush();return}const f=this.flood;f.step(c,dt);f.sw.length=0;
  // his own feet, and whoever wades in it
  if(dt>0){const s=w.subject?.p;if(s){const p=this.was??=V().copy(s);f.drag(s.x,s.z,(s.x-p.x)/dt,(s.z-p.z)/dt,.24,dt);p.copy(s)}}
  c.arms.forEach((a,i)=>{const b=a.base;/* the water swells where one is coming */if(a.phase==='under'){const k=ss(a.born-.24,a.born,c.t);if(k>0&&c.front>f.way(b.x,b.z))f.swell(i,b.x,b.z,.42*k*k,.55+.35*k);return}if(a.phase==='gone')return;const q=this.take(a);if(!q)return;this.draw(q,a,c,i,t,dt)});this.bits.flush()}
 draw(q,a,c,i,t,dt){const f=this.flood,b=a.base,m=aim(a,t),hold=a.phase==='hold',W=q.wet;q.show(true);q.age+=dt;q.slip=(q.slip??0)*Math.exp(-dt*5);const pull=hold?a.pull:0;q.strain=(q.strain??0)+((hold?.45+.55*pull:a.phase==='open'?.2:.12)-(q.strain??0))*(1-Math.exp(-dt*8));
  q.pose(dt,{base:b,...m,p:m.p,out:a.out,close:a.close,r:a.grip.r,limb:a.grip.ax!==undefined,strain:q.strain,slip:q.slip,t,seed:a.seed});
  // the swell falls back as a wave, and as long as it stands there it stirs the water
  if(q.age<.30)f.swell(i,b.x,b.z,.30*(1-q.age/.30)**2,.9+q.age*2);if(dt>0){const u=q.rippled=(q.rippled??0)-dt;if(u<0){q.rippled=.11+R()*.16;const k=a.phase==='rise'||a.phase==='sink'?1:.25+.5*pull;f.drop(b.x+pn()*.25,b.z+pn()*.25,.34,.020*k)}}
  // it comes out streaming and dries only slowly; the earth falls off it
  W.x=.42+.58*Math.exp(-q.age*.45);W.y=.35+1.5*Math.exp(-q.age*1.3);W.z=this.before(q,W.z,dt);
  const g=this.y(b.x,b.z,b.y),fall=(kind,n,size)=>{for(q[kind]=(q[kind]??0)+n*dt;q[kind]>=1;q[kind]--){const u=R(),x=this.v;if(R()<.5)x.lerpVectors(q.elbow,q.wristAt,u);else x.set(b.x,b.y,b.z).lerp(q.elbow,.15+.85*u);if(x.y<g+.3)continue;const r=.42;f.on&&kind===WATER&&R()<.10&&f.drop(x.x,x.z,.10,.010);this.bits.throw(kind,x.x+pn()*r,x.y-.2-R()*.25,x.z+pn()*r,pn()*.35,-.2-R()*.6,pn()*.35,size*(.5+1.2*R()*R()),g,kind===EARTH?.12:0)}};fall(WATER,(a.phase==='sink'?90:34)+620*Math.exp(-q.age*1.9),.022);fall(EARTH,5*pull+190*Math.exp(-q.age*2.3),.055);
  // the torn ground round it
  const h=q.heap,k=a.phase==='sink'?1-ss(.35,1,a.q):ss(0,.10,q.age);h.visible=true;h.position.set(b.x,b.y-.34*(1-k)-.02,b.z);h.rotation.y=a.seed*TAU;h.scale.set(.75+.25*k,.35+.65*k,.75+.25*k);for(const m of h.children)m.userData.wet=W}
 // does it stand between the eye and him? Then it opens round him
 before(q,was,dt){const A=frame.uSeeA.value,B=frame.uSeeB.value,M=frame.uVPn.value,p=this.v,asp=A.z||1.78;let on=0;if(A.w>0){const a=[A.x*asp,A.y],e=[B.x*asp-a[0],B.y-a[1]],l=e[0]*e[0]+e[1]*e[1]||1e-6,L=[[q.busy.base,q.elbow],[q.elbow,q.wristAt],[q.wristAt,q.fing[2]?.tipAt||q.wristAt]];for(const [u,v] of L)for(let i=0;i<=6;i++){p.set(u.x+(v.x-u.x)*i/6,u.y+(v.y-u.y)*i/6,u.z+(v.z-u.z)*i/6);const w=-V().copy(p).applyMatrix4(frame.uV.value).z;if(w<.3||w>A.w-.2)continue;p.applyMatrix4(M);const x=(p.x*.5+.5)*asp-a[0],y=.5-p.y*.5-a[1],k=cl((x*e[0]+y*e[1])/l),d=Math.hypot(x-e[0]*k,y-e[1]*k),r=.55*frame.uP.value.elements[5]*.5/w;if(d<B.z*1.35+r){on=1;break}}}return was+(on-was)*(1-Math.exp(-dt*(on?14:6)))}
}
// clods the arm has pushed up round itself, one mesh
function heap(){const P=[],I=[],ico=new THREE.IcosahedronGeometry(1,3),src=ico.attributes.position,map=new Map(),pts=[],idx=[];for(let i=0;i<src.count;i++){const k=[src.getX(i),src.getY(i),src.getZ(i)].map(v=>v.toFixed(3)).join();if(!map.has(k)){map.set(k,pts.length);pts.push(V().fromBufferAttribute(src,i))}idx.push(map.get(k))}let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let n=0;n<110;n++){const a=n*2.399+r()*.7,big=n<26,d=big?.50+.30*r():.55+1.05*r()**1.4,z=big?.10+.13*r():.025+.075*r()**1.6,c=V(Math.sin(a)*d,big?.02+.09*r():.03*r()*(1.6-d),Math.cos(a)*d),e=new THREE.Euler(r()*6,r()*6,r()*6),sx=.8+.6*r(),sy=.55+.4*r(),o=P.length/3,q1=r()*9;for(const p of pts){/* broken, not washed round: flat faces knocked off it */let k=1;for(let e=0;e<7;e++){const a=q1*7+e*2.1,h=Math.sin(e*1.7+q1),g=Math.sqrt(1-h*h),d=p.x*Math.sin(a)*g+p.y*h+p.z*Math.cos(a)*g,w=.52+.30*Math.abs(Math.sin(q1*3+e*5));if(d>w)k=Math.min(k,w/d)}k*=1+.10*Math.sin(p.x*7+q1)*Math.sin(p.y*8+q1*2)+.07*Math.sin(p.z*13+p.x*9+q1);const u=p.clone().multiplyScalar(z*k);u.x*=sx;u.y*=sy;u.applyEuler(e);if(big)u.y*=1.15;u.add(c);P.push(u.x,u.y,u.z)}for(const i of idx)I.push(o+i)}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(P.length/3*2),2));G.setIndex(I);G.computeVertexNormals();
 const m=new THREE.Mesh(G,surface({dynamic:true,snow:0,frost:0,glaze:0,film:0,porous:0,vary:.2,metal:0,paint:({al,ro,N,G,PN,fA,fN,fR,n3})=>{const a=n3(PN.mul(1.9)).rg,b=n3(PN.mul(6.1).add(.4)).rg;al.assign(mix(vec3(.012,.008,.005),vec3(.048,.032,.020),b.g).mul(mix(float(.55),1.15,a.r)));ro.assign(mix(float(.55),.9,b.r));N.assign(normalize(N.add(vec3(b.r.sub(.5),a.g.sub(.5),b.g.sub(.5)).mul(1.0))));const w=smoothstep(.42,.70,a.g.add(PN.y.mul(-1.4)));fA.assign(w.mul(.55));fN.assign(normalize(mix(N,G,.5)));fR.assign(.16)}}));m.frustumCulled=false;m.castShadow=true;m.name='relic heap';m.userData={dynamic:true};const g=new THREE.Group();g.name='relic heap';g.add(m);return g}
