// The Giant's Bone on the running hero: two arms of bone and sinew round his own, and whatever he holds grown to a giant's size. Only what is seen. No rules, no moves, no sound, no dust in here.
//
//   import {BoneWear} from './gpu/bone-wear.js';                         WebGPU page only
//   const wear=await BoneWear.make(world,hero,assets);                   once, while loading or when the relic is put on. assets: the Assets the hero was made with (hero.o.as), which keep the six models.
//                                                                        May be waited for in the middle of a fight: nothing is seen and nothing of his is touched before the first step with grow>0
//   wear.step(dt,{left:'torch',right:'longsword',grow});                 once a picture, seconds, AFTER he stands as this picture shows him and BEFORE the lamps are followed: in world.place.update, behind hero.step
//        left, right   what he holds: 'longsword' 'dagger' 'torch' 'thornblade' 'pistol' 'harvester', or null for a bare fist. The Thorn-iron blade and the scythe take both fists, whichever hand they are named in
//        aim           (left out: as his hand has it) {l,r}: 1 the grown gun in that fist is carried before him, its bore a little toward the ground, 0 it points where his clip has it
//        shoots        {l,r}: {k,up,yaw} or nothing: so much (0..1) it looks where he shoots, yaw, and so high, radians
//        grow          0..1, nothing else: 0 he is as ever, up to .5 the bone creeps over his arms, from .35 on they swell and his weapons lie in their fists, from .5 on the weapons grow. Backwards it crumbles
//   wear.clear();                                                        at once as ever (death, restart, cut). step() with grow 0 does the same. Any time, as often as one likes
//   wear.dispose();                                                      out of the world, and off the card. The models stay in the assets: a second make() has nothing to fetch
//
// What is the caller's: hero.giant and his moves, hero.torchHeld (false puts the giant's torch out as well), the rules. What is not, while grow>0: `visible` of hero.swordMesh and of what he holds, the place of
// hero.torch, colour and range of the torch's lamp. All of that is put back exactly as it was found. Things given to him or taken away meanwhile (hero.hold) are no trouble: name them in the next step.
// To read, all in world metres as drawn (the tenth he is drawn larger is in them), and all of it reused in the next step: copy what is kept
//   wear.active                 something of it is there
//   wear.reach('l'|'r')         {a,b,r} the part of the weapon that strikes: from its guard to its point, r half its width. null as long as no grown weapon lies in that fist (grow .35). The Thorn-iron blade answers for both hands
//   wear.fist('l'|'r')          the middle of that fist, or null
//   wear.weapon('l'|'r')        Matrix4 of the weapon: its grip at the origin, the blade along +Y, or null
//   wear.mouth('l'|'r')         {p,d} where the bore of the grown gun in that fist ends and which way it looks, or null
//   wear.times('l'|'r')         how many times as large as his own a weapon without a grown file of its own (MADE) is drawn now
//   wear.elbow('l'|'r')         the giant's elbow on that side
//   wear.torch                  {at,r} the burning head of the torch and how thick it is, or null
import * as THREE from 'three';import {TSL} from 'three';import {StorageBufferAttribute} from './lib/three.webgpu.js';import {fromGLTF} from './material.js';import {BoneTorch} from './bone-torch.js';import {ITEMS} from '../js/held.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),M4=()=>new THREE.Matrix4(),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
// numbers for a moment: handed out again from the first one in every step, so that a fight leaves nothing behind to be swept up
const vs=[],qs=[];let nv=0,nq=0;const v=(x=0,y=0,z=0)=>(vs[nv++]??=V()).set(x,y,z),q=()=>(qs[nq++]??=Q()).identity(),up=t=>v(0,1,0).applyQuaternion(t),m0=M4(),m1=M4(),ONE=V(1,1,1);
const WEAPONS=['longsword','torch','dagger','thornblade'],SIDE={r:'Right',l:'Left'},BONES=21,ROW=12,HOW={snow:0,frost:0,glaze:0,film:0,porous:.35,vary:.16,ground:false,cut:.002,own:true,rest:true,lag:true};
// how his upper arm lies against his shoulder in the pose his skin was made in
const HOME={r:new THREE.Quaternion(-.42593,-.44359,.25409,.74649),l:new THREE.Quaternion(-.46046,.40633,-.25970,.74527)};
// How much light the grown torch gives (a flame this large, four metres from the arms), and how wide the flame is it comes from: close to a wide flame a surface gets no more than the flame's own brightness, close to a point it burns out
const FIRE={power:3,wide:.24,near:.13};// near: the same for his small torch, while the bone creeps over the arm beside it
// Bone that has just come is wet, and darker by this. It dries as it swells: pale from the first moment it burned out beside the small torch, half a metre from its flame
const FRESH=.45;
// Bone comes over a weapon in the order that the alpha of its picture has. It begins where the grip is there: before that the sword and the dagger, whose grips are wound with sinew, float beside the fist
const GRIP={longsword:.72,dagger:.6};
// Weapons without a grown file of their own: his very own one, as fine as it is, so many times as large round the middle of its grip. edge: what of it strikes, from and to, in its own metres. left: how far down the haft his second fist lies, his own and the giant's (whose arms are not as much longer as the haft is).
// The surface keeps its own metres (aRest), so that everything painted on it stays where it is
export const MADE={pistol:{times:4.3},fategun:{times:4.3},harvester:{times:3.3,edge:[[.06,.30,0],[.74,1.02,0]],left:[.42,1.02]},/* a hammer for one fist, and no room for a second thing */mjolnir:{times:4.2}};
const made=(name,o)=>{const D=ITEMS[name],K=MADE[name],T=new THREE.Matrix4().makeRotationZ(D.rake||0),scene=new THREE.Group(),L=[];o.scene.updateMatrixWorld(true);o.scene.traverse(m=>{if(m.isMesh)L.push(m)});
 for(const m of L){const g=m.geometry.clone().applyMatrix4(T.clone().multiply(m.matrixWorld)),P=g.attributes.position,k=D.grow;/* as large as he has it in his hand already (js/held.js: grow) */if(k)for(let i=0;i<P.count;i++){const h=P.getY(i)-k.from;if(h>0){const s=ss(h/k.over);P.setXYZ(i,P.getX(i)*(1+(k.width-1)*s),k.from+h*k.length,P.getZ(i)*(1+(k.thick-1)*s))}}const B=new Float32Array(P.count*3);for(let i=0;i<B.length;i++)B[i]=P.getComponent(i/3|0,i%3)*K.times;const G=new THREE.BufferGeometry();G.setIndex(g.index);G.setAttribute('position',new THREE.BufferAttribute(B,3));G.setAttribute('_small',new THREE.BufferAttribute(Float32Array.from({length:B.length},(_,i)=>P.getComponent(i/3|0,i%3)),3));G.setAttribute('normal',g.attributes.normal);G.setAttribute('uv',g.attributes.uv);const q=new THREE.Mesh(G,m.material);q.userData={base:D.base*K.times,tip:D.tip*K.times,was:{base:D.base,tip:D.tip}};scene.add(q)}
 const e=D.muzzle&&(o.scene.getObjectByName('muzzle')?.position.toArray()||D.muzzle);return{scene,made:K,o:D.o,mouth:e?V(...e).applyMatrix4(T):null,bore:D.muzzle?V(1,0,0).applyMatrix4(T):null}};

// Beside sword, torch and scythe the grown dagger was too small to be seen from the game's camera: its blade is longer and broader than its file, from above the guard on (as js/held.js: grow)
const LONGER={dagger:{from:.45,over:.25,length:1.55,width:1.5,thick:1.5}};
const longer=(name,m)=>{const k=LONGER[name];if(!k)return m;const G=m.geometry.clone(),P=G.attributes.position=m.geometry.attributes.position.clone();for(let i=0;i<P.count;i++){const h=P.getY(i)-k.from;if(h>0){const s=ss(h/k.over);P.setXYZ(i,P.getX(i)*(1+(k.width-1)*s),k.from+h*k.length,P.getZ(i)*(1+(k.thick-1)*s))}}const q=new THREE.Mesh(G,m.material),u=m.userData;q.name=m.name;q.userData={...u,tip:k.from+(u.tip-k.from)*k.length};return q};
// The shape of one model, for as many bodies as wear it
class Shape{
 constructor(g,name,o,part=0){this.name=name;this.made=o.made;this.o=o.o;this.mouth=o.mouth;this.bore=o.bore;let m,n0=0;o.scene.traverse(k=>{if(k.isMesh&&!m&&(!o.made||n0++===part))m=k;if(/^flame/.test(k.name))this.flame=k;if(/^left/.test(k.name))this.left=k});this.m=m=longer(name,m);
  const G=m.geometry,A=G.attributes,P=A.position,L=A._small,N=A.normal,I=A.skinIndex,W=A.skinWeight,n=this.n=P.count,F=new Float32Array(n*ROW),U=new Uint32Array(F.buffer),H=new Uint16Array(F.buffer);
  for(let i=0;i<n;i++){const o=i*ROW;F.set([P.getX(i),P.getY(i),P.getZ(i),L.getX(i),L.getY(i),L.getZ(i),N.getX(i),N.getY(i),N.getZ(i)],o);H[o*2+20]=65535;if(I)for(let k=0;k<4;k++){U[o+9]|=I.getComponent(i,k)<<(8*k);H[o*2+20+k]=Math.round(W.getComponent(i,k)*65535)}}
  this.rest=g.storage('giant '+name,F);this.G=G;this.light=thin(G,I?.026:.034);this.more=[];if(o.made&&!part)for(let i=1;i<o.scene.children.length;i++)this.more.push(new Shape(g,name+' '+i,o,i));
  if(!I){const u=m.userData;this.big=[u.base,u.tip];this.little=[u.was.base,u.was.tip];this.wide=[girth(P,...this.big),girth(L,...this.little)];let lo=1e9;for(let i=0;i<n;i++)lo=Math.min(lo,P.getY(i));this.y=[lo,u.tip]}else this.y=[-.10,1.75]}
}
// half the width of what strikes: nine corners in ten are no farther from the middle
const girth=(P,a,b)=>{const L=[];for(let i=0;i<P.count;i++)if(P.getY(i)>a&&P.getY(i)<b)L.push(Math.hypot(P.getX(i),P.getZ(i)));return L.sort((x,y)=>x-y)[L.length*.9|0]||.05};
// The same corners with far fewer triangles, for the shadow maps: all corners in one little cube become the first of them
const thin=(G,c)=>{const P=G.attributes.position,J=G.attributes.skinIndex,I=G.index.array,by=new Map(),to=new Uint32Array(P.count),out=[];for(let i=0;i<P.count;i++){const k=Math.floor(P.getX(i)/c+500)+1024*Math.floor(P.getY(i)/c+500)+1048576*Math.floor(P.getZ(i)/c+500)+(J?J.getX(i)*2**31:0);if(!by.has(k))by.set(k,i);to[i]=by.get(k)}
 const seen=new Set();for(let i=0;i<I.length;i+=3){const t=[to[I[i]],to[I[i+1]],to[I[i+2]]];if(t[0]===t[1]||t[1]===t[2]||t[2]===t[0])continue;const k=[...t].sort((a,b)=>a-b).join();if(!seen.has(k)){seen.add(k);out.push(...t)}}return new THREE.BufferAttribute(new Uint32Array(out),1)};

// One mesh whose corners wgsl/bone-skin.wgsl writes
class Body{
 constructor(w,shape,side,mat){this.w=w;this.shape=shape;const g=w.g,n=shape.n,{index,attributes:A}=shape.G,G=this.G=new THREE.BufferGeometry(),S=this.simple=new THREE.BufferGeometry();G.setIndex(index);S.setIndex(shape.light);G.setAttribute('uv',A.uv);G.setAttribute('aRest',shape.made?A._small:A.position);
  this.out=['position','normal','aPrev'].map(k=>{const a=new StorageBufferAttribute(n,4);g.b.createStorageAttribute(a);G.setAttribute(k,a);return a});S.setAttribute('position',this.out[0]);G.boundingSphere=S.boundingSphere=new THREE.Sphere(V(),1e4);
  this.f=new Float32Array(BONES*8+8);this.u=new Uint32Array(this.f.buffer);this.U=g.buf('giant now',this.f.byteLength,GPUBufferUsage.UNIFORM);this.f.set([shape.y[0],1/(shape.y[1]-shape.y[0])],BONES*8+2);this.u[BONES*8+4]=n;
  const m=this.mesh=new THREE.Mesh(G,mat);m.name='giants '+shape.name+' '+side;m.frustumCulled=false;m.visible=false;m.userData={own:true,dynamic:true,simple:S};w.root.add(m)}
 // cover: how much of it is there (the picture's alpha is the order in which the surface comes, what is below uAlpha is not there yet). size: how grown. dry: 0 fresh .. 1
 show(cover,size,dry=1){if(!this.mesh.visible){this.mesh.visible=true;this.new=true}const u=this.mesh.material.uniforms;/* iron has .99 and is there from the first moment */u.uAlpha.value=cover>=1?-1:Math.min(.98,(GRIP[this.shape.name]||1)*(1-cover*.985));u.uTint.value.setScalar(mix(FRESH,1,dry));const f=this.f,o=BONES*8;f[o]=ss(size);f[o+1]=size;this.due=true}
 hide(){this.mesh.visible=false;this.due=false}
 // turn and way of one bone as a dual quaternion: R its turn, X where its joint is, c where that rests
 bone(i,R,X,c){const p=this.w.H.p,f=this.f,o=i*8,t=v().copy(c).applyQuaternion(R),x=X.x-p.x-t.x,y=X.y-p.y-t.y,z=X.z-p.z-t.z;f[o]=R.x;f[o+1]=R.y;f[o+2]=R.z;f[o+3]=R.w;f[o+4]=.5*(x*R.w+y*R.z-z*R.y);f[o+5]=.5*(y*R.w+z*R.x-x*R.z);f[o+6]=.5*(z*R.w+x*R.y-y*R.x);f[o+7]=-.5*(x*R.x+y*R.y+z*R.z)}
 // into the encoder that draws the shadow maps next
 bend(e,fresh){if(!this.mesh.visible)return;const g=this.w.g,B=a=>g.b.get(a).buffer;if(this.due||this.asked){this.u[BONES*8+5]=this.new||fresh?1:0;g.d.queue.writeBuffer(this.U,0,this.f);this.asked=this.due;this.due=this.new=false}
  this.w.kernel.run(e,this.on??={S:this.U,rest:this.shape.rest,oP:B(this.out[0]),oN:B(this.out[1]),oW:B(this.out[2])},this.shape.n/64)}
 free(){const g=this.w.g;this.mesh.removeFromParent();this.G.dispose();this.simple.dispose();for(const a of this.out)if(g.b.get(a).buffer)g.b.destroyAttribute(a);this.mesh.material.dispose();this.U.destroy()}
}

// One arm: how it follows his own. All turns and places in the world and as long as his bones have them, the tenth he is drawn larger comes at the very end (larger())
class Arm{
 constructor(w,shape,s){this.w=w;this.s=s;this.body=new Body(w,shape,s,fromGLTF(shape.m.material,HOW));const b=this.b={},J=w.H.J;w.H.root.traverse(o=>{for(const k of ['Shoulder','Arm','ForeArm','Hand'])if(o.name===SIDE[s]+k)b[k]=o});this.low=[];b.ForeArm.traverse(o=>{if(J.includes(o))this.low.push(o)});this.kept=this.low.map(M4);
  const B=shape.m.skeleton.bones;this.id=Object.fromEntries(B.map((b,i)=>[b.name.replace(/_\d+$/,''),i]));this.up=B.map(b=>B.indexOf(b.parent));this.big=B.map(b=>b.position.clone());this.little=B.map(b=>V(...b.userData.small));const grip=B[this.id.wrist].children.find(c=>/^grip/.test(c.name));this.gripBig=grip.position.clone();this.gripLittle=V(...grip.userData.small);this.gripTurn=grip.quaternion.clone();
  /* where the joints rest in the frame of the arm, grown and small */const sum=L=>{const R=[];L.forEach((p,i)=>R.push(this.up[i]<0?p.clone():p.clone().add(R[this.up[i]])));return R};this.restBig=sum(this.big);this.restLittle=sum(this.little);
  this.R=B.map(Q);this.X=B.map(()=>V());for(const k of ['pS','e','k','f','grip'])this[k]=V();for(const k of ['qS','qU','qF','qH'])this[k]=Q();this.fist=V()}
 along(j){return mix(this.little[this.id[j]].y,this.big[this.id[j]].y,this.l)}
 // where his own upper arm, forearm and hand have it
 begin(l){const {b}=this,turn=(t,o)=>t.setFromRotationMatrix(m0.extractRotation(o.matrixWorld));turn(this.qS,b.Shoulder);turn(this.qU,b.Arm);turn(this.qF,b.ForeArm);turn(this.qH,b.Hand);this.pS.setFromMatrixPosition(b.Arm.matrixWorld);this.l=l;this.grip.lerpVectors(this.gripLittle,this.gripBig,l);this.Lu=this.along('fore1');this.Lf=this.along('fore2')+this.along('fore3')+this.along('wrist');this.place()}
 place(){this.e.set(0,this.Lu,0).applyQuaternion(this.qU).add(this.pS);this.k.set(0,this.Lf,0).applyQuaternion(this.qF).add(this.e);this.f.copy(this.grip).applyQuaternion(this.qH).add(this.k)}
 get blade(){return up(this.gripTurn).applyQuaternion(this.qH)}
 point(d){/* the weapon in this fist shows that way */this.qH.premultiply(q().setFromUnitVectors(this.blade,d));this.place()}
 // the fist to a place in the world, the hand turned as it is; the elbow stays on the side where it was
 reach(to){const d=v().copy(to).sub(v().copy(this.grip).applyQuaternion(this.qH)).sub(this.pS),a=this.Lu,b=this.Lf,r=cl(d.length(),Math.abs(a-b)+.02,(a+b)*.999);d.normalize();const x=(a*a-b*b+r*r)/(2*r),h=Math.sqrt(Math.max(0,a*a-x*x)),o=v().copy(this.e).sub(this.pS);o.addScaledVector(d,-o.dot(d));if(o.lengthSq()<1e-6)o.set(0,-1,0).addScaledVector(d,d.y);o.normalize();const e=v().copy(this.pS).addScaledVector(d,x).addScaledVector(o,h),k=v().copy(this.pS).addScaledVector(d,r);
  this.qU.premultiply(q().setFromUnitVectors(up(this.qU),v().copy(e).sub(this.pS).normalize()));this.qF.premultiply(q().setFromUnitVectors(up(this.qF),k.sub(e).normalize()));this.place()}
 // a fist round a grip is free to turn about it (d: the length of the grip): where the wrist would be bent too hard it does, and the arm follows. Never at once: two turns in a second at most
 ease(d,to,dt){const was=q().copy(this.qH),about=a=>{this.qH.setFromAxisAngle(d,a).multiply(was);this.reach(to)};let t=0;for(let i=0;i<5;i++){const y=up(this.qF),h=up(this.qH),k=ss((y.angleTo(h)-.25)/.8);if(k<=0)break;y.addScaledVector(d,-y.dot(d));h.addScaledVector(d,-h.dot(d));if(y.lengthSq()<1e-3||h.lengthSq()<1e-3)break;y.normalize();h.normalize();t+=k*Math.atan2(v().crossVectors(h,y).dot(d),h.dot(y));about(t)}const o=this.eased??t,w=t-o,most=12.6*dt;this.eased=o+cl(Math.atan2(Math.sin(w),Math.cos(w)),-most,most);about(this.eased)}
 // so long an arm would drag its fist through the ground: the whole of it is raised, outward, as far as it takes
 lift(){const need=mix(.05,.36,this.l),d=v().copy(this.f).sub(this.pS),low=this.w.floor(this.f)+need-this.f.y;if(low<=0)return;const r=d.length(),y=cl((d.y+low)/r,-1,1),h=v(d.x,0,d.z),side=v(this.s==='r'?-1:1,0,0).applyQuaternion(q().setFromRotationMatrix(m0.extractRotation(this.w.H.root.matrixWorld))).setY(0).normalize();h.addScaledVector(side,.35).setY(0).normalize();const t=q().setFromUnitVectors(d.normalize(),h.multiplyScalar(Math.sqrt(1-y*y)).setY(y));for(const k of ['qU','qF','qH'])this[k].premultiply(t);this.place()}
 // all the bones. c: how much of the arm is there, g: how grown
 dress(c,g){const {id,R,X,qU,qF,qH,l,body}=this;/* how far the hand is turned against the forearm, about its length: the three pieces share it */const r=q().copy(qF).invert().multiply(qH);if(r.w<0)r.set(-r.x,-r.y,-r.z,-r.w);const tw=q().set(0,r.y,0,r.w).normalize(),part=(i,k)=>R[i].copy(qF).multiply(q().slerp(tw,k));
  R[id.cap].copy(this.qS).multiply(HOME[this.s]).slerp(qU,.6);R[id.upper].copy(qU);part(id.fore1,.17);part(id.fore2,.5);part(id.fore3,.83);R[id.wrist].copy(qH);
  for(let i=0;i<R.length;i++){const u=this.up[i];if(i>id.wrist)R[i].copy(R[u]);if(u<0||i===id.upper)X[i].copy(this.pS);else/* the forearm is one straight bone: only its turning is shared out */X[i].lerpVectors(this.little[i],this.big[i],l).applyQuaternion(i===id.fore1?qU:i>=id.fore2&&i<=id.wrist?qF:R[u]).add(X[u]);
   const t=R[i];if(u>=0&&t.dot(R[u])<0)t.set(-t.x,-t.y,-t.z,-t.w);body.bone(i,t,X[i],v().lerpVectors(this.restLittle[i],this.restBig[i],l))}
  body.show(c,g,ss(g));this.fist.copy(this.f).applyMatrix4(this.w.tenth)}
}

// The grown Thorn-iron has no picture of what glows in it: it glows where the light of the sky does not get to, deep between the thorns, and its edges when it has struck (js/held.js: edge). As strongly as his own does at that moment
const embers=l=>({edge:true,paint:({ao,em,PN,n3,s,al,me,N,Vw})=>{const {vec3,smoothstep,float}=TSL;al.assign(al.mul(1.9).add(.022));me.mulAssign(.5);sky({em,N,Vw,PN,n3,al});const n=n3(PN.mul(3.1).add(vec3(0,s.time.mul(-.12),0))).r;em.addAssign(vec3(1,.075,0).mul(smoothstep(float(.62),float(.22),ao)).mul(n.mul(1.2).add(.4)).mul(l.rest))}});
// His own hammer has flat colours only, too plain at this size: dark pitted iron, a band of knots along both long edges of the head, a lozenge between the forks, bright worn chamfers, leather round the haft. x, y, z in its own small metres
const forged=({iron,knot},forks)=>({paint:({al,ro,me,ao,N,PN,P,n3,sat,em,Vw})=>{const {vec2,vec3,float,texture,smoothstep,mix,select,cross,dot,dFdx,dFdy,abs,sign,normalize,max}=TSL,dx=dFdx(PN).toVar(),dy=dFdy(PN).toVar(),n=abs(cross(dx,dy)).toVar(),front=n.z.greaterThan(max(n.x,n.y)).toVar(),side=n.x.greaterThan(n.y),of=v=>select(front,v.xy,select(side,v.zy,v.xz)),get=(t,v,m)=>texture(t,of(v).div(m)).grad(of(dx).div(m),of(dy).div(m)).rgb;
 const y=PN.y.sub(.3828).toVar(),X=abs(PN.x).toVar(),Y=abs(y).toVar(),head=smoothstep(.272,.284,PN.y).toVar(),face=select(front,float(1),0).mul(smoothstep(.1155,.1145,X)).mul(head).toVar(),fe=get(iron,PN,.21).toVar(),pit=sat(dot(fe,vec3(4))).toVar();
 /* the bands, the lozenge, and the raised lips of both */const D=X.div(.040).add(Y.div(.048)).toVar(),band=smoothstep(.0440,.0448,Y).mul(face).mul(smoothstep(1.0,1.04,D)).toVar(),loz=smoothstep(1.04,1.0,D).mul(face).toVar(),m=vec2(.066,.022),q=vec2(PN.x,Y.sub(.044)).div(m),r=vec2(PN.x.sub(.033),y.sub(.011)).div(m),g=t=>texture(knot,t).grad(vec2(dx.x,dx.y).div(m),vec2(dy.x,dy.y).div(m)).r,kn=mix(g(q),g(r),loz).toVar(),lip=max(band.mul(max(smoothstep(.0482,.0470,Y),smoothstep(.0625,.0636,Y))),loz.mul(smoothstep(.80,.84,D))).toVar(),orn=max(band,loz).mul(lip.oneMinus()).toVar(),fork=forks?max(band,loz).oneMinus():float(0);
 const worn=smoothstep(.174,.180,X).mul(head).mul(n3(PN.mul(9)).r.mul(.9).add(.35)).toVar(),wrap=smoothstep(.236,.232,PN.y).toVar(),cord=abs(PN.y.mul(34).add(PN.x.mul(sign(PN.z)).mul(16)).fract().sub(.5)).toVar();
 const h=pit.mul(.0035).add(orn.mul(sat(kn.mul(2.2))).mul(.006)).add(lip.mul(.006)).toVar();
 const c=fe.mul(vec3(5.5,5.7,6.0)).add(.008).mul(mix(float(1),1.9,sat(worn))).toVar();c.assign(mix(c,vec3(.46,.45,.43).mul(sat(kn.mul(2.4)).mul(.95).add(.05)),orn));c.assign(mix(c,vec3(.48,.47,.45),lip));
 c.assign(mix(c,vec3(.030,.021,.016).mul(smoothstep(.02,.16,cord).mul(.8).add(.2)).mul(pit.mul(.6).add(.7)),wrap));h.assign(mix(h,smoothstep(0,.3,cord).mul(.010),wrap));c.assign(mix(c,vec3(.005,.006,.008),fork));al.assign(c);
 ro.assign(mix(mix(float(.74).sub(pit.mul(.26)).sub(worn.mul(.12)),.40,max(lip,orn.mul(sat(kn.mul(2))))),.86,max(wrap,fork)));me.assign(mix(float(.42),0,max(wrap,fork)));ao.mulAssign(mix(float(1),sat(kn.mul(2)).mul(.5).add(.5),orn));if(!forks)sky({em,N,Vw,PN,n3,al});
 /* what stands out of it bends the light */const a=dFdx(P).toVar(),b=dFdy(P).toVar(),u=cross(b,N).toVar(),w=cross(N,a).toVar(),k=dot(a,u).toVar(),t=u.mul(dFdx(h)).add(w.mul(dFdy(h))).mul(sign(k)).mul(4.2/1.6).toVar();N.assign(normalize(N.mul(max(abs(k),1e-9)).sub(t.mul(fork.oneMinus()))))}});
// Steel this large, four metres over the lamps, had nothing but the night to mirror and was a black bar: worn as it is it scatters the light it gets, and the sky lies along its edges
const sky=({em,N,Vw,PN,n3,al})=>{const {vec3,smoothstep,dot,abs}=TSL,f=smoothstep(.45,1,abs(dot(N,Vw)).oneMinus());em.addAssign(vec3(.034,.046,.062).mul(f).mul(n3(PN.mul(5)).r.add(.4)));/* and what the snow all round throws back at it, most of it from above */em.addAssign(al.mul(vec3(.115,.125,.145)).mul(N.y.mul(.4).add(.6)))};
const worn=()=>({paint:o=>{const {vec3,mix,dot}=TSL,{al,ro,me}=o,l=dot(al,vec3(.33));al.assign(mix(al,vec3(l),.5).mul(1.7).add(vec3(.045,.046,.048)));me.mulAssign(.45);ro.assign(mix(ro,.42,.5));sky(o)}});
// A weapon in one of the fists
class Grown{
 constructor(w,shape,s){this.w=w;this.s=s;this.shape=shape;const own=w.forge&&/^mjolnir/.test(shape.name)?{...HOW,...forged(w.forge)}:shape.name==='dagger'?{...HOW,...worn()}:shape.name==='longsword'?{...HOW,paint:sky}:shape.name==='thornblade'?{...HOW,...embers(this.lit={rest:TSL.uniform(0),edge:0})}:shape.made?{...HOW,...(shape.o||{}),...{own:true,rest:true,lag:true,snow:0,glaze:0,film:0,cut:.002}}:HOW;this.body=new Body(w,shape,s,fromGLTF(shape.m.material,own));/* the other surfaces of the same thing (the cracks of the gun) */this.more=shape.more.map(q=>new Body(w,q,s,fromGLTF(q.m.material,w.forge&&/^mjolnir/.test(q.name)?{...own,...forged(w.forge,true)}:own)));this.shown=[this.body,...this.more];this.matrix=M4();this.way={a:V(),b:V(),r:0};this.turn=Q()}
 at(k,s){return mix(this.shape.little[k],this.shape.big[k],ss(s))}
 // the point of the blade lies on the ground, not in it: how far its direction has to rise
 clears(f,d,s){const L=this.at(1,s),t=v().copy(f).addScaledVector(d,L),low=this.w.floor(t)+.05-t.y;if(low<=0)return d;const y=cl((t.y+low-f.y)/L,-1,1);return v(d.x,0,d.z).normalize().multiplyScalar(Math.sqrt(1-y*y)).setY(y)}
 lie(arm,s,c){const {way,matrix}=this,k=this.w.H.modelScale||1;this.size=s;this.turn.copy(arm.qH).multiply(arm.gripTurn);for(const b of this.shown){b.bone(0,this.turn,arm.f,v());b.show(c,s)}matrix.compose(arm.f,this.turn,ONE).premultiply(this.w.tenth);const E=this.shape.made?.edge;if(E){const t=mix(1,this.shape.made.times,ss(s));way.a.fromArray(E[0]).multiplyScalar(t).applyMatrix4(matrix);way.b.fromArray(E[1]).multiplyScalar(t).applyMatrix4(matrix)}else{way.a.set(0,this.at(0,s),0).applyMatrix4(matrix);way.b.set(0,this.at(1,s),0).applyMatrix4(matrix)}way.r=k*mix(this.shape.wide[1],this.shape.wide[0],ss(s))}
 hide(){for(const b of this.shown)b.hide()}
 // what glows in his own (o, js/held.js) glows in this one
 glows(o){if(!o)return;if(this.lit){this.lit.rest.value=.20*Math.min(3.2,(o.glow??1)*(o.swell??1));const e=.10*(o.edge||0);this.body.mesh.material.uniforms.uEmit.value.set(e,e,e)}else if(this.shape.name==='mjolnir'){/* the lightning in it, surface by surface */let i=0;o.traverse(m=>{if(m.isMesh&&m.material.k&&this.shown[i])this.shown[i++].mesh.material.uniforms.uEmit.value.copy(m.material.k.emit.value)})}else if(o.swell!==undefined&&ITEMS[this.shape.name]?.glow){const v=ITEMS[this.shape.name].glow*o.glow*o.swell;for(const b of this.shown){const m=b.mesh.material;if(m.emissiveMap||m.userData.o?.emissiveMap)m.uniforms.uEmit.value.set(v,v,v)}}}
 // the bore looks along d (world), the gun upright: the turn of the hand that holds it so
 along(arm,d,k){if(k<=0)return;const z=v().crossVectors(d,v(0,1,0)).normalize(),y=v().crossVectors(z,d),t=q().setFromRotationMatrix(m0.makeBasis(d,y,z)).multiply(q().setFromAxisAngle(v(0,0,1),-Math.atan2(this.shape.bore.y,this.shape.bore.x))).multiply(q().copy(arm.gripTurn).invert());arm.qH.slerp(t,k);arm.place()}
 get mouth(){const t=mix(1,this.shape.made.times,ss(this.size));return{p:V().copy(this.shape.mouth).multiplyScalar(t).applyMatrix4(this.matrix),d:V().copy(this.shape.bore).transformDirection(this.matrix)}}
}
const TWO=new Set(['thornblade','harvester']);

export class BoneWear{
 static async make(world,hero,assets){const g=world.g,load=n=>{const f='assets/relics/bone/'+n+'.glb';return assets.once('g'+f,()=>assets.g.loadAsync(new URL('../'+f,import.meta.url).href).then(o=>assets.fit(o)))},names=['arm-r','arm-l',...WEAPONS],/* what this page knows of the others: one that does not come is only not to be seen */more=Object.keys(MADE).filter(n=>ITEMS[n]),own=n=>assets.once('g'+ITEMS[n].url,()=>assets.gear(ITEMS[n].url)).then(o=>made(n,o)).catch(e=>{console.warn('bone-wear: no '+n+', '+(e?.message||e));return null});
  const [files,extra,iron,knot]=await Promise.all([Promise.all(names.map(load)),Promise.all(more.map(own)),...['iron','knot'].map(n=>assets.tex('assets/relics/bone/mjolnir-'+n+'.webp',true).catch(()=>null)),g.files['bone-skin']?0:g.load(['bone-skin'])]);const w=new BoneWear(world,hero,Object.fromEntries([...names.map((n,i)=>[n,files[i]]),...more.map((n,i)=>[n,extra[i]]).filter(e=>e[1])]),iron&&knot&&{iron,knot});w.fire2=await BoneTorch.make(world,w.shapes.torch.flame);w.fire=await BoneTorch.make(world,w.shapes.torch.flame);await g.ready();await w.ahead();return w}
 constructor(world,hero,files,forge){this.world=world;this.forge=forge;this.H=hero;this.g=world.g;this.grow=0;this.kernel=this.g.giant??=this.g.kernel('giant skin',['bone-skin']);this.root=new THREE.Group();this.root.name='giants bone';this.root.matrixAutoUpdate=false;this.tenth=M4();this.figure=hero.root.children.find(m=>m.isMesh);this.held={l:null,r:null};this.age={l:9,r:9};this.hidden=new Set();
  this.shapes=Object.fromEntries(Object.entries(files).map(([n,o])=>[n,new Shape(this.g,n,o)]));const S=this.shapes;this.arms={r:new Arm(this,S['arm-r'],'r'),l:new Arm(this,S['arm-l'],'l')};this.things={r:{},l:{}};for(const n of [...WEAPONS,...Object.keys(MADE).filter(n=>S[n])])for(const s of TWO.has(n)?['r']:['r','l'])this.things[s][n]=new Grown(this,S[n],s);
  this.bodies=[...Object.values(this.arms),...Object.values(this.things).flatMap(o=>Object.values(o))].flatMap(x=>x.shown||[x.body]);world.join({root:this.root});const mine=new Set(this.bodies.map(b=>b.mesh));const l=this.lamp=world.lamps.find(l=>l.kind==='torch'),C=world.shadows.cast;if(l)for(const n of ['r','l'])this.things[n].torch.body.mesh.userData.lamp=l.i;
  /* the shadow maps look for a figure two metres round its middle, and this is ten metres across: a lamp that takes big things (his torch, a toll) draws it on every side, the others where he stands */this.casts=C.filter(o=>mine.has(o.m));for(const o of [...this.casts]){const all={...o,wide:true};if(l)o.src={userData:{lamp:l.i}};C.push(all);this.casts.push(all)}
  this.early=e=>{if(!this.active)return;const T=world.torch;/* the small fire is out as long as the big one burns. Torch.step lights it anew in every picture */if(this.fire?.active&&T?.s===hero){T.sim.on=false;if(T.sp)T.sp.off=true}this.wide();for(const b of this.bodies)b.bend(e,this.jump);this.jump=false};world.early.push(this.early);
  /* his own forearms and hands are inside the giant's: while the bone holds him everything from the elbow down is drawn in to the elbow. Only for the drawing of his skin, his bones stay as they are */const me=this;this.skin=function(...a){const k=me.inside=me.thinned();if(k>=1)return me.skin0.apply(this,a);const L=[me.arms.r,me.arms.l];for(const x of L){const p=v().setFromMatrixPosition(x.b.ForeArm.matrixWorld);m1.makeScale(k,k,k).setPosition(p.x*(1-k),p.y*(1-k),p.z*(1-k));x.low.forEach((o,i)=>{x.kept[i].copy(o.matrixWorld);o.matrixWorld.premultiply(m1)})}try{return me.skin0.apply(this,a)}finally{for(const x of L)x.low.forEach((o,i)=>o.matrixWorld.copy(x.kept[i]))}}}
 // every shader before it is needed: the arms grow in half a second, and none of that is there to wait for one
 async ahead(){const r=this.g.r,c=new THREE.PerspectiveCamera();c.coordinateSystem=THREE.WebGPUCoordinateSystem;for(const b of this.bodies)b.mesh.visible=true;const was=r.getRenderTarget();r.setRenderTarget(this.world.pipe.g5);let p;/* three asks this, not the target, whether the picture has distances (world.js, shaders). Without it what is made ready here fits nothing, and all of it is built again when he first lifts the weapon */const deep=r.depth;r.depth=true;try{p=r.compileAsync(this.root,c,this.world.solid)}finally{r.depth=deep;r.setRenderTarget(was);for(const b of this.bodies)b.mesh.visible=false}await p}
 // He is drawn a tenth larger than his bones are (hero.js: modelScale), about the ground under his feet, and what he holds with him. So is all of this, here and nowhere else: the very matrix that lies between his bones and his skin.
 // Never put it through hero.swell() as well
 larger(){const R=this.H.root.matrixWorld,f=this.figure;return this.H.modelScale?this.tenth.compose(f.position,f.quaternion,f.scale).premultiply(R).multiply(m1.copy(R).invert()):this.tenth.identity()}
 thinned(){return 1-.97*ss((this.grow-.44)/.1)}
 floor(p){return this.world.ground?.(p.x,p.z)??this.H.p.y}
 get active(){return this.grow>0}
 lies(s){const t=this.held.two||this.held[s];return this.grow>0&&t?.body.mesh.visible?t:null}
 reach(s){return this.lies(s)?.way??null}
 weapon(s){return this.lies(s)?.matrix??null}
 mouth(s){const t=this.lies(s);return t?.shape.mouth?t.mouth:null}
 // so many times as large as his own that weapon is now
 times(s){const t=this.lies(s);return t?.shape.made?mix(1,t.shape.made.times,ss(t.size)):1}
 elbow(s){return this.grow>0?V().copy(this.arms[s].e).applyMatrix4(this.tenth):null}
 fist(s){return this.grow>0?this.arms[s].fist:null}
 get torch(){return this.grow>0&&this.fire.active?{at:this.fire.source,r:this.fire.track[3]}:null}

 step(dt,{left=null,right=null,grow=0,aim=null,shoots=null}={}){const G=cl(+grow||0);if(this.gone)return;if(!(G>0)){this.clear();return}nv=nq=0;dt=Math.max(0,+dt||0);const {H,world,arms,held}=this,p=H.p;
  if(!this.active)this.enter();const before=this.thinned();this.grow=G;const c=cl(G/.5),g=cl((G-.35)/.65),s=cl((G-.5)/.5),l=ss(g);
  this.larger();if(this.root.position.distanceTo(p)>1.5)this.jump=true;this.root.position.copy(p);this.root.matrix.makeTranslation(p.x,p.y,p.z).premultiply(this.tenth);this.root.updateMatrixWorld(true);if(this.jump)for(const b of this.bodies)b.mesh.userData.prevM.copy(b.mesh.matrixWorld);
  // what lies in the fists. A weapon that comes while he is a giant grows by itself
  const both=TWO.has(left)?left:TWO.has(right)?right:null,two=!!both,want={r:both||right,l:two?null:left};for(const h of ['r','l']){const n=want[h],t=n?this.things[h][n]:null;if(n&&!t&&!this.told){this.told=true;console.warn('bone-wear: no grown '+n)}if(t!==held[h]){held[h]?.hide();held[h]=t;this.age[h]=g>0&&this.age[h]>=0?0:9}else this.age[h]+=dt}held.two=two?held.r:null;
  const size=h=>Math.min(s,cl(this.age[h]/.35)),there=h=>Math.min(cl((G-.35)/.4),cl(this.age[h]/.2)),{r,l:L}=arms;
  for(const h of ['r','l']){const a=arms[h];a.begin(l);a.lift();const w=held[h];if(w?.shape.bore){/* a gun: carried it looks before him and down, but never into the ground */const S=shoots?.[h],k=Math.max(aim?.[h]??0,S?.k||0);if(k>0){const L=mix(1,w.shape.made.times,ss(size(h)))*.46,s=h==='l'?1:-1,low=this.floor(a.f)+.34-a.f.y,e=Math.max(-.42,Math.asin(cl(low/L,-1,.5)))*(1-(S?.k||0))+(S?S.k*S.up:0),y=H.yaw+s*.10+(S?S.k*(S.yaw-H.yaw-s*.10):0),c=Math.cos(e);w.along(a,v(Math.sin(y)*c,Math.sin(e),Math.cos(y)*c),k)}}else if(w&&!two)a.point(w.clears(a.f,a.blade,size(h)))}
  if(two){/* one weapon in both fists. The right one leads it; where the left one cannot get to the grip the right one comes toward it */const w=held.r,z=size('r'),gap=w.shape.made?mix(...w.shape.made.left,l):mix(.20,-w.shape.left.position.y,l),far=(L.Lu+L.Lf)*.985;let d=v().copy(w.clears(r.f,r.blade,z));for(let i=0;i<8;i++){r.point(d);L.point(d);const o=v().copy(r.f).addScaledVector(d,-gap).sub(v().copy(L.grip).applyQuaternion(L.qH)).sub(L.pS),over=o.length()-far;if(over<=.002)break;r.reach(v().copy(r.f).addScaledVector(o.normalize(),-over*1.02));d=w.clears(r.f,r.blade,z)}r.point(d);L.point(d);const to=v().copy(r.f).addScaledVector(d,-gap);L.reach(to);L.ease(d,to,dt);this.miss=L.f.distanceTo(to)}else{L.eased=undefined;this.miss=0}
  r.dress(c,g);L.dress(c,g);for(const h of ['r','l'])if(held[h]){if(g>0){held[h].lie(arms[h],size(h),there(h));held[h].glows(H.holds[h]||(two?H.both:null))}else held[h].hide()}
  this.own(g>0);this.burn(dt,g>0);if(Math.abs(this.thinned()-before)>.5)this.redraw()}
 // his own weapons go the moment the giant's lie in the fists, at first in the same size. Whoever gave him something else meanwhile has made that visible himself
 own(there){const H=this.H,out=new Set();if(there)for(const h of ['r','l']){const o=H.holds[h];if(o&&(this.held.two||this.held[h]))out.add(o===H.longsword&&h==='r'&&H.swordMesh?H.swordMesh:o)}for(const o of this.hidden)if(!out.has(o)){this.hidden.delete(o);this.bare(o)}for(const o of out){this.hidden.add(o);o.visible=false}}
 bare(o){const H=this.H;if(o===H.swordMesh)H.dress();else if(H.holds.l===o||H.holds.r===o)o.visible=o!==H.torchModel||H.wantTorch!==false}
 // a second torch in the other fist burns as well. The lamp is the one of the first
 also(dt,h){const o=h==='l'?'r':'l',t=h&&this.held[o];if(t&&t===this.things[o].torch&&this.H.torchHeld!==false&&this.age[o]>=0&&t.body.mesh.visible)this.fire2.step(dt,t.matrix,t.size,true);else if(this.fire2.active)this.fire2.clear()}
 // the torch: hero.torch, where his lamp hangs, goes to the grown head, and the fire is bone-torch.js
 burn(dt,there){const H=this.H,h=this.held.l&&this.held.l===this.things.l.torch?'l':this.held.r&&this.held.r===this.things.r.torch?'r':null,t=h&&this.held[h],own=H.torchModel,l=this.lamp,lit=!!t&&H.torchHeld!==false&&!!own;this.also(dt,h);
  if(!t){this.unburn();return}const s=there?t.size:0,k=ss(s),F=t.shape.flame;
  if(there&&H.torch?.parent){this.home??=H.torch.position.clone();const at=v().fromArray(F.userData.small).lerp(F.position,k).applyMatrix4(t.matrix);H.torch.parent.updateWorldMatrix(true,false);H.torch.position.copy(at.applyMatrix4(m0.copy(H.torch.parent.matrixWorld).invert()));H.torch.position.y+=.21;H.torch.updateWorldMatrix(false,true)}else if(this.home){H.torch.position.copy(this.home);this.home=null}
  if(l){this.lamp0??={c:l.colU.value.clone(),range:l.range};const f=mix(1,FIRE.power,k);l.colU.value.copy(this.lamp0.c).multiplyScalar(f);l.range=this.lamp0.range*Math.sqrt(f);this.big=k;this.close=ss(this.grow/.35)}
  this.fire.step(dt,there?t.matrix:own?.matrixWorld||t.matrix,s,lit)}
 // Two numbers go straight into what the card gets, because the rules set the lamp's own anew in every picture, after us: how wide the flame is (weapons-fight.js), and that his rolling and a roar, which blow a torch in his hand
 // nearly out (fight-show.js), do little to a fire of this size four metres above him. Put out it is out
 wide(){const l=this.lamp,k=this.big,F=this.g.lampF;if(!l||!this.lamp0)return;const o=l.i*24,u=l.up??1,a=l.live.value.w;F[o+3]=Math.max(F[o+3],FIRE.near*this.close,FIRE.wide*k);if(this.fire.active&&u>0&&u<1){const b=a*u**(-.85*k),m=b/a;F[o+4]*=m;F[o+5]*=m*(.9+.1*b)/(.9+.1*a);F[o+6]*=m*(.8+.2*b)/(.8+.2*a)}this.g.d.queue.writeBuffer(this.g.lampB,o*4,F,o,8)}
 unburn(){const H=this.H,l=this.lamp,T=this.world.torch;if(this.fire?.active){this.fire.clear();/* the small one's sparks do not fly in from where the big one was */if(T)T.n=0}if(this.home){H.torch.position.copy(this.home);H.torch.updateWorldMatrix(true,true);this.home=null}if(this.lamp0){l.colU.value.copy(this.lamp0.c);l.range=this.lamp0.range;this.lamp0=null}this.big=0}
 enter(){const H=this.H;this.jump=true;this.root.position.copy(H.p);this.age.l=this.age.r=-1;/* somebody else's change to it may still lie over ours from last time */if(!this.stuck){this.skin1=Object.hasOwn(H,'skin');this.skin0=H.skin;H.skin=this.skin}}
 // his skin once more, for this picture: his hands are back at once
 redraw(){this.H.skin(this.H.t)}
 clear(){if(!this.active)return;nv=nq=0;const H=this.H,thin=this.inside<1;this.grow=0;for(const b of this.bodies)b.hide();if(this.fire2?.active)this.fire2.clear();this.held={l:null,r:null};this.own(false);this.unburn();this.stuck=H.skin!==this.skin;if(!this.stuck){if(this.skin1)H.skin=this.skin0;else delete H.skin}for(const a of Object.values(this.arms))a.eased=undefined;if(thin)H.skin(H.t);this.inside=1}
 dispose(){if(this.gone)return;this.clear();this.gone=true;const w=this.world,out=(l,f)=>{const i=l.indexOf(f);if(i>=0)l.splice(i,1)};this.fire?.dispose();this.fire2?.dispose();out(w.early,this.early);w.solid.remove(this.root);const mine=new Set(this.bodies.map(b=>b.mesh));w.dynamic=w.dynamic.filter(m=>!mine.has(m));const S=w.shadows;for(const o of this.casts){out(S.cast,o);o.u.destroy();o.ib.destroy()}for(const b of this.bodies)b.free();for(const s of Object.values(this.shapes))s.rest.destroy()}
}
