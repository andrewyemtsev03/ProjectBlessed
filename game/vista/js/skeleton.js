// THE BODY of a frozen dead man, and of as many of him as one wants: one set of shapes for all, every bone stiff, drawn as many of one kind. So a whole horde is as many calls as he has bones, and coming apart costs nothing: a bone that flies alone is drawn as it was before.
//   const K=await loadSkeleton({assets})        ONE FUNCTION for whoever he is: MODEL is his file, skeleton-rig.js says what it brings and how his clips are used
//   const C=new Crowd(K,12); root.add(C.root)   places for twelve     const b=C.body(i)
//     b.place(x,y,z,yaw), b.play('shamble',{fade,speed,loop}), b.step(dt), b.over (his clip is through), b.t (seconds into it), b.points() for thrown.js, b.fly(points), b.fall(points), b.hide()
//   C.lay() once a frame, when all of them have moved
import * as THREE from 'three';
import {BONES,CLIPS,POINTS} from './skeleton-rig.js';import {fromGLTF} from './material.js';import {FRAGS,FRAG,frags,splinters} from './bone-cut.js';
export const MODEL='assets/skeleton/skeleton.glb';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),M4=()=>new THREE.Matrix4(),Qn=()=>new THREE.Quaternion(),ONE=V(1,1,1);
// how his bones take light and weather. No snow on them but what is painted: near the fire it would turn to dark slush
export const FEEL={ground:false,dynamic:true,porous:.5,film:0,glaze:.12,vary:.15,shelter:.8,snow:0,saturation:.68,tint:[1.62,1.60,1.55]};
// from the game's camera the skull is most of what one sees of him, and the frost on it made it a pale blue ball: darker and warmer than the rest
export const SKULL={tint:[1.06,1.0,.90],saturation:.9};

export async function loadSkeleton({assets:A}){const url=new URL('../'+MODEL,import.meta.url).href,g=await A.once('g'+url,()=>A.g.loadAsync(url).then(g=>A.fit?A.fit(g):g));return split(g)}
// the three meshes of his file: near and far are drawn, the far one casts the shadows as well (skeleton_shade has as many triangles, and here nothing is saved by its fewer corners)
export function split({scene,animations}){scene.updateMatrixWorld(true);const get=n=>{let m=null;scene.traverse(o=>{if(o.isMesh&&(o.name===n||o.parent?.name===n))m??=o});if(!m)throw Error('skeleton: no mesh '+n);return m},near=get('skeleton'),far=get('skeleton_low'),nodes=BONES.map(n=>{const o=scene.getObjectByName(n);if(!o)throw Error('skeleton: no bone '+n);return o}),rest=nodes.map(o=>V().setFromMatrixPosition(o.matrixWorld)),material=fromGLTF(near.material,FEEL),skull=fromGLTF(near.material,{...FEEL,...SKULL});
 const cut=(m,i)=>{const at=(m.userData.parts||m.geometry.userData.parts)?.[BONES[i]];if(!at)throw Error('skeleton: '+m.name+' has no part '+BONES[i]);const g=m.geometry,a=g.attributes,I=g.index,map=new Map(),P=[],N=[],T=[],X=[],o=rest[i];for(let t=at[0];t<at[0]+at[1];t++){const c=I.getX(t);let k=map.get(c);if(k===undefined){k=P.length/3;map.set(c,k);P.push(a.position.getX(c)-o.x,a.position.getY(c)-o.y,a.position.getZ(c)-o.z);N.push(a.normal.getX(c),a.normal.getY(c),a.normal.getZ(c));T.push(a.uv.getX(c),a.uv.getY(c))}X.push(k)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));q.setIndex(X);return q};
 const parts=BONES.map((bone,i)=>({bone,geometry:cut(near,i),far:cut(far,i),material:bone==='Head'?skull:material}));
 // the points of thrown.js, as his joints have them
 const points=POINTS.map(p=>({bone:BONES.indexOf(p.bone),at:V(...p.off)}));
 // his bones without a skin, for every body its own
 const bones=scene.getObjectByName('root').clone(true);for(const o of [...bones.children])if(o.isMesh)bones.remove(o);
 const clips={};for(const k in CLIPS){const c=CLIPS[k],a=animations.find(a=>a.name===c.file);if(!a)throw Error('skeleton: no clip '+c.file);clips[k]=retimed(a,k,c)} /* the corners of each bone that stand out farthest to every side, for the ice round him (frost-break.js) */const outer=parts.map(p=>{const a=p.far.attributes.position,on=new Set();for(let i=0;i<30;i++){const y=1-(2*i+1)/30,r=Math.sqrt(1-y*y),x=Math.cos(i*2.39996)*r,z=Math.sin(i*2.39996)*r;let b=0,d=-1e9;for(let k=0;k<a.count;k++){const e=a.getX(k)*x+a.getY(k)*y+a.getZ(k)*z;if(e>d){d=e;b=k}}on.add(b)}return[...on].flatMap(k=>[a.getX(k),a.getY(k),a.getZ(k)])});
 return{bones,parts,points,clips,outer,rest,/* what a blow leaves of him (bone-cut.js) */frags:frags(parts,rest,BONES),splinters:splinters(parts,BONES),bone:material}}
// a clip of the file as the fight wants it (skeleton-rig.js: CLIPS)
function retimed(a,name,{fast,to,len,back,mirror}){const n=Math.round(len*30),L=a.tracks.map(t=>{const f=t.createInterpolant(),w=t.getValueSize(),T=[],O=[];for(let i=0;i<=n;i++){const u=i/n*len;T.push(u);const v=f.evaluate(Math.min(to,(back?len-u:u)*fast));for(let k=0;k<w;k++)O.push(v[k])}/* the same with his other hand */const flip=n=>n.replace(/^(Left|Right)/,s=>s==='Left'?'Right':'Left');if(mirror){for(let i=0;i<O.length;i+=w)if(w===4){O[i+1]*=-1;O[i+2]*=-1}else O[i]*=-1}return new t.constructor(mirror?flip(t.name):t.name,T,O)});return new THREE.AnimationClip(name,len,L)}

/* ---- many of him ---- */
const m0=M4(),v0=V(),v1=V(),q0=Qn(),HID=M4().makeScale(0,0,0).setPosition(0,-60,0);
// one kind of thing, n times, as the renderer wants it
export function many(p,n,name){const m=new THREE.InstancedMesh(p.geometry,p.material,n),a=new THREE.InstancedBufferAttribute(new Float32Array(n*16),16).setUsage(THREE.DynamicDrawUsage);m.name=name;m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.geometry.setAttribute('aPrevM',a);m.userData={dynamic:true,wide:true,thin:true,...(p.far?{simple:p.far}:{})};for(let i=0;i<n;i++){m.setMatrixAt(i,HID);HID.toArray(a.array,i*16)}return{m,a}}
export class Crowd{
 constructor(K,n){this.K=K;this.n=n;this.root=new THREE.Group();this.root.name='the frozen dead';this.kinds=K.parts.map(p=>{const m=new THREE.InstancedMesh(p.geometry,p.material,n),a=new THREE.InstancedBufferAttribute(new Float32Array(n*16),16).setUsage(THREE.DynamicDrawUsage);m.name='dead_'+p.bone;m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.geometry.setAttribute('aPrevM',a);m.userData={dynamic:true,wide:true,thin:true,simple:p.far};for(let i=0;i<n;i++){m.setMatrixAt(i,HID);HID.toArray(a.array,i*16)}this.root.add(m);return{m,a,bone:BONES.indexOf(p.bone),name:p.bone}});/* broken pieces, one more kind each: seen by the card only while somebody has them */this.kinds.push(...K.frags.map((p,f)=>{const m=many(p,n,'dead_'+p.name);this.root.add(m.m);return{...m,frag:f,name:p.name}}));this.laid=0;this.all=Array.from({length:n},(_,i)=>new Body(this,i))}
 body(i){return this.all[i]}
 lay(){/* the first pictures have every piece in them, so that its shader is there when the first bone breaks */const warm=this.laid++<90;for(const k of this.kinds){const {m,a,bone,frag,name}=k,A=m.instanceMatrix.array;if(frag!==undefined){const on=this.all.some(b=>b.seen&&(b.cut.has(name)||b.L.has(name)));m.visible=on||warm;if(!on&&!k.was)continue;k.was=on}a.array.set(A);for(const b of this.all){const o=b.i*16;(!b.seen?HID:b.L.get(name)??(frag===undefined?b.M[bone]:b.cut.has(name)?b.X[frag]:HID)).toArray(A,o);/* new here: it was where it is */if(b.fresh||!a.array[o]&&!a.array[o+1]&&!a.array[o+2])a.array.set(A.subarray(o,o+16),o)}a.needsUpdate=m.instanceMatrix.needsUpdate=true}for(const b of this.all)b.fresh=false}
}
export class Body{
 constructor(C,i){this.C=C;this.i=i;const K=C.K;this.root=new THREE.Group();const s=K.bones.clone(true);this.root.add(s);this.J=BONES.map(n=>s.getObjectByName(n));this.M=BONES.map(M4);this.mix=new THREE.AnimationMixer(s);this.acts={};for(const k in K.clips)this.acts[k]=this.mix.clipAction(K.clips[k]);this.seen=false;this.fresh=true;this.clip='';this.size=1;this.t=0;this.len=1;this.rag=null;/* what is broken of him: gone, names of bones and pieces no longer on him; cut, pieces still on him, drawn instead of the bone they are of; X, where those are; L, where what broke off him lies */this.gone=new Set();this.cut=new Set();this.X=FRAGS.map(M4);this.L=new Map();this.bend=null}
 place(x,y,z,yaw){this.root.position.set(x,y,z);this.root.rotation.y=yaw}
 play(name,{fade=.18,speed=1,from=0}={}){const a=this.acts[name],was=this.act;this.clip=name;this.t=from*speed;this.speed=speed;this.len=CLIPS[name].len;this.loop=!!CLIPS[name].loop;a.reset();a.setLoop(this.loop?THREE.LoopRepeat:THREE.LoopOnce,Infinity);a.clampWhenFinished=true;a.timeScale=speed;a.time=this.loop?this.t%this.len:Math.min(this.t,this.len);a.play();if(was&&was!==a&&fade>0)a.crossFadeFrom(was,fade,false);else if(was&&was!==a)was.stop();if(!(fade>0)){for(const q of Object.values(this.acts))if(q!==a)q.stop();a.setEffectiveWeight(1)}this.act=a;return this.len/speed}
 pace(speed){this.speed=speed;if(this.act)this.act.timeScale=speed}
 get over(){return!this.loop&&this.t>=this.len-1e-4}
 // one moment of a clip. low: how much deeper than his place he stands (out of the snow, into it)
 step(dt,low=0){this.t+=dt*this.speed;/* the mixer writes only what changes: his clip gets its own bones back first */if(this.bent)this.J.forEach((o,i)=>o.quaternion.copy(this.bent[i]));if(this.low)this.J[0].position.copy(this.low);this.mix.update(dt);if(this.bend){this.bent??=this.J.map(o=>o.quaternion.clone());this.J.forEach((o,i)=>this.bent[i].copy(o.quaternion));(this.low??=V()).copy(this.J[0].position)}else this.bent=this.low=null;this.root.scale.setScalar(this.size);this.root.position.y-=low;this.root.updateMatrixWorld(true);if(this.bend){this.bend(this,dt);this.root.updateMatrixWorld(true)}this.root.position.y+=low;this.J.forEach((o,i)=>this.M[i].copy(o.matrixWorld));if(this.gone.size)this.lacks();if(!this.seen){this.seen=true;this.fresh=true}}
 hide(){this.seen=false;this.fresh=true;this.rag=null;this.gone.clear();this.cut.clear();this.L.clear();this.bend=null}
 // what he has lost is not drawn on him, and of a bone that broke only the piece he kept
 lacks(){for(const n of this.cut){const f=FRAG[n];this.X[f].copy(this.J[BONES.indexOf(FRAGS[f].bone)].matrixWorld)}for(const n of this.gone){const i=BONES.indexOf(n);if(i>=0)this.M[i].copy(HID)}}
 // where a spot of the resting model is now, on that bone
 spot(bone,p){const i=BONES.indexOf(bone);return v0.set(p[0],p[1],p[2]).sub(this.C.K.rest[i]).applyMatrix4(this.J[i].matrixWorld).toArray()}
 // where his points are now, for thrown.js
 points(){const out=[];for(const p of this.C.K.points){v0.copy(p.at).applyMatrix4(this.M[p.bone]);out.push(v0.x,v0.y,v0.z)}return out}
 // where those corners are now, for every bone
 clouds(){return this.C.K.outer.map((L,i)=>{const out=new Float32Array(L.length);for(let k=0;k<L.length;k+=3)v0.set(L[k],L[k+1],L[k+2]).applyMatrix4(this.M[i]).toArray(out,k);return out})}
 // his bones stand fast in blocks of ice: from here on they go with those. at: the place those are counted from
 lock(at){const T=M4().makeTranslation(-at[0],-at[1],-at[2]);this.held=this.M.map(m=>T.clone().multiply(m));this.inv=this.held.map(m=>m.clone().invert());return this}
 ride(ice,down=0){ice.bones((b,m,o)=>{m0.set(m[o],m[o+1],m[o+2],m[o+3],m[o+4],m[o+5],m[o+6],m[o+7],m[o+8],m[o+9],m[o+10],m[o+11],0,0,0,1);this.M[b].multiplyMatrices(m0,this.held[b]);if(down)this.M[b].elements[13]-=down})}
 /* from now on his points carry him. Each piece keeps the pose it was struck in */
 // parts: [{bones: names of bones and pieces, at: their first point in x, n: how many}] (bone-rig.js: assemble)
 fall(x,parts){if(this.fall1)return this;/* bone-hits.js has seen to it */this.rag=this.grip(x,parts);this.cut=new Set(parts.flatMap(p=>p.bones).filter(n=>n in FRAG));for(const n of this.cut)this.gone.add(FRAGS[FRAG[n]].bone);for(const r of this.rag)for(const l of r.l)l.to=l.name in FRAG?this.X[FRAG[l.name]]:this.M[BONES.indexOf(l.name)];for(const n of this.gone){const i=BONES.indexOf(n);if(i>=0)this.M[i].copy(HID)}return this}
 grip(x,parts){return parts.map(p=>{const F=M4(),d=V(),q=Qn();frame(F,x,p,d,q,true);const inv=F.clone().invert();return{p,F,d,q,l:p.bones.map(name=>({name,m:inv.clone().multiply(this.J[BONES.indexOf(name in FRAG?FRAGS[FRAG[name]].bone:name)].matrixWorld)}))}})}
 // something broke off him while he lives: from now on it goes by itself, and he stands without it
 sheds(x,parts){const g=this.grip(x,parts);for(const r of g)for(const l of r.l)this.L.set(l.name,l.to=M4());this.follow(g,x);return g}
 // down: metres he has sunk into the snow
 fly(x,down=0){this.follow(this.rag,x,down)}
 follow(g,x,down=0){for(const r of g){frame(r.F,x,r.p,r.d,r.q,false);for(const l of r.l){l.to.multiplyMatrices(r.F,l.m);if(down)l.to.elements[13]-=down}}}
}
// where a piece is and how it is turned, from its points: three of them say it all, two only which way it points; how it is turned about itself then goes along from before
const A=V(),B=V(),C1=V(),X=V(),Y=V(),Z=V();
function frame(F,x,p,d,q,first){const o=p.at*3,P=(v,i)=>v.set(x[o+i*3],x[o+i*3+1],x[o+i*3+2]);if(p.n===2){P(A,0);P(B,1);B.sub(A).normalize();if(first){d.copy(B);q.identity()}else{q0.setFromUnitVectors(d,B);q.premultiply(q0).normalize();d.copy(B)}F.compose(A,q,ONE);return}
 P(A,0);P(B,1);P(C1,2);X.subVectors(B,A).normalize();Z.crossVectors(X,Y.subVectors(C1,A)).normalize();Y.crossVectors(Z,X);F.makeBasis(X,Y,Z).setPosition(A)}
