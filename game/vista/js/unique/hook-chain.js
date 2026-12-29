// THE CHAIN of the Widow's Hook: points that weigh something, one for every joint between two links, held at the length of a link. Plain numbers, no three.js, no page: tools/vista/weapons/widowhook/test.mjs runs it in Node.
// Point 0 is the eye of the hook, the last one lies in his fist. What is paid out comes from the fist, what is hauled in goes back into it, so the links themselves never stretch.
//   const C=new Chain({ground:(x,z)=>height or null});  C.hang(hand,length)    C.step(dt,{hand,head,length,guide})
//   head: [x,y,z] while something leads the hook (his arm, whoever it sits in); null: it hangs or lies by its own weight
//   guide: {pts:[[x,y,z],..] from the hook to the hand, k:0..1, sag:metres}    the way the chain is drawn tight along: round the backs of those it has caught. k how tight
import {LINK} from './hook-link.js';
export const TICK=1/240,PITCH=LINK.pitch;
export class Chain{
 constructor({ground=()=>null,max=300}={}){this.ground=ground;this.max=max;this.x=new Float64Array(max*3);this.o=new Float64Array(max*3);this.n=0;this.left=0;this.length=0;this.hand=[0,0,0];this.head=null;this.t=0;this.snap=0}
 hang(hand,length){this.n=Math.min(this.max,Math.ceil(length/PITCH)+1);this.length=length;this.hand=[...hand];this.head=null;this.left=0;this.snap=0;for(let i=0;i<this.n;i++){const p=i*3,d=Math.max(0,length-i*PITCH);this.x[p]=hand[0];this.x[p+1]=hand[1]-d;this.x[p+2]=hand[2]}this.o.set(this.x)}
 step(dt,{hand,head=null,length=this.length,guide=null,heavy=22}){const h0=this.hand,e0=this.head||(head?this.at(0):null),l0=this.length,N=Math.min(24,Math.floor((this.left+dt)/TICK+1e-9));this.left=Math.max(0,this.left+dt-N*TICK);if(this.left>TICK*2)this.left=0;if(!N)return;
  for(let s=1;s<=N;s++){const k=s/N,H=h0.map((v,i)=>v+(hand[i]-v)*k),E=head&&head.map((v,i)=>e0[i]+(v-e0[i])*k);this.tick(H,E,l0+(length-l0)*k,guide,heavy)}this.hand=[...hand];this.head=head&&[...head];this.length=length}
 at(i){const p=Math.min(this.n-1,i)*3;return[this.x[p],this.x[p+1],this.x[p+2]]}
 tick(H,E,L,guide,heavy){const {x,o}=this;this.t+=TICK;const want=Math.max(2,Math.min(this.max,Math.ceil(L/PITCH-1e-6)+1));/* links leave the fist, or go back into it */if(this.n<want){const a=(this.n-1)*3,A=[x[a],x[a+1],x[a+2]],V=A.map((v,k)=>v-o[a+k]),m=want-this.n;for(let i=0;i<=m;i++)for(let k=0;k<3;k++){const p=a+i*3+k;x[p]=A[k]+(H[k]-A[k])*i/m;o[p]=x[p]-V[k]*(1-i/m)}this.n=want}this.n=want;const n=this.n,last=Math.max(.02,L-(n-2)*PITCH),g=9.81*TICK*TICK,air=E?.9982:.988/* at his side it soon hangs still */;
  for(let i=0;i<n;i++){const p=i*3;for(let k=0;k<3;k++){let d=(x[p+k]-o[p+k])*air;if(d>.6)d=.6;else if(d<-.6)d=-.6;o[p+k]=x[p+k];x[p+k]+=d}x[p+1]-=g}
  if(guide){const k=guide.k,P=guide.pts,S=guide.cum??=cum(P);for(let i=0;i<n;i++){const s=i/(n-1)*S.at(-1);let j=1;while(j<P.length-1&&S[j]<s)j++;const len=S[j]-S[j-1]||1e-6,f=(s-S[j-1])/len,p=i*3,/* between two of them it hangs a little, and once it has snapped straight it sings */bow=4*f*(1-f),sag=-guide.sag*bow*Math.min(1,len/3),wave=this.snap*Math.sin(f*Math.PI*5)*Math.cos(this.t*190)*Math.min(1,len/2);for(let a=0;a<3;a++){const to=P[j-1][a]+(P[j][a]-P[j-1][a])*f+(a===1?sag+wave:0),d=(to-x[p+a])*k;x[p+a]+=d;o[p+a]+=d*.75}}}
  this.snap*=.985;const w0=E?0:1/heavy,z=(n-1)*3;for(let it=0;it<16;it++){for(let k=0;k<3;k++){x[z+k]=H[k];if(E)x[k]=E[k]}const up=it&1;for(let q=0;q<n-1;q++){const i=up?q:n-2-q,p=i*3,r=p+3,a=x[r]-x[p],b=x[r+1]-x[p+1],c=x[r+2]-x[p+2],l=Math.sqrt(a*a+b*b+c*c)||1e-9,R=i===n-2?last:PITCH,wa=i===0?w0:1,wb=i===n-2?0:1,W=wa+wb;if(!W)continue;/* tight it holds at once, bunched up it gives */const f=(l-R)/l/W*(l>R?1:.35);x[p]+=a*f*wa;x[p+1]+=b*f*wa;x[p+2]+=c*f*wa;x[r]-=a*f*wb;x[r+1]-=b*f*wb;x[r+2]-=c*f*wb}}
  for(let k=0;k<3;k++){x[z+k]=H[k];if(E)x[k]=E[k]}
  /* it does not hang inside him */const B=this.body;if(B)for(let i=E?1:0;i<n-2;i++){const p=i*3,dx=x[p]-B.x,dz=x[p+2]-B.z,d=Math.hypot(dx,dz)||1e-6;if(d<B.r&&x[p+1]>B.y0&&x[p+1]<B.y1){const k=(B.r-d)*.25;x[p]+=dx/d*k;x[p+2]+=dz/d*k}}
  /* the ground holds what lies on it */for(let i=E?1:0;i<n-1;i++){const p=i*3,y=this.ground(x[p],x[p+2]);if(y===null)continue;const lo=y+(i?.022:.05);if(x[p+1]<lo&&x[p+1]>lo-1.2){x[p+1]=lo;o[p+1]=lo;o[p]+=(x[p]-o[p])*.10;o[p+2]+=(x[p+2]-o[p+2])*.10}}}
 // the joints from the hand to the hook, as lists
 get points(){const L=[];for(let i=this.n-1;i>=0;i--)L.push(this.at(i));return L}
}
export const cum=P=>{const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][2]-P[i-1][2]));return S};
