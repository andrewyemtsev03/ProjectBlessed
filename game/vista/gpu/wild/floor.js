/* THE GROUND FOR WHAT FLIES ABOUT IN A FIGHT: clods, sparks, blood and ice fall on a picture of heights (wgsl/grain-move.wgsl, frost-bind.js). Elsewhere it is the whole place, made once; here it is WIDE metres round him and is made anew, a few rows with every picture, when he has gone LEAP metres */
const N=96,WIDE=48,ROWS=4,LEAP=7;
export class Floor{
 constructor(world,land){this.w=world;this.land=land;const g=world.g,F=world.fight;F.go.destroy();F.go=g.tex('ground round him',N,N,'r32float');this.H=new Float32Array(N*N);this.at=null;this.row=-1}
 step(p){if(this.row<0){if(this.at&&Math.hypot(p.x-this.at[0],p.z-this.at[1])<LEAP)return;this.to=[p.x,p.z];this.row=0}const c=WIDE/N,x0=this.to[0]-WIDE/2,z0=this.to[1]-WIDE/2,end=Math.min(N,this.row+(this.at?ROWS:N));for(let j=this.row;j<end;j++)for(let i=0;i<N;i++)this.H[j*N+i]=this.land.ground(x0+(i+.5)*c,z0+(j+.5)*c);if((this.row=end)<N)return;
  this.row=-1;this.at=this.to;const F=this.w.fight,Q=this.w.g.d.queue;Q.writeTexture({texture:F.go},this.H,{bytesPerRow:N*4},[N,N]);Q.writeBuffer(F.R,0,new Float32Array([x0,z0,1/WIDE,1/WIDE,0,0,0,0]))}
}
