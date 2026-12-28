// THE STOMP, a relic: he lifts his leg, stamps, and the ground sinks under him (design/approved/relic-stomp-skill.png). Here stands what is plain numbers: how the ground breaks, where every slab of it is at every moment, where a clod flies and comes down, whom the wave has reached. What it looks like is gpu/relic-stomp.js.
// The rules' ground stays flat all the time: whoever walks here walks on world.ground() as ever. What lies in the picture above or below that says Crater.lift(x,z), and bodies are only drawn that much higher or lower.
//  T counts from the moment his foot strikes:
//   -lift .. 0      the leg goes up (weapons.json: the event stands at that second)
//   0 .. hush       the plate under his foot cracks and gives a hand's breadth. Nothing else moves: the breath of silence
//   hush ..         the weight. The middle falls, ring after ring of slabs is thrown up and comes down again, the wave runs out to `reach` metres
//   settle          slabs sink into their beds, the last crumbs run
//   heal            one after the other they go home, under dust. At `whole` every slab lies exactly where it was cut out, and the ground of the place takes over again: there is no difference to see
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},s5=x=>{x=cl(x);return x*x*x*(x*(x*6-15)+10)},TAU=Math.PI*2;
export const STOMP={lift:.60/* `hits` of his clips stomp and thorn_stomp */,hush:.17,reach:14,speed:26,deep:1.12,run:27/* metres a second: how fast the breaking runs outwards */,heal:4.6,whole:9.7,fade:.4,MAP:1024,SPAN:14.4};
const dice=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=(i,s)=>{let h=Math.imul(i^0x9E3779B9,0x85EBCA6B)^Math.imul(s+17,0xC2B2AE35);h=Math.imul(h^h>>>13,0x27D4EB2F);return((h^h>>>15)>>>0)/2147483648-1};
const vn=(x,s)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return hash(i,s)*(1-u)+hash(i+1,s)*u};
// how far a crack strays to the side, metres: long bends, corners, crumbs
const stray=(x,s)=>.26*vn(x/1.15,s)+.085*vn(x/.38,s+101)+.035*vn(x/.14,s+202);
// where the front of the wave stands. It bursts out and drags to a halt
export const front=T=>{const s=T-STOMP.hush;return s<=0?0:STOMP.reach*1.06*(1-Math.exp(-s*2.9))};
// how hard the wave is at that distance from his foot: 1 beside it, a third at its end
export const force=d=>1-.66*ss(1.5,STOMP.reach,d);

export class Crater{
 constructor(seed=11){this.seed=seed;this.on=false;this.at={x:0,y:0,z:0};this.co=1;this.si=0;this.break();this.roll(1)}
 /* ---- how the ground breaks: once for a page, then only turned ---- */
 break(){const R=dice(this.seed),N=9,A=[],B=[],J=[];for(let i=0;i<N;i++)A.push((i+(R()-.5)*.55)*TAU/N);
  const ang=(i,r)=>{const j=(i%N+N)%N;return A[j]+(i>=N?TAU:0)+stray(r,j*7+1)/Math.max(r,.4)};
  for(let i=0;i<N;i++){B.push([.98+(R()-.5)*.22,2.02+(R()-.5)*.42,3.22+(R()-.5)*.5,4.55+(R()-.5)*.56,5.92+(R()-.5)*.80]);J.push([1,1,2,3,4].map((n,k)=>{const r=k?(B[i][k-1]+B[i][k])/2:.6,arc=r*(ang(i+1,r)-ang(i,r)),m=k?cl(Math.round(arc/(k<2?1.35:1.55)+(R()-.5)*.5),1,3):1;return Array.from({length:m-1},(_,q)=>(q+1+(R()-.5)*.36)/m)}))}
  const rho=(i,k,u)=>B[i][k]+.85*stray(u*B[i][k]*TAU/N+i*9,300+k*11),pt=(i,u,r)=>{const a=ang(i,r),b=ang(i+1,r),q=a+(b-a)*u;return[Math.cos(q)*r,Math.sin(q)*r]};
  const cells=this.cells=[],step=.085;for(let k=0;k<5;k++)for(let i=0;i<N;i++){const cuts=[0,...J[i][k],1];for(let j=0;j+1<cuts.length;j++){
   const side=(q,n)=>r=>{if(q===0||q===1)return q;const w=r*(ang(i+1,r)-ang(i,r));return q+stray(r,500+i*31+k*7+n)/w},ua=side(cuts[j],j),ub=side(cuts[j+1],j+1),P=[],ri=u=>k?rho(i,k-1,u):.02,ro=u=>rho(i,k,u);
   const arc=(f,u0,u1)=>{const n=Math.max(2,Math.ceil(Math.abs(u1-u0)*f(.5)*TAU/N/step));for(let q=0;q<n;q++){const u=u0+(u1-u0)*q/n;P.push(pt(i,u,f(u)))}},ray=(u,r0,r1)=>{const n=Math.max(2,Math.ceil(Math.abs(r1-r0)/step));for(let q=0;q<n;q++){const r=r0+(r1-r0)*q/n;P.push(pt(i,u(r),r))}};
   const a0=ua(ri(cuts[j])),b0=ub(ri(cuts[j+1])),a1=ua(ro(cuts[j])),b1=ub(ro(cuts[j+1]));if(k)arc(ri,a0,b0);ray(ub,ri(b0),ro(b1));arc(ro,b1,a1);ray(ua,ro(a1),ri(a0));
   let S=0,x=0,z=0;for(let q=0;q<P.length;q++){const p=P[q],e=P[(q+1)%P.length],c=p[0]*e[1]-e[0]*p[1];S+=c;x+=(p[0]+e[0])*c;z+=(p[1]+e[1])*c}x/=3*S;z/=3*S;if(S<0)P.reverse();const r=Math.hypot(x,z)||1;
   cells.push({id:cells.length,k,P,c:[x,z],r,e:[x/r,z/r],size:Math.sqrt(Math.abs(S)/2),deep:(k?.42:.34)+R()*(k>1?.34:.16)})}}
  /* which slab a spot belongs to, as a picture: the same edges, so that nothing is left between them */const M=STOMP.MAP,ids=this.ids=new Uint8Array(M*M).fill(255),q=M/STOMP.SPAN;for(const c of cells){const X=c.P.map(p=>[(p[0]+STOMP.SPAN/2)*q-.5,(p[1]+STOMP.SPAN/2)*q-.5]);let lo=1e9,hi=-1e9;for(const p of X){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1])}
   for(let y=Math.max(0,Math.ceil(lo));y<=Math.min(M-1,hi);y++){const h=[];for(let n=0;n<X.length;n++){const a=X[n],b=X[(n+1)%X.length];if(a[1]<=y!==b[1]<=y)h.push(a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]))}h.sort((a,b)=>a-b);for(let n=0;n+1<h.length;n+=2)for(let x=Math.max(0,Math.ceil(h[n]));x<=Math.min(M-1,h[n+1]);x++)ids[y*M+x]=c.id}}
  for(let pass=0;pass<2;pass++){const o=ids.slice();for(let y=5;y<M-5;y++)for(let x=5;x<M-5;x++){const i=y*M+x;if(o[i]!==255)continue;const f=d=>{let a=255,b=255;for(let n=1;n<5;n++){if(a===255)a=o[i-n*d];if(b===255)b=o[i+n*d]}return a!==255&&b!==255?a:255};const v=f(1);ids[i]=v!==255?v:f(M)}}
  /* the rim, all round: for the shadow maps, which know the hole as a circle with a few waves in it */const n=720,rim=this.rim=new Float32Array(n);for(let i=0;i<n;i++){const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a);let r=3;while(r<7.1&&this.cell(c*r,s*r)!==255)r+=.02;rim[i]=r}const F=this.waves=[0];for(const v of rim)F[0]+=v/n;for(let h=1;h<=4;h++){let a=0,b=0;rim.forEach((v,i)=>{const t=i/n*TAU*h;a+=v*Math.cos(t)*2/n;b+=v*Math.sin(t)*2/n});F.push(a,b)}
  this.now=new Float32Array(128*12);this.was=new Float32Array(128*12);this.pose=cells.map(()=>({y:0,open:0}))}
 cell(x,z){const M=STOMP.MAP,q=M/STOMP.SPAN,i=Math.floor((x+STOMP.SPAN/2)*q),j=Math.floor((z+STOMP.SPAN/2)*q);return i<0||j<0||i>=M||j>=M?255:this.ids[j*M+i]}
 /* ---- how each of them will lie, thrown anew for every blow ---- */
 roll(seed){const R=this.R=dice(seed*7919+13),n=()=>R()+R()-1,D=STOMP.deep;for(const c of this.cells){const k=c.k,big=k>2&&R()<.30,bed=-D*(1-ss(.5,5.3,c.r));
   c.y=bed+[0,.02,.05,.10,.17][k]+n()*[.03,.10,.15,.17,.12][k]+(big?.26:0);/* outer edge up: +. The middle is a bowl, farther out they stand against the blow */c.tilt=[.05,.13,.03,-.15,-.24][k]+n()*[.05,.14,.21,.21,.17][k]-(big?.27:0);c.lean=n()*[.05,.13,.17,.19,.20][k];c.yaw=n()*[.01,.05,.08,.10,.10][k];c.push=[0,.03,.07,.11,.17][k]+R()*.05*k;
   c.up=[0,.10,.30,.52,.50][k]*(.55+R()*.95);c.fly=k?2*Math.sqrt(2*c.up/9.81):.1;c.spin=n()*.24;c.t0=STOMP.hush+c.r/STOMP.run+R()*.03;c.home=STOMP.heal+.2+R()*1.1+(1-c.r/6.4)*.9;c.dur=Math.min(2.5+R()*.8,STOMP.whole-STOMP.fade-.05-c.home);c.w=20+R()*9;c.a=1}}
 // begins. at: where his foot strikes, in the world. firm(x,z,r): 0 where the ground has to hold (a post stands there), 1 where it may break
 // aim() is all of it that can be known while his leg is still up, strike() the blow itself
 aim(at,yaw=0,firm=null,seed=Math.random()*1e6|0){this.at={x:at.x,y:at.y,z:at.z};this.co=Math.cos(yaw);this.si=Math.sin(yaw);this.roll(seed);if(firm)for(const c of this.cells){const[x,z]=this.out(...c.c);c.a=firm(x,z,c.size*.55)}this.plan=null}
 strike(){this.T=0;this.on=true;this.set(0);this.was.set(this.now)}
 stop(){this.on=false;this.T=0}
 out(x,z){return[this.at.x+x*this.co-z*this.si,this.at.z+x*this.si+z*this.co]}
 back(x,z){x-=this.at.x;z-=this.at.z;return[x*this.co+z*this.si,-x*this.si+z*this.co]}
 /* ---- where a slab is at the moment T ---- */
 lie(c,T,o={}){const a=c.a,k=c.k;let y=0,t=0,l=0,yaw=0,p=0;
  if(T>0&&k<3){const d=ss(c.r*.012,c.r*.012+.045,T);y-=[.17,.055,.012][k]*d*a;t+=[.03,-.055,.022][k]*d;l+=(c.id%2?1:-1)*[.03,.03,.012][k]*d;p+=[0,.022,.03][k]*d}
  const s=T-c.t0;if(s>0){const f=Math.max(c.fly,.09),q=1-Math.exp(-s*(k?9:17)),u=cl(s/f),land=s>f?Math.exp(-(s-f)*8)*Math.cos((s-f)*c.w):0;
   y=y*(1-q)+(c.y*q*(k?1:1+.10*Math.exp(-s*9)*Math.sin(s*30))+c.up*4*u*(1-u)-(s>f?.05*Math.exp(-(s-f)*10)*Math.sin((s-f)*c.w)*(k?1:0):0))*a;const e=ss(0,1,u*.92+.08);t=(t*(1-q)+(c.tilt*e+c.spin*Math.sin(Math.PI*u)+(s>f?c.tilt*.22*land:0)));l=c.lean*e+c.spin*.6*Math.sin(TAU*u)*(1-u)+(s>f?c.lean*.2*land:0);yaw=c.yaw*e;p=Math.max(p*(1-q),c.push*e);
   /* the bed gives a little longer */const g=ss(.7,3.4,s);y-=.045*g*a*(k?1:0);t*=1-.10*g;l*=1-.10*g}
  const h=1-s5((T-c.home)/c.dur);o.y=y*h;o.t=t*a*h;o.l=l*a*h;o.yaw=yaw*a*h;o.p=p*a*h;o.open=cl((Math.abs(o.y)*3+Math.abs(o.t)*4+Math.abs(o.l)*4+o.p*6));return o}
 // its matrix, three rows of four, from the place it was cut out of (metres round his foot, height over the ground) into the world
 matrix(c,q,M,o){const [ex,ez]=c.e,wx=-ez*q.t+ex*q.l,wy=q.yaw,wz=ex*q.t+ez*q.l,A=Math.hypot(wx,wy,wz),C=this.co,S=this.si;let R=[1,0,0,0,1,0,0,0,1];if(A>1e-6){const x=wx/A,y=wy/A,z=wz/A,s=Math.sin(A),k=Math.cos(A),v=1-k;R=[k+x*x*v,x*y*v-z*s,x*z*v+y*s,y*x*v+z*s,k+y*y*v,y*z*v-x*s,z*x*v-y*s,z*y*v+x*s,k+z*z*v]}
  const cx=c.c[0],cz=c.c[1],tx=cx+ex*q.p-R[0]*cx-R[2]*cz,ty=q.y-R[3]*cx-R[5]*cz,tz=cz+ez*q.p-R[6]*cx-R[8]*cz;
  M[o]=C*R[0]-S*R[6];M[o+1]=C*R[1]-S*R[7];M[o+2]=C*R[2]-S*R[8];M[o+3]=this.at.x+C*tx-S*tz;M[o+4]=R[3];M[o+5]=R[4];M[o+6]=R[5];M[o+7]=this.at.y+ty;M[o+8]=S*R[0]+C*R[6];M[o+9]=S*R[1]+C*R[7];M[o+10]=S*R[2]+C*R[8];M[o+11]=this.at.z+S*tx+C*tz}
 set(T){this.T=T;for(const c of this.cells){this.lie(c,T,this.pose[c.id]);this.matrix(c,this.pose[c.id],this.now,c.id*12)}/* what never moves: the ground round about */const o=127*12,C=this.co,S=this.si,a=this.at;this.now.set([C,0,-S,a.x,0,1,0,a.y,S,0,C,a.z],o)}
 step(dt){this.was.set(this.now);this.set(this.T+dt);if(this.T>=STOMP.whole)this.stop()}
 /* ---- how much higher or lower than the rules' ground it is there ---- */
 lift(x,z,M=this.now){if(!this.on)return 0;const [u,v]=this.back(x,z),i=this.cell(u,v);if(i===255)return 0;return this.top(i,u,v,M)-this.at.y}
 top(i,u,v,M){const o=i*12,C=this.co,S=this.si,a=this.at,wx=a.x+u*C-v*S,wz=a.z+u*S+v*C;let p=u,q=v;for(let n=0;n<2;n++){const dx=wx-(M[o]*p+M[o+2]*q+M[o+3]),dz=wz-(M[o+8]*p+M[o+10]*q+M[o+11]);p+=dx*C+dz*S;q+=-dx*S+dz*C}return M[o+4]*p+M[o+6]*q+M[o+7]}
 // the same for a body as wide as r, without the steps
 rest(x,z,r=.2){if(!this.on)return 0;let s=this.lift(x,z)*2;for(let i=0;i<6;i++)s+=this.lift(x+Math.cos(i*1.047)*r,z+Math.sin(i*1.047)*r);return s/8}
 /* ---- clods ---- */
 // where they start, fly to and stay lying. One list of plain numbers, sixteen for each: place and moment of the start | way, size | when it strikes first, when it lies, the slab it lies on (127: none), its own number | where it lies, as seen from that slab, and when it goes under
 // Two thousand of them are too much for one picture: each call works out `some` more, until it says so (done)
 clods(big=300,small=1700,some=1e9){if(!this.plan){this.set(0);this.plan={n:0,done:false,F:new Float32Array((big+small)*16),E:null}}const q=this.plan,R=this.R,n=big+small,F=q.F,first=!q.E,E=q.E??=new Float32Array(128*12),o={},C=this.co,S=this.si,g=9.81;if(first){for(const c of this.cells){this.lie(c,2.6,o);this.matrix(c,o,E,c.id*12)}E.set(this.now.subarray(127*12,128*12),127*12)}
  const high=(x,z)=>{const[u,v]=this.back(x,z),i=this.cell(u,v);return i===255?[this.at.y,127]:[this.top(i,u,v,E),i]};
  const end=Math.min(n,q.n+some);for(let m=q.n;m<end;m++){const B=m<big,c=this.cells[Math.min(this.cells.length-1,R()**.85*this.cells.length|0)],P=c.P[R()*c.P.length|0],[x,z]=this.out(...P),r=Math.hypot(...P),a=Math.atan2(z-this.at.z,x-this.at.x)+(R()-.5)*1.1,foot=!B&&m%5===0,late=foot&&m%3>0/* sprays from under his foot: a little at once, most of it with the weight */,size=B?.03+.085*R()**2.6+(R()<.05?.05:0):.009+.026*R()**2,t0=(foot?(late?STOMP.hush:.01):STOMP.hush+r/STOMP.run)+R()*.07,out=(1.2+R()*5.2)*(1-.25*r/6)*(B?1-size*1.8:1),up=(2.2+R()*(B?5.4:6.4))*(B?1-size*1.5:1)*(1-.05*r)*(c.a*.8+.2)*(foot&&!late?.55:1);
   const X=foot?this.at.x+(R()-.5)*.5:x,Z=foot?this.at.z+(R()-.5)*.5:z,Y=this.at.y-(foot?.1:.05+R()*.2),vx=Math.cos(a)*out,vz=Math.sin(a)*out;let y,t1=.2,t=up/g;/* when it meets the ground on the way down */for(t=Math.max(up/g*.9,.05);t<3;t+=.012){y=Y+up*t-g*t*t/2;if(y<=high(X+vx*t,Z+vz*t)[0]+size*.45&&t>up/g)break}t1=t;const x1=X+vx*t1,z1=Z+vz*t1,y1=Y+up*t1-g*t1*t1/2,v1=(g*t1-up)*(B?.24:.30),hx=vx*.42,hz=vz*.42;for(t=.03;t<1;t+=.012){y=y1+v1*t-g*t*t/2;if(y<=high(x1+hx*t,z1+hz*t)[0]+size*.4&&t>v1/g)break}
   const x2=x1+hx*t,z2=z1+hz*t,[h,id]=high(x2,z2),M=id*12,dx=x2-E[M+3],dy=h+size*(.18+.3*R())-E[M+7],dz=z2-E[M+11];/* seen from the slab: the matrix is a turn, so its rows are its way back */
   F.set([X,Y,Z,t0,vx,up,vz,size,t1,t1+t,id,R(),E[M]*dx+E[M+4]*dy+E[M+8]*dz,E[M+1]*dx+E[M+5]*dy+E[M+9]*dz,E[M+2]*dx+E[M+6]*dy+E[M+10]*dz,STOMP.heal+.4+R()*2.6],m*16)}
  void C;void S;q.n=end;q.done=end>=n;return q}
}
// THE RULES. Whom the wave has reached is told so once: enemy.thrown({from,k}). from: {x,y,z}, where the foot struck; k: how hard, 1 beside it, .34 at fourteen metres. What he does then is his own affair (fight-foe.js); harm and stagger come as with every blow from weapons.json
export const reached=(ring,targets,find)=>{ring.told??=new Set();for(const t of targets){if(ring.told.has(t.id))continue;const d=Math.max(0,Math.hypot(t.x-ring.at.x,t.z-ring.at.z)-(t.r||0));if(d>ring.r)continue;ring.told.add(t.id);find(t,{from:{...ring.at},k:force(d)})}};
