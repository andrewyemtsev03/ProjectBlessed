// Shadow maps. Every lamp has six square tiles in one texture array (distance in metres): big ones for fires, lanterns and the torch, small ones for candles, which reach four metres and
// need no more. That is what makes twenty lamps with shadows affordable. Lamps that stand still are drawn once; what moves before them goes into tiles of its own (over), and only while
// something moves there: a candle nobody walks past costs nothing but its light. A lamp that moves itself (torch, swinging lanterns) is drawn anew with everything around it,
// from a light stand-in of the place that is made once at the start (cells()).
// One map for the moon, and two from above: what the snow hits first (roof) and where one may stand (ground). Drawn once, again when world.dirty is set.
import * as THREE from 'three';
import {HEAD,RIBBON} from './glsl.js';import {lights} from './pipeline.js';import {WET} from './material.js';
const VS=d=>`${HEAD}${d}in vec3 position;in vec2 uv;out vec3 vP;out vec2 vUv;
#ifdef INST
in mat4 instanceMatrix;
#endif
#ifdef RIB
${RIBBON}
#endif
uniform mat4 modelMatrix,viewMatrix,projectionMatrix;void main(){mat4 m=modelMatrix;
#ifdef INST
 m=m*instanceMatrix;
#endif
 vec4 w=m*vec4(position,1.);
#ifdef RIB
 mat3 F;w=vec4(ribAt(position,0,F),1.);
#endif
 vP=w.xyz;vUv=uv;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=(b)=>`${HEAD}in vec3 vP;in vec2 vUv;uniform vec3 uL;uniform sampler2D tC;uniform float uCut,uBias;out vec4 o;void main(){if(uCut>0.&&texture(tC,vUv).a<uCut)discard;${b}}`;
export const RIB={value:null};
const mk=(b,cut)=>[0,1,2].map(i=>new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS(['','#define INST\n','#define RIB\n'][i]),fragmentShader:FS(b),uniforms:{uL:{value:new THREE.Vector3()},tC:{value:null},uCut:{value:0},uBias:{value:0},tRib:RIB},side:THREE.DoubleSide,blending:THREE.NoBlending}));
export class Shadows{
 constructor(r){this.r=r;this.dist=mk('o=vec4(length(vP-uL)+uBias);');this.high=mk('o=vec4(vP.y);');this.cutM=new Map();
  this.cams=[[1,0,0,0,1,0],[-1,0,0,0,1,0],[0,1,0,0,0,1],[0,-1,0,0,0,1],[0,0,1,0,1,0],[0,0,-1,0,1,0]].map(a=>{const c=new THREE.PerspectiveCamera(90,1,.03,40);c.up.set(a[3],a[4],a[5]);c.lookAt(a[0],a[1],a[2]);return c});this.ortho=new THREE.OrthographicCamera();this.axis=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(a=>new THREE.Vector3(...a));}
 // deals out the tiles: a lamp asks for a share of a layer (l.tile: 1, 2 or 4 to a side), tiles of one size lie together
 size(tier,list){const S=tier.shadow,need=new Map(),ask=(cols,l,k)=>{const lc=Math.log2(cols);if(!need.has(lc))need.set(lc,[]);need.get(lc).push([l,k])};for(const l of list){const c=l.tile||({candle:4}[l.kind]??1);ask(c,l,'tiles');if(!l.on)ask(Math.max(2,c),l,'over');}
  let layer=0;for(const [lc,q] of need){q.forEach(([l,k],i)=>l[k]=[layer,lc,S>>lc,i*6]);layer+=Math.ceil(q.length*6/4**lc);}
  if(this.s!==S||this.n!==layer){this.a?.dispose();this.a=new THREE.WebGLArrayRenderTarget(S,S,Math.max(1,layer),{format:THREE.RedFormat,type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true});this.a.scissorTest=true;this.s=S;this.n=layer;}
  if(this.ms!==tier.moon){this.m?.dispose();this.m=new THREE.WebGLRenderTarget(tier.moon,tier.moon,{type:THREE.UnsignedByteType,depthBuffer:true});this.m.depthTexture=new THREE.DepthTexture(tier.moon,tier.moon,THREE.FloatType);this.m.depthTexture.minFilter=this.m.depthTexture.magFilter=THREE.NearestFilter;this.ms=tier.moon;}
  lights.tSh.value=this.a.texture;lights.tMoon.value=this.m.depthTexture;}
 // points the renderer at one tile
 aim(t,f){const [L,lc,r,first]=t,i=first+f,m=(1<<lc)-1,a=this.a,x=(i&m)*r,y=((i>>lc)&m)*r;a.viewport.set(x,y,r,r);a.scissor.set(x,y,r,r);this.r.setRenderTarget(a,L+(i>>(2*lc)));}
 swap(world,set,f,pick=m=>!m.userData.dynamic){const back=[];world.solid.traverse(m=>{if(!m.isMesh)return;if(m.userData.noShadow&&set!==this.high||!pick(m)){if(m.visible){back.push([m,null]);m.visible=false;}return;}back.push([m,m.material]);const base=set[m.isInstancedMesh?1:0],src=m.material;let s=base;
   if(src.uniforms?.uAlpha?.value>0){const k=src.uuid+(set===this.high);s=this.cutM.get(k);if(!s){s=base.clone();s.uniforms.uL=base.uniforms.uL;s.uniforms.tC.value=src.uniforms.tC.value;s.uniforms.uCut.value=src.uniforms.uAlpha.value;this.cutM.set(k,s);}}m.material=s;});
  const a=this.r.autoClear;this.r.autoClear=true;const c=this.r.getClearColor(new THREE.Color()),al=this.r.getClearAlpha();f();this.r.setClearColor(c,al);this.r.autoClear=a;for(const [m,x] of back)if(x)m.material=x;else m.visible=true;}
 lamps(world,only){const r=this.r;this.swap(world,this.dist,()=>{r.setClearColor(new THREE.Color(999,999,999),1);world.lamps.forEach(l=>{if(!l.tiles||l.on)return;for(const m of this.dist)m.uniforms.uL.value.copy(l.p);this.cams.forEach((c,f)=>{c.position.copy(l.p);c.near=l.near||.03;c.far=l.range;c.updateProjectionMatrix();c.updateMatrixWorld();this.aim(l.tiles,f);r.render(world.solid,c);});});});}
 // the place in few triangles, cut into cells of 2.5 m so that each face of a lamp draws only what it sees. Points closer together than a few centimetres become one
 cells(world){const pl=world.place,b=world.bounds,G=1,nx=Math.ceil((b.max.x-b.min.x)/G),nz=Math.ceil((b.max.z-b.min.z)/G),near=new Uint8Array(nx*nz),R=6,free=(x,z)=>world.ground(x,z)!==null;for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)if(free(b.min.x+(i+.5)*G,b.min.z+(k+.5)*G))for(let v=-R;v<=R;v++)for(let u=-R;u<=R;u++){const I=i+u,K=k+v;if(I>=0&&K>=0&&I<nx&&K<nz&&u*u+v*v<=R*R)near[K*nx+I]=1;}
  const C=2.5,bins=new Map(),sc=this.stand=new THREE.Scene();sc.matrixWorldAutoUpdate=false;let W=new Float32Array(3e5),id=new Int32Array(1e5);const im=new THREE.Matrix4(),mw=new THREE.Matrix4();let H=new Int32Array(1<<19),K=new Int32Array(3<<19);
  const take=(m,M)=>{const g=m.geometry,p=g.attributes.position,ix=g.index?.array,n=p.count,N=ix?ix.length:n,e=M.elements;if(W.length<n*3)W=new Float32Array(n*3);if(id.length<n)id=new Int32Array(n);g.boundingSphere??(g.computeBoundingSphere());const big=g.boundingSphere.radius*M.getMaxScaleOnAxis(),raw=m.userData.fine||N<9000||big>14&&!g.userData.many,s=m.userData.fine?.02:big<1.3?.030:.085;
   for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);W[i*3]=e[0]*x+e[4]*y+e[8]*z+e[12];W[i*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];W[i*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14];}
   const cx=[],cy=[],cz=[],cn=[];let c=0;const mask=H.length-1;if(!raw)H.fill(0);const at=i=>{const x=W[i*3],y=W[i*3+1],z=W[i*3+2];if(raw){return i}const a=Math.floor(x/s),b=Math.floor(y/s),d=Math.floor(z/s);let h=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(d,83492791))&mask,o;while((o=H[h])){const k=o-1;if(K[k*3]===a&&K[k*3+1]===b&&K[k*3+2]===d)break;h=(h+1)&mask;}if(!o){if(c>=mask*.8)return -1;K[c*3]=a;K[c*3+1]=b;K[c*3+2]=d;H[h]=++c;o=c;cx.push(0);cy.push(0);cz.push(0);cn.push(0);}o--;cx[o]+=x;cy[o]+=y;cz[o]+=z;cn[o]++;return o};
   const ok=i=>{const x=W[i*3],y=W[i*3+1],z=W[i*3+2];if(y<-3.5||y>5)return false;const u=(x-b.min.x)/G|0,v=(z-b.min.z)/G|0;return u>=0&&v>=0&&u<nx&&v<nz&&near[v*nx+u]===1};const T=[];
   for(let i=0;i<N;i+=3){const p=ix?ix[i]:i,q=ix?ix[i+1]:i+1,r=ix?ix[i+2]:i+2;if(!ok(p))continue;const A=at(p),B=at(q),D=at(r);if(A<0||B<0||D<0||A===B||B===D||A===D)continue;T.push(A,B,D);}
   const seen=raw?null:new Set();for(let i=0;i<T.length;i+=3){let v=[T[i],T[i+1],T[i+2]];if(seen){const [a,b,d]=[...v].sort((a,b)=>a-b),k=a*2**34+b*2**17+d;if(c<131072){if(seen.has(k))continue;seen.add(k);}}const P=v.map(k=>raw?[W[k*3],W[k*3+1],W[k*3+2]]:[cx[k]/cn[k],cy[k]/cn[k],cz[k]/cn[k]]);const kx=Math.floor((P[0][0]+P[1][0]+P[2][0])/3/C),kz=Math.floor((P[0][2]+P[1][2]+P[2][2])/3/C),key=kx*999+kz;let o=bins.get(key);if(!o)bins.set(key,o=[]);o.push(...P[0],...P[1],...P[2]);}};
  world.solid.traverse(m=>{const u=m.userData;if(!m.isMesh||u.dynamic||u.noShadow||u.glass||m.material.userData.o?.ice)return;if(m.isInstancedMesh){for(let i=0;i<m.count;i++){m.getMatrixAt(i,im);take(m,mw.multiplyMatrices(m.matrixWorld,im));}}else take(m,m.matrixWorld);});
  for(const p of bins.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeBoundingSphere();const m=new THREE.Mesh(g,this.near??=(()=>{const q=this.dist[0].clone();q.uniforms.uL=this.dist[0].uniforms.uL;q.uniforms.uBias.value=.045;return q})());m.matrixAutoUpdate=false;sc.add(m);}}
 // the picture a lamp takes of what moves. list: the meshes; clear: false adds to what is there
 shots(list,jobs){const r=this.r,sc=this.dynS??=new THREE.Scene();sc.matrixWorldAutoUpdate=false;const bk=list.filter(m=>m.visible&&!m.userData.noShadow).map(m=>[m,m.material,m.geometry]);const a=r.autoClear,c=r.getClearColor(new THREE.Color()),al=r.getClearAlpha();r.setClearColor(new THREE.Color(999,999,999),1);const e=new THREE.Vector3();
  for(const [m] of bk){m.material=this.dist[m.isInstancedMesh?1:m.userData.ribbon?2:0];if(m.userData.simple)m.geometry=m.userData.simple;}
  for(const {l,to,stand} of jobs){for(const m of [...this.dist,this.near])if(m){m.uniforms.uL.value.copy(l.p);m.uniformsNeedUpdate=true;}const all=[];for(const [m] of bk){const u=m.userData;if(u.wide?!l.wide:e.setFromMatrixPosition(m.matrixWorld).distanceTo(l.p)>l.range*.8)continue;if(u.lamp!==l.i)all.push(m);}
   this.cams.forEach((c,f)=>{if(l.skip?.includes(f)&&l.swept)return;c.position.copy(l.p);c.near=l.near||.03;c.far=l.range;c.updateProjectionMatrix();c.updateMatrixWorld();this.aim(to,f);r.autoClear=true;if(stand&&!l.skip?.includes(f)){r.render(this.stand,c);r.autoClear=false;}if(all.length&&!(l.skip?.includes(f))){const a=this.axis[f];sc.children=all.filter(m=>{if(m.userData.wide)return true;const d=e.setFromMatrixPosition(m.matrixWorld).sub(l.p),k=d.dot(a),R=1.7;return k>-R&&k+R*1.5>Math.max(Math.abs(a.x?0:d.x),Math.abs(a.y?0:d.y),Math.abs(a.z?0:d.z))});if(!sc.children.length&&stand)return;r.render(sc,c);}else if(!stand||l.skip?.includes(f))r.clear();});if(l.skip)l.swept=true;}
  sc.children=[];for(const [m,x,g] of bk){m.material=x;m.geometry=g;}r.setClearColor(c,al);r.autoClear=a;}
 // every frame: lamps that move get everything, lamps that stand still only what moves near them. Candles look only when the wanderer is about
 moving(world,list,tier){const still=[],live=[],e=new THREE.Vector3(),D=lights.uLSd.value,A=lights.uLSh.value,sub=world.subject?.p;for(const l of world.lamps){D[l.i*4+2]=0;if(!l.tiles){A[l.i*4+2]=0;continue;}A.set(l.tiles,l.i*4);if(l.on){if(l.due)live.push({l,to:l.tiles,stand:true});}
   else if(l.wide||tier.dyn&&(l.kind==='candle'?sub&&sub.distanceTo(l.p)<l.range:list.some(m=>!m.userData.wide&&m.userData.lamp!==l.i&&e.setFromMatrixPosition(m.matrixWorld).distanceTo(l.p)<l.range*.8))){D.set(l.over,l.i*4);still.push({l,to:l.over});}}
  if(!this.stand)this.cells(world);this.shots(list,[...live,...still]);}
 // the map is wrapped as tightly round the place as the light's direction allows
 moon(world){const b=world.bounds,c=this.ortho,r=this.r,ce=b.getCenter(new THREE.Vector3()),d=lights.uMoonDir.value,D=60;c.up.set(0,1,0);c.position.copy(ce).addScaledVector(d,D);c.lookAt(ce);c.updateMatrixWorld();const q=new THREE.Box3(),v=new THREE.Vector3();for(let i=0;i<8;i++)q.expandByPoint(v.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).applyMatrix4(c.matrixWorldInverse));
  c.left=q.min.x;c.right=q.max.x;c.bottom=q.min.y;c.top=q.max.y;c.near=.1;c.far=-q.min.z;c.updateProjectionMatrix();lights.uMoonK.value.set(1/(c.right-c.left),1/(c.top-c.bottom),c.far-c.near);lights.uMoonVP.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
  this.swap(world,this.dist,()=>{r.setClearColor(0,0);r.setRenderTarget(this.m);r.render(world.solid,c);});}
 above(world,y,rtx,size,pick=m=>!m.userData.dynamic&&!m.userData.thin){const b=world.bounds,c=this.ortho,r=this.r,ce=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3());c.left=-s.x/2;c.right=s.x/2;c.top=s.z/2;c.bottom=-s.z/2;c.near=0;c.far=y-b.min.y+5;c.up.set(0,0,-1);c.position.set(ce.x,y,ce.z);c.lookAt(ce.x,0,ce.z);c.updateProjectionMatrix();c.updateMatrixWorld();
  const t=rtx||new THREE.WebGLRenderTarget(size,size,{format:THREE.RGBAFormat,type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true});this.swap(world,this.high,()=>{r.setClearColor(new THREE.Color(-999,-999,-999),1);r.setRenderTarget(t);r.render(world.solid,c);},pick);this.vp=new THREE.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);return t;}
 // where the subject may stand and how high: from the walk meshes alone
 ground(world){const N=1024,b=world.bounds,c=this.ortho,r=this.r,g=new THREE.Scene();for(const o of [].concat(world.place.walk))g.add(o.clone(true));g.updateMatrixWorld(true);g.traverse(m=>{if(m.isMesh)m.material=this.high[0]});this.above(world,b.max.y+1,this.roof,1024);const t=new THREE.WebGLRenderTarget(N,N,{format:THREE.RGBAFormat,type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});const a=r.autoClear;r.autoClear=true;r.setClearColor(new THREE.Color(-999,-999,-999),1);r.setRenderTarget(t);r.render(g,c);const d=new Float32Array(N*N*4);r.readRenderTargetPixels(t,0,0,N,N,d);r.setRenderTarget(null);r.setClearColor(0,0);r.autoClear=a;t.dispose();
  const h=new Float32Array(N*N);for(let i=0;i<N*N;i++)h[i]=d[i*4];const sx=N/(b.max.x-b.min.x),sz=N/(b.max.z-b.min.z);const G=(i,j)=>i<0||j<0||i>=N||j>=N?-999:h[j*N+i];world.ground=(x,z)=>{const u=(x-b.min.x)*sx-.5,v=(b.max.z-z)*sz-.5,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;const q=[G(i,j),G(i+1,j),G(i,j+1),G(i+1,j+1)];if(Math.min(...q)<-900){const m=Math.max(...q);return m<-900?null:m;}return(q[0]*(1-f)+q[1]*f)*(1-g)+(q[2]*(1-f)+q[3]*f)*g;};
  world.free=(x,z)=>{/* no step higher or deeper than place.step for whoever walks here */const s0=world.subject;if(world.place.step&&s0?.on&&s0.y!==undefined&&Math.abs((world.ground(x,z)??1e3)-s0.y)>world.place.step)return false;for(let i=0;i<8;i++){const a=i*.785;const y=world.ground(x+Math.cos(a)*.24,z+Math.sin(a)*.24);if(y===null)return false}for(const s of world.place.solids||[])if(s.length===3?Math.hypot(x-s[0],z-s[1])<s[2]+.26:x>s[0]-.24&&x<s[2]+.24&&z>s[1]-.24&&z<s[3]+.24)return false;return true;};}
 weather(world){this.roof=this.above(world,world.bounds.max.y+1,this.roof,1024);WET.tRoof.value=this.roof.texture;WET.uRoofVP.value.copy(this.vp);
  if(world.place.walk){this.ground(world);return;}
  this.walkT=this.above(world,1.9,this.walkT,256);const d=new Float32Array(256*256*4);this.r.readRenderTargetPixels(this.walkT,0,0,256,256,d);const h=new Float32Array(65536);for(let i=0;i<65536;i++)h[i]=d[i*4];const b=world.bounds;
  world.heightAt=(x,z)=>{const u=(x-b.min.x)/(b.max.x-b.min.x),v=1-(z-b.min.z)/(b.max.z-b.min.z);if(u<0||v<0||u>=1||v>=1)return 9;let t=h[(v*256|0)*256+(u*256|0)];for(const s of world.place.solids||[])if(x>s[0]&&x<s[2]&&z>s[1]&&z<s[3])t=Math.max(t,s[4]??3);return t};world.ground=(x,z)=>world.heightAt(x,z)>.3?null:Math.max(world.heightAt(x,z),0);world.free=(x,z)=>{for(let i=0;i<6;i++){const a=i*1.047;if(world.heightAt(x+Math.cos(a)*.26,z+Math.sin(a)*.26)>.3)return false}return true};}
}
