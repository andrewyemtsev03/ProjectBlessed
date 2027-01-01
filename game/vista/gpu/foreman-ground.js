// What the Foreman's sledge writes into the stone chips: two furrows, one under each runner, and the spots where his staff came down. All of it is the King's floor (king-ground.js); only the chips are pale already, so what is pressed into them is darker and not paler (pale: wgsl/king-ground.wgsl).
//   const k=await new ForemanGround(world).load()     k.tracks(x,z,yaw,0..1) the sledge is here and drags    k.lifts()    k.dent(x,z)    k.step(dt)    k.clear()
import {KingGround,N,SIZE,FADE,ss} from './king-ground.js';
const SIDE=.95,HALF=.17,LONG=2.5;
export class ForemanGround extends KingGround{
 constructor(w){super(w);this.pale=true;this.was=[null,null]}
 lifts(){super.lifts();this.was=[null,null]}
 clear(){super.clear();this.was=[null,null]}
 tracks(x,z,yaw,k){this.middle(x,z);const s=Math.sin(yaw),c=Math.cos(yaw);[1,-1].forEach((u,i)=>{/* written by the tail: what lies under it nobody sees */const X=x-s*LONG+c*SIDE*u,Z=z-c*LONG-s*SIDE*u,L=this.was[i];if(!L){this.was[i]=[X,Z];return}const l=Math.hypot(X-L[0],Z-L[1]);if(l<.05)return;if(l<1.5)this.furrows(L,[X,Z],l,k);this.was[i]=[X,Z]})}
 furrows(a,b,l,k){const dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,s=N/SIZE,ox=this.at[0]-SIZE/2,oz=this.at[1]-SIZE/2,r=.5,x0=Math.max(0,Math.floor((Math.min(a[0],b[0])-r-ox)*s)),x1=Math.min(N-1,Math.ceil((Math.max(a[0],b[0])+r-ox)*s)),z0=Math.max(0,Math.floor((Math.min(a[1],b[1])-r-oz)*s)),z1=Math.min(N-1,Math.ceil((Math.max(a[1],b[1])+r-oz)*s));this.any=true;this.lines=FADE;
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){const px=(i+.5)/s+ox-a[0],pz=(j+.5)/s+oz-a[1],t=px*dx+pz*dz,u=Math.abs(px*dz-pz*dx),e=t<0?-t:t>l?t-l:0;if(e>.16)continue;const q=1-e/.16,bed=ss((HALF-u)/.11+.5)*k*q,rim=Math.exp(-(((u-HALF-.07)/.07)**2))*k*q*.8,o=(j*N+i)*2;if(bed*255>this.m[o])this.m[o]=bed*255;if(rim*255>this.m[o+1])this.m[o+1]=rim*255}
  this.mark(x0,z0,x1,z1)}
}
