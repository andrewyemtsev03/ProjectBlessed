// How the two-headed serpent lies and bends: her way over the ground, the two necks that rise from it, and the row of cross-sections her skin hangs on. Plain numbers, no three.js, no rules.
// s runs along her from the ice snout (0) to the fire snout (LONG). End 0 is ice, end 1 is fire; "outward" is away from her middle.
/* THE WAY. Her belly lies on a line of points STEP apart, drawn on the ground by whichever end leads. She slides along it like a real snake: the line stays, she moves through it, so nothing ever slips sideways
   by itself. bend() swings a part of her across the ground (a sweep of the body), always by turning the pieces, never by moving points: her length cannot change.
   THE NECKS. 7.5 m each, sixteen joints, each with a direction of its own (yaw round the world's up, pitch over the level) on a spring. A place is only ever summed up from directions: a neck cannot stretch,
   and between two joints it turns by no more than KINK. */
const TAU=Math.PI*2,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,wrap=a=>a-TAU*Math.round(a/TAU);
export {cl,ss,mix,wrap,TAU};
export const HEAD=[3.08,2.92],NECK=7.5,BELLY=26,LONG=HEAD[0]+NECK+BELLY+NECK+HEAD[1],GIRTH=1.0,STEP=.25,JOINTS=15,LINK=NECK/JOINTS,ROWS=256;
/* where on her: the seats of the skulls, and where the necks leave the ground */
export const SEAT=[HEAD[0],LONG-HEAD[1]],ROOT=[HEAD[0]+NECK,LONG-HEAD[1]-NECK];
/* SIT: how high her middle lies over the ground, of her own thickness: the weight presses her flat below (wgsl/serpent.wgsl) */
export const SIT=.80;
const SOFT=13,KINK=.36,OUT=Math.ceil((NECK+HEAD[0])/STEP)+4;
// how thick she is at s: her neck is a little slimmer than her middle
export const girth=s=>{const d=Math.min(s-SEAT[0],SEAT[1]-s);return GIRTH*mix(.87,1.08,ss(3,13,d))};
// a spring that never swings past: x, its speed, where to, how quick
const spring=(a,v,i,to,w,dt)=>{const x=a[i]-to,e=Math.exp(-w*dt),q=(v[i]+w*x)*dt;v[i]=(v[i]-w*q)*e;a[i]=to+(x+q)*e};
// one that does: heavy things that overshoot. z: how soon it is still, 1 as above
const swing=(a,v,i,to,w,z,dt)=>{let n=Math.max(1,Math.ceil(dt*w*3)),h=dt/n;while(n--){v[i]+=(w*w*(to-a[i])-2*z*w*v[i])*h;a[i]+=v[i]*h}};
export {spring,swing};

export class Way{
 constructor(){this.P=[];this.u=0;this.th=[0,0];this.k=[0,0];this.age=0;this.laid=0;this.lead=0}
 // lie along these points [x,z], the ice snout first. They have to be as long as she is
 lie(L){const S=[0];for(let i=1;i<L.length;i++)S.push(S[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));this.P=[];const n=Math.floor(LONG/STEP)+7;let j=0;for(let i=0;i<n;i++){const s=(i-3)*STEP;while(j<S.length-2&&S[j+1]<s)j++;const t=(s-S[j])/(S[j+1]-S[j]);this.P.push({x:mix(L[j][0],L[j+1][0],t),z:mix(L[j][1],L[j+1][1],t),t:0,l:0,y:0})}this.u=3+ROOT[0]/STEP;this.age=1;this.lead=0;this.led=false;this.k=[0,0];for(const e of[0,1])this.th[e]=this.out(e);return this}
 // where the neck of an end leaves the ground, counted in points
 root(e){return e?this.u+BELLY/STEP:this.u}
 at(u,o={}){const P=this.P,i=cl(Math.floor(u),1,P.length-3),t=cl(u-i,-1,2),a=P[i-1],b=P[i],c=P[i+1],d=P[i+2],q=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);o.x=q('x');o.z=q('z');o.l=mix(b.l,c.l,cl(t));return o}
 // which way she points there, from ice to fire
 yaw(u){const a=this.at(u-.6,A),x=a.x,z=a.z,b=this.at(u+.6,B);return Math.atan2(b.x-x,b.z-z)}
 // which way is outward at the root of an end
 out(e,u=this.root(e)){return this.yaw(u)+(e?0:Math.PI)}
 // an end takes the lead: what lies before it from earlier is forgotten, it finds its own way
 take(e){if(this.lead===e&&this.led)return;this.led=true;this.lead=e;const P=this.P;if(e)P.length=Math.min(P.length,Math.ceil(this.root(1))+3);else{const n=Math.max(0,Math.floor(this.u)-2);P.splice(0,n);this.u-=n}
  const n=P.length,a=e?P[n-2]:P[1],b=e?P[n-1]:P[0];this.th[e]=Math.atan2(b.x-a.x,b.z-a.z);this.k[e]=0}
 /* slides on by d metres with end e before. steer(x, z, yaw, e) says how sharply to turn there: radians for a metre, plus is to the left of the way she goes */
 slide(e,d,steer,ahead=0){if(d<=0)return;this.take(e);this.gone=(this.gone||0)+(e?d:-d);const P=this.P;let left=d/STEP;while(left>0){const step=Math.min(left,1);left-=step;this.u+=e?step:-step;
  while(e?this.root(1)+ahead>P.length-3:this.u-ahead<2){const b=e?P[P.length-1]:P[0],k=steer?steer(b.x,b.z,this.th[e],e):0;/* no way is ever bent all at once */this.k[e]+=cl(k-this.k[e],-.045,.045);this.th[e]+=this.k[e]*STEP;const p={x:b.x+Math.sin(this.th[e])*STEP,z:b.z+Math.cos(this.th[e])*STEP,t:++this.age,l:b.l,y:b.y};this.laid+=STEP;if(e)P.push(p);else{P.unshift(p);this.u++}}
  if(e){const n=Math.floor(this.u)-OUT;if(n>0){P.splice(0,n);this.u-=n}}else{const n=Math.ceil(this.root(1))+OUT;if(P.length>n)P.length=n}}}
 /* she lies along other points now, between a place `from` metres inward of the root of end e and that root: at(m, o) gives the place m metres on from there. What lay before her is forgotten */
 commit(e,from,at){const P=this.P,g=e?1:-1,i0=this.root(e)-g*from/STEP,o={},end=this.root(e)+g*3;let i=g>0?Math.ceil(i0+.01):Math.floor(i0-.01);for(;g>0?i<=end:i>=end;i+=g){const m=(i-i0)*g*STEP,p=P[i];if(!p)break;if(m<=from){at(m,o);p.x=o.x;p.z=o.z}else{const a=P[i-g],b=P[i-2*g];p.x=2*a.x-b.x;p.z=2*a.z-b.z}}if(e)P.length=Math.min(P.length,Math.ceil(end)+1);else{const n=Math.max(0,Math.floor(end));P.splice(0,n);this.u-=n}if(this.lead===e)this.led=false}
 /* a blow leaves her end in loops: they open again little by little, from her middle outward. from: metres inward of the root of end e, most: how sharply she may lie bent there, radians a metre, k: how much of what is too much goes now */
 ease(e,from,most,k){const P=this.P,g=e?1:-1,n=P.length,i0=Math.round(cl(this.root(e)-g*from/STEP,2,n-3)),end=e?n:-1,hd=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),m=most*STEP;let far=false;for(let i=i0+g;i!==end&&i+g!==end&&!far;i+=g)far=Math.abs(wrap(hd(P[i],P[i+g])-hd(P[i-g],P[i])))>m*1.05;if(!far||k<=0)return false;let was=hd(P[i0-g],P[i0]),a=was,q=P[i0],ox=q.x,oz=q.z;for(let i=i0+g;i!==end;i+=g){const p=P[i],h=Math.atan2(p.x-ox,p.z-oz),d=wrap(h-was),D=cl(d,-m,m);was=h;ox=p.x;oz=p.z;a+=d+(D-d)*k;p.x=q.x+Math.sin(a)*STEP;p.z=q.z+Math.cos(a)*STEP;q=p}this.th[e]=a;return true}
 // is there way drawn (or left behind) under the neck of an end, so far out?
 paved(e,m){const u=this.root(e)+(e?1:-1)*m/STEP;return u>=1.5&&u<=this.P.length-3.5}
 /* swings what lies outward of a place across the ground. from: metres inward of the root of end e; turn(m): how far to turn just now at m metres outward of that place, radians */
 bend(e,from,turn){const P=this.P,g=e?1:-1,i0=Math.round(cl(this.root(e)-g*from/STEP,2,P.length-3)),end=e?P.length:-1;let sum=0,a=P[i0],ax=a.x,az=a.z;for(let i=i0+g,m=0;i!==end;i+=g,m+=STEP){const b=P[i],dx=b.x-ax,dz=b.z-az;ax=b.x;az=b.z;sum+=turn(m);const c=Math.cos(sum),s=Math.sin(sum),p=P[i-g];b.x=p.x+dx*c+dz*s;b.z=p.z-dx*s+dz*c}this.th[e]+=sum;return sum}
 // how she is bent on the whole, radians a metre, and: takes on another bend, a share k of it just now. want(m): radians a metre, m metres from her middle
 mean(){const P=this.P,a=Math.floor(this.u),b=Math.floor(this.root(1));let s=0,l=null;for(let i=a;i<b;i++){const h=Math.atan2(P[i+1].x-P[i].x,P[i+1].z-P[i].z);if(l!==null)s+=wrap(h-l);l=h}return s/BELLY}
 curl(want,k){const P=this.P,n=P.length,c=Math.round(cl(this.u+BELLY/STEP/2,1,n-2)),h=[];for(let i=0;i<n-1;i++)h.push(Math.atan2(P[i+1].x-P[i].x,P[i+1].z-P[i].z));let a=h[c];for(let i=c+1;i<n-1;i++){const d=wrap(h[i]-h[i-1]);a+=mix(d,want((i-c)*STEP)*STEP,k);h[i-1]=i-1===c?h[c]:h[i-1];P[i]._a=a}a=h[c];for(let i=c-1;i>=0;i--){const d=wrap(h[i+1]-h[i]);a-=mix(d,want((i-c)*STEP)*STEP,k);P[i]._a=a}P[c]._a=h[c];for(let i=c+1;i<n;i++){const q=P[i-1],b=q._a??h[c];P[i].x=q.x+Math.sin(b)*STEP;P[i].z=q.z+Math.cos(b)*STEP}for(let i=c-1;i>=0;i--){const q=P[i+1],b=P[i]._a;P[i].x=q.x-Math.sin(b)*STEP;P[i].z=q.z-Math.cos(b)*STEP}
  // her ends look another way now, and go on from there
  for(const e of[0,1]){const a=e?P[n-2]:P[1],b=e?P[n-1]:P[0];this.th[e]=Math.atan2(b.x-a.x,b.z-a.z);this.k[e]=0}}
 // where she lies on herself, what came later is on top. Lifts and sinks in its own time
 pile(dt,wide=GIRTH*1.86){const P=this.P,n=P.length,w2=wide*wide,far=Math.ceil(3.2/STEP),T=this.T??=[];for(let i=0;i<n;i++)T[i]=0;
  for(let i=0;i<n;i+=2)for(let j=i+far;j<n;j+=2){const dx=P[i].x-P[j].x,dz=P[i].z-P[j].z,d=dx*dx+dz*dz;if(d<w2){const h=Math.sqrt(1-d/w2)*wide*.86,k=P[i].t>P[j].t?i:P[i].t<P[j].t?j:(this.lead?j:i),o=k===i?j:i,v=h+P[o].l*.9;T[k]=Math.max(T[k],v)}}
  for(let i=1;i<n;i++)T[i]=Math.max(T[i],T[i-1]-.155);for(let i=n-2;i>=0;i--)T[i]=Math.max(T[i],T[i+1]-.155);const up=1-Math.exp(-dt*14),down=1-Math.exp(-dt*6);for(let i=0;i<n;i++){const p=P[i];p.l+=(T[i]-p.l)*(T[i]>p.l?up:down)}
  // no edge where a lifted piece begins
  for(let k=0;k<5;k++){let a=P[0].l;for(let i=1;i<n-1;i++){const b=P[i].l;P[i].l=(a+2*b+P[i+1].l)/4;a=b}}}
}
const A={},B={};

/* a pose of a neck: up[5] pitch in radians from the root to the skull, side[5] yaw against the way it leaves the ground, both spread evenly over its length */
const five=(q,u)=>{const x=cl(u)*4,i=Math.min(3,Math.floor(x)),t=x-i,a=q[Math.max(0,i-1)],b=q[i],c=q[i+1],d=q[Math.min(4,i+2)];return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)};
export {five};
export class Neck{
 constructor(e){this.e=e;const n=JOINTS+1,F=()=>new Float64Array(n);this.yaw=F();this.up=F();this.vy=F();this.vu=F();this.ty=F();this.tu=F();this.x=F();this.y=F();this.z=F();this.roll=0;this.troll=0;this.vr=0;this.w=7;this.z1=1;this.base=0;this.tip={x:0,y:0,z:0};this.seen=new Float64Array(n+1).fill(NaN);this.v=[0,0];this.moved=false}
 // straight to where it should be, without the way there
 set(){this.seen.fill(NaN);this.yaw.set(this.ty);this.up.set(this.tu);this.vy.fill(0);this.vu.fill(0);this.roll=this.troll}
 /* one moment. from: where it leaves the ground {x,y,z}, way: outward there. floor(x,z): how high the ground (and whatever lies on it) stands; fat: how far above it her middle has to stay */
 step(dt,from,way,slope,floor,fat){const {yaw,up,vy,vu,ty,tu,w,z1}=this,n=JOINTS;
  /* the angles are kept near the way she lies, or a full turn would unwind through her neck */const by=this.base=this.base+wrap(way-this.base);
  for(let i=1;i<=n;i++){const k=w*(1+.35*(i/n));if(z1<1){swing(yaw,vy,i,ty[i],k,z1,dt);swing(up,vu,i,tu[i],k,z1,dt)}else{spring(yaw,vy,i,ty[i],k,dt);spring(up,vu,i,tu[i],k,dt)}}const R=this.R??=[0],Rv=this.Rv??=[0];spring(R,Rv,0,this.troll,w,dt);this.roll=R[0];
  yaw[0]=by;up[0]=slope;const o=this.tip,x0=o.x,z0=o.z;this.lay(from,floor,fat,dt); if(dt>0){const x=(o.x-x0)/dt,z=(o.z-z0)/dt,ok=this.moved&&Math.hypot(x,z)<90;this.v[0]=ok?x:0;this.v[1]=ok?z:0;this.moved=true}}
 /* how high the ground stands under a joint (or the chin, n+1). What flies over her own back sees it coming, and rises over it in good time instead of hopping when it is there. k: how fast that joint is, against the snout */
 sees(i,x,z,floor,dt,k){const V=this.v,S=this.seen;let h=floor(x,z,Math.min(i,JOINTS+3));if(Math.hypot(V[0],V[1])*k>5)for(const t of[.04,.08,.12])h=Math.max(h,floor(x+V[0]*k*t,z+V[1]*k*t,i));return S[i]=S[i]===S[i]?S[i]+cl(h-S[i],-7*dt,11*dt):h}
 lay(from,floor,fat,dt=0){const {yaw,up,x,y,z}=this,n=JOINTS;x[0]=from.x;y[0]=from.y;z[0]=from.z;for(let i=1;i<=n;i++){const kink=i>n-3?KINK*1.25:KINK*(i<3?.8:1);const dy=yaw[i]-yaw[i-1],du=up[i]-up[i-1],q=Math.min(1,kink/(Math.hypot(dy*Math.max(.35,Math.cos(up[i-1])),du)||1));/* aside and up count together: a neck has one stiffness */yaw[i]=yaw[i-1]+dy*q;up[i]=up[i-1]+du*q;
   let a=(yaw[i]+yaw[i-1])/2,p=(up[i]+up[i-1])/2,c=Math.cos(p);x[i]=x[i-1]+Math.sin(a)*c*LINK;z[i]=z[i-1]+Math.cos(a)*c*LINK;y[i]=y[i-1]+Math.sin(p)*LINK;const f=fat(i/n),low=this.sees(i,x[i],z[i],floor,dt,i/n)+f,hard=floor(x[i],z[i],i,true)+f,/* what holds it: it lies along that instead */lift=low=>{if(y[i]>=low)return up[i];const q=Math.asin(cl((low-y[i-1])/LINK,-1,.9)),k=cl((low-y[i])/.10);return q>p?Math.min(Math.max(up[i],mix(up[i],q+(q-up[i-1])*.6,k)),Math.max(up[i],up[i-1]+kink*1.25)):up[i]};let to=lift(low);/* the ground does so at once. Over her own back she climbs, she does not jump: the snout gains no more than SOFT metres a second by it */if(dt>0&&low>hard+.01)to=Math.min(to,Math.max(lift(hard),up[i]+SOFT*dt/((n-i)*LINK+HEAD[this.e])));if(to>up[i]){up[i]=to;if(this.vu[i]<0)this.vu[i]*=.4;p=(up[i]+up[i-1])/2;c=Math.cos(p);x[i]=x[i-1]+Math.sin(a)*c*LINK;z[i]=z[i-1]+Math.cos(a)*c*LINK;y[i]=y[i-1]+Math.sin(p)*LINK}}
  // the skull is stiff, and lies on its chin
  const h=HEAD[this.e],o=this.tip;let p=up[n];const X=x[n]+Math.sin(yaw[n])*Math.cos(p)*h*.7,Z=z[n]+Math.cos(yaw[n])*Math.cos(p)*h*.7,low=this.sees(n+1,X,Z,floor,dt,1)+.62,have=y[n]+Math.sin(p)*h*.7;if(have<low){/* the last of the neck helps to lift it, or she would break behind the skull */const must=low=>Math.min(Math.asin(cl((low-y[n])/(h*.7),-1,1)),up[n]+.62)-up[n],hard=floor(X,Z,n+3,true)+.62;let need=must(low);if(dt>0&&low>hard+.01)need=Math.min(need,Math.max(have<hard?must(hard):0,SOFT*1.4*dt/h));if(need>0){for(let i=n-3;i<=n;i++){up[i]+=need*(i-n+4)/4;const a=(yaw[i]+yaw[i-1])/2,q=(up[i]+up[i-1])/2,c=Math.cos(q);x[i]=x[i-1]+Math.sin(a)*c*LINK;z[i]=z[i-1]+Math.cos(a)*c*LINK;y[i]=y[i-1]+Math.sin(q)*LINK}p=up[n]}if(this.vu[n]<0)this.vu[n]*=.3}o.x=x[n]+Math.sin(yaw[n])*Math.cos(p)*h;o.y=y[n]+Math.sin(p)*h;o.z=z[n]+Math.cos(yaw[n])*Math.cos(p)*h}
 // sum a pose up without touching anything: where the snout (or m metres short of it) would come to be, from the root, level and up
 try(up,side,base=0,m=0){let x=0,y=0,z=0,a0=base,p0=0;const n=JOINTS;for(let i=1;i<=n;i++){const u=i/n,kink=i>n-3?KINK*1.25:KINK*(i<3?.8:1),dy=base+five(side,u)-a0,du=five(up,u)-p0,q=Math.min(1,kink/(Math.hypot(dy*Math.max(.35,Math.cos(p0)),du)||1)),a1=a0+dy*q,p1=p0+du*q,a=(a0+a1)/2,p=(p0+p1)/2;x+=Math.sin(a)*Math.cos(p)*LINK;y+=Math.sin(p)*LINK;z+=Math.cos(a)*Math.cos(p)*LINK;a0=a1;p0=p1}const h=HEAD[this.e]-m;return{x:x+Math.sin(a0)*Math.cos(p0)*h,y:y+Math.sin(p0)*h,z:z+Math.cos(a0)*Math.cos(p0)*h}}
}

/* THE FLESH ALONG HER. Her way says where she lies, this says which part of her lies there: she is no train of one piece. Every half metre of her may be a hand's breadth (a, metres, toward the fire) before or behind the place it would have if she were stiff.
   Pieces pull at each other (WAVE: how fast a jolt runs through her), have weight (a start is felt in her middle later than at her neck, a stop runs up from behind), rub on the ground, and shorten and lengthen by themselves where her muscles work (want: how much, -.1 is a tenth shorter).
   Her skulls are where the necks say. tense(s): how much longer (+) or shorter (-) she is there just now: what is short is thick */
const WAVE=30,BIT=.5;
export class Flesh{
 constructor(){const n=this.n=Math.round((SEAT[1]-SEAT[0])/BIT)+1,F=()=>new Float64Array(n);this.d=(SEAT[1]-SEAT[0])/(n-1);this.a=F();this.v=F();this.w=F()}
 still(){this.a.fill(0);this.v.fill(0)}
 // a push at s, wide metres to both sides, by speed metres a second (+ toward the fire)
 kick(s,wide,speed){for(let i=1;i<this.n-1;i++){const q=(SEAT[0]+i*this.d-s)/wide;this.v[i]+=speed*Math.exp(-q*q)}}
 // push: how fast the whole of her is just now being set going along her way, metres a second squared (+ toward the fire). want(s): see above. rub: how soon it dies away
 step(dt,push,want,rub=2.2){const {a,v,w,n,d}=this,m=Math.max(1,Math.ceil(dt*240)),h=dt/m,c=WAVE*WAVE/d;for(let i=0;i<n-1;i++)w[i]=want(SEAT[0]+(i+.5)*d);for(let q=0;q<m;q++){const f=1/(1+rub*h);for(let i=1;i<n-1;i++)v[i]=(v[i]+(((a[i+1]-a[i])/d-w[i]-(a[i]-a[i-1])/d+w[i-1])*c-push+((v[i+1]-2*v[i]+v[i-1])/(d*d))*1.1)*h)*f;for(let i=1;i<n-1;i++)a[i]+=v[i]*h}
  /* and however hard she is thrown: flesh does not tear and does not run through itself */for(let i=1;i<n;i++){const l=a[i]-a[i-1];if(l>.22*d)a[i]=a[i-1]+.22*d;else if(l<-.26*d)a[i]=a[i-1]-.26*d}if(Math.abs(a[n-1])>1e-6){const e=a[n-1];for(let i=0;i<n;i++)a[i]-=e*i/(n-1)}}
 at(s){const u=cl((s-SEAT[0])/this.d,0,this.n-1.001),i=Math.floor(u);return mix(this.a[i],this.a[i+1],u-i)}
 tense(s){const u=(s-SEAT[0])/this.d-.5,i=Math.floor(u),L=k=>k<0||k>this.n-2?0:(this.a[k+1]-this.a[k])/this.d;return mix(L(i),L(i+1),u-i)}
}

/* the row of cross-sections, evenly spaced along her, twelve numbers each: place xyz, how thick (1 as made) | her right xyz, how far her scales stand up | her up xyz, height of the ground under her.
   (right, up, along) is a right-handed frame, along runs from ice to fire */
export class Spine{
 constructor(){this.S=new Float32Array(ROWS*12);this.mid=new Float32Array(ROWS*4);this.old=null;this.ds=LONG/(ROWS-1)}
 put(i,x,y,z,yaw,up,roll,e,thick,stand,low){const S=this.S,o=i*12,sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(up),cp=Math.cos(up),cr=Math.cos(roll),sr=Math.sin(roll);/* outward, its right, its up */const X=[cy,0,-sy],U=[-sy*sp,cp,-cy*sp];const g=e?1:-1;S[o]=x;S[o+1]=y;S[o+2]=z;S[o+3]=thick;for(let k=0;k<3;k++){S[o+4+k]=g*(X[k]*cr+U[k]*sr);S[o+8+k]=U[k]*cr-X[k]*sr}S[o+7]=stand;S[o+11]=low}
 build(way,necks,o){const {ground,lift,thick,stand,shake,rods,flesh}=o,p={},Q={},m=this.mid;(this.old??=new Float32Array(ROWS*4)).set(m);for(let i=0;i<ROWS;i++){const own=i*this.ds,s=flesh?own+flesh.at(own):own,T=thick(own),K=stand(own);const e=s<ROOT[0]?0:s>ROOT[1]?1:-1;const E=s<LONG/2?0:1,rod=rods&&(rods[E].on||rods[E].show)?rods[E]:null,out=rod?(E?s-SEAT[1]:SEAT[0]-s)+rod.free:-1;
  if(out>=0){rod.row(out,Q);if(out<1.5){/* no seam where the neck's own reckoning begins */const k=ss(0,1.5,out);way.at(way.u+(s-ROOT[0])/STEP,p);Q.P[0]=mix(p.x,Q.P[0],k);Q.P[2]=mix(p.z,Q.P[2],k);Q.P[1]=mix(ground(p.x,p.z)+p.l+girth(s)*thick(s)*SIT,Q.P[1],k)}const [x,y,z]=Q.P,F=Q.F,U=Q.U,g=E?1:-1,j=shake(s),d=E?s-ROOT[1]:ROOT[0]-s,r=girth(s)*T,X=[U[1]*F[2]-U[2]*F[1],U[2]*F[0]-U[0]*F[2],U[0]*F[1]-U[1]*F[0]],c=Math.cos(j[2]),q=Math.sin(j[2]),S=this.S,k=i*12,h=j[1]*mix(1,.6,cl(d/2))+lift(s)*(1-cl(d/2));/* on her way she lies as high as the ground does; the neck knows what is under it */const low=d<0?Math.max(ground(x,z),y-r*SIT-(d>-6?rod.held(out):0)):o.floor(x,z,E,d);S[k]=x+X[0]*j[0]*g;S[k+1]=y+h;S[k+2]=z+X[2]*j[0]*g;S[k+3]=T;for(let a=0;a<3;a++){S[k+4+a]=g*(X[a]*c+U[a]*q);S[k+8+a]=U[a]*c-X[a]*q}S[k+7]=K;S[k+11]=low}
  else if(e<0){const u=way.u+(s-ROOT[0])/STEP;way.at(u,p);const yaw=way.yaw(u),g=ground(p.x,p.z),r=girth(s)*(flesh?thick(s):T)/* as the necks reckon it, or there would be a step where they begin */,q=way.at(u+1.2,A),g1=ground(q.x,q.z)+q.l,q2=way.at(u-1.2,A),g0=ground(q2.x,q2.z)+q2.l,j=shake(s);this.put(i,p.x+Math.cos(yaw)*j[0],g+p.l+r*SIT+j[1]+lift(s),p.z-Math.sin(yaw)*j[0],yaw,Math.atan2(g1-g0,2.4*STEP),j[2],1,T,K,g+p.l)}
  else{const N=necks[e],d=e?s-ROOT[1]:ROOT[0]-s,n=JOINTS;let x,y,z,a,q;if(d>=NECK){const h=d-NECK;a=N.yaw[n];q=N.up[n];x=N.x[n]+Math.sin(a)*Math.cos(q)*h;y=N.y[n]+Math.sin(q)*h;z=N.z[n]+Math.cos(a)*Math.cos(q)*h}
   else{/* between two joints: bent evenly, so summed up from the one before */const v=d/LINK,k=Math.min(n-1,Math.floor(v)),t=v-k,a0=N.yaw[k],a1=N.yaw[k+1],p0=N.up[k],p1=N.up[k+1];a=mix(a0,a1,t);q=mix(p0,p1,t);const am=mix(a0,a1,t/2),pm=mix(p0,p1,t/2),l=t*LINK;x=N.x[k]+Math.sin(am)*Math.cos(pm)*l;y=N.y[k]+Math.sin(pm)*l;z=N.z[k]+Math.cos(am)*Math.cos(pm)*l;/* whatever the chord missed is shared out */const ax=(a0+a1)/2,px=(p0+p1)/2;x+=(N.x[k+1]-N.x[k]-Math.sin(ax)*Math.cos(px)*LINK)*t;y+=(N.y[k+1]-N.y[k]-Math.sin(px)*LINK)*t;z+=(N.z[k+1]-N.z[k]-Math.cos(ax)*Math.cos(px)*LINK)*t}
   const j=shake(s),g=e?1:-1/* the same side all along her */;this.put(i,x+Math.cos(a)*j[0]*g,y+j[1]*mix(1,.6,cl(d/2))+lift(s)*(1-cl(d/2)),z-Math.sin(a)*j[0]*g,a,q,N.roll*ss(.35,1,d/NECK),e,T,K,o.floor(x,z,e,d))}
  const S=this.S,k=i*12;m[i*4]=S[k];m[i*4+1]=S[k+1];m[i*4+2]=S[k+2];m[i*4+3]=girth(own)*T}}
 // her frame anywhere: writes a place given as (right, up, along) from s
 point(s,x,y,o={}){const v=cl(s/this.ds,0,ROWS-1.001),i=Math.floor(v),t=v-i,S=this.S,a=i*12,b=a+12,g=k=>mix(S[a+k],S[b+k],t);o.x=g(0)+g(4)*x+g(8)*y;o.y=g(1)+g(5)*x+g(9)*y;o.z=g(2)+g(6)*x+g(10)*y;return o}
}
