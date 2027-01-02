/* WHAT LIES UNDER ONE BOOT where the picture of the ground decides it stone by stone: is there a slab of the old paving just here, or the earth between two that are gone; is this the wet middle of a wallow. The same sums as gpu/wild/ground.js does on the card (slabAt, lies, torn), with the same noise, so that he hears what he sees. Whoever changes the paving there changes it here as well. No three in here; metres of the plan */
const f=Math.fround,mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},frac=v=>f(v-Math.floor(v));
// sH of ground.js, as coarse as the card counts
const sH=(a,b)=>{let x=frac(f(f(a)*f(.1031))),y=frac(f(f(b)*f(.1030))),z=frac(f(f(a)*f(.0973)));const d=f(f(f(x*f(y+f(33.33)))+f(y*f(z+f(33.33))))+f(z*f(x+f(33.33))));x=f(x+d);y=f(y+d);z=f(z+d);return frac(f(f(x+y)*z))};
const HALF=3.72,BW=.62;
// the stone at u metres along the road and v beside its middle: [how far beside the middle it lies, its own number, is it one of the border]
export function slab(u,v){const inn=HALF-BW;
 if(Math.abs(v)>inn){const w=1.55,sd=Math.sign(v)*17+40,at=j=>(j+.42*(sH(j,sd)-.5))*w;let j=Math.floor(u/w);if(u<at(j))j--;else if(u>=at(j+1))j++;return{u:(at(j)+at(j+1))/2,v:Math.sign(v)*(inn+BW/2),own:sH(j+.5,sd+3),edge:1}}
 const L=1.32,at=i=>(i+.46*(sH(i,3)-.5))*L;let i=Math.floor(u/L);if(u<at(i))i--;else if(u>=at(i+1))i++;const a=at(i),b=at(i+1),W=mix(.95,1.95,sH(i,7)),o=sH(i,11)*W,y=v+o,to=j=>(j+.44*(sH(i*3.1,j)-.5))*W;let j=Math.floor(y/W);if(y<to(j))j--;else if(y>=to(j+1))j++;
 const c=Math.max(to(j),-inn+o),d=Math.min(to(j+1),inn+o),mx=(a+b)/2,my=(c+d)/2;let own=sH(i*1.7+.3,j*2.3+5);if(own>.66){const t=own*97,n=Math.cos(t),m=Math.sin(t),p=u-mx,q=y-my;if(p*n+q*m+.05*Math.sin((-p*m+q*n)*6+t)>0)own=frac(own*7.31)}return{u:mx,v:my-o,own,edge:0}}
export class Tread{
 // plan: what js/wild/worker.js has painted. noise: the card's own (frame.tNoise), its numbers
 constructor(plan,half,noise){this.P=plan.P;this.R=plan.R;this.D=plan.D;this.m=plan.m;this.half=half;this.N=noise}
 nz(x,y,c){const {data:d,width:w,height:h}=this.N,X=x*w-.5,Y=y*h-.5,i=Math.floor(X),j=Math.floor(Y),t=X-i,q=Y-j,a=(i,j)=>d[((j%h+h)%h*w+(i%w+w)%w)*4+c]/255;return mix(mix(a(i,j),a(i+1,j),t),mix(a(i,j+1),a(i+1,j+1),t),q)}
 /* a slab is there, or there is none though the road is paved; null: no paving is laid here */
 stone(x,z){const R=this.R;if(!R||!this.N)return null;for(const e of R.ends)if(Math.hypot(x-e[0],z-e[1])<e[2]-.1)return true;const X=(x-R.x0)/R.c-.5,Z=(z-R.z0)/R.c-.5,i=Math.floor(X),j=Math.floor(Z);if(i<0||j<0||i>=R.w-1||j>=R.h-1)return null;const at=(a,b,k)=>R.D[((j+b)*R.w+i+a)*4+k],q=k=>mix(mix(at(0,0,k),at(1,0,k),X-i),mix(at(0,1,k),at(1,1,k),X-i),Z-j);
  if(Math.min(at(0,0,2),at(1,0,2),at(0,1,2),at(1,1,2))<0||Math.max(Math.abs(at(0,0,0)-at(1,1,0)),Math.abs(at(1,0,0)-at(0,1,0)),Math.abs(at(0,0,0)-at(1,0,0)))>9)return null;const whole=q(2);if(whole<.01)return null;const u=q(0)+(this.nz(x*.43,z*.43,0)-.5)*.07,v=q(1)+(this.nz(x*.43,z*.43,1)-.5)*.07;if(Math.abs(v)>HALF)return null;
  const s=slab(u,v);return whole*1.18+s.edge*.10+ss(.1,2.2,3.5-Math.abs(s.v))*.14-(frac(s.own*13.7)*.84+(this.nz(s.u*.053,s.v*.053,0)-.45)*.8+.04)>0}
 // metres inside earth that was torn up or trodden bare, below nought beside it
 torn(x,z){const P=this.P;if(P&&x>P.box[0]&&z>P.box[1]&&x<P.box[2]&&z<P.box[3]){const o=(Math.floor((z-P.box[1])*P.to)*P.w+Math.floor((x-P.box[0])*P.to))*4;if(P.D[o+1]>150)return 1.2;if(P.D[o]>140)return.3}const m=this.m,X=(x+this.half)/this.half/2*m-.5,Z=(z+this.half)/this.half/2*m-.5,i=cl(Math.floor(X),0,m-2),j=cl(Math.floor(Z),0,m-2),a=(p,q)=>this.D[((j+q)*m+i+p)*4+3]/255,t=cl(X-i),q=cl(Z-j);return(mix(mix(a(0,0),a(1,0),t),mix(a(0,1),a(1,1),t),q)-.502)*16}
}
