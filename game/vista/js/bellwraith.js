// The Bellwraith: a headless ringer with a bronze bell hung in an iron yoke where his head should be. Only his body lives here, no rules of the fight.
//   const b = await createBellwraith(ctx);  b.root.position.set(x, y, z);  b.root.rotation.y = a;  every frame: b.update(dt, {wind})
// The clips in assets/bell/bellwraith.glb (tools/vista/bell) hold his recorded moves. On top of them three things are worked out live: the bell and its clapper hang and swing by
// their own weight, the mallet arm goes to where the bell really is at the moment of the blow, and the rags follow him through the wind. Units are metres, he faces +Z.
/* ctx, everything optional:
   assets    the Vista's Assets (assets.js): he gets the Vista's surfaces, with its snow, frost and firelight. Without it he keeps plain three.js materials
   loader    a GLTFLoader, when there are no assets.   url / gltf   another file, or one that is loaded already
   ground    (x, z) => height in metres or null: his feet and the fallen bell find the steps and stones. Without it the ground is flat at root.position.y
   material  (glTF material) => material: your own surfaces
   snow      0..1.5, how much of the place's snow lies on him (1)
   light     true: puts a real THREE.PointLight under the rim. For plain three.js scenes; in the Vista use lamp (below)
   In the Vista: put b.lamp into place.lights before the World is made (the light under his rim), and call b.enter(world) once afterwards. */
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),M4=()=>new THREE.Matrix4(),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=x=>{x=cl(x);return x*x*(3-2*x)},ONE=V(1,1,1),SLAM=.10;
const v=Array.from({length:14},()=>V()),q=Array.from({length:6},Qn),m0=M4(),m1=M4(),m2=M4();

// ---- the surfaces ------------------------------------------------------------------------------------------------------------------------------------------------
// what bronze does: cracks that open with every wound, light that gathers under the rim. c: the mask (R when it opens, G the crack, B the glow round it), uIn: where the inside begins
const MARKS=`uniform float uGlow,uCrack,uGone,uIn;
float bwH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float bwN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);return mix(mix(mix(bwH(i),bwH(i+e.yxx),f.x),mix(bwH(i+e.xyx),bwH(i+e.yyx),f.x),f.y),mix(mix(bwH(i+e.xxy),bwH(i+e.yxy),f.x),mix(bwH(i+e.xyy),bwH(i+e.yyy),f.x),f.y),f.z);}
void bwBell(vec3 c,vec2 u,inout vec3 al,inout float ro,inout float me,inout vec3 em){float inside=smoothstep(uIn-.004,uIn+.02,u.y),deep=smoothstep(.97,uIn,u.y);
 em+=vec3(1.,.40,.085)*uGlow*uGlow*inside*(.35+1.5*deep)+vec3(1.,.46,.11)*uGlow*uGlow*(1.-inside)*exp(-(uIn-u.y)*62.)*.85;
 float o=uCrack*1.02-(1.-c.r),on=smoothstep(0.,.035,o),wide=mix(.80,.16,smoothstep(0.,.45,o)),k=on*smoothstep(wide,min(1.,wide+.22),c.g);float heart=on*smoothstep(wide+.12,1.,c.g);
 al=mix(al,vec3(.006,.004,.003),k);me*=1.-k;ro=mix(ro,.95,k);em+=vec3(1.,.33,.05)*heart*(.16*uCrack+2.6*uGlow*uGlow)+vec3(1.,.26,.03)*on*c.b*(1.-k)*uGlow*uGlow*.30;}
float bwGone(vec3 p){return bwN(p*8.)*.6+bwN(p*26.)*.3+(1.-p.y*.32)*.14-uGone*1.12;}
`;
const swap=(s,a,b,what)=>{if(!s.includes(a)){console.warn('bellwraith: the surface shader changed, '+what+' is missing');return s}return s.replace(a,()=>b)};
// the Vista's own surface with his marks written into it
function vista(mat,mod,wool,U,o,kind,own){const n=mat.name.replace('bellwraith_','');
 const s=mod.fromGLTF(mat,{ground:false,glaze:.25,dynamic:true,emissiveMap:null,emissive:null,...(own?{own:true}:{}),...({body:{doubleSided:true,snow:own?.30:.85,porous:.45,film:.25,vary:.25,foliage:.05,bump:1.15,...(wool?{detail:{map:wool.normal,scale:26,strength:.22}}:{})},bronze:{snow:.70,porous:0,film:.10,vary:.12},iron:{snow:.50,porous:0,film:.10,vary:.15}}[n]||{}),...(o.snow!==undefined?{shelter:1}:{})});
 if(o.snow!==undefined)s.uniforms.uSnowK.value*=o.snow;Object.assign(s.uniforms,U);let vs=s.vertexShader,fs=s.fragmentShader;
 if(own){vs=swap(vs,'void main(){','in vec3 aRest;\nvoid main(){','his own pattern of snow');vs=swap(vs,'vL=vec3(uv,uv.x*.7);','vL=aRest;','his own pattern of snow');}
 else if(n==='bronze')vs=swap(vs,'vec4 w=M*vec4(position,1.),wp=w;','vec3 bp=position;{float a=atan(bp.z,bp.x);bp.xz*=1.+uShiver*cos(2.*a+.7)*sin(uTime*160.);}vec4 w=M*vec4(bp,1.),wp=w;','the shiver of the bell').replace('void main(){','uniform float uShiver;\nvoid main(){');
 fs=swap(fs,'void main(){\n',(n==='bronze'?'uniform sampler2D tMark;\n':'')+MARKS+'void main(){\n','his marks');
 fs=swap(fs,'vec3 em=uEmit;','vec3 em=uEmit;'+(n==='bronze'?'bwBell(textureGrad(tMark,uv,gx,gy).rgb,uv,al,ro,me,em);':'if(uGone>0.){float e=bwGone(vL);if(e<0.)discard;em+=vec3(1.,.36,.06)*3.*smoothstep(.07,0.,e);}'),n==='bronze'?'cracks and glow':'turning to ash');
 if(n==='bronze')s.uniforms.tMark={value:mat.emissiveMap};s.vertexShader=vs;s.fragmentShader=fs;s.name=mat.name;return s}
// plain three.js: the standard material, with the same marks
function plain(mat,U,kind,own){const m=mat.clone(),br=mat.name==='bellwraith_bronze',mark=mat.emissiveMap;m.emissiveMap=null;m.emissive.setRGB(1,1,1);m.emissiveIntensity=1;for(const k of ['map','normalMap','roughnessMap'])if(m[k])m[k].anisotropy=16;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,br?{tMark:{value:mark}}:{});s.vertexShader='varying vec3 vRest;varying vec2 vBell;uniform float uShiver,uClock;\n'+(br?'':'#ifdef BODY\nattribute vec3 aRest;\n#endif\n')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBell=uv;vRest=position;\n'+(br?'{float a=atan(transformed.z,transformed.x);transformed.xz*=1.+uShiver*cos(2.*a+.7)*sin(uClock*160.);}':'#ifdef BODY\nvRest=aRest;\n#endif'));
  s.fragmentShader='varying vec3 vRest;varying vec2 vBell;uniform sampler2D tMark;\n'+MARKS+s.fragmentShader.replace('#include <emissivemap_fragment>',br?'totalEmissiveRadiance=vec3(0.);bwBell(texture2D(tMark,vBell).rgb,vBell,diffuseColor.rgb,roughnessFactor,metalnessFactor,totalEmissiveRadiance);':'totalEmissiveRadiance=vec3(0.);if(uGone>0.){float e=bwGone(vRest);if(e<0.)discard;totalEmissiveRadiance=vec3(1.,.36,.06)*3.*smoothstep(.07,0.,e);}');};
 m.customProgramCacheKey=()=>'bellwraith '+mat.name+own;if(own)m.defines={...m.defines,BODY:''};return m}

// ---- the file, read once ------------------------------------------------------------------------------------------------------------------------------------------
const files=new Map();
async function load(ctx){if(ctx.gltf)return ctx.gltf;const url=ctx.url||new URL('../assets/bell/bellwraith.glb',import.meta.url).href,a=ctx.assets;if(a)return a.once('g'+url,()=>a.g.loadAsync(url).then(g=>a.fit?a.fit(g):g));
 if(!files.has(url))files.set(url,(async()=>{const l=ctx.loader||new(await import('../lib/addons/loaders/GLTFLoader.js')).GLTFLoader();return l.loadAsync(url)})());return files.get(url)}

export async function createBellwraith(ctx={}){const g=await load(ctx);let make=ctx.material;const U={uGlow:{value:0},uCrack:{value:0},uGone:{value:0},uShiver:{value:0},uClock:{value:0},uIn:{value:.526}};
 if(!make){if(ctx.assets){const [mod,wool]=await Promise.all([import('./material.js'),ctx.assets.set('rough_linen').catch(()=>null)]);make=(m,k,own)=>vista(m,mod,wool,k==='bell'?{...U,uGone:{value:0}}:U,ctx,k,own)}else make=(m,k,own)=>plain(m,k==='bell'?{...U,uGone:{value:0}}:U,k,own)}return new Bellwraith(g,make,U,ctx)}

const HANG=[[0,0],[.2,.135],[1.2,.14],[1.45,.075],[2,.045],[2.15,.01],[2.9,.035]];
class Bellwraith{
 constructor(g,make,U,ctx){const K=this.info=(()=>{let k;g.scene.traverse(n=>{k??=n.userData?.bellwraith});return k})();this.U=U;U.uIn.value=K.inside;this.ground=ctx.ground||null;this.root=new THREE.Group();this.root.name='bellwraith';this.radius=K.radius;this.height=K.height;this.meshes=[];
  // a skeleton of his own, so that the file can serve several of him
  const src=[];g.scene.traverse(m=>{if(m.isSkinnedMesh)src.push(m)});const sk=src[0].skeleton,own=new Map();this.J=sk.bones.map(b=>{const n=new THREE.Object3D();n.name=b.name;n.position.copy(b.position);n.quaternion.copy(b.quaternion);own.set(b,n);return n});sk.bones.forEach((b,i)=>own.get(b.parent)?.add(this.J[i]));
  const b=this.b=Object.fromEntries(this.J.map((n,i)=>(n.userData.i=i,[n.name,n])));this.root.add(b.root);this.inv=sk.boneInverses;this.root.updateMatrixWorld(true);this.rest=this.J.map(n=>({p:n.position.clone(),q:n.quaternion.clone()}));this.handBind=b.RightHand.getWorldQuaternion(Qn());this.gripAt=b.Mallet.getWorldPosition(V()).sub(b.RightHand.getWorldPosition(V()));this.chestInv=M4().copy(b.Spine2.matrixWorld).invert();this.shoulder=b.RightArm.getWorldPosition(V());
  this.strikeN=V(...K.strike.normal);this.strikeP=b.bell_strike.position.clone();
  // meshes: bell, clapper and mallet hang stiff on their bones; the body is bent into plain buffers here, which every renderer and shadow pass can draw
  const mats=new Map(),mat=(m,k,own)=>{const key=m.uuid+k+own;if(!mats.has(key))mats.set(key,make(m,k,own));return mats.get(key)};// what hangs on the bell does not burn with him
  for(const m of src){const G=m.geometry,ji=G.attributes.skinIndex,stiff=this.J[ji.getX(0)],body=!!G.attributes.uv1;const h=new THREE.BufferGeometry();h.setIndex(G.index);h.setAttribute('uv',G.attributes.uv);
   if(body){this.bend=new Bend(G,this.inv);h.setAttribute('position',this.bend.pos);h.setAttribute('normal',this.bend.nor);h.setAttribute('aPrev',this.bend.prev);h.setAttribute('aRest',G.attributes.position);}
   else{const p=G.attributes.position.clone(),n=G.attributes.normal.clone();p.applyMatrix4(this.inv[stiff.userData.i]);n.transformDirection(this.inv[stiff.userData.i]);h.setAttribute('position',p);h.setAttribute('normal',n);}
   const o=new THREE.Mesh(h,mat(m.material,body||stiff.name==='Mallet'?'him':'bell',body));o.name=m.name;o.frustumCulled=false;o.castShadow=o.receiveShadow=true;h.boundingSphere=new THREE.Sphere(V(0,body?1.4:0,0),body?2.2:.8);o.userData={dynamic:true,own:true,prev:o.material.uniforms?.uPrevModel?.value};(body?this.root:stiff).add(o);this.meshes.push(o);if(body)this.body=o;}
  this.sockets={mallet_head:b.mallet_head,bell_rim:b.bell_rim,bell_center:b.bell_center,chest:b.chest,strike:b.bell_strike};
  // clips
  this.data=Object.fromEntries(g.animations.map(a=>[a.name,{name:a.name,...K.clips[a.name],T:a.tracks.map(t=>{const [n,k]=t.name.split('.');return{i:b[n].userData.i,rot:k==='quaternion',v:t.values,F:t.times.length}}).filter(t=>!['Bell','Clapper'].includes(this.J[t.i].name))}]));this.clips=Object.keys(this.data);
  const n=this.J.length;this.P=new Float32Array(n*7);this.F=new Float32Array(n*7);this.fns=[];this.glow=this.flash=0;this.lampOn=new THREE.Object3D();b.bell_rim.add(this.lampOn);
  this.lamp={kind:'steady',pos:[0,-90,0],on:this.lampOn,at:[0,-.05,0],each:1,shadow:false,air:false,color:[1,.33,.06],power:2.4,radius:.10,range:6.5,body:[0,0,0]};if(ctx.light){this.light=new THREE.PointLight(0xff8a30,0,7,2);this.light.position.y=-.12;this.lampOn.add(this.light);}
  /* his walk in sixteen pictures: where the feet are and how the hips are turned (stride) */this.sx=this.sx0=0;this.first=true;this.clip=this.data.walk;this.fade=1;this.steps=Array.from({length:16},(_,i)=>{this.t=(i+.5)/16*this.clip.duration;this.pose(0);this.root.updateMatrixWorld(true);return{t:this.t,f:['Left','Right'].map(n=>this.b[n+'Foot'].getWorldPosition(V())),q:this.b.Hips.quaternion.clone()}});this.clip=null;
  this.reset();}
 // he sets off at that moment of the walk that is most like the way he stands: with the foot that is behind, and without spinning his hips round
 stride(){const a=this.root.rotation.y,k=this.root.scale.x,p=this.root.position,H=this.b.Hips.userData.i*7+3,h=q[0].fromArray(this.P,H),f=this.N.map(n=>v[0].copy(n.p).sub(p).applyAxisAngle(v[1].set(0,1,0),-a).divideScalar(k).clone());let best=9e9,at=0;for(const s of this.steps){const c=.7*s.q.angleTo(h)+s.f.reduce((x,g,i)=>x+Math.hypot(g.x-f[i].x,g.z-f[i].z)+1.5*Math.max(0,g.y-f[i].y-.05),0);if(c<best){best=c;at=s.t}}return at}
 reset(){this.t=0;this.clock=0;this.fade=1;this.fadeT=.2;this.speed=1;this.th=this.thv=this.ph=this.phv=0;this.quiet=0;this.lean=this.leanV=this.roll=this.rollV=this.tw=this.twV=this.dip=this.dipV=this.sleepy=this.sleepyV=this.sway=this.sag=0;this.free=false;this.sx=this.sx0=0;this.hold=[0,1].map(()=>({on:false,x:0,z:0,a:0,ox:0,oz:0,oa:0,up:0,st:-1}));this.shiver=0;this.flash=0;this.off=null;this.fresh=true;this.lag=V();this.av=V();this.ax0=V();this.first=true;this.foot=[0,0];this.drop=0;this.U.uGone.value=0;for(const m of this.meshes)m.visible=true;this.play('idle',{fade:0});return this}

 // ---- what the fight calls
 // starts a clip and returns its length in seconds at this speed. loop: as the clip is meant unless told otherwise. at: begin that many seconds in. fade: .2 s, out of the reeling .4 s
 play(name,{loop,fade=(this.clip?.open||this.name==='reel')&&name!=='die'?.4:.2,speed=1,at=0}={}){const c=this.data[name];if(!c)throw Error('bellwraith: no clip '+name);if(this.name==='fall'&&name!=='fall'){this.fresh=true;this.th=this.thv=this.ph=this.phv=0}if(this.off&&name!=='die'){this.off=null;this.fresh=true;this.th=this.thv=this.ph=this.phv=0;}if(name==='walk'&&this.name!=='walk'&&!at&&fade>0&&this.N)at=this.stride();this.F.set(this.P);this.sx0=this.sx;this.fade=this.clip&&fade>0?0:1;this.fadeT=fade||1;this.clip=c;this.name=name;this.loop=loop??c.loop;this.speed=speed;this.t=at;this.started=at===0;this.ended=false;return c.duration/speed}
 onEvent(fn){this.fns.push(fn);return()=>{this.fns=this.fns.filter(f=>f!==fn)}}
 emit(name,o={}){const clip=o.clip||this.name;for(const f of this.fns)f({clip,t:this.t,...o,name})}
 setCracks(k){this.U.uCrack.value=cl(k)}
 // light under the rim, 0..1. A toll brings its own light as well; the stronger one shows
 setGlow(k){this.glow=cl(k)}
 // 0 whole .. 1 burned to ash. The bell stays lying where it is
 setGone(k){this.U.uGone.value=cl(k)}
 // a blow he does not stop for: he sways and the bell answers. x, z: where the blow drives him, in the world. k: how hard, 1 is a sword
 flinch(x,z,k=1){const a=this.root.rotation.y,l=Math.hypot(x,z)||1,f=(x*Math.sin(a)+z*Math.cos(a))/l,s=(x*Math.cos(a)-z*Math.sin(a))/l;this.leanV+=f*5.2*k;this.rollV-=s*4.6*k;this.twV+=s*4.4*k+(this.clock*7%1-.5)*1.6*k;this.dipV+=.95*k;this.thv-=f*4*k;this.phv+=s*2*k;this.shiver=Math.max(this.shiver,.012*k)}
 // how far the iron is from the bronze right now, in metres (0 is touching, below 0 is inside)
 gap(){this.root.updateMatrixWorld(true);const h=v[0].setFromMatrixPosition(this.b.mallet_head.matrixWorld),c=v[1].setFromMatrixPosition(this.b.bell_strike.matrixWorld);return h.distanceTo(c)}
 // the Vista: he stands in its world, moves in its shadows, and his lamp answers to his glow
 enter(world){world.solid.add(this.root);this.root.updateMatrixWorld(true);for(const m of this.meshes){m.userData.prev?.copy(m.matrixWorld);world.dynamic.push(m);}this.ground??=(x,z)=>world.ground(x,z);this.live=world.lamps.find(l=>l.on===this.lampOn);if(this.live)this.live.up=0;return this}
 leave(world){world.solid.remove(this.root);world.dynamic=world.dynamic.filter(m=>!this.meshes.includes(m));if(this.live)this.live.up=0}

 /* teeter (.8 s) and fall (4.7 s): he loses his footing with his back to the drop, so turn him that way first (away from where he goes). Neither travels: move the root back and down yourself, and leave the root upright,
    the clip does all the turning, about a point 1.7 m over the root. fall is seen once up to 2.3 s, then its last 2.4 s go round without a seam for as long as you let him drop. 'bell_strikes_rock' {strength} at 1.25 and 2.15 s, never again after that */
 // ---- one moment
 update(dt,{wind}={}){dt=Math.min(dt,.1);this.clock+=dt;this.U.uClock.value=this.clock;const c=this.clip,due=[];let t0=this.t,t1=t0+dt*this.speed;
  const take=(a,b,first)=>{for(const e of c.events)if(e.t<=b&&(e.t>a||first&&e.t===a))due.push(e)};if(!this.ended){take(t0,t1,this.started);this.started=false;if(t1>=c.duration){if(this.loop){const a=c.from||0;t1=a+(t1-c.duration)%(c.duration-a);take(a||-1,t1);/* a clip with `from` goes round from there on, its beginning is seen once */}else{t1=c.duration;this.ended=true;}}this.t=t1;}
  this.pose(dt);const blow=due.find(e=>e.name==='mallet_hits_bell');this.root.updateMatrixWorld(true);this.soles();this.alive(dt);this.stand(dt);this.root.updateMatrixWorld(true);if(due.some(e=>e.name==='bell_breaks_loose')&&!this.off)this.loose();if(this.off)this.tumble(dt);else this.swing(dt);if(due.some(e=>e.name==='bell_strikes_rock')){this.thv+=8;this.phv-=6;this.shiver=.03}this.arm(blow?.t??this.t);this.root.updateMatrixWorld(true);
  for(const e of due){if(e===blow){this.met=this.gap();this.thv+=5.2;this.phv-=9;this.shiver=.035;this.flash=1.25;}this.emit(e.name,{...e,clip:c.name,position:this.where(e)})}
  // light and noise in the metal
  let gl=this.glow;if(c.winds){let s=0;for(const w of c.winds){if(this.t>=s&&this.t<s+w)gl=Math.max(gl,.2+.85*((this.t-s)/w)**1.6);s+=w}}this.flash*=Math.exp(-dt*3.4);this.shine=(this.shine??0)+(gl-(this.shine??0))*Math.min(1,dt*(this.shine>gl?3.4:14));const L=Math.max(this.shine,this.flash)*(1+.07*Math.sin(this.clock*21)+.03*Math.sin(this.clock*47));this.U.uGlow.value=Math.max(0,L);if(this.live)this.live.up=L*L;if(this.light)this.light.intensity=L*L*1.7;
  this.shiver*=Math.exp(-dt*3.4);this.U.uShiver.value=this.shiver*.6;const gone=this.U.uGone.value>=1;for(const m of this.meshes)if(m===this.body||m.parent===this.b.Mallet)m.visible=!gone;
  this.rags(dt,wind);if(this.body.visible){this.bend.gone=this.U.uGone.value*1.12-.48;m0.copy(this.root.matrixWorld).invert();this.bend.run(this.J,m0,this.root.matrixWorld,this.first);this.first=false;}}
 where(e){const n=e.name==='foot_down'?this.b[e.side==='left'?'LeftToeBase':'RightToeBase']:e.name==='mallet_hits_bell'?this.b.bell_strike:e.name==='falls'?this.b.Spine2:this.b.bell_center;return n.getWorldPosition(V())}

 // the clip, blended with where he was when it began
 pose(dt){const P=this.P,c=this.clip,k=ease(this.fade=Math.min(1,this.fade+dt/this.fadeT));this.J.forEach((n,i)=>{const r=this.rest[i];r.p.toArray(P,i*7);r.q.toArray(P,i*7+3)});
  for(const T of c.T){const x=cl(this.t/c.duration)*(T.F-1),a=Math.min(T.F-2,x|0),f=x-a,o=T.i*7,A=T.v;if(T.rot){const i=a*4,j=i+4,s=A[i]*A[j]+A[i+1]*A[j+1]+A[i+2]*A[j+2]+A[i+3]*A[j+3]<0?-1:1;let l=0;for(let e=0;e<4;e++){const y=A[i+e]+(A[j+e]*s-A[i+e])*f;P[o+3+e]=y;l+=y*y}l=1/Math.sqrt(l);for(let e=0;e<4;e++)P[o+3+e]*=l}else for(let e=0;e<3;e++)P[o+e]=A[a*3+e]+(A[a*3+3+e]-A[a*3+e])*f}
  {const c=this.clip,J=c.seam??=this.seam(c),d=.34,e=c.duration;this.sx=this.sx0+((J?this.t>e-d?J/2*ease(1-(e-this.t)/d)-J*cl(1-(e-this.t)/c.step)/* within its last picture it goes over to the first */:this.t<d?-J/2*ease(1-this.t/d):0:0)-this.sx0)*k}
  if(k<1){const F=this.F;for(let o=0;o<P.length;o+=7){for(let e=0;e<3;e++)P[o+e]=F[o+e]+(P[o+e]-F[o+e])*k;const s=F[o+3]*P[o+3]+F[o+4]*P[o+4]+F[o+5]*P[o+5]+F[o+6]*P[o+6]<0?-1:1;let l=0;for(let e=3;e<7;e++){const y=F[o+e]+(P[o+e]*s-F[o+e])*k;P[o+e]=y;l+=y*y}l=1/Math.sqrt(l);for(let e=3;e<7;e++)P[o+e]*=l}}
  this.J.forEach((n,i)=>{if(n===this.b.Bell||n===this.b.Clapper)return;n.position.fromArray(P,i*7);n.quaternion.fromArray(P,i*7+3)});}
 // where the clip has his feet, before anything below moves the rest of him
 soles(){const k=this.root.scale.x,y=this.root.position.y;this.N=['Left','Right'].map((n,i)=>{const h=this.b[n+'Foot'],t=this.b[n+'ToeBase'],o=this.N?.[i]||{p:V(),t:V(),q:Qn()};o.p.setFromMatrixPosition(h.matrixWorld);o.t.setFromMatrixPosition(t.matrixWorld);h.getWorldQuaternion(o.q);o.low=o.t.y-y<.075*k&&o.p.y-y<.25*k;return o})}
 /* What no clip holds: weight. Every part is a spring or a slow swing of its own, so nothing starts or ends in one picture; the feet stay where they stand (stand), so it is the knees that give.
    lean roll tw dip   a blow bends, tilts and twists him and goes down into his knees      sleepy  asleep he hangs in his ropes, waking he comes up over his own height, shuddering
    sway               reeling he hunts for his balance and breathes                         sag     struck dead he fights for his knees until they go                          sx  the walk's seam */
 alive(dt){const c=this.clip,N=this.name,t=this.t,T=this.clock,n=Math.ceil(dt/.008)||1,h=dt/n,wake=N==='wake'?1-ease((t-.62)/.33):0,to=N==='sleep'?1:0;
  for(let i=0;i<n;i++){this.leanV+=(-this.lean*90-this.leanV*9)*h;this.lean=cl(this.lean+this.leanV*h,-.6,.6);this.rollV+=(-this.roll*90-this.rollV*9)*h;this.roll=cl(this.roll+this.rollV*h,-.5,.5);this.twV+=(-this.tw*80-this.twV*8)*h;this.tw=cl(this.tw+this.twV*h,-.5,.5);this.dipV+=(-this.dip*95-this.dipV*11)*h;this.dip=cl(this.dip+this.dipV*h,-.03,.16);this.sleepyV+=((to-this.sleepy)*(to?14:58)-this.sleepyV*(to?6.5:8.2))*h;this.sleepy=cl(this.sleepy+this.sleepyV*h,-.32,1)}
  if(this.first){this.sleepy=to;this.sleepyV=0}
  let end=0;if(c.winds)end=c.winds.reduce((s,w)=>s+w);const go=(k,v)=>k+(v-k)*(1-Math.exp(-dt*4.5));this.sway=go(this.sway,(c.winds&&t>end+.45||N==='reel')&&!this.off?1:0);const dead=N==='die',up=dead?1-ease((t-1.15)/.45):this.off||N==='fall'?0:1;this.sag=dead?ease((t-.12)/1.15)*up:0;this.fell=dead&&up<=0;
  /* the clip lets him die a hand's breadth above the ground: let down onto his feet, then his knees */const hang=dead?HANG.reduce((s,[a,h],i)=>{const [b,g]=HANG[i+1]||[99,h];return t>=a&&t<b?h+(g-h)*ease((t-a)/(b-a)):s},0):0;
  if(hang)for(const n of this.N)n.p.y-=hang*this.root.scale.x;const S=this.sleepy,W=this.sway,G=this.sag,b=Math.sin(T*(1.5+1.9*W)),sh=wake*Math.sin(T*31)*(.5+.5*Math.sin(T*9)),H=this.b.Hips.position;
  const lean=this.lean*up+.62*S+.022*b+W*(.075*Math.sin(T*1.9)+.06*b)+G*(.26+.05*Math.sin(T*11)),roll=this.roll*up+.05*S+sh*.055+W*.115*Math.sin(T*2.45)+G*.075*Math.sin(T*7.3),tw=this.tw*up+.10*S+sh*.05+W*.10*Math.sin(T*1.6+1)-G*.12;
  H.x+=this.sx+W*.075*Math.sin(T*2.45)+G*.05*Math.sin(T*6.1);H.y-=hang+this.dip*up+.13*S+W*(.035+.022*b)+G*(.10+.02*Math.sin(T*13))+(wake>0?.05*wake*ease(t/.12):0);H.z-=.05*S+this.lean*up*.14;this.b.Hips.updateWorldMatrix(false,true);
  for(const [q,k] of [['Spine',.34],['Spine1',.33],['Spine2',.33]]){this.turn(q,1,0,0,lean*k);this.turn(q,0,0,1,roll*k);this.turn(q,0,1,0,tw*k)}
  /* bent over, his arms hang */if(Math.abs(S)>.01){this.turn('RightArm',1,0,0,-.42*S);this.turn('LeftArm',1,0,0,-.52*S)}if(wake>0&&t<.4)this.thv+=dt*26*Math.sin(T*17);}
 // turns a joint about an axis of the space he faces: x to his left, z ahead
 turn(n,x,y,z,a){if(Math.abs(a)<1e-4)return;const b=this.b[n];v[0].set(x,y,z).applyQuaternion(this.root.getWorldQuaternion(q[0]));b.parent.updateWorldMatrix(true,false);b.parent.getWorldQuaternion(q[0]);q[1].setFromAxisAngle(v[0],a);q[2].copy(q[0]).invert().multiply(q[1]).multiply(q[0]);b.quaternion.premultiply(q[2]);b.updateWorldMatrix(false,true)}

 // recorded, his walk drifts aside: where it begins anew the trunk stood a hand's breadth farther to the left within one picture. How far (0 for all that goes round properly); pose shares it out over the steps before and after
 seam(c){if(!c.loop||c.from)return 0;const T=c.T.find(T=>!T.rot&&T.i===this.b.Hips.userData.i);if(!T||T.F<6)return 0;const x=i=>T.v[i*3],n=T.F,to=x(n-2)+(x(n-2)-x(n-3)+x(1)-x(0))/2,j=x(0)-to;c.step=c.duration/(n-1);return Math.abs(j)<.05?0:j}
 /* A foot that stands, stands: it keeps its place on the ground while the body is pushed, turns or slows down over it. Walking it is let go when the clip lifts it; standing, a foot that has been left too far behind is lifted and set down under him, one after the other.
    free: true while something throws him through the air (the fight sets it) */
 plant(dt){const k=this.root.scale.x,a=this.root.rotation.y,no=this.free||this.off||this.name==='die'||this.name==='fall'||this.name==='teeter',walk=this.name==='walk',wrap=x=>Math.atan2(Math.sin(x),Math.cos(x)),slow=Math.exp(-dt*(no?16:11));
  this.N.forEach((n,i)=>{const H=this.hold[i],o=this.hold[1-i];H.up=0;if(this.first){H.on=false;H.ox=H.oz=H.oa=0;H.st=-1}
   if(H.st>=0&&!no){H.st+=dt/.23;const u=Math.min(1,H.st),e=1-ease(u);H.ox=H.fx*e;H.oz=H.fz*e;H.oa=H.fa*e;H.up=Math.sin(Math.PI*u)*.10*k;if(u>=1){H.st=-1;H.on=false;this.emit('foot_down',{side:i?'right':'left',position:n.t.clone()})}return}
   if(no||!n.low){H.st=-1;H.on=false;H.ox*=slow;H.oz*=slow;H.oa*=slow;return}
   if(!H.on){H.on=true;H.x=n.p.x+H.ox;H.z=n.p.z+H.oz;H.a=a+H.oa}H.ox=H.x-n.p.x;H.oz=H.z-n.p.z;H.oa=wrap(H.a-a);const l=Math.hypot(H.ox,H.oz),to=walk&&this.fade>=1?.30:.62,far=(H.far=to<H.far?Math.max(to,H.far-dt*.75):to)*k;if(l>1.4){H.on=false;H.ox=H.oz=H.oa=0;return}
   if((walk?l>.29*k&&this.fade<1:l>.13*k||Math.abs(H.oa)>.40)&&o.st<0){H.st=0;H.fx=H.ox;H.fz=H.oz;H.fa=H.oa;H.on=false}
   if(l>far){H.ox*=far/l;H.oz*=far/l;H.x=n.p.x+H.ox;H.z=n.p.z+H.oz}if(Math.abs(H.oa)>.6){H.oa=Math.sign(H.oa)*.6;H.a=a+H.oa}})}
 // feet on uneven ground: the hips sink to the lower foot, each ankle goes to its own height
 stand(dt){this.plant(dt);const y=this.root.position.y,s=this.root.scale.x,k=1-Math.exp(-dt*12),w=this.name==='die'||this.name==='fall'?0:1;if(this.ground)this.N.forEach((n,i)=>{const g=this.ground((n.p.x+n.t.x)/2,(n.p.z+n.t.z)/2),d=w*cl((g??y)-y,-.32,.32);this.foot[i]+=(d-this.foot[i])*(this.first?1:k)});const lo=Math.min(...this.foot,0);this.drop+=(lo-this.drop)*(this.first?1:k);const B=this.b;
  if(this.name==='fall'||this.fell)return;
  const at=this.N.map((n,i)=>{const H=this.hold[i];return V(n.p.x+H.ox,n.p.y+this.foot[i]+H.up,n.p.z+H.oz)});B.Hips.position.y+=this.drop/s;B.Hips.updateWorldMatrix(true,true);
  /* a leg is as long as it is: who stands with one foot far off goes lower */let short=0;['Left','Right'].forEach((n,i)=>{const h=v[0].setFromMatrixPosition(B[n+'UpLeg'].matrixWorld),l=(B[n+'Leg'].position.length()+B[n+'Foot'].position.length())*s*.992,X=Math.hypot(h.x-at[i].x,h.z-at[i].z),Y=h.y-at[i].y;if(X<l)short=Math.max(short,Y-Math.sqrt(l*l-X*X))});if(short>0&&short<.5){B.Hips.position.y-=short/s;B.Hips.updateWorldMatrix(false,true)}
  ['Left','Right'].forEach((n,i)=>this.limb(B[n+'UpLeg'],B[n+'Leg'],B[n+'Foot'],at[i],Qn().setFromAxisAngle(v[13].set(0,1,0),this.hold[i].oa).multiply(this.N[i].q),v[12].set(0,.1,1).applyQuaternion(this.root.getWorldQuaternion(q[4])),.12))}
 // two bones reach for a point. pole: where the middle joint should lean, k: how much that counts
 limb(A,E,H,at,turn,pole,k){const s=v[1].setFromMatrixPosition(A.matrixWorld),e=v[2].setFromMatrixPosition(E.matrixWorld),h=v[3].setFromMatrixPosition(H.matrixWorld),l1=s.distanceTo(e),l2=e.distanceTo(h),d=v[4].subVectors(at,s),L=cl(d.length(),Math.abs(l1-l2)+.02,(l1+l2)*.9995);d.normalize();const cur=v[5].subVectors(e,s);cur.addScaledVector(d,-cur.dot(d)).normalize();const p=v[6].copy(pole);p.addScaledVector(d,-p.dot(d)).normalize();p.lerp(cur,1-k);p.addScaledVector(d,-p.dot(d)).normalize();const c=(l1*l1+L*L-l2*l2)/(2*l1*L),el=v[7].copy(s).addScaledVector(d,l1*c).addScaledVector(p,l1*Math.sqrt(Math.max(0,1-c*c))),wr=v[8].copy(s).addScaledVector(d,L),t=q[5].copy(turn);
  const aim=(b,from,to0,to1)=>{v[9].subVectors(to0,from).normalize();v[10].subVectors(to1,from).normalize();q[0].setFromUnitVectors(v[9],v[10]);b.parent.getWorldQuaternion(q[1]);q[2].copy(q[1]).invert().multiply(q[0]).multiply(q[1]);b.quaternion.premultiply(q[2]);b.updateWorldMatrix(false,true)};
  aim(A,s,e,el);e.setFromMatrixPosition(E.matrixWorld);h.setFromMatrixPosition(H.matrixWorld);aim(E,e,h,wr);E.getWorldQuaternion(q[1]);H.quaternion.copy(q[1].invert().multiply(t));H.updateWorldMatrix(false,true)}

 // ---- the mallet arm. Raised: thrown up and out, the mallet cocked back over it. Struck: an arc round to the front of the bell, to the very spot where the bell is now
 arm(t){const c=this.clip;if(!c.winds||this.off)return;let s0=0,i=0;while(i<c.winds.length&&t>s0+c.winds[i]+1e-6)s0+=c.winds[i++];let k;if(i<c.winds.length){const w=c.winds[i],u=t-s0,s=cl((u-(w-SLAM))/SLAM);k=s*s;if(i>0)k=Math.max(k,1-ease(u/Math.min(.3,w*.5)))}else k=Math.max(0,1-(t-s0)/.34*3.2);
  if(k<=1e-3)return;const w=ease(k/.25)*(this.fade<1?ease(this.fade):1),Y=m1.multiplyMatrices(this.b.Spine2.matrixWorld,this.chestInv),N=v[11],C=V().setFromMatrixPosition(this.b.bell_strike.matrixWorld),B=this.b.bell_strike.getWorldQuaternion(Qn());N.set(0,0,1).applyQuaternion(B);
  const sh=V().copy(this.shoulder).applyMatrix4(Y),R=.775,dir0=V(-.18,.78,-.60).normalize().transformDirection(Y),a=V(-.66,.66,.36).normalize().transformDirection(Y).multiplyScalar(R).add(sh),mid=V(-.80,.30,.52).normalize().transformDirection(Y).multiplyScalar(R).add(sh);
  const nd=N.clone().negate(),turn=Qn().slerp(Qn().setFromUnitVectors(dir0,nd),k),dir=dir0.applyQuaternion(turn).normalize(),grip=V().copy(C).addScaledVector(N,this.info.mallet.face),e=1-k,at=a.multiplyScalar(e*e).addScaledVector(mid,2*k*e).addScaledVector(grip,k*k);
  this.reach(at,dir,w);
  // the last hand's breadth: if the arm is too short for where the bell hangs, he leans into it
  if(k>.6)for(let n=0;n<4;n++){this.b.Mallet.updateWorldMatrix(true,false);const hd=V().setFromMatrixPosition(this.b.Mallet.matrixWorld),miss=at.clone().sub(hd),l=miss.length();if(l<.002)break;const S=this.b.RightShoulder;S.parent.getWorldQuaternion(q[1]);const d=miss.applyQuaternion(q[1].invert()).multiplyScalar(ease((k-.6)/.4));S.position.add(d.clampLength(0,.10));S.updateWorldMatrix(false,true);this.reach(at,dir,w)}}
 reach(at,dir,k){const {RightArm:A,RightForeArm:E,RightHand:H}=this.b;A.updateWorldMatrix(true,true);const s=v[1].setFromMatrixPosition(A.matrixWorld),h=V().setFromMatrixPosition(H.matrixWorld),fore=v[4].copy(at).sub(s).normalize();fore.addScaledVector(dir,-fore.dot(dir)).normalize();
  // the hand's own turn first: thumb line on the mallet, fingers carrying on from the forearm
  const a1=v[5].set(0,.06,1).normalize(),a2=v[6].set(-1,0,0),a3=v[7].crossVectors(a1,a2).normalize(),b3=v[8].crossVectors(dir,fore).normalize();a2.crossVectors(a3,a1);m0.makeBasis(a1,a2,a3).transpose();m2.makeBasis(dir,fore,b3).multiply(m0);const goal=q[4].setFromRotationMatrix(m2).multiply(this.handBind),hq=H.getWorldQuaternion(q[3]);hq.slerp(goal,k);
  // from the hold in the palm back to the wrist
  const wrist=v[9].copy(this.b.Mallet.position).applyQuaternion(goal).negate().add(at);h.lerp(wrist,k);this.limb(A,E,H,h,hq,v[12].set(-.75,-.62,-.25).applyQuaternion(this.root.getWorldQuaternion(q[2])),k)}

 // ---- bell and clapper: two weights on one axle, pulled by the ground and by every lurch of the shoulders
 swing(dt){const Y=m1.multiplyMatrices(this.b.Spine2.matrixWorld,this.chestInv),a=v[0].set(...this.info.axle).applyMatrix4(Y),air=this.name==='fall';/* falling, he and the bell drop alike: what is left is the turning of his body and the rush of the air */if(air)a.sub(this.root.position);if(air!==this.airy){this.airy=air;this.fresh=true;(this.pull??=V()).set(0,-9.8,0)}if(this.fresh||dt<=0){this.ax0.copy(a);this.av.set(0,0,0);this.fresh=false;}const nv=v[1].subVectors(a,this.ax0).divideScalar(Math.max(dt,1e-3));if(nv.length()>14)nv.set(0,0,0);const ac=v[2].subVectors(nv,this.av).divideScalar(Math.max(dt,1e-3)).clampLength(0,30);this.av.lerp(nv,.5);this.ax0.copy(a);this.vel=(this.vel||V()).copy(nv);
  const e=(air?v[3].copy(this.pull.lerp(v[13].set(-ac.x*.8,-1.6-ac.y*.8,-ac.z*.8),1-Math.exp(-dt*9))):v[3].set(-ac.x*.20,-9.8-ac.y*.1,-ac.z*.20)).applyQuaternion(q[0].setFromRotationMatrix(m2.extractRotation(Y)).invert()),rest=Math.atan2(-e.z,-e.y),c=this.clip,wind=c.winds&&this.t<c.winds.reduce((s,w)=>s+w),hold=wind?5:air?.7:.95,g=air?cl(v[13].copy(this.pull).length()/9.8,.1,1.2):1,n=Math.ceil(dt/.006)||1,h=dt/n,M=this.info.clapper.limit;
  for(let i=0;i<n;i++){this.thv+=(-30*g*Math.sin(this.th-rest)-this.thv*hold)*h;this.th+=this.thv*h;this.phv+=(-46*g*Math.sin(this.ph-rest)-this.phv*.8)*h;this.ph+=this.phv*h;const r=this.ph-this.th;if(Math.abs(r)>M){const s=Math.sign(r),rv=this.phv-this.thv;this.ph=this.th+s*M;if(rv*s>0){const f=Math.abs(rv);if(f>1.4&&this.quiet<=0){this.quiet=.11;this.emit('clapper',{strength:cl(f/9),position:this.b.bell_center.getWorldPosition(V())});if(f>3)this.shiver=Math.max(this.shiver,.004)}this.phv=this.thv-rv*.42}}}
  this.quiet-=dt;this.hang();}
 hang(){const B=this.b.Bell,C=this.b.Clapper,r=this.rest[B.userData.i];B.position.copy(r.p);B.quaternion.copy(r.q).multiply(q[0].setFromAxisAngle(v[4].set(1,0,0),this.th));C.position.copy(this.rest[C.userData.i].p);C.quaternion.setFromAxisAngle(v[4].set(1,0,0),this.ph-this.th);B.updateWorldMatrix(true,true)}
 // cut loose: the bell drops, knocks, rolls and lies where it stops. Its middle is 13 hundredths of its own size below the axle
 loose(){const B=this.b.Bell,a=this.root.rotation.y,q0=B.getWorldQuaternion(Qn()),c=V(0,-.2031,-.004).applyQuaternion(q0).add(B.getWorldPosition(V())),z=Math.sin(this.clock*77)*.5;this.off={c,q:q0,v:V(Math.sin(a)*2.3+Math.cos(a)*1.5,1.5,Math.cos(a)*2.3-Math.sin(a)*1.5),w:V(Math.cos(a)*5,z*3,-Math.sin(a)*5),rest:0}}
 tumble(dt){const o=this.off,S=this.info.scale;for(let n=Math.ceil(dt/.0085)||1,h=dt/n;n>0&&o.rest<1;n--){o.v.y-=15*h;o.c.addScaledVector(o.v,h);const a=o.w.length();if(a>1e-3)o.q.premultiply(q[0].setFromAxisAngle(v[4].copy(o.w).divideScalar(a),a*h)).normalize();let low=1e9;const lp=v[5],P=v[6];
   // lowest point of rim, headstock and crown against the ground
   for(let i=0;i<20;i++){const rim=i<12;if(rim){const t=i*.5236;P.set(Math.sin(t)*.168,-.1195,Math.cos(t)*.168)}else P.set(i&1?.17:-.17,i&2?.235:.14,(i-12)>>2?.045:-.045);P.multiplyScalar(S).applyQuaternion(o.q);if(P.y<low){low=P.y;lp.copy(P)}}const gy=this.ground?.(o.c.x,o.c.z)??this.root.position.y,pen=gy-(o.c.y+low);
   // the body that comes down after it knocks it away
   {const b=v[10].setFromMatrixPosition(this.b.Hips.matrixWorld),t=v[11].setFromMatrixPosition(this.b.chest.matrixWorld);t.addScaledVector(v[12].subVectors(t,b),1.1);const dx=t.x-b.x,dz=t.z-b.z,u=cl(((o.c.x-b.x)*dx+(o.c.z-b.z)*dz)/(dx*dx+dz*dz+1e-6)),X=o.c.x-b.x-dx*u,Z=o.c.z-b.z-dz*u,l=Math.hypot(X,Z)||1e-3,Y=b.y+(t.y-b.y)*u,e=.74-l;if(e>0&&Math.abs(Y-o.c.y)<.62){const k=Math.min(e,2.6*h);o.c.x+=X/l*k;o.c.z+=Z/l*k;const w=(o.v.x*X+o.v.z*Z)/l;if(w<1.3){o.v.x+=X/l*(1.3-w)*.5;o.v.z+=Z/l*(1.3-w)*.5;o.w.x+=Z/l*1.2;o.w.z-=X/l*1.2}o.rest=0}}
   if(pen>0){o.c.y+=pen;const rv=v[7].crossVectors(o.w,lp).add(o.v);if(rv.y<0){const j=-rv.y*1.32*.55;o.v.y+=j;const t=v[8].set(-rv.x*.30,0,-rv.z*.30);o.v.x+=t.x;o.v.z+=t.z;t.y=j;o.w.add(v[9].crossVectors(lp,t).multiplyScalar(9));if(j>.45&&this.clock-(o.hit??-9)>.16){o.hit=this.clock;this.shiver=.012;this.emit('bell_lands',{strength:cl(j/3),position:o.c.clone()})}}o.w.multiplyScalar(Math.exp(-h*2.4));o.v.x*=Math.exp(-h*1.4);o.v.z*=Math.exp(-h*1.4);if(o.v.lengthSq()+o.w.lengthSq()*.05<.05)o.rest+=h*2;else o.rest=0}}
  // the bone still belongs to his chest, so it is given what brings it to where the bell lies
  const B=this.b.Bell,C=this.b.Clapper,p=v[0].set(0,.2031,.004).applyQuaternion(o.q).add(o.c);m0.compose(p,o.q,ONE);m1.copy(B.parent.matrixWorld).invert().multiply(m0);m1.decompose(B.position,B.quaternion,v[1]);const down=v[2].set(0,-1,0).applyQuaternion(q[0].copy(o.q).invert()),M=this.info.clapper.limit,to=cl(Math.atan2(-down.z,-down.y||1e-3),-M,M);this.lie=(this.lie??this.ph-this.th)+(to-(this.lie??0))*Math.min(1,dt*9);C.quaternion.setFromAxisAngle(v[4].set(1,0,0),this.lie);B.updateWorldMatrix(false,true)}

 // ---- loose rags: they trail behind the body and stir in the wind. wind: the Vista's Wind, or {x,z} in metres a second
 rags(dt,wind){const L=this.lag,n=this.vel||v[0].set(0,0,0),k=Math.min(1,dt*7);let wx=0,wz=0,g=0;if(wind?.gust&&typeof wind.gust==='function'){const p=this.root.position;g=wind.gust(p.x,p.z);const s=1.7+3.9*g;wx=wind.x*s;wz=wind.z*s}else if(wind){wx=wind.x||0;wz=wind.z||0;g=cl((Math.hypot(wx,wz)-1.5)/4)}this.gust=(this.gust??g)+(g-(this.gust??g))*Math.min(1,dt*5);
  L.x+=(cl(-n.x*.07,-.22,.22)-L.x)*k;L.z+=(cl(-n.z*.07,-.22,.22)-L.z)*k;L.y+=((this.name==='fall'?.30*ease(this.t/.9):cl(-n.y*.05,-.1,.14))-L.y)*k;this.bend.floor=this.name==='fall'?-9:.025;/* no ground under him */const a=this.root.rotation.y,c=Math.cos(a),s=Math.sin(a),X=L.x+wx*.030,Z=L.z+wz*.030;this.bend.air[0]=X*c-Z*s;this.bend.air[1]=L.y+.012*Math.hypot(wx,wz)*this.gust;this.bend.air[2]=X*s+Z*c;this.bend.air[3]=this.clock;this.bend.air[4]=.030+.055*this.gust}
}

// Bends the body once a frame: place, normal, and where every point was a frame ago (the Vista needs that for its motion vectors)
class Bend{
 constructor(G,inv){const p=G.attributes.position,n=this.n=p.count,ji=G.attributes.skinIndex,jw=G.attributes.skinWeight,l=G.attributes.uv1;this.P=p.array;this.N=G.attributes.normal.array;this.inv=inv;const at=[],J=[],W=[];for(let i=0;i<n;i++){at.push(J.length);let s=0;const m=J.length;for(let k=0;k<4;k++){const w=jw.getComponent(i,k);if(w>.004){J.push(ji.getComponent(i,k)*12);W.push(w);s+=w}}for(let k=m;k<W.length;k++)W[k]/=s}at.push(J.length);this.at=Uint32Array.from(at);this.Jn=Uint16Array.from(J);this.W=Float32Array.from(W);this.L=Float32Array.from({length:n},(_,i)=>l?l.getX(i)**2:0);{const S=this.S=new Float32Array(n*8),q=this.P;for(let i=0;i<n;i++){const h=l?l.getY(i)*6.283:0,x=q[i*3],y=q[i*3+1],z=q[i*3+2];[y*3.9+h,y*7+h*2,x*7.1+h,z*5.8+y*3.2+h].forEach((a,k)=>{S[i*8+k*2]=Math.sin(a);S[i*8+k*2+1]=Math.cos(a)})}}// every rag has its own beat
  const A=()=>new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage);this.pos=A();this.nor=A();this.prev=A();this.M=new Float32Array(inv.length*12);this.air=new Float32Array(5);this.last=new Float32Array(16)}
 run(J,toRoot,world,first){const {P,N,at,Jn,W,L,S,M,n,air}=this,gone=this.gone||0,X=this.pos.array,Y=this.nor.array,Z=this.prev.array,floor=this.floor??.025;if(!first){const e=this.last;for(let i=0;i<n*3;i+=3){const x=X[i],y=X[i+1],z=X[i+2];Z[i]=e[0]*x+e[4]*y+e[8]*z+e[12];Z[i+1]=e[1]*x+e[5]*y+e[9]*z+e[13];Z[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}}
  for(let j=0;j<J.length;j++){const e=m1.multiplyMatrices(toRoot,J[j].matrixWorld).multiply(this.inv[j]).elements,o=j*12;M[o]=e[0];M[o+1]=e[4];M[o+2]=e[8];M[o+3]=e[12];M[o+4]=e[1];M[o+5]=e[5];M[o+6]=e[9];M[o+7]=e[13];M[o+8]=e[2];M[o+9]=e[6];M[o+10]=e[10];M[o+11]=e[14]}
  const [ax,ay,az,t,am]=air,s0=Math.sin(t*2.7),c0=Math.cos(t*2.7),s1=Math.sin(t*6.1),c1=Math.cos(t*6.1),s2=Math.sin(t*3.9),c2=Math.cos(t*3.9),s3=Math.sin(t*2.3),c3=Math.cos(t*2.3);for(let i=0;i<n;i++){const o=i*3,x=P[o],y=P[o+1],z=P[o+2],a=N[o],b=N[o+1],c=N[o+2];let px=0,py=0,pz=0,nx=0,ny=0,nz=0;for(let k=at[i],e=at[i+1];k<e;k++){const j=Jn[k],w=W[k],m0=M[j]*w,m1=M[j+1]*w,m2=M[j+2]*w,m4=M[j+4]*w,m5=M[j+5]*w,m6=M[j+6]*w,m8=M[j+8]*w,m9=M[j+9]*w,m10=M[j+10]*w;px+=m0*x+m1*y+m2*z+M[j+3]*w;py+=m4*x+m5*y+m6*z+M[j+7]*w;pz+=m8*x+m9*y+m10*z+M[j+11]*w;nx+=m0*a+m1*b+m2*c;ny+=m4*a+m5*b+m6*c;nz+=m8*a+m9*b+m10*c}
   const l=L[i];if(l>.002){const h=i*8,s=s0*S[h+1]+c0*S[h],f=(s1*S[h+3]+c1*S[h+2])*.35;px+=(ax*(1+.35*s)+am*(s+f))*l;py+=(ay+am*.35*(s2*S[h+5]+c2*S[h+4]))*l;pz+=(az*(1+.35*s)+am*(c3*S[h+7]-s3*S[h+6]+f))*l;if(py<floor)py=floor}
   /* what has burned away throws no shadow either: it goes under the floor (gpu/foes/bellwraith.js: ash, with its noise at its highest) */if(gone>0&&Math.min(1,Math.max(0,y*.36))*.62<gone)py-=30;X[o]=px;X[o+1]=py;X[o+2]=pz;Y[o]=nx;Y[o+1]=ny;Y[o+2]=nz}
  this.last.set(world.elements);if(first){const e=this.last;for(let i=0;i<n*3;i+=3){const x=X[i],y=X[i+1],z=X[i+2];Z[i]=e[0]*x+e[4]*y+e[8]*z+e[12];Z[i+1]=e[1]*x+e[5]*y+e[9]*z+e[13];Z[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}}this.pos.needsUpdate=this.nor.needsUpdate=this.prev.needsUpdate=true}
}
