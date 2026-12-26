// The owner's hero out of the painted game, walking through the Vista: red hood and cape, longsword in the right hand, the torch raised in the left, a small lantern on his belt.
// Takes the place of subject.js: same class name, same calls (make, step, stand, enter() of world.js, onStep, p, v, yaw, root, torch, torchModel).
// The model is assets/hero/hero.glb (tools/vista/hero/build.mjs). The clips move his skeleton; the feet are then held where they landed, the torch arm is raised, the cape
// and the tabard are simulated in the shared wind (cloth.js), hood, mantle and the torn hem hang on springs in it, and the graphics card bends the meshes once a frame into plain buffers. The renderer sees ordinary geometry with aPrev, nothing new.
import * as THREE from 'three';
import {fromGLTF} from './material.js';import {Cloth,Edge} from './cloth.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),M4=()=>new THREE.Matrix4(),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
export const PACE={walk:2.7,run:4.6};// metres per second, the stand-in's
// the ways he moves: hero.gait='stalk' quick and low, 'trudge' heavy and slower, 'old' the painted game's recordings. pace: metres per second, walk and run with shift
export const GAITS={stalk:{walk:'walk',run:'run',pace:PACE},trudge:{walk:'walk_trudge',run:'run_trudge',pace:{walk:1.75,run:4.1}},old:{walk:'walk_old',run:'run_old',pace:PACE}};
// what the cloth cannot pass: from joint to joint, radius at either end, metres (measured on the model)
const FLESH=[['Hips','Spine2',.150,.155],['LeftUpLeg','LeftArm',.115,.085],['RightUpLeg','RightArm',.115,.085],['LeftUpLeg','LeftLeg',.125,.088],['RightUpLeg','RightLeg',.125,.088],['LeftLeg','LeftFoot',.092,.075],['RightLeg','RightFoot',.092,.075],['LeftFoot','LeftToeBase',.070,.055],['RightFoot','RightToeBase',.070,.055],['LeftArm','LeftForeArm',.070,.056],['RightArm','RightForeArm',.070,.056]];
const TC=4,TR=8;// the tabard: points across and down
const SINK=.022;// how deep his boots stand in the snow
const UP=V(0,1,0),A=V(),B=V(),C=V(),E=V(),F=V(),q0=Qn(),q1=Qn(),q2=Qn(),m0=M4();

// ---- the meshes are bent here, once a frame, by the graphics card itself (transform feedback): place, normal and where every point was a frame ago
const SKIN=`#version 300 es
precision highp float;layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aS;layout(location=3) in uvec4 aJ;layout(location=4) in vec4 aW;
layout(location=5) in uvec4 aK;layout(location=6) in vec4 aL;layout(std140) uniform Bones{mat4 bone[128];};uniform mat4 uToRoot;uniform vec4 uEdge[3];/* how far the air takes hood, mantle, hem: metres; how much they flutter */uniform vec2 uAir;/* way the air has gone, gust */out vec3 oP,oN,oW;
void main(){mat4 m=bone[aJ.x]*aW.x+bone[aJ.y]*aW.y+bone[aJ.z]*aW.z+bone[aJ.w]*aW.w;vec3 w=(m*vec4(aP,1.)).xyz,n=normalize(mat3(m)*aN);
 int k=int(aS.x+.001);float s=clamp(aS.x-float(k),0.,1.);/* aS.x: which cloth, and how freely it hangs */
 if(k==4){mat4 c=bone[aK.x]*aL.x+bone[aK.y]*aL.y+bone[aK.z]*aL.z+bone[aK.w]*aL.w;w=mix(w,(c*vec4(aP,1.)).xyz,s);n=normalize(mix(n,normalize(mat3(c)*aN),s));}
 else if(k>0&&s>.001){vec4 e=uEdge[k-1];float l=length(e.xyz),a=uAir.x,h=aS.y*3.;vec3 d=e.xyz/max(l,1e-4),q=vec3(-d.z,0.,d.x);float u=dot(w,d),v=dot(w,q);/* waves that run along the edge with the wind */
  float f=sin(u*17.-a*6.2+v*5.+h)*.6+sin(u*31.-a*11.3-v*11.+w.y*9.)*.4,g=sin(u*13.-a*5.1+w.y*14.+h);vec3 o=e.xyz*(1.+.35*f)+(n*f+q*g*.6+vec3(0.,g*.5,0.))*e.w;float i=dot(o,n);/* never into the body */if(i<0.)o-=n*i*.9;w+=o*s;n=normalize(n+(d*f+q*g)*s*min(1.,e.w*14.)*.45);}
 oW=w;oP=(uToRoot*vec4(w,1.)).xyz;oN=mat3(uToRoot)*n;gl_Position=vec4(0);}`;
class Bend{
 constructor(r,parts,joints,sheet){this.r=r;const gl=this.gl=r.getContext(),n=this.n=parts.reduce((s,p)=>s+p.geometry.attributes.position.count,0),all=(k,z,T)=>{const a=new T(n*z);let o=0;for(const p of parts){const q=p.geometry.attributes[k];for(let i=0;i<q.count;i++)for(let e=0;e<z;e++)a[o++]=q.getComponent(i,e);}return a};
  const sh=(t,s)=>{const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error('hero: '+gl.getShaderInfoLog(q));return q},p=this.prog=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,SKIN));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'#version 300 es\nprecision lowp float;void main(){}'));gl.transformFeedbackVaryings(p,['oP','oN','oW'],gl.SEPARATE_ATTRIBS);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('hero: '+gl.getProgramInfoLog(p));
  this.uR=gl.getUniformLocation(p,'uToRoot');this.uA=gl.getUniformLocation(p,'uAir');this.uE=gl.getUniformLocation(p,'uEdge');gl.uniformBlockBinding(p,gl.getUniformBlockIndex(p,'Bones'),0);this.bones=new Float32Array(128*16);if(joints>128)throw Error('hero: too many bones');
  const buf=(t,d,u)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,u);return b};gl.bindVertexArray(null);this.ubo=buf(gl.UNIFORM_BUFFER,this.bones.byteLength,gl.DYNAMIC_DRAW);this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);
  [['position',3,Float32Array],['normal',3,Float32Array],['uv1',2,Float32Array],['skinIndex',4,Uint8Array],['skinWeight',4,Float32Array],[sheet.J,4,Uint8Array],[sheet.W,4,Float32Array]].forEach(([k,z,T],i)=>{buf(gl.ARRAY_BUFFER,typeof k==='string'?all(k,z,T):k,gl.STATIC_DRAW);gl.enableVertexAttribArray(i);if(T===Uint8Array)gl.vertexAttribIPointer(i,z,gl.UNSIGNED_BYTE,0,0);else gl.vertexAttribPointer(i,z,gl.FLOAT,false,0,0);});gl.bindVertexArray(null);
  this.out=['position','normal','world','prev'].map(()=>buf(gl.ARRAY_BUFFER,n*12,gl.DYNAMIC_COPY));gl.bindBuffer(gl.ARRAY_BUFFER,null);this.tf=gl.createTransformFeedback();gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,this.tf);[0,1,2].forEach(i=>gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,i,this.out[i]));gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);r.resetState();
  this.attr=Object.fromEntries([['position',0],['normal',1],['aPrev',3]].map(([k,i])=>[k,new THREE.GLBufferAttribute(this.out[i],gl.FLOAT,3,4,n)]));this.fresh=true;}
 run(toRoot,air,edge){const gl=this.gl,copy=()=>{gl.bindBuffer(gl.COPY_READ_BUFFER,this.out[2]);gl.bindBuffer(gl.COPY_WRITE_BUFFER,this.out[3]);gl.copyBufferSubData(gl.COPY_READ_BUFFER,gl.COPY_WRITE_BUFFER,0,0,this.n*12);gl.bindBuffer(gl.COPY_READ_BUFFER,null);gl.bindBuffer(gl.COPY_WRITE_BUFFER,null);};if(!this.fresh)copy();
  gl.useProgram(this.prog);gl.bindVertexArray(this.vao);gl.bindBufferBase(gl.UNIFORM_BUFFER,0,this.ubo);gl.bufferSubData(gl.UNIFORM_BUFFER,0,this.bones);gl.uniformMatrix4fv(this.uR,false,toRoot.elements);gl.uniform2f(this.uA,...air);gl.uniform4fv(this.uE,edge);
  gl.bindBuffer(gl.ARRAY_BUFFER,null);gl.enable(gl.RASTERIZER_DISCARD);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,this.tf);gl.beginTransformFeedback(gl.POINTS);gl.drawArrays(gl.POINTS,0,this.n);gl.endTransformFeedback();gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);gl.disable(gl.RASTERIZER_DISCARD);gl.bindVertexArray(null);
  if(this.fresh){copy();this.fresh=false;}this.r.resetState();}
}

export class Hero{
 // o.material(glTF material, name): other surfaces than the Vista's (the test page). o.halo: false leaves the broken halo away
 static async make(as,place,o={}){const base=new URL('../assets/hero/',import.meta.url).href,[g,data,torch,weave]=await Promise.all([as.once('ghero',()=>as.g.loadAsync(base+'hero.glb').then(g=>as.fit?as.fit(g):g)),fetch(base+'hero.json').then(r=>r.json()),place.torch?as.glb('assets/shrine/props/torch.glb',{snow:0,glaze:0,film:0,ground:false},{cloth_pitch:{emissive:[2.6,.55,.07],ember:true}}):null,o.material?null:as.set('rough_linen')]);return new Hero(as.r,g,data,place,torch,weave,o)}
 constructor(r,g,data,place,torch,weave,o){this.root=new THREE.Group();this.root.name='hero';this.o=o;const c=place.camera?.game||{},s=c.start||[0,0];this.p=V(s[0],0,s[1]);this.yaw=c.yaw??Math.PI;this.v=V();this.wind=V();this.g=0;this.t=0;this.phase=0;this.mix=0;this.go=0;this.data=data;this.act=null;this.low=0;
  const parts=[];g.scene.updateMatrixWorld(true);g.scene.traverse(m=>{if(m.isSkinnedMesh)parts.push(m)});const sk=parts[0].skeleton;this.inv=sk.boneInverses;
  // a skeleton of his own, so that the file can be used twice
  const own=new Map();this.J=sk.bones.map(b=>{const n=new THREE.Object3D();n.name=b.name;n.position.copy(b.position);n.quaternion.copy(b.quaternion);n.matrixAutoUpdate=true;own.set(b,n);return n});sk.bones.forEach((b,i)=>own.get(b.parent)?.add(this.J[i]));this.root.add(this.J[0]);this.b=Object.fromEntries(this.J.map((n,i)=>(n.userData.i=i,[n.name,n])));this.bind=Object.fromEntries(['Spine2','Hips'].map(n=>[n,this.inv[this.b[n].userData.i]]));
  this.capeJ=this.J.filter(n=>n.name.startsWith('cape_')).map(n=>{const [,c,r]=n.name.split('_').map(Number);n.removeFromParent();return[n.userData.i,c*2,r*2]});this.cloth(parts,data);
  this.film=Object.fromEntries(g.animations.map(a=>{const only=data.clips[a.name].only,T=a.tracks.filter(t=>!t.name.startsWith('cape_')).map(t=>{const [n,k]=t.name.split('.');return{b:this.b[n],n,rot:k==='quaternion',v:t.values}}).filter(t=>!only||only.includes(t.n)),F=a.tracks[0].times.length;return[a.name,{T,F,len:a.duration,only}]}));
  this.clips=Object.keys(this.film);this.sockets=Object.fromEntries(['hand_r','hand_l','belt_lantern','sword_tip','sword_base'].map(n=>[n,this.b[n]]));this.heard=new Set();this.sweep=[];this.drive=null;this.torchHeld=true;this.held=1;this.out=null;
  this.moved=[...new Set(Object.values(this.film).flatMap(c=>c.T.map(t=>t.b)))].map(b=>({b,q:Qn(),p:b.name==='hand_r'?b.position.clone():null}));this.slot=new Map(this.moved.map(m=>[m.b,m]));this.hip=V();
  // meshes
  this.bend=new Bend(r,parts,this.J.length+TC*TR,this.sheet);let at=0;const wv=weave&&{map:weave.normal,strength:.55};
  for(const p of parts){const G=p.geometry,n=G.attributes.position.count,name=p.material.name,h=new THREE.BufferGeometry(),K=metres(G);if(name==='hero_halo'&&o.halo===false){at+=n;continue;}for(const k in this.bend.attr)h.setAttribute(k,this.bend.attr[k]);
   const uv=new Float32Array(this.bend.n*2),a=G.attributes.uv,ix=G.index,I=new Uint32Array(ix.count);for(let i=0;i<n;i++){uv[(at+i)*2]=a.getX(i)*K;uv[(at+i)*2+1]=a.getY(i)*K;}h.setAttribute('uv',new THREE.BufferAttribute(uv,2));for(let i=0;i<I.length;i++)I[i]=ix.getX(i)+at;h.setIndex(new THREE.BufferAttribute(I,1));h.boundingSphere=new THREE.Sphere(V(0,1,0),2);at+=n;
   for(const t of ['map','normalMap','roughnessMap','emissiveMap'])if(p.material[t])p.material[t].anisotropy=16;
   const m=o.material?o.material(p.material,K):fromGLTF(p.material,{own:true,scale:K,ground:false,glaze:0,...({hero_cloth:{doubleSided:true,snow:.36,porous:.45,film:.2,vary:.32,foliage:.10,bump:1.25,emissive:[2.4,1.7,1.0],detail:{...wv,scale:K*7}},hero_sleeves:{snow:.22,porous:.4,film:.3,vary:.3,bump:.8},hero_sword:{snow:.10,porous:0,film:0,vary:.12,bump:1},hero_halo:{snow:.30,porous:0,film:0,vary:.3}}[name]||{})});
   const q=new THREE.Mesh(h,m);q.name=name;q.frustumCulled=false;q.userData={dynamic:true,own:true};this.root.add(q);}
  if(torch){torch.traverse(m=>{if(m.isMesh){m.userData.dynamic=true;m.frustumCulled=false;}});this.torchModel=torch;this.hand=this.b.hand_l;this.hand.add(torch);this.torch=new THREE.Object3D();this.torch.position.set(0,.62,-.007);this.hand.add(this.torch);}
  this.lantern=this.b.belt_lantern;
  // where a foot lands and leaves the ground, as parts of a stride, out of the clips' own records
  const st=k=>data.clips[k].stance||data.clips[k].plantedFrames.map(s=>{const n=s.length-1,l=s.slice(0,n);let a=0;while(!(l[a]==='1'&&l[(a+n-1)%n]==='0'))a++;let e=0;while(l[(a+e)%n]==='1')e++;return[a/n,e/n]});
  this.ways=Object.fromEntries(Object.entries(GAITS).map(([k,g])=>{const w=data.clips[g.walk],r=data.clips[g.run],W=this.film[g.walk],R=this.film[g.run];return[k,{...g,w:g.walk,r:g.run,st:[st(g.walk),st(g.run)],speed:[w.speed,r.speed],stride:[w.speed*W.len,r.speed*R.len],long:[W.len,R.len],fresh:!!w.stance}]}));this.gait=o.gait||'stalk';
  this.lean={x:0,z:0,vx:0,vz:0,y:0,vy:0,a:V(),v:V(),head:0,chest:0,hip:0,rate:0};
  this.feet=['Left','Right'].map((n,i)=>({i,s:i?-1:1,hip:this.b[n+'UpLeg'],knee:this.b[n+'Leg'],ankle:this.b[n+'Foot'],toe:this.b[n+'ToeBase'],lock:V(),off:V(),y:0,down:false,was:false,step:-1,from:V(),yaw:0,out:0}));
  this.sole=(()=>{A.setFromMatrixPosition(m0.copy(this.inv[this.b.LeftToeBase.userData.i]).invert());return A.y})();{const p=n=>V().setFromMatrixPosition(M4().copy(this.inv[this.b[n].userData.i]).invert());this.long=p('LeftUpLeg').distanceTo(p('LeftLeg'))+p('LeftLeg').distanceTo(p('LeftFoot'));this.reach=.7*1.67*data.height/1.9;}this.pose('idle',0,1);this.set();this.place();this.skin(0);}
 // one moment of a clip, laid over what is there
 pose(name,t,w){const c=this.film[name],n=c.F-1,x=cl(t/c.len)*n,i=Math.min(x|0,n-1),f=x-i;for(const {b,rot,v} of c.T){const s=this.slot.get(b);if(!rot){A.fromArray(v,i*3).lerp(B.fromArray(v,i*3+3),f);(s.p||this.hip).lerp(A,Math.min(1,w));continue;}q0.fromArray(v,i*4).slerp(q1.fromArray(v,i*4+4),f);if(w>=1)s.q.copy(q0);else s.q.slerp(q0,w);}}
 set(){for(const {b,q,p} of this.moved){b.quaternion.copy(q);if(p)b.position.copy(p);}this.b.Hips.position.copy(this.hip);}
 place(){this.root.position.copy(this.p);this.root.position.y-=SINK;this.root.rotation.y=this.yaw;this.root.updateMatrixWorld(true);}
 get gait(){return this.way_}
 set gait(n){if(!this.ways[n])throw Error('hero: he moves '+Object.keys(this.ways).join(', '));const old=this.G;this.G=this.ways[n];this.way_=n;/* the stride goes on where it was */if(old&&old!==this.G)this.phase=(this.phase-old.st[0][0][0]+this.G.st[0][0][0]+1)%1;}
 // which foot he sets off with: the one that is behind on the way he goes
 setOff(){const d=Math.hypot(this.v.x,this.v.z)||1,x=this.v.x/d,z=this.v.z/d,[l,r]=this.feet.map(f=>{A.setFromMatrixPosition(f.toe.matrixWorld);return A.x*x+A.z*z}),i=l<=r?0:1,s=this.G.st[0][1-i];this.phase=(s[0]+s[1]*.30)%1;}
 // what he looks like now, to blend out of: joints as set, before feet and arms are corrected
 keep(){return{q:this.moved.map(m=>m.q.clone()),p:this.moved.map(m=>m.p?.clone()),h:this.hip.clone()}}
 blend(from,k){if(k>=1)return;this.moved.forEach((m,i)=>{m.q.copy(q0.copy(from.q[i]).slerp(m.q,k));if(m.p)m.p.lerp(from.p[i],1-k);});this.hip.lerp(from.h,1-k);}
 play(name,o={}){const c=this.film[name],d=this.data.clips[name];if(!c)throw Error('hero: no clip '+name+', he has '+this.clips.join(', '));const speed=o.speed??1,fade=o.fade??(name==='roll'?.05:d.timing&&name!=='hit'?.07:.1);
  if(this.act)this.tell('end',{clip:this.act.name});const was=this.act&&!this.act.only;this.act={name,t:0,first:true,speed,fade,only:!!c.only,loop:o.loop??(d.loop&&!c.only),hold:name==='death',at:o.at,from:this.keep(),age:0,torch:d.torch,calm:was||this.out?this.calm:1};this.out=null;return c.len/speed;}
 stop(fade=.16){const a=this.act;if(!a)return;this.act=null;this.out={from:this.keep(),age:0,fade:Math.max(fade,1e-3),calm:a.only?1:this.calm,torch:this.torchUp};if(!a.only)for(const f of this.feet)f.fresh=true;this.tell('end',{clip:a.name});}
 get playing(){const a=this.act;return a&&{name:a.name,time:a.t,seconds:this.film[a.name].len}}
 onEvent(fn){this.heard.add(fn);return()=>this.heard.delete(fn)}
 tell(name,o){for(const f of [...this.heard])f(name,o)}
 // the moments a move passes between two times
 passed(a,t0,t1,world,run){const c=this.film[a.name],tell=t=>{for(const e of this.data.clips[a.name].events)if((e.t>t[0]||(t[2]&&e.t===t[0]))&&e.t<=t[1]){const o={clip:a.name,time:e.t};if(e.side){const f=this.feet[e.side==='right'?1:0],p=o.p=V().setFromMatrixPosition(f.toe.matrixWorld);o.side=e.side;p.y=world.ground(p.x,p.z)??this.y??0;this.onStep?.(p.x,p.y,p.z,true);world.trail?.foot(p.x,p.z,this.yaw+.1*f.s,.95,f.s);world.weather?.kick?.(p.x,p.y+.03,p.z);}else if(e.name==='strike_hits')o.p=V().setFromMatrixPosition(this.b.sword_tip.matrixWorld);this.tell(e.name,o);if(this.act!==a)return;}};
  if(a.loop&&t1>=c.len){tell([t0,1/0,a.first]);if(this.act===a)tell([0,t1%c.len,true]);}else tell([t0,t1>=c.len?1/0:t1,a.first]);a.first=false;}
 // turns bone b so that the line from it to its child points along d (world), as far as k says
 aim(b,child,d,k){A.setFromMatrixPosition(b.matrixWorld);B.setFromMatrixPosition(child.matrixWorld).sub(A).normalize();q0.setFromUnitVectors(B,d);if(k<1)q0.slerp(q1.identity(),1-k);this.rot(b,q0);}
 rot(b,q){b.parent.getWorldQuaternion(q2);b.quaternion.premultiply(q1.copy(q2).invert().multiply(q).multiply(q2));b.updateWorldMatrix(false,true);}
 // hip and knee bend until the ankle stands at t; the foot keeps its own angle
 leg(f,t,own=0){const a=E.setFromMatrixPosition(f.hip.matrixWorld),k=C.setFromMatrixPosition(f.knee.matrixWorld),n=F.setFromMatrixPosition(f.ankle.matrixWorld),keep=f.ankle.getWorldQuaternion(Qn()),kq=own>0?keep.slerp(f.turn_?.copy(f.q)||(f.turn_=f.q.clone()),own):keep,l1=a.distanceTo(k),l2=k.distanceTo(n),d=cl(a.distanceTo(t),.2,(l1+l2)*.9985);
  const u=k.clone().sub(a).normalize(),v=n.clone().sub(k).normalize(),ax=u.clone().cross(v);if(ax.lengthSq()<1e-5)ax.set(Math.cos(this.yaw),0,-Math.sin(this.yaw));ax.normalize();const have=Math.acos(cl(u.dot(v),-1,1)),want=Math.PI-Math.acos(cl((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1));this.rot(f.knee,Qn().setFromAxisAngle(ax,want-have));
  F.setFromMatrixPosition(f.ankle.matrixWorld).sub(E).normalize();this.rot(f.hip,Qn().setFromUnitVectors(F,A.copy(t).sub(E).normalize()));f.ankle.parent.getWorldQuaternion(q2);f.ankle.quaternion.copy(q2.invert().multiply(keep));f.ankle.updateWorldMatrix(false,true);}
 put(x,z,yaw=this.yaw){this.p.x=x;this.p.z=z;this.yaw=yaw;this.v.set(0,0,0);this.on=false;}
 step(dt,t,world,ix,iz,run){const y0=this.yaw,x0=V().copy(this.p);if(world.wind){const W=world.wind;t=W.t;this.g+=(W.gust(this.p.x,this.p.z)-this.g)*(1-Math.exp(-dt*6));const s=W.speed?W.speed(this.p.x,this.p.z):2+5*this.g;this.wind.set(W.x*s,0,W.z*s);}this.t=t;this.dt=dt;
  // the way through the place: exactly the stand-in's
  const l=Math.hypot(ix,iz)||1,G=this.G,sp=run?G.pace.run:G.pace.walk,k=1-Math.exp(-dt*9),px=this.p.x,pz=this.p.z;this.v.x+=(ix/l*sp-this.v.x)*k;this.v.z+=(iz/l*sp-this.v.z)*k;const D0=this.drive;if(D0){this.v.x=D0.x||0;this.v.z=D0.z||0;}const nx=px+this.v.x*dt,nz=pz+this.v.z*dt;
  if(world.free(nx,nz)){this.p.x=nx;this.p.z=nz;}else if(world.free(nx,pz)){this.p.x=nx;this.v.z*=.5;}else if(world.free(px,nz)){this.p.z=nz;this.v.x*=.5;}else this.v.x=this.v.z=0;
  const y=world.ground(this.p.x,this.p.z);if(y!==null)this.y=y;const jump=!this.on;if(jump){this.on=true;this.p.y=this.y??0;this.cape.on=false;for(const f of this.feet){f.fresh=true;f.off.set(0,0,0);}}this.p.y+=((this.y??0)-this.p.y)*(1-Math.exp(-dt*14));
  const mv=jump?0:Math.hypot(this.p.x-px,this.p.z-pz),v=dt>0?mv/dt:0,want=Math.hypot(this.v.x,this.v.z);if(D0&&D0.yaw!==undefined)this.yaw=D0.yaw;else if(want>.15&&!D0&&(!this.act||this.act.only))this.yaw+=turn(Math.atan2(this.v.x,this.v.z)-this.yaw)*(1-Math.exp(-dt*11));
  // idle, walk and run in step with the ground he covers
  const [W0,R0]=G.speed,mix=this.mix+=(cl((want-W0)/(R0-W0))-this.mix)*(1-Math.exp(-dt*9)),go0=this.go;this.go+=((v>.12?ss(.05,1.1,want):0)-this.go)*(1-Math.exp(-dt*(v>.12?14:9)));const go=this.go;if(go0<.04&&go>=.04&&v>.12){if(G.fresh)this.setOff();else this.phase=0;}
  // slower than his walk he takes shorter steps, not only fewer; faster than his run, longer ones. way: where he goes against where he faces (a fight may turn him elsewhere)
  const warp=this.warp=!G.fresh?1:want<W0?Math.max(.35,want/W0)**.62:want>R0?Math.min(1.25,want/R0)**.6:1,stride=(G.stride[0]+(G.stride[1]-G.stride[0])*mix)*warp;let way=want>.3?turn(Math.atan2(this.v.x,this.v.z)-this.yaw):0;this.back=Math.abs(way)>1.9?-1:Math.abs(way)<1.6?1:this.back||1;this.way=way;this.phase=((this.phase+this.back*mv/stride)%1+1)%1;
  this.pose('idle',(t*.8)%this.film.idle.len,1);if(go>.002){const h=this.hip.clone(),Q=this.moved.map(m=>m.q.clone());this.pose(G.w,this.phase*G.long[0],1);if(mix>.002)this.pose(G.r,this.phase*G.long[1],mix);const free=G.fresh?1-this.held:0;this.hip.lerp(h,1-go);this.moved.forEach((m,i)=>m.q.slerp(Q[i],free>0&&/^Left(Arm|Fore|Hand)/.test(m.b.name)?1-go*(1-free):1-go));}
  // a move laid over it. calm: how much of him still walks and stands by himself; the rest is the clip's
  let calm=1,torch=1,ran=null;const gone=this.out;if(gone){gone.age+=dt;const k=ss(0,gone.fade,gone.age);this.blend(gone.from,k);calm=gone.calm+(1-gone.calm)*k;torch=gone.torch+(1-gone.torch)*k;if(k>=1)this.out=null;}
  this.sweep.length=0;const a=this.act;if(a){const c=this.film[a.name],t0=a.t;a.age+=dt;if(a.at!==undefined)a.t=a.at*c.len;else a.t+=dt*a.speed;const over=!a.loop&&a.at===undefined&&a.t>=c.len,k=a.at!==undefined?1:ss(0,a.fade,a.age);ran=[a,t0,a.t,over];
   if(a.only){const e=k*(1-ss(c.len*.72,c.len,a.t));this.pose(a.name,Math.min(a.t,c.len),e);torch=1-e;}
   else{// between two frames the blade goes far: it is followed in small steps
    const base=this.keep(),fast=c.len>0&&this.data.clips[a.name].events.some(e=>e.name==='strike_hits')&&a.t<c.len&&a.age-dt>=a.fade?Math.min(8,Math.max(1,Math.ceil(dt*a.speed/.003))):1,yaw=this.yaw,p1=V().copy(this.p);
    for(let i=1;i<=fast;i++){const u=i/fast,q=t0+(a.t-t0)*u,w=a.at!==undefined?1:ss(0,a.fade,a.age-dt*(1-u));this.moved.forEach((m,n)=>{m.q.copy(base.q[n]);m.p?.copy(base.p[n])});this.hip.copy(base.h);this.pose(a.name,a.loop?q%c.len:Math.min(q,c.len),1);this.blend(a.from,w);
     if(fast>1&&i<fast){this.set();this.yaw=y0+turn(yaw-y0)*u;this.p.lerpVectors(x0,p1,u);this.place();this.mark(q);this.p.copy(p1);this.yaw=yaw;}}
    calm=a.calm*(1-k);torch=a.torch+(1-a.torch)*(1-k);}
   if(a.loop&&a.t>=c.len)a.wrap=true;}
  this.calm=calm;this.torchUp=torch;this.held+=((this.torchHeld?1:0)-this.held)*(1-Math.exp(-dt*10));if(this.torchModel)this.torchModel.visible=this.torchHeld;
  this.set();this.place();if(!jump||!a)this.walk(dt,world,want,go,mix,calm,run,[ix,iz]);this.arm(t,torch*this.held,calm);this.blade(dt,t,calm,world);this.root.updateMatrixWorld(true);this.mark(a?a.t:0);
  if(ran){const [a,t0,t1,over]=ran;this.passed(a,t0,t1,world);const len=this.film[a.name].len;if(this.act===a){if(a.loop)a.t%=len;else if(over&&!a.hold)this.stop(a.name==='roll'?.13:.22);else if(over&&!a.done){a.done=true;this.tell('end',{clip:a.name});}}}
  this.air(dt,jump,world);if(jump)this.bend.fresh=true;this.skin(t);}
 // his cloth: the cape, a sheet for the tabard laid into the sculpted one, and three loose edges
 cloth(parts,data){this.cape=new Cloth({...data.cape,pin:1,soft:4,its:3});const at=[],X0=-.078,X1=.100,Y0=.985,Y1=.395;let n=0;for(const p of parts){const P=p.geometry.attributes.position,U=p.geometry.attributes.uv1;for(let i=0;i<P.count;i++)if(U&&Math.floor(U.getX(i)+.001)===4)at.push([n+i,P.getX(i),P.getY(i),P.getZ(i)]);n+=P.count;}
  const rest=[];for(let r=0;r<TR;r++)for(let c=0;c<TC;c++){const x=X0+(X1-X0)*c/(TC-1),y=Y0+(Y1-Y0)*r/(TR-1);let z=0,s=0;for(const [,a,b,d] of at){const w=Math.exp(-((a-x)**2+(b-y)**2)/.0018)+1e-9;z+=d*w;s+=w;}rest.push(x,y,s?z/s:.16);}
  this.tabard=new Cloth({C:TC,R:TR,rest,pin:1,soft:2,its:6,weight:1.25,bend:.10,thick:.018});const J=new Uint8Array(n*4),W=new Float32Array(n*4),o=this.J.length;this.tabAt=o;for(const [i,x,y] of at){const u=cl((x-X0)/(X1-X0))*(TC-1),v=cl((y-Y0)/(Y1-Y0))*(TR-1),c=Math.min(TC-2,u|0),r=Math.min(TR-2,v|0),a=u-c,b=v-r;[[0,0,(1-a)*(1-b)],[1,0,a*(1-b)],[0,1,(1-a)*b],[1,1,a*b]].forEach(([dc,dr,w],k)=>{J[i*4+k]=o+(r+dr)*TC+c+dc;W[i*4+k]=w;});}this.sheet={J,W};this.tabard.back=Array.from({length:TC*TR},(_,i)=>this.tabard.at(i%TC,i/TC|0,M4(),true).invert());
  // limbs as thick as measured, but never thicker than the sculpted cloth leaves room for
  const p=k=>V().setFromMatrixPosition(M4().copy(this.inv[this.b[k].userData.i]).invert());const fit=sheet=>FLESH.map(([a,b,ra,rb])=>{const A=p(a),B=p(b).sub(A),l=B.lengthSq();let m=0;const R=sheet.rest;for(let i=sheet.pin*sheet.C*3;i<R.length;i+=3){const q=V(R[i],R[i+1],R[i+2]).sub(A),t=cl(q.dot(B)/l);m=Math.max(m,ra+(rb-ra)*t+sheet.thick-q.addScaledVector(B,-t).length());}return[this.b[a],this.b[b],Math.max(.03,ra-m),Math.max(.03,rb-m)]});
  for(const c of [this.cape,this.tabard]){c.flesh=fit(c);c.caps=new Float32Array(c.flesh.length*8);c.goal=new Float32Array(c.n*3);}
  this.edges=[new Edge(120,9,.0075,.075),new Edge(85,7.5,.0120,.115),new Edge(60,6,.0150,.12)];this.edge=new Float32Array(12);this.gone=0;}
 air(dt,jump,world){const b=this.b,W=this.wind,U=Math.hypot(W.x,W.z),S=m0.multiplyMatrices(b.Spine2.matrixWorld,this.bind.Spine2).clone(),H=m0.multiplyMatrices(b.Hips.matrixWorld,this.bind.Hips).clone(),ground=(x,z)=>world.ground(x,z)??this.y??0;
  for(const c of [this.cape,this.tabard]){const cape=c===this.cape,R=c.rest,g=c.goal;for(let i=0;i<c.n;i++){const o=i*3;A.set(R[o],R[o+1],R[o+2]);B.copy(A).applyMatrix4(H);if(cape)A.applyMatrix4(S).lerp(B,Math.min(1,(i/c.C|0)/6)*.5);else A.copy(B);A.toArray(g,o);}
   c.flesh.forEach(([a,b,ra,rb],i)=>{const k=c.caps,e=a.matrixWorld.elements,f=b.matrixWorld.elements;k[i*8]=e[12];k[i*8+1]=e[13];k[i*8+2]=e[14];k[i*8+3]=ra;k[i*8+4]=f[12];k[i*8+5]=f[13];k[i*8+6]=f[14];k[i*8+7]=rb;});
   const o={goal:g,caps:c.caps,wx:W.x*1.25,wz:W.z*1.25,gust:this.g,ground,body:{x:b.Spine.matrixWorld.elements[12],z:b.Spine.matrixWorld.elements[14]}};if(jump){c.on=false;for(let i=0;i<60;i++)c.step(1/60,o);}c.step(dt,o);}
  this.gone=(this.gone+U*dt)%1e4;['Head','Spine2','Hips'].forEach((n,i)=>{const e=this.edges[i];A.setFromMatrixPosition(b[n].matrixWorld);if(jump){e.on=false;for(let k=0;k<40;k++)e.step(1/60,A,W.x,W.z,this.g,this.gone);}e.step(dt,A,W.x,W.z,this.g,this.gone);e.p.toArray(this.edge,i*4);this.edge[i*4+3]=[.010,.016,.024][i]*(.35+Math.min(1.4,(U+e.lv.length()*.7)/6));});}
 mark(t){const p=n=>V().setFromMatrixPosition(this.b[n].matrixWorld);this.sweep.push({t,base:p('sword_base'),tip:p('sword_tip')});}
 // feet: held where they land until the stride lifts them. Standing, he takes small steps until he stands well
 walk(dt,world,want,go,mix,calm,run,to){const L=this.sole-SINK,still=want<.25;let drop=0;const H=this.feet.map(f=>{const w=this.G.st[0][f.i],r=this.G.st[1][f.i],a=w[0]+(r[0]-w[0])*mix,e=w[1]+(r[1]-w[1])*mix;return{in:((this.phase-a)%1+1)%1<e}});
  // the stride as long as his speed asks, and along the way he goes
  const wx=Math.sin(this.yaw),wz=Math.cos(this.yaw),k=this.warp*this.back,dx=Math.sin(this.yaw+this.way)*k-wx,dz=Math.cos(this.yaw+this.way)*k-wz,fresh=this.G.fresh&&go>.01,hipz=this.G.fresh?V().setFromMatrixPosition(this.b.Hips.matrixWorld):null;
  for(const f of this.feet){const ball=V().setFromMatrixPosition(f.toe.matrixWorld),ank=V().setFromMatrixPosition(f.ankle.matrixWorld),other=this.feet[1-f.i],here=(x,z)=>world.ground(x,z)??this.y??0;f.ankle.getWorldQuaternion(f.q||=Qn());if(fresh){const l=((ball.x-hipz.x)*wx+(ball.z-hipz.z)*wz)*go;ball.x+=dx*l;ball.z+=dz*l;ank.x+=dx*l;ank.z+=dz*l;}if(f.fresh){f.fresh=false;f.down=still||H[f.i].in||!this.G.fresh;f.off.set(0,0,0);f.done=false;f.step=-1;f.lock.copy(ball);f.lockY=here(ball.x,ball.z);f.y=f.lockY-this.p.y;f.yaw=this.yaw;f.twist=0;}
   const land=soft=>{f.down=true;f.lock.copy(ball).add(f.off);f.lockY=here(f.lock.x,f.lock.z);f.y=f.lockY-this.p.y;f.yaw=this.yaw;this.foot(f,world,run,soft)};
   if(still){// on the spot
    if(f.step<0&&!f.down&&go<.9){f.step=0;f.from.copy(ball).add(f.off);f.first=true;}
    if(f.step>=0){f.step+=dt/.30;const s=Math.min(1,f.step),e=ss(0,1,s);f.off.copy(f.from).sub(ball).multiplyScalar(1-e);f.off.y=Math.sin(s*Math.PI)*.055*(1-e*.3)*(f.first?.4:1);f.twist=(f.twist||0)*(1-e);f.y+=(here(ball.x+f.off.x,ball.z+f.off.z)-this.p.y-f.y)*(1-Math.exp(-dt*16));if(s>=1){f.step=-1;f.first=false;f.off.set(0,0,0);land(true);}}
    else if(f.down){const d=Math.hypot(f.lock.x-ball.x,f.lock.z-ball.z);if((d>.07||Math.abs(turn(f.yaw-this.yaw))>.35)&&other.down&&other.step<0&&(d>.30||go<.25)){f.step=0;f.from.copy(f.lock);f.down=false;}}
   }else{f.step=-1;const inside=H[f.i].in;if(!inside)f.done=false;if(inside&&!f.down&&!f.done&&go>.3)land(false);else if(!inside&&f.down)f.down=false;}
   if(f.down){f.off.set(f.lock.x-ball.x,0,f.lock.z-ball.z);f.y=f.lockY-this.p.y;f.twist=cl(turn(f.yaw-this.yaw),-.9,.9);if(!still&&f.off.length()>.42){f.down=false;f.done=true;}}
   else if(f.step<0){f.off.multiplyScalar(Math.exp(-dt*9));f.twist=(f.twist||0)*Math.exp(-dt*9);const gy=here(ball.x+f.off.x,ball.z+f.off.z)-this.p.y;f.y+=(Math.max(gy,-.5)-f.y)*(1-Math.exp(-dt*(gy>f.y?22:10)));}
   // the ball of a standing foot lies on the ground, whatever the clip says
   f.rise=f.down&&go<.5&&calm>.5?Math.max(-.04,Math.min(.04,(this.p.y+L-ball.y)*(1-go*2))):0;f.t=ank.add(f.off);f.t.y+=f.y+f.rise;drop=Math.min(drop,f.y);}
  // he sinks so that the lower foot reaches, and a little when a stride is long
  this.low+=(Math.max(-.34,drop)-this.low)*(1-Math.exp(-dt*12));this.b.Hips.position.y+=this.low*calm;this.b.Hips.updateWorldMatrix(false,true);this.body(dt,world,want,go,calm,to);
  for(const f of this.feet){const a=V().setFromMatrixPosition(f.ankle.matrixWorld);/* what he can no longer reach he lets go */if(f.down&&A.setFromMatrixPosition(f.hip.matrixWorld).distanceTo(f.t)>this.long*.997){f.down=false;f.done=true;if(still&&f.step<0){f.step=0;f.from.copy(f.lock);}}if(calm<1)f.t.lerp(a,1-calm);this.leg(f,f.t,calm);if(f.twist)this.rot(f.ankle,Qn().setFromAxisAngle(UP,f.twist*calm));
   // turning the foot must not move the ball it stands on
   if(f.down&&calm>.99){const b=V().setFromMatrixPosition(f.toe.matrixWorld),e=V(f.lock.x-b.x,0,f.lock.z-b.z);if(e.lengthSq()>1e-8){f.t.setFromMatrixPosition(f.ankle.matrixWorld).add(e);this.leg(f,f.t,0);}}}}
 // the weight of him, over the clip: he leans into a start and against a stop, into a turn, up a stair and into the gust; the head looks where he wants to go before the body follows
 body(dt,world,want,go,calm,to){const L=this.lean,b=this.b,h=Math.max(dt,1/240),cs=Math.cos(this.yaw),sn=Math.sin(this.yaw),e=1-Math.exp(-dt*14);A.copy(this.v).sub(L.v).multiplyScalar(1/h);A.clampLength(0,26);L.v.copy(this.v);L.a.lerp(A,e);const af=L.a.x*sn+L.a.z*cs,as=L.a.x*cs-L.a.z*sn;
  const G=(x,z)=>world.ground(x,z)??this.y??0,l=want>.3?1/want:0,vx=this.v.x*l*.45,vz=this.v.z*l*.45,up=l?cl((G(this.p.x+vx,this.p.z+vz)-G(this.p.x-vx,this.p.z-vz))/.9,-.6,.6):0,W=this.wind,g=.010+.016*this.g,wf=-(W.x*sn+W.z*cs)*g*(1-.45*go),ws=-(W.x*cs-W.z*sn)*g*(1-.45*go);
  const X=cl(af*.013,-.20,.17)+cl(up*.32,-.09,.17)+wf,Z=cl(as*.011,-.17,.17)+ws,Y=-cl(-af*.0030,0,.045)-Math.min(.02,Math.abs(as)*.0012);for(let n=Math.max(1,Math.ceil(dt/.008)),i=0,d=dt/n;i<n;i++){L.vx+=((X-L.x)*150-L.vx*15)*d;L.x+=L.vx*d;L.vz+=((Z-L.z)*150-L.vz*15)*d;L.z+=L.vz*d;L.vy+=((Y-L.y)*170-L.vy*16)*d;L.y+=L.vy*d;}
  if(this.G.w==='walk_old'&&go>.5)return;
  const ways=to&&Math.hypot(to[0],to[1])>.1&&!this.drive?turn(Math.atan2(to[0],to[1])-this.yaw):0;L.head+=(cl(ways,-1.05,1.05)-L.head)*(1-Math.exp(-dt*16));L.chest+=(cl(ways,-.7,.7)*.45-L.chest)*(1-Math.exp(-dt*10));let hip=0;if(go>.05){hip=this.way;if(this.back<0)hip=turn(hip+Math.PI);hip=cl(hip,-1,1)*.65*go;}L.hip+=(hip-L.hip)*(1-Math.exp(-dt*11));
  if(calm<=.001)return;const x=L.x*calm,z=L.z*calm,H=b.Hips,m=H.position;m.z+=Math.sin(x)*.38;m.x+=Math.sin(z)*.38;m.y+=L.y*calm;H.updateWorldMatrix(false,true);
  const right=V(cs,0,-sn),fwd=V(sn,0,cs),R=(n,a,ax)=>{if(Math.abs(a)>1e-5)this.rot(b[n],Qn().setFromAxisAngle(ax,a))};if(L.hip){R('Hips',L.hip*calm,UP);for(const n of ['Spine','Spine1','Spine2'])R(n,-L.hip*calm/3,UP);}
  R('Hips',x*.45,right);R('Hips',-z*.45,fwd);for(const n of ['Spine','Spine1'])R(n,x*.35,right),R(n,-z*.35,fwd);R('Spine2',L.chest*calm,UP);R('Neck',(L.head-L.chest)*.4*calm,UP);R('Neck',-x*.45,right);R('Head',(L.head-L.chest)*.5*calm,UP);R('Head',-x*.45,right);R('Head',z*.6,fwd);}
 foot(f,world,run,soft){if(this.act&&!this.act.only)return;const x=f.lock.x,z=f.lock.z,y=this.yaw,c=Math.cos(y),s=Math.sin(y),X=x-s*.05,Z=z-c*.05;if(!soft||f.first!==true)this.onStep?.(X,f.lockY,Z,run);world.trail?.foot(X,Z,y+.1*f.s,soft?.8:.95,f.s);if(!soft)world.weather?.kick?.(X,f.lockY+.03,Z);this.steps=(this.steps||0)+1;this.tell('foot_down',{side:f.i?'right':'left',clip:null,time:0,p:V(X,f.lockY,Z)});}
 // the left arm holds the torch up beside him, clear of hood and cape; the shaft stays upright whatever the shoulders do
 arm(t,k,calm=1){if(!this.torchModel||k<=0)return;const b=this.b,old=this.G.w==='walk_old',go=old?0:this.go*calm,sh=V().setFromMatrixPosition(b.LeftArm.matrixWorld).y-this.root.position.y,dip=sh-(this.shY=this.shY===undefined?sh:this.shY+(sh-this.shY)*(1-Math.exp(-(this.dt||.016)*2.6))),sway=old?Math.sin(this.phase*4*Math.PI)*.05*this.go:cl(-dip*1.7,-.16,.16)*calm,br=Math.sin(t*1.25)*.022+Math.sin(t*.53)*.02,g=this.g,h=b.Spine2.getWorldQuaternion(Qn()),y=Math.atan2(2*(h.w*h.y+h.x*h.z),1-2*(h.y*h.y+h.x*h.x)),bnd=this.spineYaw??=(()=>{const q=Qn().setFromRotationMatrix(m0.copy(this.bind.Spine2).invert());return Math.atan2(2*(q.w*q.y+q.x*q.z),1-2*(q.y*q.y+q.x*q.x))})(),lim=.3+3*(1-calm),a=this.yaw+cl(turn(y-bnd-this.yaw),-lim,lim)*(1-.5*calm),cs=Math.cos(a),sn=Math.sin(a),dir=(x,y,z)=>V(x*cs+z*sn,y,-x*sn+z*cs).normalize();
  const fore=dir(.74-.16*go,.36+br+sway+.12*go,.46+.16*go);this.aim(b.LeftArm,b.LeftForeArm,dir(.70-.06*go,-.68+br+sway,.10+.14*go),k);this.aim(b.LeftForeArm,b.LeftHand,fore,k);
  const Y=dir(.20+.05*g,1,.13+(old?sway*.8:0)),X=fore.clone().addScaledVector(Y,-fore.dot(Y)).normalize(),Z=X.clone().cross(Y);q0.setFromRotationMatrix(m0.makeBasis(X,Y,Z)).multiply(q1.copy(b.hand_l.quaternion).invert());b.LeftHand.parent.getWorldQuaternion(q2);b.LeftHand.quaternion.slerp(q2.invert().multiply(q0),k);b.LeftHand.updateWorldMatrix(false,true);}
 // the sword is carried low, its point ahead of him and always above the ground, also on the stair
 blade(dt,t,k,world){if(k<=0)return;const b=this.b,g=this.go,own=this.G.w==='walk_old'?0:g,Y=V(0,1,0).applyQuaternion(b.hand_r.getWorldQuaternion(Qn())),h=V().setFromMatrixPosition(b.hand_r.matrixWorld),cs=Math.cos(this.yaw),sn=Math.sin(this.yaw),L=this.reach,rest=(-.80+(own?0:(.20+.22*this.mix)*g+Math.sin(this.phase*4*Math.PI)*.035*g))*(1-own)+Math.asin(cl(Y.y,-1,1))*own+Math.sin(t*1.1)*.012,side=-.30,yl=Math.hypot(Y.x,Y.z)||1,hx=(side*cs+sn)*(1-own)+Y.x/yl*own,hz=(-side*sn+cs)*(1-own)+Y.z/yl*own,hl=Math.hypot(hx,hz)||1;let need=-1.3;for(const q of [.55,.8,1]){const c=Math.cos(this.tilt??rest)*L*q/hl,y=world.ground(h.x+hx*c,h.z+hz*c)??-99;need=Math.max(need,Math.asin(cl((y+.09-h.y)/(L*q),-1,.6)));}
  const want=Math.max(rest,need);this.tilt=this.tilt===undefined?want:this.tilt+(want-this.tilt)*(1-Math.exp(-dt*(want>this.tilt?16:7)));const c=Math.cos(this.tilt)/hl,d=V(hx*c,Math.sin(this.tilt),hz*c);A.set(0,1,0).applyQuaternion(b.hand_r.getWorldQuaternion(q2));q0.setFromUnitVectors(A,d);if(k<1)q0.slerp(q1.identity(),1-k);this.rot(b.RightHand,q0);}
 skin(t){const M=this.bend.bones,m=M4();this.J.forEach((n,i)=>{if(!n.name.startsWith('cape_'))m.multiplyMatrices(n.matrixWorld,this.inv[i]).toArray(M,i*16)});for(const [i,c,r] of this.capeJ)this.cape.at(c,r,m).multiply(this.inv[i]).toArray(M,i*16);
  const T=this.tabard;for(let i=0;i<T.n;i++){T.at(i%TC,i/TC|0,m).multiply(T.back[i]).toArray(M,(this.tabAt+i)*16);}
  this.bend.run(m.copy(this.root.matrixWorld).invert(),[this.gone,this.g],this.edge);}
 // the figure as it stands, footprints under its boots
 stand(world){for(const f of this.feet)world.trail?.foot(f.lock.x-Math.sin(this.yaw)*.05,f.lock.z-Math.cos(this.yaw)*.05,this.yaw+.1*f.s,.9,f.s);}
}
export {Hero as Subject};
// Fighting (nothing here knows the rules):
//   clips                              names of all moves; data.clips[name] also has seconds, events [{t,name,side}], timing and lunge of the painted game, scaled to his size
//   play(name,{loop,fade,speed,at})    starts one and returns how long it lasts, in seconds. It blends out of whatever he is doing, also out of another move. stop(fade) ends it early
//   playing                            {name,time,seconds} or null
//   onEvent(fn)                        fn(name,{side,clip,time,p}): 'foot_down', 'strike_hits', 'roll_start', 'roll_end', 'body_down'; also 'end' {clip} when a move is over. Returns a function that takes fn off again
//   sockets                            hand_r, hand_l, belt_lantern, sword_tip, sword_base (Object3D, up to date after step)
//   sweep                              where the blade went since the last step: [{t,base,tip},...], a few points per frame while a move plays, for trails and for hits between two frames
//   drive                              null: he goes where step's ix,iz say. {x,z,yaw}: metres per second and the way he faces, for lunges, rolls and knocks; walls still stop him
//   gait                               'stalk', 'trudge' or 'old': how he walks and runs; GAITS has the pace of each
//   put(x,z,yaw)                       sets him down somewhere else. torchHeld=false takes the torch away: then his left hand goes to the sword in the two-handed moves
// A game that stops time for a blow gives step a smaller dt.
// how many metres one turn of the texture covers on this mesh, on average
function metres(g){const p=g.attributes.position,u=g.attributes.uv,I=g.index;let S=0,T=0;for(let i=0;i<I.count;i+=3){const [a,b,c]=[I.getX(i),I.getX(i+1),I.getX(i+2)];A.fromBufferAttribute(p,a);B.fromBufferAttribute(p,b).sub(A);C.fromBufferAttribute(p,c).sub(A);S+=B.cross(C).length();T+=Math.abs((u.getX(b)-u.getX(a))*(u.getY(c)-u.getY(a))-(u.getX(c)-u.getX(a))*(u.getY(b)-u.getY(a)));}return Math.sqrt(S/Math.max(T,1e-9))}
