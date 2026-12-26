// Modelling kit for the small dressing: signed-distance carving, swept bars, sheets. Every shape returns {p,n,u,c,i,w} (w: wind data, two per vertex).
import {fbm,noise,mix,cl,ss,rng} from './stone.mjs';export {fbm,noise,mix,cl,ss,rng};
let MS;export const setSimplifier=m=>MS=m;export const FULL=!!process.env.FULL;const CELL=FULL?.55:1,ERR=FULL?.18:1;
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),nz=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
export const smin=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1-h)},smax=(a,b,k)=>-smin(-a,-b,k);
export const cap=(p,a,b,ra,rb=ra)=>{const x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2],u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],t=cl((x*u+y*v+z*w)/(u*u+v*v+w*w));return Math.hypot(x-u*t,y-v*t,z-w*t)-mix(ra,rb,t)};
export const bx=(x,y,z,a,b,c,r=0)=>{const i=Math.abs(x)-a+r,j=Math.abs(y)-b+r,k=Math.abs(z)-c+r;return Math.hypot(Math.max(i,0),Math.max(j,0),Math.max(k,0))+Math.min(Math.max(i,j,k),0)-r};
export const ell=(x,y,z,a,b,c)=>{const k=Math.hypot(x/a,y/b,z/c),q=Math.hypot(x/(a*a),y/(b*b),z/(c*c));return q<1e-9?-Math.min(a,b,c):k*(k-1)/q};
export const tor=(x,y,z,R,r)=>Math.hypot(Math.hypot(x,y)-R,z)-r;
export const newG=()=>({p:[],n:[],u:[],c:[],i:[],w:[]});
export function join(L){const o=newG();for(const s of L){const b=o.p.length/3,n=s.p.length/3;for(const k of['p','n','u'])for(const v of s[k])o[k].push(v);if(s.c.length)for(const v of s.c)o.c.push(v);else for(let i=0;i<n;i++)o.c.push(255,255,255,255);if(s.w?.length)for(const v of s.w)o.w.push(v);else for(let i=0;i<n;i++)o.w.push(0,0);for(const v of s.i)o.i.push(v+b)}return o}
export function rot([x,y,z]){const [a,b,c,d,e,f]=[Math.cos(x),Math.sin(x),Math.cos(y),Math.sin(y),Math.cos(z),Math.sin(z)];// Rz*Rx*Ry? order: X, then Y, then Z
 return v=>{let [X,Y,Z]=v;[Y,Z]=[Y*a-Z*b,Y*b+Z*a];[X,Z]=[X*c+Z*d,-X*d+Z*c];[X,Y]=[X*e-Y*f,X*f+Y*e];return[X,Y,Z]}}
export function xf(g,{r=[0,0,0],t=[0,0,0],s=1}={}){const R=rot(r),o={...g,p:[],n:[]};for(let i=0;i<g.p.length;i+=3){o.p.push(...add(R([g.p[i]*s,g.p[i+1]*s,g.p[i+2]*s]),t));o.n.push(...R([g.n[i],g.n[i+1],g.n[i+2]]))}return o}
export const mirrorX=g=>{const o={...g,p:g.p.map((v,i)=>i%3?v:-v),n:g.n.map((v,i)=>i%3?v:-v),i:[]};for(let i=0;i<g.i.length;i+=3)o.i.push(g.i[i],g.i[i+2],g.i[i+1]);return o};
export const tint=(g,f)=>{const o={...g,c:[]};for(let i=0;i<g.p.length/3;i++){const k=f([g.p[i*3],g.p[i*3+1],g.p[i*3+2]],[g.n[i*3],g.n[i*3+1],g.n[i*3+2]],i),a=g.c.length?g.c.slice(i*4,i*4+3):[255,255,255];o.c.push(...a.map((v,j)=>Math.round(cl(v*(k.length?k[j]:k),0,255))),255)}return o};
export const crv=(P,n)=>{const o=[],m=P.length-1;for(let i=0;i<=n;i++){const t=i/n*m,k=Math.min(m-1,Math.floor(t)),f=t-k,a=P[Math.max(0,k-1)],b=P[k],c=P[k+1],d=P[Math.min(m,k+2)];o.push([0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(3*b[j]-a[j]-3*c[j]+d[j])*f*f*f)))}return o};
/* signed-distance shape -> mesh. o: h cell, err simplification error (m), tex metres per texture, ao reach (m), axes, tone, seed, keep(centroid) */
export function sdf(f,lo,hi,o){const h=o.h*CELL,pad=2,nx=Math.ceil((hi[0]-lo[0])/h)+2*pad,ny=Math.ceil((hi[1]-lo[1])/h)+2*pad,nq=Math.ceil((hi[2]-lo[2])/h)+2*pad,ox=lo[0]-h*(pad-.47),oy=lo[1]-h*(pad-.47),oz=lo[2]-h*(pad-.47),V=new Float32Array(nx*ny*nq);let q=0;
 for(let k=0;k<nq;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)V[q++]=f(ox+i*h,oy+j*h,oz+k*h);
 const id=new Int32Array(nx*ny*nq).fill(-1),pos=[],at=(i,j,k)=>i+nx*(j+ny*k),v=new Float32Array(8);
 for(let k=0;k<nq-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let s=0;for(let e=0;e<8;e++){v[e]=V[at(i+(e&1),j+(e>>1&1),k+(e>>2))];if(v[e]<0)s++}if(!s||s==8)continue;let X=0,Y=0,Z=0,c=0;
  for(let a=0;a<8;a++)for(let bit=1;bit<8;bit*=2){const b=a|bit;if(b==a||(v[a]<0)==(v[b]<0))continue;const t=v[a]/(v[a]-v[b]);X+=(a&1)+(bit==1?t:0);Y+=(a>>1&1)+(bit==2?t:0);Z+=(a>>2)+(bit==4?t:0);c++}id[at(i,j,k)]=pos.length/3;pos.push(ox+(i+X/c)*h,oy+(j+Y/c)*h,oz+(k+Z/c)*h)}
 const idx=[],quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c)};
 for(let k=1;k<nq-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=V[at(i,j,k)]<0;if(s!=V[at(i+1,j,k)]<0)quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],s);if(s!=V[at(i,j+1,k)]<0)quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],s);if(s!=V[at(i,j,k+1)]<0)quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],s)}
 let I=idx;if(o.keep){I=[];for(let t=0;t<idx.length;t+=3){const c=[0,1,2].map(a=>(pos[idx[t]*3+a]+pos[idx[t+1]*3+a]+pos[idx[t+2]*3+a])/3);if(o.keep(c))I.push(idx[t],idx[t+1],idx[t+2])}}
 const n=pos.length/3,N=new Float32Array(n*3),e=h*.6;for(let i=0;i<n;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];N.set(nz([f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)]),i*3)}
 const err=(o.err??h*.25)*(o.err?ERR:1),aw=err*1.3,[si]=MS.simplifyWithAttributes(new Uint32Array(I),new Float32Array(pos),3,N,3,[aw,aw,aw],null,0,err,['ErrorAbsolute']);
 const A=o.axes||[[1,0,0],[0,1,0],[0,0,1]],T=o.tex||.5,R=rng(o.seed||1),ou=[R(),R(),R(),R(),R(),R()],g=newG(),mp=new Map(),D=o.ao||h*8;
 for(let t=0;t<si.length;t+=3){const a=[0,1,2].map(k=>pos.slice(si[t+k]*3,si[t+k]*3+3)),fn=cross(sub(a[1],a[0]),sub(a[2],a[0])),w=A.map(x=>Math.abs(dot(x,fn))),ax=w[0]>w[1]&&w[0]>w[2]?0:w[1]>w[2]?1:2,sg=dot(A[ax],fn)<0?1:0;
  for(let k=0;k<3;k++){const s=si[t+k],key=s*8+ax*2+sg;let m=mp.get(key);if(m===undefined){m=g.p.length/3;mp.set(key,m);const p=a[k],nn=[N[s*3],N[s*3+1],N[s*3+2]];g.p.push(...p);g.n.push(...nn);let U=dot(A[ax==0?2:0],p);const W=dot(A[ax==1?2:1],p);if(sg!=(ax==1?0:ax==0?0:1))U=-U;g.u.push(U/T+ou[ax*2],-W/T+ou[ax*2+1]);
    let oc=0;for(const [d,q] of[[.15,.45],[.45,.33],[1,.22]]){const z=d*D;oc+=q*cl(1-f(p[0]+nn[0]*z,p[1]+nn[1]*z,p[2]+nn[2]*z)/z)}const c=Math.round(255*(o.tone??1)*(1-.72*cl(oc)));g.c.push(c,c,c,255)}g.i.push(m)}}
 return g}
/* bar swept along points. o: r number|t=>r, seg sides, T texture metres, sq squareness 0..1, twist turns, flat [a,b] section scale, wind(t)=>[flex,phase], ends, tone */
export function tube(P,o){const n=P.length-1,seg=o.seg||8,T=o.T||.5,g=newG(),r=typeof o.r=='function'?o.r:()=>o.r,flat=o.flat||[1,1];let L=0,up=null;
 const tan=i=>nz(sub(P[Math.min(n,i+1)],P[Math.max(0,i-1)]));let t0=tan(0);up=o.up?nz(o.up):nz(cross(t0,Math.abs(t0[1])<.9?[0,1,0]:[1,0,0]));
 const sec=(a,s)=>{const c=Math.cos(a),d=Math.sin(a),k=o.sq?mix(1,1/Math.pow(Math.abs(c)**6+Math.abs(d)**6,1/6),o.sq):1;return[c*k*s*flat[0],d*k*s*flat[1]]};
 for(let i=0;i<=n;i++){const t=tan(i);up=nz(sub(up,mul(t,dot(up,t))));const b=cross(t,up),f=i/n;if(i)L+=len(sub(P[i],P[i-1]));const tw=(o.twist?o.twist(f):0)*Math.PI*2,R=r(f),wd=o.wind?o.wind(f):[0,0],rr=o.bump?o.bump:0;
  for(let j=0;j<=seg;j++){const a=j/seg*Math.PI*2,q=(R+(rr?rr*noise(P[i][0]*90+j%seg*1.7,P[i][1]*90,P[i][2]*90):0)),[x,y]=sec(a,q),[x1,y1]=sec(a-.12,q),[x2,y2]=sec(a+.12,q),nn=[y2-y1,x1-x2],c=Math.cos(tw),s=Math.sin(tw),rt=(X,Y)=>add(mul(up,X*c-Y*s),mul(b,X*s+Y*c));
   g.p.push(...add(P[i],rt(x,y)));g.n.push(...nz(rt(...nn)));const per=Math.max(1,Math.round(2*Math.PI*r(0)/T*(o.uw||1)*4)/4);g.u.push(j/seg*(o.uw?per:2*Math.PI*r(0)/T)+(o.uo||0),L/T+(o.vo||0));g.w.push(...wd);
   if(i&&j){const k=i*(seg+1)+j;g.i.push(k-seg-2,k-1,k,k-seg-2,k,k-seg-1)}}}
 // keep the winding outward
 {const [a,b,c]=g.i.slice(0,3).map(k=>g.p.slice(k*3,k*3+3));const m=g.i.length>6*seg?0:0;if(dot(cross(sub(b,a),sub(c,a)),g.n.slice(g.i[2]*3,g.i[2]*3+3))<0)for(let i=0;i<g.i.length;i+=3)[g.i[i+1],g.i[i+2]]=[g.i[i+2],g.i[i+1]]}
 if(o.ends!==false)for(const e of[0,n]){const t=mul(tan(e),e?1:-1),b=g.p.length/3,s=e*(seg+1);g.p.push(...add(P[e],mul(t,r(e/n)*.35)));g.n.push(...t);g.u.push(.5,.5);g.w.push(...(o.wind?o.wind(e/n):[0,0]));for(let j=0;j<=seg;j++){g.p.push(...g.p.slice((s+j)*3,(s+j)*3+3));g.n.push(...nz(add(t,mul(g.n.slice((s+j)*3,(s+j)*3+3),.5))));g.u.push(...g.u.slice((s+j)*2,(s+j)*2+2));g.w.push(...(o.wind?o.wind(e/n):[0,0]));if(j){const A=b+j,B=b+1+j;const w=dot(cross(sub(g.p.slice(A*3,A*3+3),P[e]),sub(g.p.slice(B*3,B*3+3),P[e])),t)>0;g.i.push(b,w?A:B,w?B:A)}}}
 return o.tone?tint(g,()=>o.tone):g}
/* sheet from P(u,v): cols x rows, normals from the surface, wind(u,v), uv(u,v) */
export function sheet(P,cols,rows,o={}){const g=newG(),e=1e-3;for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const u=i/cols,v=j/rows,p=P(u,v),a=sub(P(Math.min(1,u+e),v),P(Math.max(0,u-e),v)),b=sub(P(u,Math.min(1,v+e)),P(u,Math.max(0,v-e)));g.p.push(...p);const m=cross(b,a);g.n.push(...nz(len(m)>1e-12?mul(m,o.flip?-1:1):[0,0,1]));g.u.push(...(o.uv?o.uv(u,v,p):[u,v]));g.w.push(...(o.wind?o.wind(u,v):[0,0]));if(o.col){const c=o.col(u,v);g.c.push(...c.map(q=>Math.round(cl(q)*255)),255)}
  if(i&&j){const k=j*(cols+1)+i,A=k-cols-2,B=k-cols-1,C=k-1;o.flip?g.i.push(A,B,k,A,k,C):g.i.push(A,k,B,A,C,k)}}return g}
export function lathe(prof,seg,o={}){const T=o.T||.3,n=prof.length-1,g=newG();let L=0;for(let j=0;j<=n;j++){const a=prof[Math.max(0,j-1)],b=prof[Math.min(n,j+1)],q=nz([b[1]-a[1],-(b[0]-a[0]),0]);if(j)L+=Math.hypot(prof[j][0]-prof[j-1][0],prof[j][1]-prof[j-1][1]);for(let i=0;i<=seg;i++){const t=i/seg*2*Math.PI,c=Math.cos(t),s=Math.sin(t);g.p.push(prof[j][0]*c,prof[j][1],prof[j][0]*s);g.n.push(q[0]*c,q[1],q[0]*s);g.u.push(i/seg*(o.around||1),L/T);if(i&&j){const k=j*(seg+1)+i;g.i.push(k-seg-2,k-1,k,k-seg-2,k,k-seg-1)}}}
 // outward: profile runs bottom to top on the outside
 return g}
