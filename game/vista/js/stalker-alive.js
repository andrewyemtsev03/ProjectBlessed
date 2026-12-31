// WHAT MAKES THE SURF STALKER AN ANIMAL: breath, restlessness, what it does of itself (ACTS in js/stalker-clips.js), and how a blow goes through it. All chance comes from its own dice, so that no two of a pack do the same and a test can repeat it. No sine that comes round again carries anything one looks at: what wanders goes from one chance place to the next (Drift).
import {ACTS,NEXT} from './stalker-clips.js';
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,TAU=Math.PI*2;
export const dice=s=>{s=(Math.imul(s|0,104729)+7)>>>0;const f=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/2**32;f();f();return f};
// smooth through its keys, flat where it turns round, never beyond them
const slope=(K,i)=>{if(i<=0||i>=K.length-1)return 0;const a=(K[i][1]-K[i-1][1])/(K[i][0]-K[i-1][0]),b=(K[i+1][1]-K[i][1])/(K[i+1][0]-K[i][0]);return a*b<=0?0:2*a*b/(a+b)};
export const key=(K,t)=>{if(typeof K==='number')return K;const n=K.length;if(t<=K[0][0])return K[0][1];if(t>=K[n-1][0])return K[n-1][1];let i=0;while(t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],u=(t-K[i][0])/h,a=u*u,b=a*u;return(2*b-3*a+1)*K[i][1]+(b-2*a+u)*h*slope(K,i)+(3*a-2*b)*K[i+1][1]+(b-a)*h*slope(K,i+1)};
export class Drift{constructor(lo,hi){this.lo=lo;this.hi=hi;this.a=this.b=this.x=0;this.u=1;this.T=1}
 step(dt,R){this.u+=dt/this.T;if(this.u>=1){this.a=this.b;if(R()<.75)this.b=R()*2-1;this.u=0;this.T=this.lo+(this.hi-this.lo)*R()}return this.x=mix(this.a,this.b,ss(this.u))}}
// a weight on a spring: w how quick (rad/s), z how soon it is still (1: never goes past). A slow picture is gone through in several steps
export class Spring{constructor(){this.x=0;this.v=0}
 step(to,w,z,dt){if(!(dt>0))return this.x;const n=Math.max(1,Math.ceil(dt*w/.55)),d=dt/n;for(let i=n;i--;){this.v+=((to-this.x)*w*w-2*z*w*this.v)*d;this.x+=this.v*d}return this.x}}
const SIDED=new Set(['sx','yaw','bend','roll','ny','hn','hr','ty','tw','sl']),HARSH={rush_sand:.5,swim:.35,surge:1.6,surge_wind:.6,snap_l:1.5,snap_r:1.5,slap:1,held:.8,shoved:.5,toppled:.8,get_up:.7,hiss:.3,rise:.5};
// how the acts come: seconds between two, by where it is
const REST={stand:[1.2,4],wade:[2,5],walk:[3,7],bask:[1.5,6],float:[2,7]};
export class Alive{
 constructor(p){this.p=p;const D=(a,b)=>new Drift(a,b);this.d={look:D(1.4,4.5),nod:D(1.2,3.8),sway:D(1.3,4.2),bob:D(1.1,3),tail:D(1.0,3.4),end:D(.6,2.4),fore:D(1.5,5),jaw:D(.8,3)};this.reset()}
 reset(){const R=this.p.rnd;this.air=R()*TAU;this.deep=1;this.pace=1;this.ex=.1;this.breath=0;this.heave=1;this.swell=0;this.jaw=0;this.act=null;this.gone=null;this.next=.4+3*R();this.last=['',''];this.kicks=1;this.blow=null;this.ease=1}
 begins(n){this.kicks=1}
 struck(a,b,k){/* a: from its right to its left, b: from behind to the front. The ribs give, the head stays where it was and comes after */const s=this.p.s,q=.55+.45*k;s.sx.v+=1.5*a*q;s.fw.v+=1.1*b*q;s.roll.v-=2.2*a*q;s.bend.v+=1.8*a*q;s.ny.v-=3.6*a*q;s.cy.v-=1.0*q;s.jaw.v+=5*q;s.nk.v+=1.6*b*q;s.sf.v+=2.2*q;for(const t of this.p.tail)t.v+=1.3*a*q;this.ex=Math.min(1,this.ex+.12)}
 step(dt,x){const p=this.p,R=p.rnd,n=p.name,D=this.d;for(const q in D)D[q].step(dt,R);
  // breath: each one is another. A slow deep one at rest, with a pause when the lungs are empty; after an effort it pumps
  this.ex=cl(this.ex+dt*((HARSH[n]||0)*.5-.07*(HARSH[n]?0:1)),.05,1);const dead=/^die/.test(n)?1-ss((p.k-.25)/.4):1,under=x.dk>.5?0:1,e=this.ex;this.air+=dt*mix(1.15,5.6,e)*this.pace*p.quick*mix(.25,1,under);if(this.air>TAU){this.air-=TAU;this.deep=.75+.5*R()+(R()<.12?.4:0);this.pace=.82+.36*R()}const a=this.air;this.breath=(a<2.2?mix(-1,1,ss(a/2.2)):a<4.0?mix(1,-1,ss((a-2.2)/1.8)):-1)*dead*under;this.heave=mix(.85,1.55,e)*this.deep*dead;this.swell=cl(.030+.036*this.breath*this.heave*(1-.25*Math.min(1,Math.abs(x.br)))+.062*p.x.br,-.05,.16);
  /* the lower jaw goes a little with it */this.jaw=.018*this.breath*this.heave*(x.jaw>.04?1:.2)+(x.jaw>.2?.012*D.jaw.x:0);
  // it wanders where it stands, and never the same way
  const calm=/^(stand|wade|bask|float|walk|rush_sand|swim)$/.test(n);this.ease+=((calm?1:0)-this.ease)*(1-Math.exp(-dt*(calm?3:12)));const c=this.ease*(p.going?.35:1),li=x.li,fl=x.fl;x.sx+=.055*D.sway.x*c*(1-li)*(1-fl);x.roll-=.022*D.sway.x*c*(1-.5*li);x.fw+=.05*D.fore.x*c*(1-li)*(1-fl);x.hy+=.028*D.bob.x*c*(1-li)*(1-fl);x.cy+=.026*D.fore.x*c*(1-li)*(1-fl);x.yaw+=.03*D.fore.x*c;x.bend+=(.07*D.sway.x+.03*D.nod.x)*c;x.nk+=.07*D.nod.x*c;x.hr+=.06*D.sway.x*c;x.jaw+=Math.max(0,.05*D.jaw.x)*c*(x.jaw>.03?1:0);
  if(/_wind/.test(n)&&n!=='surge_wind'){/* wound up to the end it trembles */const w=ss((p.k-.62)/.2),z=p.life;x.hr+=.018*w*Math.sin(z*41);x.jaw-=.02*w*Math.abs(Math.sin(z*33))}
  // what it does of itself
  this.next-=dt;const where=p.going&&n==='stand'?'walk':n,W=REST[where];if(W&&!this.act&&this.next<0){const near=p.to?/^(shake|clap|flare|flick|turn)$/:/./,L=Object.keys(ACTS).filter(a=>ACTS[a][2].split(' ').includes(where)&&!this.last.includes(a)&&near.test(a)&&!(a==='turn'&&p.to));if(L.length){const a=L[R()*L.length|0],A=ACTS[a];this.last=[a,this.last[0]];this.act={n:a,A,t:0,T:A[0]*(.85+.4*R())/p.quick,k:.7+.5*R(),s:R()<.5?-1:1,w:1,at:n};this.next=this.act.T+W[0]+(W[1]-W[0])*R()}else this.next=1}
  const A=this.act;if(A){A.t+=dt;const on=A.A[2].split(' ').includes(where);if(!on)A.w*=Math.exp(-dt*9);const u=A.t/A.T;if(u>=1||A.w<.03)this.act=null;else for(const c in A.A[1]){const v=key(A.A[1][c],u)*A.k*A.w;x[c]=(x[c]||0)+(c==='jaw'&&A.n==='shut'?v/A.k:v)*(SIDED.has(c)?A.s:1)}}
  x.jaw=Math.max(0,x.jaw);if(n==='toppled')this.kicks=mix(1.15,.5,ss((p.k-.5)/.5));else if(/^die/.test(n))this.kicks=1-ss((p.k-.25)/.45);else if(n==='rise'||n==='sink')this.kicks=.4;else this.kicks=1}
}
void NEXT;
