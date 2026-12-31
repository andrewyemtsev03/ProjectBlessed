// WHAT MAKES THE CLIFF FLYER AN ANIMAL. js/flyer-pose.js knows its moves; this lays over them what no table can say, and takes it away again where a blow has to land where the rules say it does (soft).
//  WEIGHT  what the tables ask of hips, back and neck reaches them through springs of their own: they come late, go past and settle. A wrist that comes down, a beat of the wings, every change of speed pushes the same springs, and the folded wings sway on theirs
//  EYES    a bird's: the head goes to a new place in one flick, stays there quite still, tilts, goes on. On him they stay whatever the body does; the neck comes after the head
//  WILL    it does things nobody asked for (ACTS), never the same twice running, never as long or as wide. Before a blow it is quite still (hush)
//  STATE   breath that quickens with what it has done
// All chance comes from the pose's own dice, so that a test can repeat it and no two of a pack do the same. Drift and Spring are the Beast's (js/scorpion-alive.js).
import {Drift,Spring} from './scorpion-alive.js';import {key,track} from './flyer-clips.js';
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,TAU=Math.PI*2;
// what comes late, and how: [how quick, how soon still]. The hips are the heaviest, the head the lightest, the folded wings swing longest
const LATE={hy:[17,.50],hz:[16,.52],hx:[15,.48],pt:[15,.48],ar:[16,.5],ro:[13,.46],yw:[14,.5],bd:[14,.46],cr:[13,.46],nk:[18,.46],nm:[19,.5],nu:[20,.46],hd:[25,.52],hn:[24,.48],hr:[26,.42],ny:[17,.48],fo:[12,.34],fb:[11,.36],wu:[17,.62],ws:[17,.66],we:[19,.62],wf:[18,.66]},LATES=Object.keys(LATE);
// what it does of itself: [seconds, {what: keys}, {on: where}]. What goes to a side is turned over by chance
const ACTS={
 /* the crest thrown from side to side, and the neck after it */shake:[.9,{hr:[[0,0],[.10,14],[.23,-30],[.37,31],[.51,-24],[.66,14],[.82,-5],[1,0]],hn:[[0,0],[.17,-8],[.31,11],[.45,-10],[.59,6],[.8,0]],nk:[[0,0],[.14,8],[.6,5],[1,0]],jaw:[[0,0],[.2,6],[.6,8],[.85,0]],fo:[[.2,0],[.4,.10],[.6,-.07],[.9,0]]}],
 /* both wings lifted off its back, let fall and laid together anew, and the shoulders with them */shrug:[1.25,{fo:[[0,0],[.20,.34],[.36,.16],[.50,.30],[.68,-.10],[.85,.03],[1,0]],fb:[[0,0],[.20,-.22],[.36,.05],[.50,-.18],[.70,.09],[1,0]],hy:[[0,0],[.22,.035],[.55,.02],[.72,-.035],[1,0]],pt:[[0,0],[.22,-5],[.7,2],[1,0]],ar:[[0,0],[.22,-4],[.7,3],[1,0]],nk:[[0,0],[.25,-12],[.7,6],[1,0]],hd:[[0,0],[.25,8],[1,0]]}],
 clack:[.62,{jaw:[[0,0],[.13,17],[.24,0],[.38,15],[.48,0],[.62,12],[.72,0]],nk:[[0,0],[.15,-7],[.6,-5],[1,0]],hd:[[0,0],[.12,-7],[.24,4],[.37,-6],[.48,4],[.61,-5],[.72,2],[1,0]]}],
 /* the neck put out long, the throat works */reach:[1.8,{nk:[[0,0],[.25,34],[.70,30],[1,0]],nm:[[0,0],[.25,10],[.7,8],[1,0]],nu:[[0,0],[.25,22],[.7,18],[1,0]],hd:[[0,0],[.28,-10],[.45,-16],[.6,-9],[.75,-14],[1,0]],jaw:[[0,0],[.35,10],[.5,22],[.66,5],[.8,0]],hz:[[0,0],[.3,.04],[1,0]]},{calm:1}],
 yawn:[1.9,{jaw:[[0,0],[.20,8],[.42,36],[.62,34],[.78,5],[.84,10],[.92,0]],nk:[[0,0],[.42,-20],[.65,-16],[1,0]],nu:[[0,0],[.42,-18],[1,0]],hd:[[0,0],[.42,-26],[.64,-22],[1,0]],hr:[[0,0],[.45,9],[1,0]],tg:[[.2,0],[.45,-12],[.6,8],[.8,0]],fo:[[0,0],[.42,.16],[.7,.12],[1,0]]},{calm:1}],
 /* it has heard something: the head on one side, and nothing else moves */cock:[1.4,{hr:[[0,0],[.08,27],[.52,25],[.60,-16],[.88,-14],[1,0]],nk:[[0,0],[.10,-9],[.9,-7],[1,0]]},{still:1}],
 /* it starts at him over its wrists and thinks better of it */feint:[.7,{hz:[[0,0],[.24,.17],[.55,-.06],[1,0]],hy:[[0,0],[.22,-.05],[.55,-.05],[1,0]],nk:[[0,0],[.24,34],[.55,-26],[1,0]],nu:[[0,0],[.24,24],[.55,-10],[1,0]],hd:[[0,0],[.24,4],[1,0]],jaw:[[0,0],[.16,24],[.29,0],[.5,12],[.8,0]],fo:[[0,0],[.26,.22],[.6,-.04],[1,0]]},{hot:1}],
 hiss:[1.1,{jaw:[[0,0],[.16,30],[.70,27],[.88,0]],nk:[[0,0],[.18,-18],[.75,-14],[1,0]],nu:[[0,0],[.18,16],[.75,14],[1,0]],hy:[[0,0],[.2,-.04],[.75,-.035],[1,0]],fo:[[0,0],[.2,.24],[.7,.20],[1,0]],fb:[[0,0],[.2,-.10],[.7,-.08],[1,0]],sk:[[.1,0],[.2,.45],[.7,.35],[.85,0]]},{hot:1}],
 /* in the air: it looks down past its shoulder */peer:[1.6,{ny:[[0,0],[.18,34],[.75,30],[1,0]],hd:[[0,0],[.18,26],[.75,24],[1,0]],hr:[[0,0],[.2,18],[.75,16],[1,0]]},{air:1}],
 slip:[1.5,{ro:[[0,0],[.25,-11],[.55,7],[.8,-2],[1,0]],wa:[[0,0],[.2,7],[.5,-8],[.75,3],[1,0]],up:[[0,0],[.35,-.10],[.7,.03],[1,0]],ny:[[0,0],[.3,6],[.6,-4],[1,0]]},{air:1}]};
const SIDE=new Set(['hr','hn','ny','hx','ro','yw','bd','cr','wa']),TR=Object.fromEntries(Object.entries(ACTS).map(([n,A])=>[n,Object.entries(A[1]).map(([c,K])=>[c,track(c,K),SIDE.has(c)])])),CALMS=['shake','shrug','shrug','clack','reach','yawn','cock'],HOTS=['clack','hiss','feint','cock','shake','shrug','clack'],AIRS=['peer','slip','peer','shake','clack'];
const STRIKES=/^(stab|wing)$/,WIND=/^(stab|wing)_wind$/,WORK={take_off:1.2,wing:.9,wing_wind:.35,held:.5,stab:.7,scream:.25,drop_off:.3,dive_rest:.4,tipped:.4,shot_down:.12};
export class Life{
 constructor(p){this.p=p;this.reset()}
 reset(){const D=(a,b)=>new Drift(a,b),R=this.p.rnd,S=()=>new Spring();this.l={};for(const c of LATES)this.l[c]=S();this.first=true;this.d={hx:D(1.1,3.4),hz:D(1.2,3.6),nk:D(.8,2.8),ro:D(1,3.2),jaw:D(.6,2.2),fl:D(.8,2.6),fr:D(.8,2.6),wu:D(.7,2.1),wa:D(.8,2.4),ws:D(.9,2.7),up:D(1.0,2.6),pace:D(.5,1.6),flut:D(.04,.11),fluu:D(.05,.13)};this.soft=1;this.hush=0;this.ex=.1;this.air=R()*TAU;this.deep=1;this.q=1;this.breath=0;this.heave=1;this.ups=S();this.fws=S();this.up=0;this.fwd=0;this.flopL=S();this.flopR=S();this.kick={hx:S(),bd:S(),hr:S(),ny:S(),nk:S(),ro:S()};this.act=null;this.next=.8+3*R();this.last=['',''];this.w=0;this.load=S();this.side=1;this.over=1;this.still=0;
  this.e={y:S(),p:S(),n:S(),t:S(),ay:0,ap:0,at:0,wait:.3+R(),since:0};this.lookN=this.lookY=this.lookP=0;this.tilt=0;this.pace=0;this.to=0}
 begins(n){if(/^(notice|tipped|shot_down|die|fall|stab_wind|wing_wind|dive_wind|scream|preen|land|take_off|drop_off)/.test(n)&&this.act){this.gone=this.act;this.gone.w=this.w;this.act=null;this.w=0;this.next=.8}if(n==='notice')this.e.since=9}
 // a limb comes down, so hard 0..1; hand or foot; that side (1 left)
 jar(v,hand,s){const q=v*v*(hand?.34:.24)*this.soft;this.ups.v-=q;const f=s>0?this.flopL:this.flopR;f.v+=v*(hand?2.6:.8);if(hand)this.p.dip.v+=v*v*.9*this.soft}
 // struck and not thrown: which way it goes, in H, and how hard
 struck(x,z,k){const q=(n,v)=>{this.kick[n].v+=v*k},s=Math.sign(x)||1;q('hx',1.5*x);q('ro',-4*s);q('bd',-5*s);q('hr',8*s);q('ny',-6*s);q('nk',-5);this.fws.v+=1.2*z*k;this.ups.v-=1.0*k;this.flopL.v+=5*k;this.flopR.v+=5*k;this.ex=Math.min(1,this.ex+.12)}
 do(n,k=1){const A=ACTS[n],R=this.p.rnd;this.act={n,t:0,T:A[0]*(.84+.36*R()),k:k*(.72+.46*R()),s:R()<.5?-1:1,o:A[2]||{},K:TR[n]};this.last=[n,this.last[0]]}
 step(dt,base,x){const p=this.p,R=p.rnd,n=p.name,k=p.k,D=this.d,limp=x.lp,live=1-limp,strikes=STRIKES.test(n),wind=WIND.test(n),A=x.air*live,G=(1-x.air)*live;for(const c in D)D[c].step(dt,R);this.pace=D.pace.x;
  {const to=strikes?0:wind?mix(1,.35,ss((k-.6)/.3)):1;this.soft+=(to-this.soft)*(1-Math.exp(-dt*(to<this.soft?strikes?90:16:13)));const h=wind?ss((k-.45)/.25):n==='notice'?ss((k-.4)/.2):this.still*.85;this.hush+=(h-this.hush)*(1-Math.exp(-dt*(h>this.hush?16:8)))}
  const so=this.soft*live,loud=live*(1-this.hush);
  // ---- springs behind the tables
  const stiff=n==='wing'||n==='dive_wind'||n==='take_off'||n==='drop_off'||n==='dive_rest'||n==='land'?1.45:1;for(const c of LATES){const s=this.l[c],q=LATE[c],to=base[c];if(this.first){s.x=to;s.v=0}else if(strikes||limp>.5){const vv=(to-s.x)/dt;s.v+=(cl(vv,-9,9)-s.v)*.5;s.x=to}else s.step(to,q[0]*stiff,q[1],dt);x[c]=to+(s.x-to)*so}this.first=false;
  // ---- its own weight: limbs that come down, speed gained and lost, a blow
  const g=p.ah||[0,0];this.up=this.ups.step(0,19,.36,dt)*so;this.fwd=this.fws.step(cl(-g[1]*.004,-.06,.06)*G,12,.5,dt)*so;{const f=cl(-g[1]*.02,-.22,.22)*G,o=cl(g[0]*.02,-.2,.2)*G;this.flopL.step(f+o,8.6,.17,dt);this.flopR.step(f-o,8.3,.17,dt)}
  {const K=this.kick;x.hx+=K.hx.step(0,14,.42,dt);x.ro+=K.ro.step(0,14,.36,dt);x.bd+=K.bd.step(0,15,.36,dt);x.hr+=K.hr.step(0,22,.30,dt);x.ny+=K.ny.step(0,15,.36,dt);x.nk+=K.nk.step(0,16,.36,dt)}
  // ---- standing it rests more on one side, then on the other; and it is never quite still
  {const st=/^(perch|preen|stalk|notice|scream)/.test(n)&&!p.going&&G>.5;if(st&&(this.over-=dt)<0){if(R()<.8)this.side=-this.side;this.over=1.1+2.6*R();this.to=this.side*(.5+.5*R())}const L=this.load.step(st?this.to:0,4.6,.6,dt)*so*(1-this.hush);x.hx+=.035*L;x.ro+=.045*L;x.yw+=.04*L;x.hy-=.010*Math.abs(L);x.cr-=.03*L;x.bd-=.03*L;const q=loud*(1-.6*p.go)*G;x.hx+=.012*D.hx.x*q;x.hz+=.018*D.hz.x*q;x.pt+=.026*D.hz.x*q;x.bd+=.045*D.hx.x*q;x.hy+=.010*D.nk.x*q;x.nk+=.070*D.nk.x*q;x.nu-=.05*D.nk.x*q;x.hr+=.04*D.jaw.x*q;x.fb+=.05*D.hz.x*q}
  // ---- in the air nothing lies still either: the air has lumps, and it answers each of them with one wing or the other
  {const q=A*loud*(n==='dive'?.35:1);x.wu+=.050*D.wu.x*q;x.wa+=.062*D.wa.x*q;x.ws+=.045*D.ws.x*q;x.ro-=.055*D.wa.x*q;x.up+=.075*D.up.x*q;x.pt+=.030*D.up.x*q;x.we+=.05*D.fl.x*q;x.ll+=.05*D.hz.x*q;x.nk+=.04*D.nk.x*q}
  // ---- what it does of itself
  {const wing=x.air>.6,calm=/^perch$/.test(n),hot=/^stalk/.test(n),fly=/^(glide|flap|bank)/.test(n)&&wing;this.next-=dt;if(this.next<0&&!this.act&&(calm||hot||fly)&&live>.9){const near=p.near<4.5,L=(fly?AIRS:calm?CALMS:HOTS).filter(a=>!this.last.includes(a)&&!(ACTS[a][2]?.hot&&(!near||p.going&&a==='feint')));this.do(L[R()*L.length|0]||'clack',fly?.8:1);this.next=(calm?.7:hot?.9:1.4)+(calm?3.4:hot?2.6:4)*R()*R()+this.act.T}
   this.still=this.act?.o.still&&this.w>.3?1:0;const lay=(a,w)=>{const u=a.t/a.T;for(const [c,K,side] of a.K)x[c]+=key(K,u)*a.k*w*(side?a.s:1)*(c==='hz'||c==='hy'?so:1)};
   const z=this.gone;if(z){z.t+=dt;z.w*=Math.exp(-dt*11);if(z.w<.02||z.t>=z.T)this.gone=null;else lay(z,z.w)}
   const a=this.act;if(a){const on=calm||hot||fly;this.w+=((on?1:0)-this.w)*(1-Math.exp(-dt*16));a.t+=dt;if(a.t>=a.T||!on&&this.w<.03){this.act=null;this.w=0}else lay(a,this.w)}}
  // ---- eyes
  this.eyes(dt,x,n,live);
  // ---- breath: each one another. In quicker than out, held before a blow
  this.ex=cl(this.ex+dt*((WORK[n]||0)*.7+.10*p.fl*A+.03*p.go-.07),.08,1);const e=this.ex;this.air+=dt*mix(1.9,7.2,e)*this.q*(1-.85*this.hush)*(n==='die'||n==='fall_land'?0:1);if(this.air>TAU){this.air-=TAU;this.deep=.74+.5*R()+(R()<.10?.5:0);this.q=.82+.36*R()}this.breath=Math.sin(this.air+.5*Math.sin(this.air));this.heave=mix(.8,1.7,e)*this.deep*(n==='die'||n==='fall_land'||n==='fall'?0:1);{const b=this.breath*this.heave;x.ar-=.014*b*G*so;x.hy+=.006*b*G*so;x.nk-=.020*b*G*so;x.fo+=.016*b*G;x.jaw+=(.02+.05*e)*Math.max(0,b)*(e>.35?1:.3)*live}
  x.jaw=Math.max(0,x.jaw)}
 /* it looks. A flick, and then it holds */
 eyes(dt,x,n,live){const p=this.p,R=p.rnd,e=this.e,h=p.P.Head,lk=x.lk*live,air=x.air;let wy=0,wp=0,has=false;if(p.look&&h){const t=p.toH(this.t_??=[0,0,0],...p.look),dx=t[0]-h[0],dy=t[1]-h[1],dz=t[2]-h[2],d=Math.hypot(dx,dz);p.near=Math.hypot(t[0],t[2]);wy=Math.atan2(dx,dz);wp=-Math.atan2(dy,Math.max(.5,d));/* one who stands behind it is looked at over the shoulder he is nearer to, and it does not change its mind at once */if(Math.abs(wy)>2.5&&wy*e.ay<0)wy=-wy;has=true}else p.near=99;
  e.since+=dt;if(has){const off=Math.abs(wy-e.ay)+Math.abs(wp-e.ap);if(off>(p.going?.13:.17)||e.since>e.wait&&off>.03){e.ay=wy+(R()-.5)*.03;e.ap=wp;e.since=0;e.wait=.25+.7*R();if(R()<.22)e.at=(R()-.5)*.5}}
  else if(e.since>e.wait){const s=x.scan;e.ay=(R()+R()-1)*1.45*s;e.ap=((R()-.35)*.6)*s;e.at=(R()-.5)*.55*s;e.since=0;e.wait=.35+2.3*R()*R()+(R()<.2?1.4:0)}
  const w=has?lk:x.scan*live,most=mix(1.75,1.1,air),y=cl(e.ay,-most,most)*w,q=p.name==='notice'?34:24;e.y.step(y,q,.72,dt);e.n.step(y*.72,air>.5?8:9.5,.62,dt);e.p.step(cl(e.ap,-.5,.95)*w*(has?1:.8),q,.74,dt);e.t.step(e.at*w*(has?.5:1),q*.8,.6,dt);this.lookY=e.y.x;this.lookN=cl(e.n.x,this.lookY-.62,this.lookY+.62);this.lookP=e.p.x;this.tilt=e.t.x;this.has=has}
}
