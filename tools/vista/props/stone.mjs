// Stone carving kit: every stone is a small signed-distance volume (planes, rounded and chipped edges, cracks, carved pockets),
// meshed with surface nets, simplified with meshoptimizer, and box-mapped with its own offset into a tiling scanned rock texture.
let MS,CELL=1,ERR=1;export const setDetail=(c,e)=>{CELL=c;ERR=e};export const setSimplifier=m=>MS=m;
const fr=x=>x-Math.floor(x),mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export {mix,cl,ss};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const h3=(x,y,z)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export function noise(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-i),v=f(y-j),w=f(z-k);
 return mix(mix(mix(h3(i,j,k),h3(i+1,j,k),u),mix(h3(i,j+1,k),h3(i+1,j+1,k),u),v),mix(mix(h3(i,j,k+1),h3(i+1,j,k+1),u),mix(h3(i,j+1,k+1),h3(i+1,j+1,k+1),u),v),w)*2-1}
export const fbm=(x,y,z)=>noise(x,y,z)*.55+noise(x*2.1+7,y*2.1,z*2.1)*.3+noise(x*4.3,y*4.3+3,z*4.3)*.15;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nz=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
export const box=(x0,x1,y0,y1,z0,z1)=>[[[-1,0,0],-x0],[[1,0,0],x1],[[0,-1,0],-y0],[[0,1,0],y1],[[0,0,-1],-z0],[[0,0,1],z1]];
/* o: planes [[n,d]..] (inside n.p<=d), lo/hi bounds, hide: plane indices never seen, h: cell, r: edge radius, chip, rough, flat: indices kept flat,
   cut(x,y,z,d)->d for carving, axes: local frame for texture mapping, err: simplification error in metres, tint */
export function stone(o){
 const R=rng(o.seed),{planes:P,lo,hi}=o,h=o.h*CELL,r=o.r??.018,chip=o.chip??.02,ro=o.rough??.004,sd=[R()*99,R()*99,R()*99],N=P.length,flat=new Set(o.flat||[]),G=new Float64Array(N);
 const f=(x,y,z)=>{let m=-1e9,m2=-1e9,mi=0,q=0;for(let i=0;i<N;i++){const p=P[i],g=p[0][0]*x+p[0][1]*y+p[0][2]*z-p[1];if(g>m){m2=m;m=g;mi=i}else if(g>m2)m2=g;const e=g+r;if(e>0)q+=e*e}
  let d=q>0?Math.min(Math.max(m+r,0),0)+Math.sqrt(q)-r:m;
  if(d>.12||d<-.12)return o.cut?o.cut(x,y,z,d):d;
  const a=x+sd[0],b=y+sd[1],c=z+sd[2];
  const edge=1-ss(0,chip*2.2+.01,m-m2);
  const n=noise(a*7,b*7,c*7),n2=noise(a*19,b*19,c*19);
  d+=edge*chip*(cl(n*1.6-.15)*1.1+cl(n2*1.5-.2)*.45);
  const k=flat.has(mi)?.25:1;d+=ro*k*(fbm(a*3.2,b*3.2,c*3.2)*1.4+n2*.35);
  if(o.crack)for(const cr of o.crack){const t=dot(cr.n,[x,y,z])-cr.d+fbm(a*4,b*4,c*4)*.05;const w=cr.w-Math.abs(t);if(w>-.02){const dep=m+cr.deep;d=Math.max(d,Math.min(w*1.0,dep))}}
  return o.cut?o.cut(x,y,z,d):d};
 // surface nets
 const nx=Math.ceil((hi[0]-lo[0])/h)+7,ny=Math.ceil((hi[1]-lo[1])/h)+7,nzz=Math.ceil((hi[2]-lo[2])/h)+7,ox=lo[0]-h*3.03,oy=lo[1]-h*3.03,oz=lo[2]-h*3.03;
 const V=new Float32Array(nx*ny*nzz);let q=0;for(let k=0;k<nzz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)V[q++]=f(ox+i*h,oy+j*h,oz+k*h);
 const id=new Int32Array(nx*ny*nzz).fill(-1),pos=[],at=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0;k<nzz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let s=0,X=0,Y=0,Z=0,c=0;const v=[];for(let e=0;e<8;e++){const w=V[at(i+(e&1),j+(e>>1&1),k+(e>>2))];v.push(w);if(w<0)s++}
  if(!s||s==8)continue;for(let a=0;a<8;a++)for(const bit of[1,2,4]){const b=a|bit;if(b==a||(v[a]<0)==(v[b]<0))continue;const t=v[a]/(v[a]-v[b]);X+=(a&1)+(bit==1?t:0);Y+=(a>>1&1)+(bit==2?t:0);Z+=(a>>2)+(bit==4?t:0);c++}
  id[at(i,j,k)]=pos.length/3;pos.push(ox+(i+X/c)*h,oy+(j+Y/c)*h,oz+(k+Z/c)*h)}
 let idx=[];const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c)};
 for(let k=1;k<nzz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=V[at(i,j,k)]<0;
  if(s!=V[at(i+1,j,k)]<0)quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],s);
  if(s!=V[at(i,j+1,k)]<0)quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],s);
  if(s!=V[at(i,j,k+1)]<0)quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],s)}
 // drop hidden sides
 const hid=new Set(o.hide||[]),keep=[];
 for(let t=0;t<idx.length;t+=3){let c=[0,0,0];for(let e=0;e<3;e++)for(let a=0;a<3;a++)c[a]+=pos[idx[t+e]*3+a]/3;let m=-1e9,mi=0,m2=-1e9;for(let i=0;i<N;i++){const g=dot(P[i][0],c)-P[i][1];if(g>m){m2=m;m=g;mi=i}else if(g>m2)m2=g}
  if(hid.has(mi)&&m-m2>r*.7)continue;if(o.side){let dep=1;for(let i=0;i<N;i++)if(!hid.has(i)&&!o.side.includes(i))dep=Math.min(dep,P[i][1]-dot(P[i][0],c));if(dep>(o.cull??.075))continue}keep.push(idx[t],idx[t+1],idx[t+2])}
 // attributes
 const n=pos.length/3,at6=new Float32Array(n*4),e=h*.6,show=P.filter((_,i)=>!hid.has(i)&&!(o.side||[]).includes(i));const tone=o.tone??mix(.72,1,R());
 for(let i=0;i<n;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];const g=nz([f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)]);at6.set(g,i*4);
  let dep=1;for(const p of show)dep=Math.min(dep,p[1]-dot(p[0],[x,y,z]));at6[i*4+3]=tone*mix(1,.3,ss(.012,o.aoDeep??.07,dep))*(o.shade?o.shade(x,y,z):1)}
 const I=new Uint32Array(keep),PF=new Float32Array(pos);
 const [si]=MS.simplifyWithAttributes(I,PF,3,at6,4,o.aw||[.006,.006,.006,.015],null,0,(o.err??.003)*ERR,['ErrorAbsolute']);
 // box mapping in the stone's frame, splitting vertices where the projection changes
 const A=o.axes||[[1,0,0],[0,1,0],[0,0,1]],T=o.tex??2,ou=[R(),R(),R(),R(),R(),R()],turn=R()<.5,out={p:[],n:[],u:[],c:[],i:[]},mp=new Map();
 for(let t=0;t<si.length;t+=3){const a=[si[t],si[t+1],si[t+2]].map(v=>[pos[v*3],pos[v*3+1],pos[v*3+2]]);const e1=a[1].map((v,k)=>v-a[0][k]),e2=a[2].map((v,k)=>v-a[0][k]);const fn=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
  const w=A.map(x=>Math.abs(dot(x,fn))),ax=w[0]>w[1]&&w[0]>w[2]?0:w[1]>w[2]?1:2,sg=dot(A[ax],fn)<0?1:0;
  for(let q=0;q<3;q++){const v=si[t+q],key=v*8+ax*2+sg;let m=mp.get(key);if(m===undefined){m=out.p.length/3;mp.set(key,m);const p=a[q];out.p.push(...p);out.n.push(at6[v*4],at6[v*4+1],at6[v*4+2]);
    let U=dot(A[ax==0?2:0],p),W=dot(A[ax==1?2:1],p);if(sg!=(ax==1?0:ax==0?0:1))U=-U;if(turn)[U,W]=[W,-U];out.u.push(U/T+ou[ax*2],-W/T+ou[ax*2+1]);const c=Math.round(cl(at6[v*4+3])*255);out.c.push(c,c,c,255)}out.i.push(m)}}
 return out}
export function join(L){const o={p:[],n:[],u:[],c:[],i:[]};for(const s of L){const b=o.p.length/3;for(const k of['p','n','u','c'])for(const v of s[k])o[k].push(v);for(const v of s.i)o.i.push(v+b)}return o}
/* carved shapes in 2D: distance to a polygon (negative inside) */
export function poly(pts){const n=pts.length;return(x,y)=>{let d=1e9,s=1;for(let i=0,j=n-1;i<n;j=i++){const ex=pts[j][0]-pts[i][0],ey=pts[j][1]-pts[i][1],wx=x-pts[i][0],wy=y-pts[i][1],t=cl((wx*ex+wy*ey)/(ex*ex+ey*ey)),bx=wx-ex*t,by=wy-ey*t;d=Math.min(d,bx*bx+by*by);const a=y>=pts[i][1],b=y<pts[j][1],c=ex*wy>ey*wx;if((a&&b&&c)||(!a&&!b&&!c))s=-s}return s*Math.sqrt(d)}}
