// What the town (js/place-town.js) has and no other place: a clear morning that hardly moves on, mist deep in the gorge under it, gulls far below. Sun and shadows are those of the Lost Shore (shore-sun.js: the fine map goes along with him, the coarse one holds the whole gorge), dust and the light on whoever stands in the sun are the red canyon court's. The falls and their spray: gpu/town-water.js.
// Its own: wgsl/town-haze.wgsl (the air, with the mist), wgsl/town-thru.wgsl (the sky, and how little light comes down), wgsl/town-fill.wgsl (what this paving sends back).
// main.js loads this file for the town alone: prepare(g) before the first shader, then the world calls hour, start, step, before and late.
import * as THREE from 'three';import {frame} from './frame.js';import {Trail} from './trail.js';import {Sun} from './shore-sun.js';import {Water,Smoke} from './town-water.js';import {Air as Dust,FILES as AIR} from './court-air.js';import {Swing} from './town-sway.js';
export const CLOCK='vista-clock-town';
export const FILES=['court-tap','court-soft','court-sight','town-thru','town-haze','court-medium','town-fill','town-water','town-at','town-smoke','town-sway',...AIR];
export const prepare=async g=>{g.alias={'moon-tap':'court-tap','moon-soft':'court-soft',sight:'court-sight',thru:'town-thru',air:'town-haze',medium:'court-medium','wax-none':'town-fill'};frame.uGridC.value=1.2;await g.load(FILES)};
// each visit begins at half past nine; in an hour of play it goes on to LAST and stays there, so that the shadows of the chains stay long
const START=9.5,LAST=10.1,CREEP=.0024;
// THE WAY OF THE SUN, degrees from north over east, and above the ground
const WAY=[[5.8,74,1],[7.5,88,17],[9.5,106,37],[11,128,50],[13,182,60],[15,232,49],[17,262,26],[18.8,284,1]],NIGHT=[[19.4,90,12],[22.5,140,42],[25,190,55],[28,240,34],[29.6,264,10]];
/* light, k: colour and strength of sun or moon. z, s: the sky overhead and low down. haze, far: what the air shines with, near and far off. ray: how much of the light the air shows. thick: haze. exp .. con: the film. sh, mi, hi: what the grade adds to dark, middle, bright. glow: round the sun. rock: what the sunlit stone sends out. soft: half the light's width, as a slope. mist: what the mist in the gorge sends back */
const HOURS=[
 {h:.5, name:'moon over the town', light:[.46,.70,1.25],k:1.0,z:[.024,.042,.094],s:[.044,.062,.098],haze:[.0022,.0032,.0048],far:[.010,.015,.022],ray:.12,thick:1,exp:1.75,black:.010,sat:1.0,con:1.20,sh:[-.006,.002,.014],mi:[-.008,.001,.012],hi:[0,0,.02],glow:[.006,.009,.014],rock:[.014,.017,.022],soft:.006,dark:.7,fire:1},
 {h:5.4,name:'before sunrise',     light:[1,.62,.42],k:.3,z:[.10,.16,.30],s:[.32,.27,.28],haze:[.010,.010,.012],far:[.06,.06,.07],ray:.2,thick:1.2,exp:1.35,black:.008,sat:1.0,con:1.18,sh:[-.004,.002,.012],mi:[0,0,.008],hi:[.02,.01,0],glow:[.10,.06,.04],rock:[.06,.05,.045],soft:.006,dark:.3,fire:.6},
 {h:7.5,name:'early morning',      light:[1,.76,.52],k:11,z:[.19,.31,.60],s:[.50,.48,.52],haze:[.014,.015,.018],far:[.22,.22,.23],ray:.09,thick:1.15,exp:.92,black:0,sat:1.02,con:1.24,sh:[-.02,.006,.05],mi:[-.006,0,.006],hi:[.20,.12,.05],glow:[.42,.30,.18],rock:[.40,.33,.25],soft:.0048,dark:0,fire:.25},
 {h:9.5,name:'a clear morning',    light:[1,.86,.68],k:14.2,z:[.21,.36,.70],s:[.48,.54,.64],haze:[.011,.015,.021],far:[.19,.25,.32],ray:.06,thick:1,exp:.80,black:.002,sat:1.03,con:1.28,sh:[-.02,.007,.05],mi:[-.006,0,.006],hi:[.20,.13,.06],glow:[.40,.35,.26],rock:[.52,.45,.36],soft:.0046,dark:0,fire:.15},
 {h:13, name:'noon',               light:[1,.93,.82],k:15.5,z:[.24,.42,.80],s:[.54,.61,.72],haze:[.012,.017,.024],far:[.20,.27,.35],ray:.05,thick:1,exp:.74,black:0,sat:1.03,con:1.25,sh:[-.02,.008,.05],mi:[-.006,0,.006],hi:[.14,.12,.08],glow:[.40,.38,.32],rock:[.68,.60,.50],soft:.0046,dark:0,fire:.12},
 {h:16.6,name:'late afternoon',    light:[1,.77,.52],k:12.5,z:[.19,.32,.62],s:[.54,.50,.52],haze:[.014,.015,.017],far:[.24,.23,.24],ray:.08,thick:1.1,exp:.88,black:0,sat:1.03,con:1.25,sh:[-.02,.006,.05],mi:[-.006,0,.006],hi:[.22,.13,.05],glow:[.45,.34,.20],rock:[.42,.34,.25],soft:.0048,dark:0,fire:.2},
 {h:18.2,name:'evening',           light:[1,.56,.27],k:7,z:[.13,.19,.38],s:[.50,.35,.28],haze:[.015,.012,.011],far:[.22,.16,.13],ray:.14,thick:1.2,exp:1.05,black:.002,sat:1.02,con:1.22,sh:[-.014,.004,.05],mi:[-.004,-.001,.006],hi:[.28,.12,.02],glow:[.60,.32,.13],rock:[.20,.14,.09],soft:.0054,dark:.1,fire:.35},
 {h:19.2,name:'the sun is gone',   light:[1,.44,.22],k:.2,z:[.09,.12,.24],s:[.27,.19,.17],haze:[.009,.008,.009],far:[.09,.065,.056],ray:.2,thick:1.2,exp:1.40,black:.006,sat:1.0,con:1.18,sh:[-.004,.002,.014],mi:[0,0,.008],hi:[.02,.006,0],glow:[.14,.06,.03],rock:[.06,.04,.03],soft:.006,dark:.4,fire:.7},
 {h:20.6,name:'nightfall',         light:[.48,.72,1.22],k:.7,z:[.030,.052,.110],s:[.060,.074,.104],haze:[.0036,.0046,.0064],far:[.017,.022,.031],ray:.14,thick:1.1,exp:1.7,black:.010,sat:1.0,con:1.20,sh:[-.006,.002,.014],mi:[-.007,.001,.012],hi:[0,0,.02],glow:[.008,.010,.015],rock:[.016,.018,.022],soft:.006,dark:.6,fire:.95}];
// one smooth curve through given points, which never goes beyond them (Fritsch and Carlson; as in gpu/sundial.js). day: it runs on through midnight
const curve=(x0,y0,day)=>{const l=x0.length,x=day?[x0[l-1]-24,...x0,x0[0]+24,x0[1]+24]:x0,y=day?[y0[l-1],...y0,y0[0],y0[1]]:y0,n=x.length,h=[],s=[],m=[];for(let i=0;i<n-1;i++){h[i]=x[i+1]-x[i];s[i]=(y[i+1]-y[i])/h[i]}for(let i=0;i<n;i++){const a=s[Math.max(0,i-1)],b=s[Math.min(n-2,i)],p=h[Math.max(0,i-1)],q=h[Math.min(n-2,i)];m[i]=i&&i<n-1?(a*b<=0?0:3*(p+q)/((2*q+p)/a+(q+2*p)/b)):a}
 return t=>{let i=0;while(i<n-2&&t>x[i+1])i++;const H=h[i],u=Math.min(1,Math.max(0,(t-x[i])/H)),v=u*u,w=v*u;return(2*w-3*v+1)*y[i]+(w-2*v+u)*H*m[i]+(3*v-2*w)*y[i+1]+(w-v)*H*m[i+1]}};
const X=HOURS.map(q=>q.h),LOOK=Object.keys(HOURS[0]).filter(k=>k!=='h'&&k!=='name').map(k=>[k,Array.isArray(HOURS[0][k])?HOURS[0][k].map((_,i)=>curve(X,HOURS.map(q=>q[k][i]),true)):curve(X,HOURS.map(q=>q[k]),true)]);
const way=W=>{const x=W.map(q=>q[0]);return{from:x[0],to:x[x.length-1],az:curve(x,W.map(q=>q[1])),el:curve(x,W.map(q=>q[2]))}},SUN=way(WAY),MOON=way(NIGHT),R=Math.PI/180,sm=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
const to=(v,az,el)=>v.set(Math.sin(az*R)*Math.cos(el*R),Math.sin(el*R),-Math.cos(az*R)*Math.cos(el*R)),FILL=1.5,RIM=1.2,PUFFS=640,GRAINS=2048;// as many as court-air.js keeps
// the court's fine dust in the sun and what his feet raise; no sand runs here
class Air extends Dust{constructor(w,p){super(w,{...p,falls:[{top:[0,-90,0],to:[0,-91,0],width:.1}]});this.falls=[];this.f.fill(0)}
 draw(pass,tD){const k=this.k,r={tD,S:this.s,D:this.db,U:this.ub,Q:this.q},go=(p,n)=>{if(!(n>=1))return;p.use(pass,r);pass.draw(6,Math.round(n))};go(k.mote,700*this.t);if(frame.uTime.value-this.live<3.2){go(k.puff,PUFFS);go(k.grain,GRAINS)}}}
export class Town{
 static weather(w){return new Air(w,w.place)}
 constructor(world){this.w=world;const p=world.place;this.soil=true;this.sun=new Sun(world);this.now={};this.d=new THREE.Vector3();world.trail=new Trail(world.g,p,world.tier.trail);this.falls=new Water(world,p.waters);/* shore-sun.js asks it for the shadows of what goes in the wind */this.plants=new Swing(world);if(p.smoke?.length)this.smoke=new Smoke(world,p.smoke);
  /* where the clock was left does not count here: main.js reads it after this */try{localStorage.removeItem(CLOCK)}catch{}const c=world.clock;c.hours=START;c.haste=1;c.rate=CREEP;this.fog=p.fog;this.vx=this.vz=this.speed=0}
 // what time it is, and all that follows from it, written once a frame into the numbers every shader reads
 hour(h){const o=this.now,F=frame,L=this.w.place.look,c=this.w.clock,f=this.fog;if(c.rate===CREEP&&c.to===null&&h>=LAST&&h<LAST+.1)c.rate=0;for(const [k,v] of LOOK)o[k]=Array.isArray(v)?v.map(q=>q(h)):v(h);
  const day=h>=SUN.from&&h<=SUN.to,W=day?SUN:MOON,t=!day&&h<12?h+24:h,up=t>=W.from&&t<=W.to,k=up?sm(0,.5,t-W.from)*sm(0,.5,W.to-t):0;this.sun.aim(to(this.d,W.az(t),W.el(t)));
  F.uMoonCol.value.set(...o.light).multiplyScalar(up?o.k*k:0);F.uMoonSoft.value=o.soft;F.uSkyA.value.set(0,0,0);F.uSkyZ.value.set(...o.z);F.uSkyH.value.set(...o.s);F.uSunA.value.set(...o.glow,0);F.uSunB.value.set(...o.rock,0);
  F.uFogC.value.set(...o.haze);F.uFogF.value.set(...o.far);F.uFogM.value.copy(F.uMoonCol.value).multiplyScalar(o.ray);F.uFog.value.x=f.density*o.thick;F.uFog.value.z=f.floor*o.thick;F.uVeil.value.x=0;F.uShaft.value.z=0;F.uFlake.value.set(...o.s).multiplyScalar(.17);F.uBankD.value.set(...o.far).multiplyScalar(.62);F.uSand.value.set(0,0,FILL,RIM);
  L.exp=o.exp;L.black=o.black;L.sat=o.sat;L.con=o.con;L.shadows=o.sh;L.mids=o.mi;L.highs=o.hi;c.dark=Math.max(0,o.dark);c.name=(HOURS.filter(q=>q.h<=h+1e-6).pop()||HOURS[HOURS.length-1]).name;this.w.hours.now.fire=o.fire;return false}
 tier(t){this.sun.tier(t)}
 get map(){return this.sun.map}
 get air(){return this.w.weather.res}
 eye(){this.sun.fit();return this.sun.A}
 start(){if(this.w.subject)this.known(this.w.subject.root)}
 // whoever moves here is told to the light by a mark on his surfaces, so that sunlit stone and sky light him finely (wgsl/town-fill.wgsl). k: how much of it he takes
 known(root,k=1){root.traverse(m=>{const M=m.material;if(!m.isMesh||!M?.again||M.userData.known)return;M.userData.known=true;const p=M.userData.o.paint;M.again({paint:c=>{p?.(c);c.cover.assign(k)}})})}
 step(dt,t){const s=this.w.subject;{const q=this.was??={x:s?.p.x||0,z:s?.p.z||0};if(s)this.sun.follow(s.p);/* the hearth of the Rest Place and the Smithy's forge burn only as long as the eye can see them */if(s){const W=this.w,R=W.fires,F=W.place.fires;this.forge??=F[1]&&R.add({n:[48,56,48],cell:.042,at:F[1].pos,bed:.60,high:.17,burn:2.0,lift:6.2,swirl:2.0,seed:.67,bright:F[1].bright,look:false});[R.big,this.forge].forEach((b,i)=>{if(!b)return;b.on=Math.hypot(s.p.x-F[i].pos[0],s.p.z-F[i].pos[2])<32;const e=R.ps[i];if(e&&e!==R.torch?.sp)e.off=!b.on})}if(s&&dt>0){let vx=(s.p.x-q.x)/dt,vz=(s.p.z-q.z)/dt;if(Math.hypot(vx,vz)>14)vx=vz=0;const k=1-Math.exp(-dt*16);this.vx+=(vx-this.vx)*k;this.vz+=(vz-this.vz)*k;this.speed=Math.hypot(this.vx,this.vz);q.x=s.p.x;q.z=s.p.z}}
  this.w.weather.step(dt,t);if(this.w.clock.to!==null)this.jump=.7;else if(this.jump>0)this.jump-=dt;this.w.probes.haste=this.jump>0?2.5:1}
 before(){}
 late(e){this.sun.draw(e)}
 resize(){}
 tiles(){}
}
