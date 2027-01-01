// Shapes for the town (js/place-town.js): a heap of corners that grows piece by piece and becomes one mesh, and the few tools the mason and the smith need. Metres; uv are metres too, the surface says how many go to a repeat.
// Bearings are degrees from north (-z) over east (+x), as in design/world/town.json.
import * as THREE from 'three';
export const RAD=Math.PI/180,TAU=Math.PI*2;
export const dir=b=>[Math.sin(b*RAD),-Math.cos(b*RAD)];
export const polar=(r,b)=>[Math.sin(b*RAD)*r,-Math.cos(b*RAD)*r];
const V=new THREE.Vector3(),Nm=new THREE.Matrix3();
export class Heap{
 constructor(){this.P=[];this.N=[];this.U=[];this.I=[]}
 get n(){return this.P.length/3}
 v(x,y,z,nx,ny,nz,u,v){this.P.push(x,y,z);this.N.push(nx,ny,nz);this.U.push(u,v);return this.P.length/3-1}
 // four corners, counter-clockwise as seen from outside. uv: one pair to each
 quad(a,b,c,d,uv){const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)||1,i=this.n;[a,b,c,d].forEach((p,k)=>this.v(...p,n[0]/l,n[1]/l,n[2]/l,...uv[k]));this.I.push(i,i+1,i+2,i,i+2,i+3);return this}
 /* a net of nu by nv pieces over at(i,j) => [x,y,z,u,v]. Round all over: the normals come from the neighbours, and where the net closes on itself (ring) from beyond the seam. flip: seen from the other side */
 net(nu,nv,at,{flip=false,ring=false,to=null}={}){const Q=[],i0=this.n,W=nu+1;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)Q.push(at(i,j));const q=(i,j)=>{if(ring){if(i<0)i+=nu;if(i>nu)i-=nu}return Q[Math.min(nv,Math.max(0,j))*W+Math.min(nu,Math.max(0,i))]};
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=q(i-1,j),b=q(i+1,j),c=q(i,j-1),d=q(i,j+1),e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-c[0],d[1]-c[1],d[2]-c[2]],s=flip?-1:1,n=[(e[1]*f[2]-e[2]*f[1])*s,(e[2]*f[0]-e[0]*f[2])*s,(e[0]*f[1]-e[1]*f[0])*s],l=Math.hypot(...n)||1,p=Q[j*W+i];this.v(p[0],p[1],p[2],n[0]/l,n[1]/l,n[2]/l,p[3],p[4])}
  if(to){/* to(x,y,z): roughly where its outside looks */let d=0;for(let i=i0;i<this.n;i++){const o=to(...this.P.slice(i*3,i*3+3));d+=o[0]*this.N[i*3]+o[1]*this.N[i*3+1]+o[2]*this.N[i*3+2]}if(d<0)for(let i=i0*3;i<this.N.length;i++)this.N[i]*=-1}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=i0+j*W+i,b=a+1,c=a+W,d=c+1;flip?this.I.push(a,c,b,b,c,d):this.I.push(a,b,c,b,d,c)}return this}
 // all of another heap
 join(h){const i0=this.n;for(const k of ['P','N','U'])for(const v of h[k])this[k].push(v);for(const i of h.I)this.I.push(i+i0);return this}
 // any shape of three.js, set down by a matrix. k: its uv times this
 add(g,M,k=1){const i0=this.n,p=g.attributes.position,n=g.attributes.normal,t=g.attributes.uv,ix=g.index?.array;if(M)Nm.getNormalMatrix(M);for(let i=0;i<p.count;i++){V.fromBufferAttribute(p,i);if(M)V.applyMatrix4(M);this.P.push(V.x,V.y,V.z);V.fromBufferAttribute(n,i);if(M)V.applyMatrix3(Nm).normalize();this.N.push(V.x,V.y,V.z);this.U.push(t.getX(i)*k,t.getY(i)*k)}if(ix)for(const i of ix)this.I.push(i0+i);else for(let i=0;i<p.count;i++)this.I.push(i0+i);return this}
 /* a beam with worn edges, w across, h high, l long, its middle at o; yaw turns its length from +z towards +x, pitch lifts its far end. Every side has uv in metres */
 beam(o,w,h,l,yaw=0,pitch=0,roll=0){const i9=this.n,b=Math.min(w,h,l)*.12,M=new THREE.Matrix4().compose(new THREE.Vector3(...o),new THREE.Quaternion().setFromEuler(new THREE.Euler(-pitch,yaw,roll,'YXZ')),new THREE.Vector3(1,1,1)),H=[w/2,h/2,l/2],s=(o[0]*3.7+o[1]*1.9+o[2]*5.3)%7,T=p=>{V.set(...p).applyMatrix4(M);return[V.x,V.y,V.z]};
  for(let a=0;a<3;a++)for(const e of [-1,1]){const c=(a+1)%3,d=(a+2)%3,at=(i,j,k)=>{const q=[0,0,0];q[a]=e*(H[a]-k);q[c]=i;q[d]=j;return q},x=H[c]-b,y=H[d]-b,uv=(i,j)=>a===1?[j+s,i+s]:a===0?[j+s,i+s]:[i+s,j+s];
   const r=e>0?[[-x,-y],[x,-y],[x,y],[-x,y]]:[[-x,-y],[-x,y],[x,y],[x,-y]];this.quad(...r.map(([i,j])=>T(at(i,j,0))),r.map(([i,j])=>uv(i,j)));
   /* the slope round this side: half of it belongs to this side, half to the next one */for(const [i0,j0,i1,j1,ni,nj] of [[-x,-y,x,-y,0,-1],[x,-y,x,y,1,0],[x,y,-x,y,0,1],[-x,y,-x,-y,-1,0]]){const A=at(i0,j0,0),B=at(i1,j1,0),m=b*.5,C=at(i1+ni*m,j1+nj*m,m),D=at(i0+ni*m,j0+nj*m,m),l=[A,B,C,D].map(T),u=[uv(i0,j0),uv(i1,j1),uv(i1+ni*b,j1+nj*b),uv(i0+ni*b,j0+nj*b)];/* C and D lie on the line half way round */e>0?this.quad(l[1],l[0],l[3],l[2],[u[1],u[0],u[3],u[2]]):this.quad(...l,u)}}
  for(let i=i9;i<this.n;i++){const k=i*3;if((this.P[k]-o[0])*this.N[k]+(this.P[k+1]-o[1])*this.N[k+1]+(this.P[k+2]-o[2])*this.N[k+2]<0)for(let c=0;c<3;c++)this.N[k+c]*=-1}return this}
 // the triangles are turned so that they look where their corners say
 mesh(mat,name,o={}){{const {P,N,I}=this;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,e0=P[b]-P[a],e1=P[b+1]-P[a+1],e2=P[b+2]-P[a+2],f0=P[c]-P[a],f1=P[c+1]-P[a+1],f2=P[c+2]-P[a+2];if((e1*f2-e2*f1)*(N[a]+N[b]+N[c])+(e2*f0-e0*f2)*(N[a+1]+N[b+1]+N[c+1])+(e0*f1-e1*f0)*(N[a+2]+N[b+2]+N[c+2])<0){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.U,2));g.setIndex(this.n>65535?new THREE.BufferAttribute(new Uint32Array(this.I),1):new THREE.BufferAttribute(new Uint16Array(this.I),1));const m=new THREE.Mesh(g,mat);m.name=name;Object.assign(m.userData,o);return m}}
/* the outline p ([r, y] from the inside outwards or round about) turned round the middle, from bearing a to b in n steps. len: metres of uv along the way counted at radius at; hard corners: every piece of the outline has its own */
export const turned=(H,p,a,b,n,{at=null,u0=0,turns=1}={})=>{const whole=b-a>=359.99;let s=0;for(let k=0;k+1<p.length;k++){const [r0,y0]=p[k],[r1,y1]=p[k+1],L=Math.hypot(r1-r0,y1-y0),i0=H.n,Nr=-(y1-y0)/L,Ny=(r1-r0)/L;/* outward: to the left of the way the outline goes (seen with r to the right, y up) */const R=at??Math.max(r0,r1);
  for(let i=0;i<=n;i++){const f=(a+(b-a)*i/n)*RAD,x=Math.sin(f),z=-Math.cos(f),u=u0+(f-a*RAD)*R*turns;H.v(x*r0,y0,z*r0,x*Nr,Ny,z*Nr,u,s);H.v(x*r1,y1,z*r1,x*Nr,Ny,z*Nr,u,s+L)}
  for(let i=0;i<n;i++){const q=i0+i*2;H.I.push(q,q+1,q+2,q+1,q+3,q+2)}s+=L}return H};
// rivets: low domes, all in one heap. list: [x,y,z]
export const rivets=(H,list,r=.035)=>{const g=new THREE.SphereGeometry(r,7,3,0,TAU,0,Math.PI/2),M=new THREE.Matrix4();for(const p of list){M.makeScale(1,.62,1).setPosition(...p);H.add(g,M,.1)}return H};
// one link of a chain: a ring drawn out along y. l, w: outer length and width, r: how thick the iron
export const link=(l,w,r,n=26,m=9)=>{const H=new Heap(),R=w/2-r,S=l/2-r-R,way=t=>{/* round the racetrack, t 0..1 */const arc=Math.PI*R,all=2*arc+4*S;let d=t*all;if(d<2*S)return[R,-S+d,1,0];d-=2*S;if(d<arc){const a=d/R;return[Math.cos(a)*R,S+Math.sin(a)*R,Math.cos(a),Math.sin(a)]}d-=arc;if(d<2*S)return[-R,S-d,-1,0];d-=2*S;const a=Math.PI+d/R;return[Math.cos(a)*R,-S+Math.sin(a)*R,Math.cos(a),Math.sin(a)]},all=2*Math.PI*R+4*S;
 H.net(n,m,(i,j)=>{const [x,y,nx,ny]=way((i%n)/n),a=j/m*TAU,c=Math.cos(a)*r,s=Math.sin(a)*r;return[x+nx*c,y+ny*c,s,i/n*all,a*r]});return H};
export const plain=g=>{/* attributes that came packed small become plain numbers: the shadow maps, the light copy and the far patches all want to read them */for(const [k,n] of [['position',3],['normal',3],['uv',2]]){const a=g.attributes[k];if(!a||!a.isInterleavedBufferAttribute&&a.array instanceof Float32Array&&!a.normalized)continue;const f=new Float32Array(a.count*n);for(let i=0;i<a.count;i++)for(let j=0;j<n;j++)f[i*n+j]=a.getComponent(i,j);g.setAttribute(k,new THREE.BufferAttribute(f,n))}for(const k in g.attributes)if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);return g};
