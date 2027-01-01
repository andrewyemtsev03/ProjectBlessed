// Who throws a shadow into which face of a lamp. A thing that moves is taken in pieces (one link, one bone of one of the dead, one ribbon, one limb of the hero), each with a ball or a few round it, and only the pieces
// a face can see are drawn into it (shadows.js). The balls are never too small, so the maps come out the same, point by point: only what fell outside of them is no longer sent to the card.
//  many    each copy a ball. What three has written to the card is the table of the picture before: a ball holds where the copy is and where it was. A copy that lies still keeps its ball, one that is hidden (no size) has none
//  strip   each ribbon a ball round its nine points, the same way
//  stiff   one ball
//  bent    an enemy's body (bend.js), the same way; what hangs loose on it swings farther by as much as the wind may move it
//  hero    his triangles sorted by the bone they hang on. A bent point is a mean of where its bones would put it, so it lies between the balls its bones carry: a piece is out of sight when all of them lie beyond one side
const SLACK=.012,HOLE=2;// metres added to every ball; so many unseen pieces are drawn along rather than asking twice
const grow=(m,o=0)=>{const x=m[o],y=m[o+1],z=m[o+2],X=m[o+4],Y=m[o+5],Z=m[o+6],u=m[o+8],v=m[o+9],w=m[o+10],a=x*x+y*y+z*z,b=X*X+Y*Y+Z*Z,c=u*u+v*v+w*w,d=Math.abs(x*X+y*Y+z*Z),f=Math.abs(x*u+y*v+z*w),g=Math.abs(X*u+Y*v+Z*w);return Math.sqrt(Math.max(a+d+f,b+d+g,c+f+g))};/* how much a matrix can stretch anything, at most */
// the ball round a list of points
export const ball=P=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<P.length;i++){const k=i%3;if(P[i]<lo[k])lo[k]=P[i];if(P[i]>hi[k])hi[k]=P[i]}const c=lo.map((v,k)=>(v+hi[k])/2);let r=0;for(let i=0;i<P.length;i+=3)r=Math.max(r,Math.hypot(P[i]-c[0],P[i+1]-c[1],P[i+2]-c[2]));return[...c,r]};
export class Pieces{
 // n pieces, step: how many corners each has (0: a piece is a copy)
 constructor(n,step=0){this.n=n;this.step=step;this.S=new Float32Array(n*4);this.N=new Float32Array(n*4);this.L=new Float32Array(n*4);this.known=false;/* the pieces that have a size, in their order, and which of the six faces of the lamp asked about last see each (a bit a face): worked out for all six at once */this.live=new Int32Array(n);this.lives=0;this.bits=new Uint8Array(n);this.lamp=new Float64Array(4).fill(NaN);this.any=0}
 // after the balls are there
 sum(){const {S,live,n}=this;let q=0;for(let i=0,j=3;i<n;i++,j+=4)if(S[j]>0)live[q++]=i;this.lives=q;this.lamp[0]=NaN}
 ask(x,y,z,far){const {S,live,bits,lives}=this;let any=0;for(let q=0;q<lives;q++){const j=live[q]*4,r=S[j+3],u=S[j]-x,v=S[j+1]-y,w=S[j+2]-z,k=r*1.4143,U=Math.abs(u),V=Math.abs(v),W=Math.abs(w),end=far+r;let b=0;
  if(!(u<-r||u>end)&&!(V>u+k||W>u+k))b=1;if(!(-u<-r||-u>end)&&!(V>k-u||W>k-u))b|=2;if(!(v<-r||v>end)&&!(U>v+k||W>v+k))b|=4;if(!(-v<-r||-v>end)&&!(U>k-v||W>k-v))b|=8;if(!(w<-r||w>end)&&!(U>w+k||V>w+k))b|=16;if(!(-w<-r||-w>end)&&!(U>k-w||V>k-w))b|=32;bits[q]=b;any|=b}
  this.any=any;const l=this.lamp;l[0]=x;l[1]=y;l[2]=z;l[3]=far}
 // one ball round where it is and where it was
 pair(i){const {S,N,L}=this,a=N[i+3],b=L[i+3];if(!(b>0)){S[i]=N[i];S[i+1]=N[i+1];S[i+2]=N[i+2];S[i+3]=a;return}if(!(a>0)){S[i]=L[i];S[i+1]=L[i+1];S[i+2]=L[i+2];S[i+3]=b;return}const x=N[i]-L[i],y=N[i+1]-L[i+1],z=N[i+2]-L[i+2];S[i]=N[i]-x/2;S[i+1]=N[i+1]-y/2;S[i+2]=N[i+2]-z/2;S[i+3]=Math.max(a,b)+Math.sqrt(x*x+y*y+z*z)/2}
 // N: where they are now. What is on the card is from the picture before
 both(old){const {S,N,L,n}=this;this.all=!!old&&!this.known;if(!old||!this.known)S.set(N);else for(let i=0;i<n*4;i+=4)this.pair(i);L.set(N);this.known=true;this.sum()}
 /* stirred: something in it moved in this picture or in the last one */many(A,M,b){this.stirred=true;const m=M.elements,{N,S,L,n}=this,k=grow(m);let W=this.W,all=!W;if(all){W=this.W=new Float32Array(n*16);this.at=new Float64Array(16)}for(let i=0;i<16;i++)if(this.at[i]!==m[i]){this.at[i]=m[i];all=true}
  /* the first two pictures, and whenever the whole mesh has moved: each one anew */if(all||!this.known||this.all){L.set(N);W.set(A.length===W.length?A:A.subarray(0,n*16));for(let i=0;i<n;i++)this.copy(A,m,k,b,i);this.both(true);return}
  let moved=false;for(let i=0,o=0,j=0;i<n;i++,o+=16,j+=4){let q=0;while(q<16&&A[o+q]===W[o+q])q++;if(q===16){if(S[j+3]!==N[j+3]||S[j]!==N[j]||S[j+1]!==N[j+1]||S[j+2]!==N[j+2]){S[j]=N[j];S[j+1]=N[j+1];S[j+2]=N[j+2];S[j+3]=N[j+3];moved=true}continue}for(;q<16;q++)W[o+q]=A[o+q];
   L[j]=N[j];L[j+1]=N[j+1];L[j+2]=N[j+2];L[j+3]=N[j+3];this.copy(A,m,k,b,i);this.pair(j);moved=true}
  this.stirred=moved;if(moved)this.sum()}
 copy(A,m,k,b,i){{const N=this.N,o=i*16,x=A[o]*b[0]+A[o+4]*b[1]+A[o+8]*b[2]+A[o+12],y=A[o+1]*b[0]+A[o+5]*b[1]+A[o+9]*b[2]+A[o+13],z=A[o+2]*b[0]+A[o+6]*b[1]+A[o+10]*b[2]+A[o+14],j=i*4;N[j]=m[0]*x+m[4]*y+m[8]*z+m[12];N[j+1]=m[1]*x+m[5]*y+m[9]*z+m[13];N[j+2]=m[2]*x+m[6]*y+m[10]*z+m[14];const s=grow(A,o)*k*b[3];N[j+3]=s>1e-7?s+SLACK:0}}
 // rows: which ribbon each piece is; wide: half its width. Between its points the curve swings out by a little
 strips(D,w,rows,wide){const N=this.N;rows.forEach((r,i)=>{const o=r*2*w*4;let x=0,y=0,z=0;for(let j=0;j<w;j++){x+=D[o+j*4];y+=D[o+j*4+1];z+=D[o+j*4+2]}x/=w;y/=w;z/=w;let q=0;for(let j=0;j<w;j++)q=Math.max(q,Math.hypot(D[o+j*4]-x,D[o+j*4+1]-y,D[o+j*4+2]-z));N.set([x,y,z,q*1.25+wide+SLACK],i*4)});this.both(true)}
 one(M,b){const m=M.elements,s=grow(m)*b[3];this.N.set([m[0]*b[0]+m[4]*b[1]+m[8]*b[2]+m[12],m[1]*b[0]+m[5]*b[1]+m[9]*b[2]+m[13],m[2]*b[0]+m[6]*b[1]+m[10]*b[2]+m[14],s>1e-7?s+SLACK:0]);this.both(false)}
 // the pieces the face of a lamp at p sees, along axis a with sign s, not farther than far: first, how many, .. written into out from place at on; returns where they end
 /* the first time nobody knows what is on the card: everything */
 seen(p,a,s,far,out,at){const k=this.step||1;if(this.all){out[at]=0;out[at+1]=this.n*k;return at+2}const l=this.lamp;if(l[0]!==p[0]||l[1]!==p[1]||l[2]!==p[2]||l[3]!==far)this.ask(p[0],p[1],p[2],far);const f=1<<a*2+(s<0?1:0);if(!(this.any&f))return at;const {live,bits,lives}=this;let from=-1,to=-1;for(let q=0;q<lives;q++){if(!(bits[q]&f))continue;const i=live[q];if(from>=0&&i-to<=HOLE+1)to=i;else{if(from>=0){out[at++]=from*k;out[at++]=(to-from+1)*k}from=i;to=i}}if(from>=0){out[at++]=from*k;out[at++]=(to-from+1)*k}return at}
}
// The hero. rest: what skin.js bends him from {n,p,hang,j,w,k,l}; I: the corners of one of his meshes
export class Limbs{
 constructor(rest,I){const {p,hang,j,w,k,l}=rest,T=I.length/3,main=new Uint8Array(T);for(let t=0;t<T;t++){const v=I[t*3];let b=0;for(let q=1;q<4;q++)if(w[v*4+q]>w[v*4+b])b=q;main[t]=j[v*4+b]}
  const order=[...Array(T).keys()].sort((a,b)=>main[a]-main[b]||a-b),J=new Uint32Array(I.length);order.forEach((t,i)=>{J[i*3]=I[t*3];J[i*3+1]=I[t*3+1];J[i*3+2]=I[t*3+2]});this.index=J;this.at=[];const R=[],B=[];
  for(let a=0;a<T;){let e=a;while(e<T&&main[order[e]]===main[order[a]])e++;const by=new Map();let edge=0;const put=(b,v)=>{let q=by.get(b);if(!q)by.set(b,q=[]);q.push(p[v*3],p[v*3+1],p[v*3+2])};for(const v of new Set(J.subarray(a*3,e*3))){for(let q=0;q<4;q++)if(w[v*4+q]>0)put(j[v*4+q],v);const h=Math.floor(hang[v*2]+.001),s=Math.max(0,Math.min(1,hang[v*2]-h));if(h===4){for(let q=0;q<4;q++)if(l[v*4+q]>0)put(k[v*4+q],v)}else if(h>0)edge=Math.max(edge,s)}
   this.at.push({first:a*3,count:(e-a)*3,from:B.length,edge});for(const [b,P] of by){B.push(b);R.push(...ball(P))}this.at.at(-1).to=B.length;a=e}this.n=this.at.length;
  this.B=B;this.R=new Float32Array(R);this.S=new Float32Array(B.length*4);this.M=new Float32Array(16)}
 // f: the numbers of this picture as skin.wgsl gets them; M: where his mesh stands
 now(f,M){const S=this.S,R=this.R,E=this.M,mul=(a,ao,b,bo,o)=>{for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[ao+r]*b[bo+c*4]+a[ao+4+r]*b[bo+c*4+1]+a[ao+8+r]*b[bo+c*4+2]+a[ao+12+r]*b[bo+c*4+3]},root=this.root??=new Float32Array(16),K=this.K??=new Map();this.turn=(this.turn||0)+1;mul(M.elements,0,f,2048,root);const big=grow(root);let far=0;for(let i=0;i<3;i++){const o=2064+i*4;far=Math.max(far,Math.hypot(f[o],f[o+1],f[o+2])*1.35+Math.abs(f[o+3])*2.1)}
  for(const c of this.at)for(let i=c.from;i<c.to;i++){const b=this.B[i];let e=K.get(b);if(!e)K.set(b,e=new Float64Array(18));if(e[17]!==this.turn){mul(root,0,f,b*16,E);e.set(E);e[16]=Math.fround(grow(E));e[17]=this.turn}const o=i*4,x=R[o],y=R[o+1],z=R[o+2];S[o]=e[0]*x+e[4]*y+e[8]*z+e[12];S[o+1]=e[1]*x+e[5]*y+e[9]*z+e[13];S[o+2]=e[2]*x+e[6]*y+e[10]*z+e[14];S[o+3]=e[16]*R[o+3]+SLACK+c.edge*far*big}}
 seen(p,a,s,far,out,at){const S=this.S,b=(a+1)%3,c=(a+2)%3,n=at;for(const q of this.at){let all=63;for(let i=q.from;i<q.to&&all;i++){const o=i*4,r=S[o+3],k=r*1.4143,m=(S[o+a]-p[a])*s,u=S[o+b]-p[b],v=S[o+c]-p[c];all&=(m<-r?1:0)|(m>far+r?2:0)|(u>m+k?4:0)|(-u>m+k?8:0)|(v>m+k?16:0)|(-v>m+k?32:0)}if(all)continue;if(at>n&&q.first-(out[at-2]+out[at-1])<=450)out[at-1]=q.first+q.count-out[at-2];else{out[at++]=q.first;out[at++]=q.count}}return at}
}
// An enemy's body, in the same pieces. s: what bends it (bend.js), kind 0 joints only, 1 rags in the wind as well, 2 the man on the wheel
export class Bent extends Limbs{
 constructor(s,I){const {n,F,s:w}=s,U=new Uint32Array(F.buffer),p=new Float32Array(n*3),j=new Uint8Array(n*4),W=new Float32Array(n*4);for(let i=0;i<n;i++){const o=i*w;p.set(F.subarray(o,o+3),i*3);for(let q=0;q<4;q++){j[i*4+q]=U[o+6]>>>q*8&255;W[i*4+q]=F[o+7+q]}}
  super({p,hang:new Float32Array(n*2),j,w:W,k:null,l:null},I);this.soft=s;for(const c of this.at){c.loose=0;if(s.kind)for(let i=c.first;i<c.first+c.count;i++)c.loose=Math.max(c.loose,F[this.index[i]*w+11])}}
 // what the card was given for this picture. bend.wgsl says how far the wind moves what
 lie(M){const s=this.soft,f=s.f,S=this.S,R=this.R,m=M.elements,big=grow(m),K=this.K??=new Map(),E=this.M;this.turn=(this.turn||0)+1;const ax=Math.abs(f[20]),ay=Math.abs(f[21]),az=Math.abs(f[22]),aw=Math.abs(f[23]),far=s.kind===1?Math.hypot(ax*1.35+aw*1.35,ay+aw*.35,az*1.35+aw*1.35):s.kind===2?Math.hypot(ax*1.3+aw*2.1+.012,ay+aw*.2,az*1.15+aw*1.1):0;
  for(const c of this.at)for(let i=c.from;i<c.to;i++){const b=this.B[i],a=292+b*12;let e=K.get(b);if(!e)K.set(b,e=new Float64Array(14));if(e[13]!==this.turn){for(let q=0;q<3;q++)for(let r=0;r<4;r++)e[q*4+r]=f[a+q*4+r];for(let r=0;r<4;r++){E[r*4]=e[r];E[r*4+1]=e[4+r];E[r*4+2]=e[8+r];E[r*4+3]=r===3?1:0}e[12]=grow(E);e[13]=this.turn}
   const o=i*4,x=R[o],y=R[o+1],z=R[o+2],X=e[0]*x+e[1]*y+e[2]*z+e[3],Y=e[4]*x+e[5]*y+e[6]*z+e[7],Z=e[8]*x+e[9]*y+e[10]*z+e[11];let r=e[12]*R[o+3];if(c.loose>.002){r+=far*c.loose;/* and lies on the floor where it would go through */if(s.kind===1)r+=Math.max(0,f[24]-(Y-r))}
   S[o]=m[0]*X+m[4]*Y+m[8]*Z+m[12];S[o+1]=m[1]*X+m[5]*Y+m[9]*Z+m[13];S[o+2]=m[2]*X+m[6]*Y+m[10]*Z+m[14];S[o+3]=r*big+SLACK}}
 seen(p,a,s,far,out,at){if(!this.soft.told){out[at]=0;out[at+1]=this.index.length;return at+2}return super.seen(p,a,s,far,out,at)}
}
// what a thing in the shadow maps is made of, or null: then it is drawn whole, as ever. P: its corners, three numbers each
export function piecesOf(o){if(o.ball){const b=o.ball,x=new Pieces(o.kind==='many'?o.copies:1);return o.kind==='many'?{x,copies:true,lay:()=>x.many(o.m.userData.matA.array,o.m.matrixWorld,b)}:{x,lay:()=>x.one(o.m.matrixWorld,b),whole:o.count}}
 if(o.strips){const {rows,step,wide}=o.strips,x=new Pieces(rows.length,step);return{x,lay:t=>x.strips(t.image.data,t.image.width,rows,wide)}}
 const bent=o.kind==='own'&&o.src?.geometry?.attributes.position.bent;if(bent&&o.src.geometry.index.count===o.count){const x=new Limbs(bent.rest,o.src.geometry.index.array);return{x,index:x.index,lay:()=>x.now(bent.f,o.m.matrixWorld)}}
 const G=o.kind==='own'&&o.src?.geometry,soft=G&&G.attributes.position.soft;if(soft&&soft.kind<3&&G.index.count===o.count){const x=new Bent(soft,G.index.array);return{x,index:x.index,lay:()=>x.lie(o.m.matrixWorld)}}return null}
// the ribbons of one mesh, one after the other in its list of triangles, each as long as the next
export function stripsOf(G){const I=G.index.array,a=G.attributes.aR,p=G.attributes.position,rows=[];let step=0,at=0;for(let i=0;i<=I.length;i++){const r=i<I.length?a.getX(I[i]):-1;if(i&&r!==a.getX(I[i-1])){if(step&&i-at!==step)return null;step=i-at;at=i}if(i<I.length&&at===i)rows.push(Math.round(r))}let wide=0;for(let i=0;i<p.count;i++)wide=Math.max(wide,Math.abs(p.getX(i)));return{rows,step,wide}}
