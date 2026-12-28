// THE STOMP, a relic: he lifts his leg, stamps, and the ground sinks under him (design/approved/relic-stomp-skill.png). Here stands what is plain numbers: how the ground breaks, where every slab of it is at every moment, where a clod flies and comes down, whom the wave has reached. What it looks like is gpu/relic-stomp.js.
// The rules' ground stays flat all the time: whoever walks here walks on world.ground() as ever. What lies in the picture above or below that says Crater.lift(x,z), and bodies are only drawn that much higher or lower.
//  T counts from the moment his foot strikes:
//   -lift .. 0      the leg goes up (weapons.json: the event stands at that second)
//   0 .. hush       the plate under his foot cracks and gives a hand's breadth. Nothing else moves: the breath of silence
//   hush ..         the weight. The middle falls, ring after ring of slabs is flung up as high as a man and comes down again wherever it falls to, the wave runs out to `reach` metres
//   settle          slabs sink into their beds, the last crumbs run
//   heal            one after the other they go home, under dust. At `whole` every slab lies exactly where it was cut out, and the ground of the place takes over again: there is no difference to see
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},s5=x=>{x=cl(x);return x*x*x*(x*(x*6-15)+10)},TAU=Math.PI*2;
export const STOMP={lift:.60/* `hits` of his clips stomp and thorn_stomp */,hush:.17,reach:14,speed:26,deep:1.75,run:24/* metres a second: how fast the breaking runs outwards */,heal:6.1,whole:10.6,fade:.4,MAP:1280,SPAN:18};
const G=9.81,LEVEL=[-1,-.92,-.70,-.44,-.19,.03]/* how deep each ring comes to lie, in parts of STOMP.deep: steps, one over the other */;
const dice=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=(i,s)=>{let h=Math.imul(i^0x9E3779B9,0x85EBCA6B)^Math.imul(s+17,0xC2B2AE35);h=Math.imul(h^h>>>13,0x27D4EB2F);return((h^h>>>15)>>>0)/2147483648-1};
const vn=(x,s)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return hash(i,s)*(1-u)+hash(i+1,s)*u};
// how far a crack strays to the side, metres: long bends, corners, crumbs
const stray=(x,s)=>.26*vn(x/1.15,s)+.085*vn(x/.38,s+101)+.035*vn(x/.14,s+202);
// where the front of the wave stands. It bursts out and drags to a halt
export const front=T=>{const s=T-STOMP.hush;return s<=0?0:STOMP.reach*1.06*(1-Math.exp(-s*2.9))},when=r=>STOMP.hush-Math.log(Math.max(1-r/(STOMP.reach*1.06),.02))/2.9;
// how hard the wave is at that distance from his foot: 1 beside it, a third at its end
export const force=d=>1-.66*ss(1.5,STOMP.reach,d);

export class Crater{
 constructor(seed=11){this.seed=seed;this.on=false;this.at={x:0,y:0,z:0};this.co=1;this.si=0;this.break();this.roll(1)}
 /* ---- how the ground breaks: once for a page, then only turned ---- */
 break(){const R=dice(this.seed),N=9,A=[],B=[],J=[];for(let i=0;i<N;i++)A.push((i+(R()-.5)*.55)*TAU/N);
  const ang=(i,r)=>{const j=(i%N+N)%N;return A[j]+(i>=N?TAU:0)+stray(r,j*7+1)/Math.max(r,.4)};
  for(let i=0;i<N;i++){B.push([1.05,2.25,3.65,5.10,6.50,7.62].map((r,k)=>r+(R()-.5)*[.22,.42,.5,.56,.66,.8][k]));J.push([0,1,2,3,4,5].map(k=>{const r=k?(B[i][k-1]+B[i][k])/2:.6,arc=r*(ang(i+1,r)-ang(i,r)),m=k?cl(Math.round(arc/(k<3?1.55:1.75)+(R()-.5)*.5),1,3):1;return Array.from({length:m-1},(_,q)=>(q+1+(R()-.5)*.36)/m)}))}
  const rho=(i,k,u)=>B[i][k]+.85*stray(u*B[i][k]*TAU/N+i*9,300+k*11),pt=(i,u,r)=>{const a=ang(i,r),b=ang(i+1,r),q=a+(b-a)*u;return[Math.cos(q)*r,Math.sin(q)*r]};
  const cells=this.cells=[],step=.085;for(let k=0;k<6;k++)for(let i=0;i<N;i++){const cuts=[0,...J[i][k],1];for(let j=0;j+1<cuts.length;j++){
   const side=(q,n)=>r=>{if(q===0||q===1)return q;const w=r*(ang(i+1,r)-ang(i,r));return q+stray(r,500+i*31+k*7+n)/w},ua=side(cuts[j],j),ub=side(cuts[j+1],j+1),P=[],ri=u=>k?rho(i,k-1,u):.02,ro=u=>rho(i,k,u);
   const arc=(f,u0,u1)=>{const n=Math.max(2,Math.ceil(Math.abs(u1-u0)*f(.5)*TAU/N/step));for(let q=0;q<n;q++){const u=u0+(u1-u0)*q/n;P.push(pt(i,u,f(u)))}},ray=(u,r0,r1)=>{const n=Math.max(2,Math.ceil(Math.abs(r1-r0)/step));for(let q=0;q<n;q++){const r=r0+(r1-r0)*q/n;P.push(pt(i,u(r),r))}};
   const a0=ua(ri(cuts[j])),b0=ub(ri(cuts[j+1])),a1=ua(ro(cuts[j])),b1=ub(ro(cuts[j+1]));if(k)arc(ri,a0,b0);ray(ub,ri(b0),ro(b1));arc(ro,b1,a1);ray(ua,ro(a1),ri(a0));
   let S=0,x=0,z=0;for(let q=0;q<P.length;q++){const p=P[q],e=P[(q+1)%P.length],c=p[0]*e[1]-e[0]*p[1];S+=c;x+=(p[0]+e[0])*c;z+=(p[1]+e[1])*c}x/=3*S;z/=3*S;if(S<0)P.reverse();const r=Math.hypot(x,z)||1;
   cells.push({id:cells.length,k,P,c:[x,z],r,e:[x/r,z/r],size:Math.sqrt(Math.abs(S)/2),deep:(k?.74:.5)+R()*(k>1?.42:.2)})}}
  /* which slab a spot belongs to, as a picture: the same edges, so that nothing is left between them */const M=STOMP.MAP,ids=this.ids=new Uint8Array(M*M).fill(255),q=M/STOMP.SPAN;for(const c of cells){const X=c.P.map(p=>[(p[0]+STOMP.SPAN/2)*q-.5,(p[1]+STOMP.SPAN/2)*q-.5]);let lo=1e9,hi=-1e9;for(const p of X){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1])}
   for(let y=Math.max(0,Math.ceil(lo));y<=Math.min(M-1,hi);y++){const h=[];for(let n=0;n<X.length;n++){const a=X[n],b=X[(n+1)%X.length];if(a[1]<=y!==b[1]<=y)h.push(a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]))}h.sort((a,b)=>a-b);for(let n=0;n+1<h.length;n+=2)for(let x=Math.max(0,Math.ceil(h[n]));x<=Math.min(M-1,h[n+1]);x++)ids[y*M+x]=c.id}}
  for(let pass=0;pass<2;pass++){const o=ids.slice();for(let y=5;y<M-5;y++)for(let x=5;x<M-5;x++){const i=y*M+x;if(o[i]!==255)continue;const f=d=>{let a=255,b=255;for(let n=1;n<5;n++){if(a===255)a=o[i-n*d];if(b===255)b=o[i+n*d]}return a!==255&&b!==255?a:255};const v=f(1);ids[i]=v!==255?v:f(M)}}
  /* the rim, all round: for the shadow maps, which know the hole as a circle with a few waves in it */const n=720,rim=this.rim=new Float32Array(n);for(let i=0;i<n;i++){const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a);let r=5;while(r<STOMP.SPAN/2-.15&&this.cell(c*r,s*r)!==255)r+=.02;rim[i]=r}const F=this.waves=[0];for(const v of rim)F[0]+=v/n;for(let h=1;h<=4;h++){let a=0,b=0;rim.forEach((v,i)=>{const t=i/n*TAU*h;a+=v*Math.cos(t)*2/n;b+=v*Math.sin(t)*2/n});F.push(a,b)}
  for(const m of ['now','was','seat'])this[m]=new Float32Array(128*12);this.pose=cells.map(()=>({y:0,open:0}))}
 cell(x,z){const M=STOMP.MAP,q=M/STOMP.SPAN,i=Math.floor((x+STOMP.SPAN/2)*q),j=Math.floor((z+STOMP.SPAN/2)*q);return i<0||j<0||i>=M||j>=M?255:this.ids[j*M+i]}
 /* ---- how each of them will lie, thrown anew for every blow ---- */
 roll(seed){const R=this.R=dice(seed*7919+13),n=()=>R()+R()-1,D=STOMP.deep;for(const c of this.cells){const k=c.k,big=k>1&&R()<.28,lip=k===5&&!big&&R()<.42;
   c.y=D*LEVEL[k]+n()*[.03,.09,.13,.16,.16,.12][k]+(big?.20:0);/* outer edge up: +. The innermost make a bowl, farther out they stand with their inner edge up, against the blow, and round the rim some are heaved over outwards like a furrow */c.tilt=lip?.20+R()*.24:[.03,.09,-.07,-.17,-.24,-.26][k]+n()*[.04,.11,.15,.17,.18,.16][k]-(big?.26:0);c.lean=n()*[.04,.12,.16,.18,.19,.20][k];c.yaw=n()*[.01,.05,.08,.10,.10,.10][k];c.push=[0,.03,.07,.11,.15,.17][k]+R()*.05*k;
   c.up=[0,.10,.42,.95,1.25,1.05][k]*(.45+R()*1.1);c.spin=n()*.52;c.t0=STOMP.hush+c.r/STOMP.run+R()*.035;c.home=STOMP.heal+.2+R()*1.1+(1-c.r/8)*.9;c.dur=Math.min(2.4+R()*.8,STOMP.whole-STOMP.fade-.05-c.home);c.w=20+R()*9;c.a=1;this.fling(c)}}
 // thrown up by c.up metres and falling to where it will lie, as anything heavy does
 fling(c){c.Y=c.y*c.a;c.v=Math.sqrt(2*G*c.up*c.a);c.fly=c.k<2?.1:(c.v+Math.sqrt(Math.max(c.v*c.v-2*G*c.Y,1e-4)))/G}
 // what a heavy body lies on (or who must not be hidden behind it) does not fly: k(x,z,r) says how much of the throw is left
 hold(k,lain){for(const c of this.cells){const[x,z]=this.out(...c.c),q=k(x,z,c.size*.6);if(q<1){c.up*=q;c.spin*=.3+.7*q;if(lain){c.tilt*=.45;c.lean*=.45}this.fling(c)}}}
 // begins. at: where his foot strikes, in the world. firm(x,z,r): 0 where the ground has to hold (a post stands there), 1 where it may break
 // aim() is all of it that can be known while his leg is still up, strike() the blow itself
 aim(at,yaw=0,firm=null,seed=Math.random()*1e6|0){this.at={x:at.x,y:at.y,z:at.z};this.co=Math.cos(yaw);this.si=Math.sin(yaw);this.roll(seed);if(firm)for(const c of this.cells){const[x,z]=this.out(...c.c);c.a=firm(x,z,c.size*.55);this.fling(c)}this.plan=null}
 strike(){this.T=0;this.on=true;this.set(0);this.was.set(this.now)}
 stop(){this.on=false;this.T=0}
 out(x,z){return[this.at.x+x*this.co-z*this.si,this.at.z+x*this.si+z*this.co]}
 back(x,z){x-=this.at.x;z-=this.at.z;return[x*this.co+z*this.si,-x*this.si+z*this.co]}
 /* ---- where a slab is at the moment T ---- */
 // y,t,l,yaw,p: as it is seen. s,ts,ls: without its flight, the ground one can stand on
 lie(c,T,o={}){const a=c.a,k=c.k;let y=0,t=0,l=0,yaw=0,p=0,sy=0,st=0,sl=0;
  if(T>0&&k<3){const d=ss(c.r*.012,c.r*.012+.045,T);y-=[.17,.055,.012][k]*d*a;t+=[.03,-.055,.022][k]*d;l+=(c.id%2?1:-1)*[.03,.03,.012][k]*d;p+=[0,.022,.03][k]*d;sy=y;st=t;sl=l}
  const s=T-c.t0;if(s>0){const f=c.fly,u=cl(s/f),q=1-Math.exp(-s*(k?13:10)),x=s-f,land=x>0?Math.exp(-x*8)*Math.cos(x*c.w):0,thud=x>0&&k?(.03+.012*c.v)*Math.exp(-x*9)*Math.sin(x*c.w):0,e=ss(0,1,u*.94+.06),r=1-q,E=k<2?q:ss(0,.45,s);
   y=k<2?y*r+c.Y*(q+(k?0:.08*Math.exp(-s*9)*Math.sin(s*30))):s<f?y*r+c.v*s-G*s*s/2:c.Y-thud*a;t=t*r+c.tilt*e+c.spin*Math.sin(Math.PI*u)+c.tilt*.22*land;l=l*r+c.lean*e+c.spin*.6*Math.sin(TAU*u)*(1-u)+c.lean*.2*land;yaw=c.yaw*e;p=Math.max(p*r,c.push*e);sy=sy*(1-E)+c.Y*E;st=st*(1-E)+c.tilt*E;sl=sl*(1-E)+c.lean*E;
   /* the bed gives a little longer */const g=ss(.9,3.6,s),w=1-.10*g;y-=.045*g*a*(k?1:0);sy-=.045*g*a*(k?1:0);t*=w;l*=w;st*=w;sl*=w}
  const h=1-s5((T-c.home)/c.dur),b=a*h;o.y=y*h;o.t=t*b;o.l=l*b;o.yaw=yaw*b;o.p=p*b;o.s=sy*h;o.ts=st*b;o.ls=sl*b;o.open=cl(Math.abs(o.y)*3+Math.abs(o.t)*4+Math.abs(o.l)*4+o.p*6);return o}
 // its matrix, three rows of four, from the place it was cut out of (metres round his foot, height over the ground) into the world
 matrix(c,q,M,o,seat){const [ex,ez]=c.e,qt=seat?q.ts:q.t,ql=seat?q.ls:q.l,qy=seat?q.s:q.y,wx=-ez*qt+ex*ql,wy=q.yaw,wz=ex*qt+ez*ql,A=Math.hypot(wx,wy,wz),C=this.co,S=this.si;let R=[1,0,0,0,1,0,0,0,1];if(A>1e-6){const x=wx/A,y=wy/A,z=wz/A,s=Math.sin(A),k=Math.cos(A),v=1-k;R=[k+x*x*v,x*y*v-z*s,x*z*v+y*s,y*x*v+z*s,k+y*y*v,y*z*v-x*s,z*x*v-y*s,z*y*v+x*s,k+z*z*v]}
  const cx=c.c[0],cz=c.c[1],tx=cx+ex*q.p-R[0]*cx-R[2]*cz,ty=qy-R[3]*cx-R[5]*cz,tz=cz+ez*q.p-R[6]*cx-R[8]*cz;
  M[o]=C*R[0]-S*R[6];M[o+1]=C*R[1]-S*R[7];M[o+2]=C*R[2]-S*R[8];M[o+3]=this.at.x+C*tx-S*tz;M[o+4]=R[3];M[o+5]=R[4];M[o+6]=R[5];M[o+7]=this.at.y+ty;M[o+8]=S*R[0]+C*R[6];M[o+9]=S*R[1]+C*R[7];M[o+10]=S*R[2]+C*R[8];M[o+11]=this.at.z+S*tx+C*tz}
 set(T){this.T=T;for(const c of this.cells){this.lie(c,T,this.pose[c.id]);this.matrix(c,this.pose[c.id],this.now,c.id*12);this.matrix(c,this.pose[c.id],this.seat,c.id*12,true)}/* what never moves: the ground round about */const o=127*12,C=this.co,S=this.si,a=this.at;for(const M of [this.now,this.seat])M.set([C,0,-S,a.x,0,1,0,a.y,S,0,C,a.z],o)}
 step(dt){this.was.set(this.now);this.set(this.T+dt);if(this.T>=STOMP.whole)this.stop()}
 /* ---- how much higher or lower than the rules' ground it is there: a slab that flies does so without whoever stood on it ---- */
 lift(x,z,M=this.seat){if(!this.on)return 0;const [u,v]=this.back(x,z),i=this.cell(u,v);if(i===255)return 0;return this.top(i,u,v,M)-this.at.y}
 top(i,u,v,M){const o=i*12,C=this.co,S=this.si,a=this.at,wx=a.x+u*C-v*S,wz=a.z+u*S+v*C;let p=u,q=v;for(let n=0;n<2;n++){const dx=wx-(M[o]*p+M[o+2]*q+M[o+3]),dz=wz-(M[o+8]*p+M[o+10]*q+M[o+11]);p+=dx*C+dz*S;q+=-dx*S+dz*C}return M[o+4]*p+M[o+6]*q+M[o+7]}
 // the same for a body as wide as r, without the steps
 rest(x,z,r=.2){if(!this.on)return 0;let s=this.lift(x,z)*2;for(let i=0;i<6;i++)s+=this.lift(x+Math.cos(i*1.047)*r,z+Math.sin(i*1.047)*r);return s/8}
 // and for somebody so long that she lies over many slabs at once: the shape of the hole alone, without its steps
 bowl(x,z){if(!this.on)return 0;const r=Math.hypot(x-this.at.x,z-this.at.z),D=STOMP.deep,T=this.T;if(r>8.3||T<=STOMP.hush)return 0;const X=[.6,1.65,2.95,4.4,5.8,7.05,8.3];let i=0;while(i<6&&r>X[i])i++;const v=i>=6?0:LEVEL[i],u=i?LEVEL[i-1]:v,y=i?u+(v-u)*(r-X[i-1])/(X[i]-X[i-1]):v,t=STOMP.hush+r/STOMP.run;return(y*D+.05*(1-ss(7,8.3,r)))*ss(t,t+.42,T)*(1-s5((T-STOMP.heal-.75-(1-r/8)*.9)/2.6))}
 /* ---- clods ---- */
 // where they start, fly to and stay lying. One list of plain numbers, sixteen for each: place and moment of the start | way, size | when it strikes first, when it lies, the slab it lies on (127: none), its own number | where it lies, as seen from that slab, and when it goes under
 // Two thousand of them are too much for one picture: each call works out `some` more, until it says so (done)
 clods(big=360,small=2200,some=1e9){if(!this.plan){this.set(0);this.plan={n:0,done:false,F:new Float32Array((big+small)*16),E:null,fell:[]}}const q=this.plan,R=this.R,n=big+small,F=q.F,first=!q.E,E=q.E??=new Float32Array(128*12),o={},C=this.co,S=this.si,g=G;if(first){for(const c of this.cells){this.lie(c,3.4,o);this.matrix(c,o,E,c.id*12)}E.set(this.now.subarray(127*12,128*12),127*12)}
  const high=(x,z)=>{const[u,v]=this.back(x,z),i=this.cell(u,v);const h=this.land?.(x,z)??0/* the rules' ground is not quite level everywhere */;return i===255?[this.at.y+h,127]:[this.top(i,u,v,E)+h,i]};
  const end=Math.min(n,q.n+some),see=this.see;for(let m=q.n;m<end;m++){const B=m<big,H=m<64/* as big as a head and bigger: these are what one remembers */,c=this.cells[Math.min(this.cells.length-1,R()**(H?.7:.85)*this.cells.length|0)],P=c.P[R()*c.P.length|0],[x,z]=this.out(...P),r=Math.hypot(...P);let a=Math.atan2(z-this.at.z,x-this.at.x)+(R()-.5)*1.1;const foot=!B&&m%5===0,late=foot&&m%3>0/* sprays from under his foot: a little at once, most of it with the weight */,size=H?.13+.20*R()**1.7:B?.035+.085*R()**2.2:.010+.027*R()**2,t0=(foot?(late?STOMP.hush:.01):STOMP.hush+r/STOMP.run)+R()*.07;let out=H?1.2+R()*3.6:(1.2+R()*5.2)*(1-.18*r/8)*(B?1-size*1.8:1),up=H?4.6+R()*4.4-size*3:(2.4+R()*(B?5.8:6.2))*(B?1-size*1.5:1)*(1-.03*r)*(c.a*.8+.2)*(foot&&!late?.55:1);if(!foot)up*=c.a*.7+.3;
   /* what is big does not fly between him and the eye */if(B&&see){const w=see(x+Math.cos(a)*out*.5,z+Math.sin(a)*out*.5);if(w<1&&!H){out*=.6+.4*w;up*=.35+.65*w}if(H)for(let n=0;n<8;n++){let bad=false;for(let t=.1;t<2*up/g+.3&&!bad;t+=.08)bad=this.hides(x+Math.cos(a)*out*t,this.at.y+up*t-g*t*t/2,z+Math.sin(a)*out*t,1.0+size);if(!bad)break;a+=.8;out=1.2+R()*3.6;if(n>3)up*=.7}}
   const X=foot?this.at.x+(R()-.5)*.5:x,Z=foot?this.at.z+(R()-.5)*.5:z,Y=this.at.y-(foot?.1:.05+R()*.2),vx=Math.cos(a)*out,vz=Math.sin(a)*out;let y,t1=.2,t=up/g;/* when it meets the ground on the way down */const under=(t,Y,v,X,Z,vx,vz,e)=>Y+v*t-g*t*t/2<=high(X+vx*t,Z+vz*t)[0]+size*e;for(t=Math.max(up/g*1.02,.05);t<3.4&&!under(t,Y,up,X,Z,vx,vz,.45);)t+=.04;t=Math.max(t-.032,up/g);while(t<3.4&&!under(t,Y,up,X,Z,vx,vz,.45))t+=.008;t1=t;const x1=X+vx*t1,z1=Z+vz*t1,y1=Y+up*t1-g*t1*t1/2,v1=(g*t1-up)*(H?.12:B?.24:.30),roll=H?.26:.42,hx=vx*roll,hz=vz*roll;for(t=Math.max(.03,v1/g);t<1;t+=.012){y=y1+v1*t-g*t*t/2;if(y<=high(x1+hx*t,z1+hz*t)[0]+size*.4)break}if(m<130)q.fell.push([t0+t1,x1,y1,z1,size]);
   const x2=x1+hx*t,z2=z1+hz*t,[h,id]=high(x2,z2),M=id*12,dx=x2-E[M+3],dy=h+size*(.18+.3*R())-E[M+7],dz=z2-E[M+11];/* seen from the slab: the matrix is a turn, so its rows are its way back */
   F.set([X,Y,Z,t0,vx,up,vz,size,t1,t1+t,id,R(),E[M]*dx+E[M+4]*dy+E[M+8]*dz,E[M+1]*dx+E[M+5]*dy+E[M+9]*dz,E[M+2]*dx+E[M+6]*dy+E[M+10]*dz,STOMP.heal+.4+R()*2.6],m*16)}
  void C;void S;q.n=end;q.done=end>=n;return q}
 /* ---- the curtain ---- */
 // Soil that goes up where the front runs, finger by finger; the lumps in it are worked out on the card (gpu/wgsl/stomp-crumb.wgsl). Sixteen numbers each: where its foot is, and when it starts | how high it goes (about a quarter of this in metres), how fast outwards, how wide, 1 | which way is outwards, -, - | -, its own number, what it is (0 soil, 1 frost, 2 ash, 3 a puff from something that comes down), how high its foot stands over where the ground was
 // see(x,z): 1, or less where it would hide him. ground(x,z): the rules' ground
 sprays(ground,see){const R=this.R,L=[],a=this.at,add=(x,z,t0,rise,out,wide,life,ex,ez,lean,torn,kind,up=0)=>L.push([x,(ground?.(x,z)??a.y)+up,z,t0,rise,out,wide,life,ex,ez,lean,0,torn,R(),kind,up]);
  /* under his foot */for(let i=0;i<20;i++){const q=(i+R()*.6)/20*TAU*(i<8?2.5:1.667),ex=Math.cos(q),ez=Math.sin(q),late=i>7,r=.35+R()*.35,s=see?.(a.x+ex*1.4,a.z+ez*1.4)??1;if(s<.6&&late)continue;add(a.x+ex*r,a.z+ez*r,late?STOMP.hush+R()*.03:R()*.03,(late?9+R()*8:2.2+R()*2)*(.15+.85*s),late?6.5+R()*3:1.6+R(),late?1.2+R()*.7:.7+R()*.4,1,ex,ez,0,0,0,late?-.25:0)}
  /* what goes up between it and the edge falls back soon, so that one sees the hole */for(const r0 of [1.5,2.7,4.0]){const n=Math.round(TAU*r0/1.5),p=R();for(let i=0;i<n;i++){const q=(i+p+(R()-.5)*.6)/n*TAU,ex=Math.cos(q),ez=Math.sin(q),r=r0+(R()-.5)*.9,x=a.x+ex*r,z=a.z+ez*r,s=see?.(x,z)??1;add(x,z,when(r)+R()*.05,(3+R()*5)*(.2+.8*s),3+R()*3,1.1+R()*.8,1,ex,ez,0,0,0,-.2)}}
  /* THE CURTAIN: as when something heavy falls into water. All round the edge of the hole the ground stands up in a crown of tongues, tall ones and low ones, leans outwards and runs away from him, comes down again ten, twelve metres off. No tongue like its neighbour */const L1=[0,1,2,3,4].map(()=>R()*9),lump=q=>.5+.5*(.55*Math.sin(q*3+L1[0]+Math.sin(q*2+L1[1]))+.45*Math.sin(q*7+L1[2]+1.3*Math.sin(q*3+L1[3])));for(const [r0,h,n] of [[5.0,.80,46],[6.1,1,64],[7.1,.92,70]]){const p=R();for(let i=0;i<n;i++){const q=(i+p+(R()-.5)*.8)/n*TAU,ex=Math.cos(q),ez=Math.sin(q),r=r0+(R()-.5)*.8,x=a.x+ex*r,z=a.z+ez*r,s=see?.(x+ex*2,z+ez*2)??1,b=lump(q)*.65+R()*.35;if(s<.97&&i%2)continue;
   add(x,z,when(r)+R()*.05,(s<.97?5.6+15.5*b*b:7.2+20*b*b)*(.9+R()*.25)*h*(.12+.88*s),6.2+R()*3.4+b*1.6,(.55+R()*.75+.35*b),1,ex,ez,0,0,0,-.1)}}
  /* and before it runs what the wave itself throws up on its way, low, and lower the farther */for(const [r0,n] of [[8.3,60],[9.7,58],[11.1,52],[12.5,44]]){const p=R();for(let i=0;i<n;i++){const q=(i+p+(R()-.5)*.8)/n*TAU,ex=Math.cos(q),ez=Math.sin(q),r=r0+(R()-.5)*1.1,x=a.x+ex*r,z=a.z+ez*r,s=see?.(x,z)??1;if(R()<.12)continue;add(x,z,when(r)+R()*.05,(1.5+5.5*(1-ss(7,14,r))+R()*2.2)*(.6+.6*lump(q+.4))*(.3+.7*s),3.4+R()*3,.8+R()*.9,1,ex,ez,0,0,0)}}
  /* a slab that comes down throws up what lies at its edge, and so does a clod as big as a head */for(const c of this.cells){if(c.up<.3)continue;const[x,z]=this.out(...c.c);for(let i=0;i<(c.up>.8?3:2);i++){const q=R()*TAU,ex=Math.cos(q),ez=Math.sin(q),s=see?.(x+ex*c.size*.7,z+ez*c.size*.7)??1;add(x+ex*c.size*.62,z+ez*c.size*.62,c.t0+c.fly-.01,(1.+.55*c.v*(.5+R()*.5))*(.3+.7*s),1.2+R()*1.6,1.1+R()*.9,1,ex,ez,0,0,3,Math.min(c.Y,0)*.8)}}
  for(const[t,x,y,z,size]of this.plan?.fell||[]){if(size<.1)continue;const q=R()*TAU;add(x,z,t-.01,1.2+size*6,.6,.5+size*2,1,Math.cos(q),Math.sin(q),0,0,3,y-(ground?.(x,z)??a.y)-size*.4)}
  return L}
}
// THE RULES. Whom the wave has reached is told so once: enemy.thrown({from,k}). from: {x,y,z}, where the foot struck; k: how hard, 1 beside it, .34 at fourteen metres. What he does then is his own affair (fight-foe.js); harm and stagger come as with every blow from weapons.json
export const reached=(ring,targets,find)=>{ring.told??=new Set();for(const t of targets){if(ring.told.has(t.id))continue;const d=Math.max(0,Math.hypot(t.x-ring.at.x,t.z-ring.at.z)-(t.r||0));if(d>ring.r)continue;ring.told.add(t.id);find(t,{from:{...ring.at},k:force(d)})}};
