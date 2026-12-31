// What the Lost Shore (js/place-shore.js) has and no other place: a bright day that hardly moves on, a sea (gpu/shore-sea.js), leaves in the wind (gpu/shore-plants.js), and a sun whose fine shadows go along with the hero (gpu/shore-sun.js).
// Its haze and the light the ground throws on whoever stands on it are the red canyon court's (court-*.js, wgsl/court-*.wgsl), with its own colours (wgsl/shore-thru.wgsl, wgsl/shore-fill.wgsl); dust and drops under his feet stand in gpu/shore-dust.js.
// main.js loads this file for the shore alone: prepare(g) before the first shader, then the world calls hour, start, step, before, grow, late and water.
import * as THREE from 'three';import {frame} from './frame.js';import {Tracks,FILES as TRACKS} from './shore-trail.js';import {Sun} from './shore-sun.js';import {Air,FILES as AIR} from './shore-dust.js';import {Open,FILES as OPEN} from './court-open.js';import {Sea,FILES as SEA} from './shore-sea.js';import {Plants,FILES as LEAF} from './shore-plants.js';import {wade} from '../js/shore-wade.js';
export const CLOCK='vista-clock-shore';
export const FILES=['court-tap','court-soft','court-sight','shore-thru','court-haze','court-medium','shore-fill',...OPEN,...AIR,...SEA,...LEAF,...TRACKS];
export const prepare=async g=>{g.alias={'moon-tap':'court-tap','moon-soft':'court-soft',sight:'court-sight',thru:'shore-thru',air:'court-haze',medium:'court-medium','wax-none':'shore-fill'};frame.uGridC.value=1.2;await g.load(FILES)};
// a clear afternoon. Each visit begins there, the sun 51 degrees high; in fifty minutes of play it goes on to LAST and stays there, 46 degrees high. No lower: the shadow of a flyer is the warning that it dives, and with a low sun it falls outside the picture (87 of 100 lie inside at 45 degrees, 69 at 35: tools/vista/shore-foes/flyer/ANIMATION.md). N still turns the hour
const START=14.6,LAST=15,CREEP=.008;
// THE WAY OF THE SUN, degrees from the back (-z) to the right (+x), and above the ground. It rises over the headland, stands over the sea at noon and goes down behind the cove
const WAY=[[5.8,82,1],[7.5,96,22],[9.5,116,48],[12,178,76],[13.4,232,66],[14.6,252,51],[16,264,33],[17.4,272,15],[18.6,278,1]],NIGHT=[[19.2,60,12],[22,120,40],[25,190,58],[28,240,36],[29.4,262,12]];
/* light, k: colour and strength of sun or moon. z, s: the sky overhead and low down. haze, far: what the air shines with, near and far off. ray: how much of the light the air shows. thick: haze. exp .. con: the film. sh, mi, hi: what the grade adds to dark, middle, bright. glow: round the sun. rock: what the sunlit beach sends out. soft: half the light's width, as a slope: wider than the real sun's, so that the shadow of one who hangs high up is soft and grows sharp as he comes down. sea: how bright its depth is */
const HOURS=[
 {h:.5, name:'moon over the sea', light:[.46,.70,1.25],k:1.1,z:[.026,.046,.100],s:[.050,.072,.110],haze:[.0022,.0032,.0048],far:[.010,.015,.022],ray:.12,thick:1,exp:1.75,black:.010,sat:1.0,con:1.20,sh:[-.006,.002,.014],mi:[-.008,.001,.012],hi:[0,0,.02],glow:[.006,.009,.014],rock:[.016,.018,.024],soft:.018,dark:.7,fire:1},
 {h:5.4,name:'before sunrise',    light:[1,.62,.42],k:.3,z:[.10,.16,.30],s:[.34,.28,.28],haze:[.010,.010,.012],far:[.06,.06,.07],ray:.2,thick:1.2,exp:1.35,black:.008,sat:1.0,con:1.18,sh:[-.004,.002,.012],mi:[0,0,.008],hi:[.02,.01,0],glow:[.10,.06,.04],rock:[.06,.05,.045],soft:.018,dark:.3,fire:.6},
 {h:7.5,name:'morning',           light:[1,.80,.58],k:11.5,z:[.20,.33,.63],s:[.52,.52,.58],haze:[.014,.016,.020],far:[.20,.22,.25],ray:.08,thick:1.1,exp:.88,black:0,sat:1.04,con:1.24,sh:[-.02,.006,.05],mi:[-.006,0,.006],hi:[.18,.12,.05],glow:[.40,.30,.19],rock:[.60,.46,.32],soft:.018,dark:0,fire:.25},
 {h:10, name:'forenoon',          light:[1,.89,.74],k:14.5,z:[.24,.40,.76],s:[.54,.60,.70],haze:[.013,.018,.024],far:[.20,.27,.34],ray:.06,thick:1,exp:.78,black:0,sat:1.05,con:1.24,sh:[-.02,.008,.05],mi:[-.006,0,.006],hi:[.16,.12,.07],glow:[.40,.36,.28],rock:[.86,.69,.50],soft:.018,dark:0,fire:.14},
 {h:12.5,name:'noon',             light:[1,.93,.82],k:15.5,z:[.25,.43,.82],s:[.56,.63,.74],haze:[.013,.018,.025],far:[.20,.28,.36],ray:.05,thick:1,exp:.74,black:0,sat:1.05,con:1.24,sh:[-.02,.008,.05],mi:[-.006,0,.006],hi:[.14,.12,.08],glow:[.40,.38,.32],rock:[.98,.80,.59],soft:.018,dark:0,fire:.12},
 {h:14.6,name:'a clear afternoon',light:[1,.89,.74],k:15,z:[.245,.415,.79],s:[.56,.61,.70],haze:[.013,.018,.024],far:[.20,.27,.34],ray:.06,thick:1,exp:.76,black:0,sat:1.06,con:1.25,sh:[-.02,.008,.05],mi:[-.006,0,.006],hi:[.16,.12,.07],glow:[.40,.36,.28],rock:[.90,.72,.52],soft:.018,dark:0,fire:.13},
 {h:16.6,name:'late afternoon',   light:[1,.78,.54],k:12.5,z:[.20,.33,.64],s:[.56,.52,.54],haze:[.015,.016,.018],far:[.24,.24,.25],ray:.08,thick:1.1,exp:.86,black:0,sat:1.05,con:1.25,sh:[-.02,.006,.05],mi:[-.006,0,.006],hi:[.22,.13,.05],glow:[.45,.34,.20],rock:[.62,.46,.30],soft:.018,dark:0,fire:.2},
 {h:18.2,name:'evening',          light:[1,.56,.27],k:7.5,z:[.14,.20,.40],s:[.52,.36,.28],haze:[.016,.012,.011],far:[.24,.17,.13],ray:.14,thick:1.2,exp:1.02,black:.002,sat:1.03,con:1.22,sh:[-.014,.004,.05],mi:[-.004,-.001,.006],hi:[.28,.12,.02],glow:[.60,.32,.13],rock:[.28,.17,.10],soft:.018,dark:.1,fire:.35},
 {h:19.2,name:'the sun is gone',  light:[1,.44,.22],k:.2,z:[.09,.12,.24],s:[.28,.19,.17],haze:[.009,.008,.009],far:[.09,.065,.056],ray:.2,thick:1.2,exp:1.40,black:.006,sat:1.0,con:1.18,sh:[-.004,.002,.014],mi:[0,0,.008],hi:[.02,.006,0],glow:[.14,.06,.03],rock:[.06,.04,.03],soft:.018,dark:.4,fire:.7},
 {h:20.6,name:'nightfall',        light:[.48,.72,1.22],k:.75,z:[.032,.056,.118],s:[.066,.080,.112],haze:[.0036,.0046,.0064],far:[.017,.022,.031],ray:.14,thick:1.1,exp:1.7,black:.010,sat:1.0,con:1.20,sh:[-.006,.002,.014],mi:[-.007,.001,.012],hi:[0,0,.02],glow:[.008,.010,.015],rock:[.018,.019,.024],soft:.018,dark:.6,fire:.95}];
// one smooth curve through given points, which never goes beyond them (Fritsch and Carlson; as in gpu/sundial.js). day: it runs on through midnight
const curve=(x0,y0,day)=>{const l=x0.length,x=day?[x0[l-1]-24,...x0,x0[0]+24,x0[1]+24]:x0,y=day?[y0[l-1],...y0,y0[0],y0[1]]:y0,n=x.length,h=[],s=[],m=[];for(let i=0;i<n-1;i++){h[i]=x[i+1]-x[i];s[i]=(y[i+1]-y[i])/h[i]}for(let i=0;i<n;i++){const a=s[Math.max(0,i-1)],b=s[Math.min(n-2,i)],p=h[Math.max(0,i-1)],q=h[Math.min(n-2,i)];m[i]=i&&i<n-1?(a*b<=0?0:3*(p+q)/((2*q+p)/a+(q+2*p)/b)):a}
 return t=>{let i=0;while(i<n-2&&t>x[i+1])i++;const H=h[i],u=Math.min(1,Math.max(0,(t-x[i])/H)),v=u*u,w=v*u;return(2*w-3*v+1)*y[i]+(w-2*v+u)*H*m[i]+(3*v-2*w)*y[i+1]+(w-v)*H*m[i+1]}};
const X=HOURS.map(q=>q.h),LOOK=Object.keys(HOURS[0]).filter(k=>k!=='h'&&k!=='name').map(k=>[k,Array.isArray(HOURS[0][k])?HOURS[0][k].map((_,i)=>curve(X,HOURS.map(q=>q[k][i]),true)):curve(X,HOURS.map(q=>q[k]),true)]);
const way=W=>{const x=W.map(q=>q[0]);return{from:x[0],to:x[x.length-1],az:curve(x,W.map(q=>q[1])),el:curve(x,W.map(q=>q[2]))}},SUN=way(WAY),MOON=way(NIGHT),R=Math.PI/180,sm=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
const to=(v,az,el)=>v.set(Math.sin(az*R)*Math.cos(el*R),Math.sin(el*R),-Math.cos(az*R)*Math.cos(el*R)),FILL=1.9,RIM=1.4;
const NOWHERE=new THREE.Sphere(new THREE.Vector3(0,-1e6,0),0);
export class Shore{
 static weather(w){return new Air(w,w.place)}
 constructor(world){this.w=world;const p=world.place;this.soil=true;this.sun=new Sun(world);this.now={};this.d=new THREE.Vector3();world.trail=new Tracks(world.g,p,world.tier.trail,()=>world.subject?.p);
  /* where the clock was left does not count here: main.js reads it after this */try{localStorage.removeItem(CLOCK)}catch{}const c=world.clock;c.hours=START;c.haste=1;c.rate=CREEP;
  this.fog=p.fog;this.open=new Open(world,[]);this.vx=this.vz=this.speed=0;this.sea=new Sea(world);this.plants=new Plants(world,p.plants);this.plants.points(world.probes)}
 // what time it is, and all that follows from it, written once a frame into the numbers every shader reads
 hour(h){const o=this.now,F=frame,L=this.w.place.look,c=this.w.clock,f=this.fog;if(c.rate===CREEP&&c.to===null&&h>=LAST&&h<LAST+.1)c.rate=0;for(const [k,v] of LOOK)o[k]=Array.isArray(v)?v.map(q=>q(h)):v(h);
  const day=h>=SUN.from&&h<=SUN.to,W=day?SUN:MOON,t=!day&&h<12?h+24:h,up=t>=W.from&&t<=W.to,k=up?sm(0,.5,t-W.from)*sm(0,.5,W.to-t):0;this.sun.aim(to(this.d,W.az(t),W.el(t)));
  F.uMoonCol.value.set(...o.light).multiplyScalar(up?o.k*k:0);F.uMoonSoft.value=o.soft;F.uSkyA.value.set(0,0,0);F.uSkyZ.value.set(...o.z);F.uSkyH.value.set(...o.s);F.uSunA.value.set(...o.glow,0);F.uSunB.value.set(...o.rock,0);
  F.uFogC.value.set(...o.haze);F.uFogF.value.set(...o.far);F.uFogM.value.copy(F.uMoonCol.value).multiplyScalar(o.ray);F.uFog.value.x=f.density*o.thick;F.uFog.value.z=f.floor*o.thick;F.uVeil.value.x=0;F.uShaft.value.z=0;F.uFlake.value.set(...o.s).multiplyScalar(.17);F.uBankD.value.set(...o.far).multiplyScalar(.62);F.uSand.value.set(0,0,FILL,RIM);
  L.exp=o.exp;L.black=o.black;L.sat=o.sat;L.con=o.con;L.shadows=o.sh;L.mids=o.mi;L.highs=o.hi;c.dark=Math.max(0,o.dark);c.name=(HOURS.filter(q=>q.h<=h+1e-6).pop()||HOURS[HOURS.length-1]).name;this.w.hours.now.fire=o.fire;return false}
 tier(t){this.sun.tier(t);this.plants?.tier(t);this.sea?.tier(t)}
 get map(){return this.sun.map}
 get air(){return this.w.weather.res}
 eye(){this.sun.fit();return this.sun.A}
 start(){if(this.w.subject)this.known(this.w.subject.root);this.sea?.start()}
 // whoever moves here is told to the light by a mark on his surfaces, so that sunlit sand and sky light him finely (wgsl/shore-fill.wgsl). k: how much of it he takes. An enemy says it once, when he comes in
 known(root,k=1){/* the great beasts say they are always to be drawn, for in an arena they are always there (js/fight-great.js). Here they lie a hundred metres off: a ball round each, wider than they ever reach */root.traverse(m=>{const b=m.isMesh&&!m.frustumCulled&&m.userData.bend&&m.geometry.boundingSphere;if(b){m.boundingSphere=new THREE.Sphere(b.center.clone(),b.radius*1.3+1);m.frustumCulled=true}});
  root.traverse(m=>{const M=m.material;if(!m.isMesh||!M?.again||M.userData.known)return;M.userData.known=true;const p=M.userData.o.paint;M.again({paint:c=>{p?.(c);c.cover.assign(k)}})});this.sea?.wake.joins(root)}
 step(dt,t){/* there is a fight, and it can be played: from now on the water holds him (js/shore-wade.js) */if(!this.wades&&globalThis.FIGHT?.ready&&this.w.place.depth){this.wades=true;const P=this.w.place;wade(FIGHT,P.depth,(x,z)=>P.land.pick('W',x,z))}
  const s=this.w.subject;{const q=this.was??={x:s?.p.x||0,z:s?.p.z||0};if(s)this.sun.follow(s.p);if(s&&dt>0){let vx=(s.p.x-q.x)/dt,vz=(s.p.z-q.z)/dt;if(Math.hypot(vx,vz)>14)vx=vz=0;const k=1-Math.exp(-dt*16);this.vx+=(vx-this.vx)*k;this.vz+=(vz-this.vz)*k;this.speed=Math.hypot(this.vx,this.vz);q.x=s.p.x;q.z=s.p.z}}
  this.w.weather.step(dt,t);this.open.step(dt);this.sea?.step(dt,t);this.plants.step(dt,t);if(this.w.clock.to!==null)this.jump=.7;else if(this.jump>0)this.jump-=dt;this.w.probes.haste=this.jump>0?2.5:1}
 before(e){this.open.before(e);this.plants?.cull(e);this.sea?.before(e)}
 late(e){this.sun.draw(e)}
 // the leaves go into the five pictures before the ground does (gpu/pipeline.js)
 grow(e,pipe){this.pipe=pipe;this.sight();this.plants.grow(e,pipe)}
 /* three asks for the ball round a piece of the place, and round a gate or a flat stretch of beach that is mostly air. By its box it is out of the picture far sooner: then it gets a ball nobody sees. What lies near him keeps its own, for the stomp takes the ground's picture from above (gpu/relic-stomp.js: 18 metres across) */
 sight(){const V=this.w.view,p=this.w.subject?.p,o=(a,b,v)=>Math.max(a-v,v-b,0);if(V)for(const x of this.w.lod.far){const b=x.box,out=!V.intersectsBox(b)&&!(p&&Math.hypot(o(b.min.x,b.max.x,p.x),o(b.min.z,b.max.z,p.z))<10);if(out!==!!x.out){x.out=out;x.f.boundingSphere=out?NOWHERE:undefined}}}
 resize(w,h){this.sea?.resize(w,h)}
 tiles(){}
 // over the lit picture, before the air (gpu/pipeline.js)
 water(e,t,room,tD,prev){return this.sea.draw(e,t,tD,this.pipe.g2,t.aoZ[t.taa.indexOf(prev)])}
}
