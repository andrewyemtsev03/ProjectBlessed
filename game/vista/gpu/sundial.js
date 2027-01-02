// What the sundial (js/place-sundial.js) has and no other place: a day of its own that begins at sunset, the storm behind the dunes, sand that runs over the ground. Sun, shadows, dust and light in the shade are the red canyon court's (court-*.js, wgsl/court-*.wgsl), taken as they are.
// main.js loads this file for the sundial alone: prepare(g) before the first shader, then the world calls hour, start, step, before and late.
import * as THREE from 'three';import {frame} from './frame.js';import {Trail} from './trail.js';import {Sun} from './court-sun.js';import {Air as Dust,FILES as AIR} from './court-air.js';
export const CLOCK='vista-clock-sundial';
export const FILES=['court-tap','court-soft','court-sight','sundial-thru','court-haze','court-medium','court-heat','court-fill','sundial-lit','sundial-puff',...AIR];
export const prepare=async g=>{g.alias={'moon-tap':'court-tap','moon-soft':'court-soft',sight:'court-sight',thru:'sundial-thru',air:'court-haze',medium:'court-medium','wax-none':'court-fill'};frame.uGridC.value=1.15;await g.load(FILES)};
const START=17.5,CREEP=.05;// the hour of the picture; each visit begins there, and a minute of play takes three from the day. N still turns the hour
// THE WAY OF THE SUN, degrees from the back (-z) to the right, and above the ground. At half past five its light falls past the stone hand on to the pavement
const WAY=[[5.6,128,1],[7,112,16],[9,88,40],[12,20,68],[14.5,-14,52],[16.2,-25,37],[17.5,-32,26],[18.4,-38,16],[19.1,-43,7],[19.6,-46,1]],NIGHT=[[20,60,16],[21.5,44,36],[24.5,0,62],[27,-40,44],[28.9,-62,16]];
// where one sees it: lower than its light comes from, in the dust over the dunes, so that it stands in the picture while the shadows keep their length
const SEEN=[[17.5,-17,4.7],[18.4,-20,3.4],[19.1,-22,1.9],[19.6,-25,-1.2]];
/* light, k: colour and strength of sun or moon. z, s: the sky overhead and low down. plate: the storm's picture, times this; pk: how much of it. disc: the sun itself. haze, far: what the air shines with, near and far off. ray: how much of the light the dust shows. thick: haze. sand: what the wind carries. fire: what is left of a flame beside the sun
   exp .. con: the film. sh, mi, hi: what the grade adds to dark, middle, bright. glow: round the sun. rock: what the sunlit dunes send to each other. soft: half the light's width, as a slope */
const HOURS=[
 {h:.5, name:'moon over the dial',light:[.44,.71,1.38],k:.75,z:[.022,.040,.092],s:[.036,.050,.076],plate:[.040,.052,.085],pk:.8,disc:0,haze:[.0024,.0034,.0050],far:[.010,.014,.021],ray:.16,thick:1,sand:.45,heat:0,exp:1.95,black:.016,sat:1.02,con:1.24,sh:[-.010,.004,.020],mi:[-.010,.002,.016],hi:[0,0,.02],glow:[.004,.006,.010],rock:[.010,.011,.016],soft:.0042,dark:.8,fire:1},
 {h:5,  name:'before sunrise',    light:[1,.62,.40],k:.2,z:[.08,.13,.26],s:[.24,.21,.22],plate:[.15,.14,.18],pk:.8,disc:0,haze:[.010,.0095,.011],far:[.05,.046,.052],ray:.3,thick:1.2,sand:.35,heat:0,exp:1.5,black:.016,sat:.98,con:1.2,sh:[-.004,.002,.012],mi:[0,0,.008],hi:[.02,.01,0],glow:[.05,.03,.02],rock:[.04,.030,.024],soft:.0032,dark:.4,fire:.6},
 {h:7.5,name:'morning',           light:[1,.78,.55],k:11,z:[.21,.32,.58],s:[.50,.46,.48],plate:[.95,.98,1.1],pk:.85,disc:0,haze:[.020,.015,.012],far:[.25,.21,.17],ray:.12,thick:1.1,sand:.5,heat:.2,exp:.92,black:.004,sat:1.02,con:1.34,sh:[-.03,.01,.09],mi:[-.01,0,.008],hi:[.35,.22,.08],glow:[.4,.26,.14],rock:[.60,.33,.14],soft:.0032,dark:.05,fire:.25},
 {h:12, name:'white noon',        light:[1,.90,.76],k:15.5,z:[.27,.40,.70],s:[.66,.62,.60],plate:[1.25,1.30,1.45],pk:.85,disc:0,haze:[.028,.022,.017],far:[.40,.33,.25],ray:.12,thick:1.2,sand:.9,heat:1,exp:.70,black:.004,sat:1.0,con:1.36,sh:[-.03,.01,.08],mi:[-.012,0,.008],hi:[.4,.28,.14],glow:[.42,.36,.26],rock:[.85,.52,.25],soft:.0032,dark:0,fire:.12},
 {h:15.5,name:'afternoon',        light:[1,.80,.56],k:14.5,z:[.23,.33,.58],s:[.62,.50,.42],plate:[1.25,1.20,1.15],pk:.92,disc:0,haze:[.024,.017,.011],far:[.40,.29,.18],ray:.12,thick:1.15,sand:1,heat:.8,exp:.78,black:.004,sat:1.03,con:1.36,sh:[-.03,.01,.08],mi:[-.012,0,.008],hi:[.45,.28,.10],glow:[.42,.29,.16],rock:[.75,.43,.18],soft:.0032,dark:0,fire:.13},
 {h:17.5,name:'the sun over the storm',light:[1,.655,.345],k:13,z:[.11,.142,.255],s:[.29,.175,.105],plate:[1.20,.96,.74],pk:1,disc:1,haze:[.013,.0072,.0032],far:[.44,.215,.070],ray:.060,thick:.85,sand:1,heat:.4,exp:.80,black:.006,sat:1.10,con:1.42,sh:[-.02,.002,.05],mi:[-.008,-.001,.006],hi:[.5,.25,.04],glow:[.85,.48,.17],rock:[.52,.27,.10],soft:.0036,dark:.05,fire:.2},
 {h:18.5,name:'red evening',      light:[1,.52,.23],k:9,z:[.125,.155,.29],s:[.36,.21,.14],plate:[1.0,.74,.58],pk:1,disc:.75,haze:[.022,.012,.0065],far:[.34,.16,.065],ray:.2,thick:1.35,sand:.8,heat:.1,exp:.98,black:.006,sat:1.0,con:1.30,sh:[-.02,.005,.06],mi:[-.004,-.002,.006],hi:[.4,.14,.01],glow:[.75,.32,.09],rock:[.32,.14,.05],soft:.0040,dark:.2,fire:.36},
 {h:19.5,name:'the sun is gone',  light:[1,.40,.18],k:.2,z:[.085,.105,.21],s:[.22,.13,.12],plate:[.34,.24,.22],pk:.95,disc:0,haze:[.011,.0075,.0075],far:[.10,.058,.042],ray:.4,thick:1.3,sand:.5,heat:0,exp:1.55,black:.012,sat:.98,con:1.2,sh:[-.004,.002,.014],mi:[0,0,.008],hi:[.02,.004,0],glow:[.12,.045,.016],rock:[.05,.025,.016],soft:.0042,dark:.45,fire:.7},
 {h:20.8,name:'nightfall',        light:[.46,.73,1.34],k:.5,z:[.028,.048,.106],s:[.050,.058,.086],plate:[.055,.066,.10],pk:.8,disc:0,haze:[.0040,.0048,.0066],far:[.018,.021,.030],ray:.18,thick:1.1,sand:.5,heat:0,exp:1.9,black:.016,sat:1.0,con:1.24,sh:[-.009,.004,.019],mi:[-.008,.002,.014],hi:[0,0,.02],glow:[.005,.007,.011],rock:[.012,.012,.016],soft:.0042,dark:.7,fire:.95}];
// one smooth curve through given points, which never goes beyond them (Fritsch and Carlson). day: it runs on through midnight
const curve=(x0,y0,day)=>{const l=x0.length,x=day?[x0[l-1]-24,...x0,x0[0]+24,x0[1]+24]:x0,y=day?[y0[l-1],...y0,y0[0],y0[1]]:y0,n=x.length,h=[],s=[],m=[];for(let i=0;i<n-1;i++){h[i]=x[i+1]-x[i];s[i]=(y[i+1]-y[i])/h[i]}for(let i=0;i<n;i++){const a=s[Math.max(0,i-1)],b=s[Math.min(n-2,i)],p=h[Math.max(0,i-1)],q=h[Math.min(n-2,i)];m[i]=i&&i<n-1?(a*b<=0?0:3*(p+q)/((2*q+p)/a+(q+2*p)/b)):a}
 return t=>{let i=0;while(i<n-2&&t>x[i+1])i++;const H=h[i],u=Math.min(1,Math.max(0,(t-x[i])/H)),v=u*u,w=v*u;return(2*w-3*v+1)*y[i]+(w-2*v+u)*H*m[i]+(3*v-2*w)*y[i+1]+(w-v)*H*m[i+1]}};
const X=HOURS.map(q=>q.h),LOOK=Object.keys(HOURS[0]).filter(k=>k!=='h'&&k!=='name').map(k=>[k,Array.isArray(HOURS[0][k])?HOURS[0][k].map((_,i)=>curve(X,HOURS.map(q=>q[k][i]),true)):curve(X,HOURS.map(q=>q[k]),true)]);
const way=W=>{const x=W.map(q=>q[0]);return{from:x[0],to:x[x.length-1],az:curve(x,W.map(q=>q[1])),el:curve(x,W.map(q=>q[2]))}},SUN=way(WAY),MOON=way(NIGHT),EYE=way(SEEN),R=Math.PI/180,sm=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
const to=(v,az,el)=>v.set(Math.sin(az*R)*Math.cos(el*R),Math.sin(el*R),-Math.cos(az*R)*Math.cos(el*R)),DUST=new THREE.Vector3(1,.76,.46),FILL=3.5,RIM=3.4;
const PUFFS=640,GRAINS=2048;// as many as court-air.js keeps
// the court's sand in the air, but nothing falls off a ledge here
class Air extends Dust{constructor(w,p){super(w,{...p,falls:[{top:[0,-60,0],to:[0,-61,0],width:.1}]});this.falls=[];this.f.fill(0);/* lit as sand is in this low sun: wgsl/sundial-puff.wgsl */for(const [k,n] of [['puff','Puff'],['grain','Grain']])this.k[k]=w.g.draw('sundial '+k,['sundial-puff'],{vs:'v'+n,fs:'f'+n,targets:['rgba16float'],blend:'over'})}
 /* whoever throws drops of water says so with a 2 before their size (js/hero-wade.js, the beach's shore-dust.js). Here that would be a grain two metres wide: a flat disc before the whole picture */grain(x,y,z,vx,vy,vz,s){super.grain(x,y,z,vx,vy,vz,/* 4 and 6: chips of stone (sundial-puff.wgsl) */s>=4&&s<8?s:s%2)}
 draw(pass,tD){const k=this.k,r={tD,S:this.s,D:this.db,U:this.ub,Q:this.q},go=(p,n)=>{if(!(n>=1))return;p.use(pass,r);pass.draw(6,Math.round(n))};go(k.mote,1500*this.t);go(k.blow,2400*this.t);if(frame.uTime.value-this.live<3.2){go(k.puff,PUFFS);go(k.grain,GRAINS)}}}
export class Sundial{
 static weather(w){return new Air(w,w.place)}
 constructor(world){this.w=world;const p=world.place;this.soil=true;this.sun=new Sun(world);this.now={};this.d=new THREE.Vector3();this.e=new THREE.Vector3();world.g.share0={stain:world.g.of(p.storm)};world.trail=new Trail(world.g,p,world.tier.trail);
  /* where the clock was left does not count here: main.js reads it after this */try{localStorage.removeItem(CLOCK)}catch{}const c=world.clock;c.hours=START;c.haste=1;c.rate=CREEP;
  this.fog=p.fog;this.heat=world.g.kernel('hot ground',['court-heat']);this.vx=this.vz=this.speed=0;frame.uWinB.value.set(47*R,12.5*R,1,0)}
 // what time it is, and all that follows from it, written once a frame into the numbers every shader reads
 hour(h){const o=this.now,F=frame,L=this.w.place.look,c=this.w.clock,f=this.fog;for(const [k,v] of LOOK)o[k]=Array.isArray(v)?v.map(q=>q(h)):v(h);
  const day=h>=SUN.from&&h<=SUN.to,W=day?SUN:MOON,t=!day&&h<12?h+24:h,up=t>=W.from&&t<=W.to,k=up?sm(0,.5,t-W.from)*sm(0,.5,W.to-t):0;this.sun.aim(to(this.d,W.az(t),W.el(t)));
  /* the disc is in the picture only toward evening; earlier it stands high and out of sight, where its light comes from */const g=sm(16.2,17.5,h)*(1-sm(19.5,19.7,h)),q=Math.min(Math.max(h,EYE.from),EYE.to);to(this.e,EYE.az(q),EYE.el(q)).lerp(this.d,1-g).normalize();F.uWinP.value.set(this.e.x,this.e.y,this.e.z,1.2*R);F.uWinB.value.z=Math.max(0,o.disc)*g;F.uWinA.value.set(...o.plate,o.pk);
  F.uMoonCol.value.set(...o.light).multiplyScalar(up?o.k*k:0);F.uMoonSoft.value=o.soft;F.uSkyA.value.set(0,0,0);F.uSkyZ.value.set(...o.z);F.uSkyH.value.set(...o.s);F.uSunA.value.set(...o.glow,0);F.uSunB.value.set(...o.rock,0);
  F.uFogC.value.set(...o.haze);F.uFogF.value.set(...o.far);F.uFogM.value.copy(F.uMoonCol.value).multiply(DUST).multiplyScalar(o.ray);F.uFog.value.x=f.density*o.thick;F.uFog.value.z=f.floor*o.thick;F.uVeil.value.x=f.veil.density*o.sand;F.uShaft.value.z=0;F.uFlake.value.set(...o.s).multiplyScalar(.17);F.uBankD.value.set(...o.far).multiplyScalar(.62);F.uSand.value.set(o.sand,o.heat,FILL,RIM);
  L.exp=o.exp;L.black=o.black;L.sat=o.sat;L.con=o.con;L.shadows=o.sh;L.mids=o.mi;L.highs=o.hi;c.dark=Math.max(0,o.dark);c.name=(HOURS.filter(q=>q.h<=h+1e-6).pop()||HOURS[HOURS.length-1]).name;this.w.hours.now.fire=o.fire;return false}
 tier(t){this.sun.tier(t)}
 get map(){return this.sun.map}
 get air(){return this.w.weather.res}
 eye(){this.sun.fit();return this.sun.A}
 start(){if(this.w.subject)this.known(this.w.subject.root)}
 // whoever moves here is told to the light by a mark on his surfaces, so that sunlit sand and sky light him finely (wgsl/court-fill.wgsl). k: how much of it he takes. The enemy says it once, when he comes in
 known(root,k=1){root.traverse(m=>{const M=m.material;if(!m.isMesh||!M?.again||M.userData.known)return;M.userData.known=true;const p=M.userData.o.paint;M.again({paint:c=>{p?.(c);c.cover.assign(k)}})})}
 step(dt,t){const s=this.w.subject;{const q=this.was??={x:s?.p.x||0,z:s?.p.z||0};if(s&&dt>0){let vx=(s.p.x-q.x)/dt,vz=(s.p.z-q.z)/dt;if(Math.hypot(vx,vz)>14)vx=vz=0;const k=1-Math.exp(-dt*16);this.vx+=(vx-this.vx)*k;this.vz+=(vz-this.vz)*k;this.speed=Math.hypot(this.vx,this.vz);q.x=s.p.x;q.z=s.p.z}}
  this.w.weather.step(dt,t);if(this.w.clock.to!==null)this.jump=.7;else if(this.jump>0)this.jump-=dt;this.w.probes.haste=this.jump>0?2.5:1}
 before(){}
 late(e){this.sun.draw(e)}
 resize(){}
 tiles(){}
}
