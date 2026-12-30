// WHAT MAKES THE STING-TAILED BEAST AN ANIMAL AND NOT A MACHINE. js/scorpion-pose.js knows its moves; this lays over them what no table can say, and takes it away again where a blow has to land where the rules say it does (soft).
//  WEIGHT  whatever the tables ask of chest, hips, back, neck and head reaches them through springs of their own, slower or quicker: they come late, go past and settle. Paws that come down and speed that changes push the same springs
//  WILL    before a blow it is quite still (hush). Between blows it does things nobody asked for (ACTS), never the same twice running, never as long or as wide
//  STATE   breath that quickens and heaves with what it has done, and pain: a lame foreleg, a lower head, open jaws
// All chance comes from the pose's own dice (pose.rnd), so that a test can repeat it. No sine that comes round again: what wanders, wanders from one chance place to the next (Drift).
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
// goes to a chance place, in a chance time, sometimes stays there for a while
export class Drift{constructor(lo,hi){this.lo=lo;this.hi=hi;this.a=this.b=this.x=0;this.u=1;this.T=1}
 step(dt,R){this.u+=dt/this.T;if(this.u>=1){this.a=this.b;if(R()<.72)this.b=R()*2-1;this.u=0;this.T=this.lo+(this.hi-this.lo)*R()}return this.x=mix(this.a,this.b,ss(this.u))}}
// a weight on a spring: w how quick (rad/s), z how soon it is still (1: never goes past)
export class Spring{constructor(){this.x=0;this.v=0}
 step(to,w,z,dt){this.v+=((to-this.x)*w*w-2*z*w*this.v)*dt;return this.x+=this.v*dt}}
// what comes late, and how: [quick, still]. The hips are the heaviest, the jaw the lightest
const LATE={hy:[12,.46],cy:[13.5,.42],fw:[13,.6],sx:[11,.5],roll:[11,.42],yaw:[10,.5],arch:[12,.5],bend:[9.5,.44],nk:[11.5,.42],ny:[10,.44],hd:[15,.44],hn:[14,.42],hr:[14,.40],jaw:[22,.42]},LATES=Object.keys(LATE);
// what it does of itself. [seconds, {what: keys}]; what goes to a side is turned over by chance. still: it holds everything else; paw: it scrapes with a forepaw; only: standing
const ACTS={
 /* head and ears thrown about, and the neck after them */toss:[1.05,{hr:[[0,0],[.10,.30],[.24,-.40],[.37,.36],[.50,-.27],[.64,.17],[.80,-.06],[1,0]],hn:[[0,0],[.14,-.16],[.28,.20],[.42,-.17],[.58,.10],[.8,0]],ny:[[0,0],[.18,.10],[.34,-.13],[.5,.08],[.7,0]],nk:[[0,0],[.12,.14],[.5,.08],[1,0]],jaw:[[0,0],[.15,.12],[.5,.16],[.8,0]],ty:[[.1,0],[.3,-.10],[.5,.12],[.8,0]]}],
 /* it has heard something: nothing moves but the head, a little */listen:[1.7,{hr:[[0,0],[.10,.34],[.62,.30],[.72,-.12],[.92,-.10],[1,0]],nk:[[0,0],[.12,-.20],[.85,-.16],[1,0]],hd:[[0,0],[.12,.10],[.9,.06],[1,0]],jaw:[[0,0],[.08,-.10],[.9,-.10],[1,0]]},{still:1}],
 /* it takes the air: muzzle up, the nose going in short pulls */scent:[1.9,{nk:[[0,0],[.18,-.40],[.80,-.34],[1,0]],cy:[[0,0],[.2,.07],[.8,.05],[1,0]],hd:[[0,0],[.16,-.10],[.24,-.22],[.29,-.08],[.35,-.21],[.40,-.07],[.50,-.20],[.54,-.10],[.63,-.23],[.70,-.05],[1,0]],jaw:[[0,0],[.24,.16],[.29,.03],[.35,.18],[.40,.03],[.50,.16],[.63,.20],[.75,0]],ny:[[.2,0],[.5,.16],[.7,-.08],[1,0]]}],
 /* it smells where he went */ground:[1.7,{nk:[[0,0],[.22,.34],[.75,.30],[1,0]],hd:[[0,0],[.2,.12],[.3,.02],[.36,.13],[.45,.01],[.52,.12],[.7,.05],[1,0]],cy:[[0,0],[.25,-.18],[.75,-.16],[1,0]],hn:[[.2,0],[.38,.22],[.62,-.24],[.85,0]],jaw:[[0,0],[.3,.10],[.4,0],[.55,.12],[.8,0]]}],
 /* it licks the blood off its teeth */chop:[.95,{jaw:[[0,0],[.14,.36],[.26,-.08],[.44,.24],[.55,-.08],[.72,.13],[.84,-.05],[1,0]],tongue:[[.05,0],[.2,.75],[.34,.05],[.48,.6],[.62,0]],hd:[[0,0],[.18,-.10],[.4,.05],[1,0]],hr:[[0,0],[.3,.10],[1,0]]}],
 /* a shudder runs over it from the withers to the tail */shudder:[1.0,{shk:[[0,0],[.14,.9],[.45,.8],[1,0]],roll:[[0,0],[.10,.035],[.17,-.045],[.24,.045],[.31,-.04],[.38,.035],[.46,-.025],[.55,.015],[.7,0]],hr:[[0,0],[.10,.10],[.19,-.13],[.28,.12],[.37,-.09],[.5,0]],bend:[[0,0],[.13,.05],[.25,-.05],[.37,.04],[.5,0]],tw:[[.2,0],[.34,.20],[.46,-.24],[.58,.18],[.72,-.08],[.9,0]],nk:[[0,0],[.2,.10],[1,0]]}],
 /* all its weight over to one side, and the hips give way on it */ease:[2.4,{sx:[[0,0],[.22,.23],[.75,.21],[1,0]],roll:[[0,0],[.25,-.10],[.78,-.09],[1,0]],hy:[[0,0],[.20,.03],[.34,-.20],[.75,-.17],[1,0]],yaw:[[0,0],[.3,.11],[.8,.09],[1,0]],nk:[[0,0],[.3,.06],[1,0]]},{only:1}],
 paw:[1.25,{sx:[[0,0],[.16,-.11],[.8,-.10],[1,0]],nk:[[0,0],[.2,.24],[.8,.2],[1,0]],cy:[[0,0],[.2,-.12],[.8,-.10],[1,0]],hd:[[0,0],[.3,-.05],[1,0]],jaw:[[0,0],[.3,.16],[1,0]]},{only:1,paw:1}],
 /* it has struck and there was nobody */vexed:[1.3,{jaw:[[0,0],[.10,.46],[.24,.02],[.36,.42],[.52,.30],[.8,.05],[1,0]],hr:[[0,0],[.12,-.20],[.26,.34],[.40,-.30],[.55,.14],[.75,0]],nk:[[0,0],[.12,-.22],[.34,.20],[.7,.10],[1,0]],hn:[[0,0],[.2,.18],[.36,-.20],[.55,0]],cy:[[0,0],[.3,-.13],[.8,-.05],[1,0]],ty:[[0,0],[.2,.30],[.42,-.34],[.62,.20],[.9,0]],tc:[[0,0],[.2,.25],[.45,-.2],[.8,0]],ear:[[0,0],[.1,.8],[.8,.6],[1,0]]},{paw:1,snarl:1}],
 /* the head thrown back from the blow, then held low and shaken clear */smart:[1.35,{fw:[[0,0],[.10,-.22],[.4,-.12],[1,0]],nk:[[0,0],[.09,-.30],[.32,.22],[.7,.10],[1,0]],jaw:[[0,0],[.08,.42],[.3,.10],[1,0]],hr:[[.30,0],[.40,.26],[.50,-.30],[.60,.22],[.70,-.12],[.84,0]],ear:[[0,0],[.08,.9],[.7,.6],[1,0]]}]};
const SIDE=new Set(['hr','hn','ny','ty','tw','sx','roll','yaw','bend']),FREE=['toss','listen','scent','ground','chop','shudder','ease','paw'],CALM=/^(walk|turn|idle)$/,STRIKES=/^(bite|rake|lash|sting|pounce|whirl|grab|charge|skid|worry)$/,WIND=/(_wind|_again)$/,HARSH={charge:.9,pounce:1.1,whirl:1.2,worry:.8,skid:.9,dig:.5,roar:.55,lash:.6,rake:.5,sting_stuck:.33,dazed:.9,stagger:.4};
export class Alive{
 constructor(p,key){this.p=p;this.key=key;this.reset()}
 reset(){this.l={};for(const n of LATES)this.l[n]=new Spring();this.first=true;const D=(a,b)=>new Drift(a,b);this.d={sx:D(1.1,3.4),sz:D(1.4,4),hy:D(1.5,4.5),ta:D(1.2,3.6),tb:D(.9,3.1),tc:D(.5,2.2),ty:D(1,3.6),tw:D(.6,2.4),nk:D(.8,3),hr:D(.9,3.2),jaw:D(.7,2.6),pace:D(.5,1.6),shake:D(.05,.16)};
  this.soft=1;this.hush=0;this.ex=.1;this.f=new Spring();this.h=new Spring();this.go=new Spring();this.lean=new Spring();this.hip=new Spring();this.chest=new Spring();this.belly=new Spring();this.side=new Spring();this.was=0;this.push=0;this.vs=0;this.act=null;this.next=1.2;this.last=['',''];this.w=this.wv=0;this.air=0;this.deep=1;this.quick=1;this.breath=0;this.flick=1;this.pain=0;this.missed=false;this.began=-9;this.met=-9;this.todo=null;this.lame=-1;this.ease=0;this.gone=null;this.still=0}
 get awake(){return this.p.awake??1}
 // what the rules tell: did it meet him?
 told(k,d){const p=this.p;if(k==='hit')this.met=p.life;else if(k==='state'){const s=d.s;if(/^(snap|rake|lash|sting|crouch|brace|gape|coil|rear)$/.test(s)&&!d.again)this.began=p.life;if(s==='stalk'&&this.began>0){if(this.met<this.began&&p.rnd()<.75)this.todo=['vexed',.10];this.began=-9}if(s==='dazed')this.ex=1}}
 do(n,k=1){const A=ACTS[n],R=this.p.rnd;if(!A)return;/* one breaks into the other: what is left of the first dies away */if(this.act&&this.w>.05){this.gone=this.act;this.gone.w=this.w;this.w=this.wv=0}this.act={n,A,t:0,T:A[0]*(.82+.42*R()),k:k*(.72+.5*R()),s:R()<.5?-1:1,o:A[2]||{},paw:0};this.last=[n,this.last[0]]}
 // struck: head, tail or body, from its left (s 1) or right
 hit(part,s,k){this.ex=Math.min(1,this.ex+.06);if(part==='head'){if(!this.act||this.act.n!=='smart')this.do('smart',.9*k)}else if(part==='tail')this.whip=s*k;else{if(this.lame<0)this.lame=s>0?0:1;this.f.v-=2.3*k*(.5+.5*this.soft);this.h.v-=1.0*k;if(!this.todo&&this.p.rnd()<.35)this.todo=['shudder',.35]}}
 // a paw comes down, front or hind, with that weight 0..1
 jar(f,v){const q=v*v*(f?1.9:1.5)*this.soft;if(f){this.f.v-=q;this.h.v-=q*.25}else{this.h.v-=q;this.f.v-=q*.2}}
 // base: what the tables say. x: what becomes of it
 step(dt,base,x){const p=this.p,R=p.rnd,n=p.name,k=p.k,A=this.awake,D=this.d,calm=CALM.test(n),wind=WIND.test(n),hard=STRIKES.test(n);
  {const to=hard?0:wind?mix(1,.30,ss((k-.55)/.35)):n==='sting_stuck'?.55:n==='whirl_rest'?ss((k-.12)/.14):1;this.soft+=(to-this.soft)*(1-Math.exp(-dt*(to<this.soft?hard?60:14:11)))}
  this.still=this.act?.o.still&&this.w>.3?1:0;{const to=wind?ss((k-.34)/.22):this.still?.85:0;this.hush+=(to-this.hush)*(1-Math.exp(-dt*(to>this.hush?12:7)))}const so=this.soft,loud=A*(1-this.hush);
  for(const q in D)D[q].step(dt,R);
  // ---- the springs behind the tables
  for(const c of LATES){const s=this.l[c],q=LATE[c],to=base[c];if(this.first){s.x=to;s.v=0}else if(hard){/* held to it, but with the speed it has: that carries it past the end of the blow */const v=dt>1e-5?(to-s.x)/dt:0;s.v+=(cl(v,-5,5)-s.v)*.4;s.x=to}else s.step(to,q[0],q[1],dt);x[c]=to+(s.x-to)*so}this.first=false;
  // ---- its own weight: paws that come down, speed gained and lost
  if(dt>1e-5){const v=p.vel.z,a=v-this.vs;this.vs+=a*(1-Math.exp(-dt*4.5));this.go.step(n==='charge'||n==='pounce'?0:cl(a,-3,3),9,.45,dt);this.f.step(0,12.5,.36,dt);this.h.step(0,11,.4,dt)}
  const g=this.go.x;x.cy+=this.f.x*so+.055*g*so;x.hy+=this.h.x*so-.045*g*so;x.fw-=.07*g*so;x.nk+=.05*g*so-.5*this.f.x*so;
  /* pain: it hangs its head, breathes through its teeth, spares one leg */const P=this.pain,c=so*(this.ease+=((calm?1:0)-this.ease)*(1-Math.exp(-dt*(calm?5:14))));x.cy-=.10*P*c;x.nk+=.10*P*c;x.hd-=.06*P*c;x.jaw+=.13*P*c+(.05+.07*P)*Math.max(0,this.breath)*c;x.ear+=.45*P*c;x.ta-=.10*P*c;
  /* never quite still, never the same */{const q=loud*c,st=p.going?.4:1;/* standing, its weight goes from side to side, and hips, back and chest go with it */x.sx+=((p.going?.06:.17)*D.sx.x+(p.going?0:this.side.x*1.5))*q;x.roll-=(p.going?.01:.045)*D.sx.x*q;x.yaw+=.07*D.sz.x*st*q;x.bend-=.10*D.sz.x*st*q;x.fw+=.09*D.sz.x*st*q;x.hy+=(.075*D.hy.x-.05*Math.abs(D.sx.x))*q*st;x.cy+=(.065*D.nk.x-.03)*q*st;x.nk+=.13*D.nk.x*q;x.ny+=.10*D.ty.x*q;x.hr+=.12*D.hr.x*q}x.jaw+=Math.max(0,.09*D.jaw.x+.02)*loud*c;x.roll+=.018*D.hy.x*loud*c;
  if(wind&&!/^(pounce|gape|whirl)/.test(n)){/* the coil sinks deeper as long as it waits */const q=ss(k/.8)*(1-ss((k-.86)/.14));x.cy-=.09*q;x.hy-=.07*q;x.fw-=.09*q}
  // ---- what it does of itself
  this.next-=dt;if(this.todo&&(this.todo[1]-=dt)<=0&&calm){this.do(this.todo[0],this.todo[0]==='vexed'?1.1:.9);this.todo=null}else if(this.next<0&&calm&&!this.act&&A>.8){const near=p.g.to?Math.hypot(p.g.to.x-p.root.position.x,p.g.to.z-p.root.position.z)<4.2:false,L=FREE.filter(a=>!this.last.includes(a)&&!(ACTS[a][2]?.only&&p.going)&&!(near&&/scent|ground|ease/.test(a)));this.do(L[R()*L.length|0]||'chop');this.next=.3+1.7*R()*R()+this.act.T}
  const z=this.gone;if(z){z.t+=dt;z.w*=Math.exp(-dt*12);const u=z.t/z.T;if(u>=1||z.w<.02)this.gone=null;else for(const c in z.A[1])x[c]+=this.key(z.A[1][c],u)*z.k*z.w*(SIDE.has(c)?z.s:1)}
  const a=this.act;if(a){const on=(calm||a.n==='smart'&&!hard&&!wind)&&!(a.o.only&&p.going&&a.t<.2);{const w=on?24:15;this.wv+=(((on?1:0)-this.w)*w*w-2*w*this.wv)*dt;this.w+=this.wv*dt}a.t+=dt;const u=a.t/a.T;if(u>=1||!on&&this.w<.02){this.act=null;this.w=this.wv=0}else{const K=a.A[1];for(const c in K)x[c]+=this.key(K[c],u)*a.k*this.w*(SIDE.has(c)?a.s:1);if(a.o.paw&&!p.going&&on&&a.paw<2&&u>.18+.36*a.paw){if(p.scrapes(a.s>0?0:1))a.paw++;else if(u>.8)a.paw=2}if(a.o.snarl&&!a.snarled&&calm){a.snarled=true;p.bares(.7)}}}
  x.jaw=Math.max(0,x.jaw);/* a leg folds only so far */x.cy=Math.max(x.cy,Math.min(base.cy,-1.02));x.hy=Math.max(x.hy,Math.min(base.hy,-1.02));
  // ---- breath: each one is another. In quicker than out, held before a blow
  this.ex=cl(this.ex+dt*((HARSH[n]||0)*.8-.085*(1.25-.7*P)*(HARSH[n]?0:1)),.05+.30*P,1);const e=this.ex,asleep=n==='sleep';this.air+=dt*(asleep?1.25:mix(2.0,7.6,e))*this.quick*(1-.88*this.hush);if(this.air>TAU){this.air-=TAU;this.deep=.74+.5*R()+(R()<.10?.5:0);this.quick=.82+.36*R()}this.breath=Math.sin(this.air+.5*Math.sin(this.air));this.heave=(asleep?1:mix(.85,1.75,e))*this.deep*(n==='die'?A:1)*mix(.2,1,so);
  // ---- skin and belly come after the ribs that carry them
  if(dt>1e-5){const y=x.cy*.5+x.hy*.5;this.belly.step(y,15,.22,dt);this.side.step(this.push,7,.6,dt)}this.sag=cl((this.belly.x-(x.cy+x.hy)*.5)*.55,-.075,.075);
  // ---- the end of its tail has a will of its own
  this.flick-=dt;if(this.flick<0){this.flick=R()<.35?.12+.2*R():.5+2.6*R();this.twitch=(R()<.5?-1:1)*(2.5+6*R())*loud*(calm?1:.5)}}
 /* how the body comes round: hips last, chest before them. yaw is how far the root has turned in this moment */
 turns(dt,yaw){const so=this.soft;this.hip.x=cl(this.hip.x-yaw*.70*so,-.22,.22);this.chest.x=cl(this.chest.x-yaw*.45*so,-.20,.20);if(dt>1e-5){this.hip.step(0,6.2,.5,dt);this.chest.step(0,9,.5,dt)}}
}
const TAU=Math.PI*2;
