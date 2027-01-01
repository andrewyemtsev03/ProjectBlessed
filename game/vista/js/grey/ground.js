// THE GROUND OF THE GREY WORLD, one sum for everybody: the worker that makes the squares one sees (worker.js) and the page that puts his feet on them (walker.js) ask the same function, so they cannot differ.
// No three in here: a worker has no import map. Metres of the world as it is walked; the plan's metres times size (scaled).
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=cl(t);return t*t*(3-2*t)};
/* ---- the numbers to try ---- metres */
export const LAY={
 /* the finest net the ground is drawn and walked on */cell:2.5,
 /* the town stands on level ground: to here, and from there on as the plan has it. It is always its true size */town:[63,92],
 /* beds of the rivers: the wide ones cannot be waded, the brooks can */deep:1.6,brook:.35,wide:9,
 /* a wall, a thicket: so high above the ground */wall:8,thicket:3.2,/* how far a way opens them, to each side of it */open:4.5};
// the plan's file, all its distances times k. What does not grow with them: the town, the width of the ways, he himself
export function scaled(J,k){if(k===1)return J;const P=L=>{for(const p of L)for(let i=0;i<p.length;i++)p[i]*=k},at=o=>{if(o.at)o.at=o.at.map(v=>v*k)};
 for(const z of J.zones){at(z);if(z.far)z.far=z.far.map(v=>v*k);if(z.metres)z.metres*=k;if(z.ring){/* a built place keeps its true size round its middle */const s=z.built?1:k,o=z.at.map(v=>v/k);z.ring=z.ring.map(p=>[z.at[0]+(p[0]-o[0])*s,z.at[1]+(p[1]-o[1])*s])}}
 for(const w of J.ways)P(w.line);for(const r of J.rivers){P(r.line);r.w*=k}for(const b of J.borders)P(b.line);for(const r of J.ices){P(r.line);r.w*=k}for(const l of J.lakes){P(l.ring);l.y*=k}for(const l of J.lands)P(l.ring);for(const c of J.covers)P(c.ring);for(const b of J.barriers){P(b.line);b.half*=k}
 J.seas.forEach(at);J.regions.forEach(r=>{if(r.label)r.label=r.label.map(v=>v*k)});J.countries.forEach(at);J.landmarks.forEach(l=>{at(l);l.high*=k});J.plumes.forEach(p=>{at(p);p.length*=k;p.size*=k});return J}
// segments in squares of 32 m, each in every square it can reach from
const S=32,key=(x,z)=>(Math.floor(x/S)+2048)*4096+Math.floor(z/S)+2048;
function net(list){const by=new Map();for(const s of list){const r=s.reach,x1=Math.floor((Math.max(s.a[0],s.b[0])+r)/S),z1=Math.floor((Math.max(s.a[1],s.b[1])+r)/S);for(let x=Math.floor((Math.min(s.a[0],s.b[0])-r)/S);x<=x1;x++)for(let z=Math.floor((Math.min(s.a[1],s.b[1])-r)/S);z<=z1;z++){const k=(x+2048)*4096+z+2048;let l=by.get(k);if(!l)by.set(k,l=[]);l.push(s)}}return by}
const NONE=[],near=(s,x,z)=>{const a=s.a,X=s.b[0]-a[0],Z=s.b[1]-a[1],t=cl(((x-a[0])*X+(z-a[1])*Z)/(X*X+Z*Z||1));s.t=t;return Math.hypot(x-a[0]-X*t,z-a[1]-Z*t)};
const within=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>z)!==(P[j][1]>z)&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
export class Ground{
 constructor(J,bin,k=1){this.J=J;this.k=k;this.H=bin;const {n,cell,edge,min,step}=J.net;Object.assign(this,{n,cell,edge,min,stepY:step});this.half=-edge*k;
  const parts=(list,reach)=>net(list.flatMap((o,id)=>o.line.slice(1).map((b,i)=>({o,id,a:o.line[i],b,reach:reach(o)}))));
  this.ways=parts(J.ways,w=>w.w/2+26);this.rivers=parts(J.rivers,r=>r.w/2+14);this.bars=parts(J.barriers,b=>b.half+6);this.kept=new Map();this.y0=this.raw(0,0)}
 /* the plan's net, soft: a uniform cubic B-spline, so that no edge of it is ever seen or stumbled over */
 raw(x,z){const n=this.n,H=this.H,u=cl((x/this.k-this.edge)/this.cell-.5,0,n-1.001),v=cl((z/this.k-this.edge)/this.cell-.5,0,n-1.001),X=Math.floor(u),Z=Math.floor(v),f=u-X,g=v-Z,w=t=>{const a=t*t,b=a*t;return[(1-3*t+3*a-b)/6,(4-6*a+3*b)/6,(1+3*t+3*a-3*b)/6,b/6]},A=w(f),B=w(g);let s=0;
  for(let j=0;j<4;j++){const r=cl(Z+j-1,0,n-1)*n;let q=0;for(let i=0;i<4;i++)q+=A[i]*H[r+cl(X+i-1,0,n-1)];s+=q*B[j]}return(this.min+s*this.stepY)*this.k}
 /* how near the ways are: k 1 on one, 0 away from all, y how high they lie there */
 way(x,z,h){const L=this.ways.get(key(x,z));if(!L)return null;let id=-1,d=1e9,y=0,top=0,sum=0,all=0,at=1e9;const done=()=>{if(id<0||d>1e8)return;const t=1-ease((d)/cl(Math.abs(y-h)*1.7,6,24));if(t>0){top=Math.max(top,t);const q=t**4+1e-9;sum+=y*q;all+=q}at=Math.min(at,d)};
  for(const s of L){if(s.id!==id){done();id=s.id;d=1e9}const e=Math.max(0,near(s,x,z)-s.o.w/2-.6);if(e<d){d=e;y=mix(s.a[2],s.b[2],s.t)}}done();return{k:top,y:all?sum/all:h,d:at}}
 /* the height as it is meant, at any spot */
 height(x,z){let h=this.raw(x,z);const key_=key(x,z),R=this.rivers.get(key_);
  if(R){let best=null,d=1e9;for(const s of R){const e=near(s,x,z)-s.o.w/2;if(e<d){d=e;best=[s.o,mix(s.a[2],s.b[2],s.t)]}}if(d<12){const [r,l0]=best,w=r.w/2,l=r.kind==='salt'?0:l0,deep=r.kind==='salt'?3:r.kind==='dry'?.9:r.w>LAY.wide*this.k?LAY.deep:LAY.brook;if(d<0){const q=1+d/w;h=l-deep*(1-q*q)+(r.kind==='dry'?.3:0)}else h=mix(Math.min(h,l+.25),h,ease(d/10))}}
  const W=this.way(x,z,h),B=this.bars.get(key_);
  if(B)for(const s of B){const b=s.o;if(b.kind!=='wall'&&b.kind!=='thicket')continue;const d=near(s,x,z);if(d<b.half){h+=(b.kind==='wall'?LAY.wall:LAY.thicket)*ease((b.half-d)/Math.min(3,b.half*.5))*(W?ease((W.d-1)/LAY.open):1);break}}
  if(W&&W.k>0)h=mix(h,W.y,W.k);const r=Math.hypot(x,z);return r<LAY.town[1]?mix(this.y0,h,ease((r-LAY.town[0])/(LAY.town[1]-LAY.town[0]))):h}
 /* the height of the triangles that are drawn there, which is what he stands on */
 corner(i,j){const k=i*65536+j;let h=this.kept.get(k);if(h===undefined){if(this.kept.size>60000)this.kept.clear();this.kept.set(k,h=this.height(i*LAY.cell,j*LAY.cell))}return h}
 ground(x,z){const u=x/LAY.cell,v=z/LAY.cell,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,b=this.corner(i+1,j),c=this.corner(i,j+1);if(f+g<=1){const a=this.corner(i,j);return a+(b-a)*f+(c-a)*g}const d=this.corner(i+1,j+1);return d+(c-d)*(1-f)+(b-d)*(1-g)}
 /* water standing or running here: its height, or null. A frozen lake is ground */
 water(x,z){let y=null;for(const l of this.J.lakes){if(l.frozen)continue;l.box??=[Math.min(...l.ring.map(p=>p[0])),Math.min(...l.ring.map(p=>p[1])),Math.max(...l.ring.map(p=>p[0])),Math.max(...l.ring.map(p=>p[1]))];const b=l.box;if(x>b[0]-4&&x<b[2]+4&&z>b[1]-4&&z<b[3]+4&&within(l.ring,x,z))y=l.y}
  const R=this.rivers.get(key(x,z));if(R)for(const s of R)if(s.o.kind!=='dry'&&s.o.kind!=='salt'&&near(s,x,z)<s.o.w/2)y=Math.max(y??-1e9,mix(s.a[2],s.b[2],s.t));const sea=this.ground(x,z)<0?0:null;return y===null?sea:sea===null?y:Math.max(y,sea)}
 /* the crest, wall or scarp the plan closes here, by its name. Where a way goes through it is open */
 barred(x,z){const B=this.bars.get(key(x,z));if(!B)return null;for(const s of B)if(near(s,x,z)<s.o.half){const W=this.way(x,z,0);return W&&W.d<LAY.open?null:s.o.name}return null}
 land(x,z){let n=null;for(const l of this.J.lands)if(within(l.ring,x,z))n=l;return n}
}
export{within,near,net,cl,mix,ease};
