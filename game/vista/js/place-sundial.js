/* THE SUNDIAL. A round pavement of dark slabs and carved golden bands, half drowned in the dunes, under a low sun with a wall of sand coming up behind it: after the picture the owner gave.
   What a place is stands in place.js. How high the ground lies: js/sundial-ground.js. The pavement is drawn by tools/vista/sundial/floor.mjs. Hand, columns and bones: js/sundial-ruins.js, a neighbour's file; without it the place stands empty.
   Of its own it has, for gpu/sundial.js:
   storm   the picture of the sky         sunbox  what the two shadow maps have to hold (as in place-court.js)
   stone(x,z)   is it pavement one stands on, or sand      home, spots, leave, verge   where the fight begins and where it ends */
import * as THREE from 'three';
import {surface} from './material.js';import {sand as grains,floor as slabs} from '../gpu/sundial-paint.js';import {sanded} from '../gpu/court-paint.js';import {ground,sand,verge,noise,PAVE} from './sundial-ground.js';
const D='assets/sundial/',TAU=Math.PI*2;
// a net of rings round the middle: h says how high. The normals are taken from h itself, so that no seam shows between two nets
const rings=(R,n,h,from=0)=>{const P=[],N=[],U=[],I=[],e=.04;for(const r of R)for(let i=0;i<n;i++){const a=from+i/n*TAU,x=Math.sin(a)*r,z=Math.cos(a)*r,E=e*Math.max(1,r/14)+Math.max(0,r-90)*.007;P.push(x,h(x,z),z);const gx=(h(x+E,z)-h(x-E,z))/(2*E),gz=(h(x,z+E)-h(x,z-E))/(2*E),l=Math.hypot(gx,1,gz);N.push(-gx/l,1/l,-gz/l);U.push(x/(2*PAVE)+.5,.5-z/(2*PAVE))}
 for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;I.push(a,c,b,b,c,d)}return{P,N,U,I}};
const mesh=(q,m,name)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(q.N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q.U,2));g.setIndex(q.I);const o=new THREE.Mesh(g,m);o.name=name;return o};
/* the same net in k slices like a cake. A mesh of more than 30,000 triangles that the camera stands in is cut into blocks of five metres (gpu/stone.js): for a desert 800 m wide that was 25,000 of them and 60 ms of script a picture */
const slices=(q,n,k)=>{const R=q.P.length/3/n,w=n/k;return Array.from({length:k},(_,s)=>{const o={P:[],N:[],U:[],I:[]};for(let j=0;j<R;j++)for(let i=0;i<=w;i++){const v=j*n+(s*w+i)%n;for(let e=0;e<3;e++){o.P.push(q.P[v*3+e]);o.N.push(q.N[v*3+e])}o.U.push(q.U[v*2],q.U[v*2+1])}for(let j=0;j<R-1;j++)for(let i=0;i<w;i++){const a=j*(w+1)+i,b=a+1,c=a+w+1,d=c+1;o.I.push(a,c,b,b,c,d)}
 /* the coarse forms of two neighbours do not meet to the millimetre: a short skirt goes down into the sand all round, so that sand shows in the gap and not the dark below */const at=(j,i)=>j*(w+1)+i,E=[];for(let j=0;j<R-1;j++)E.push([at(j,0),at(j+1,0)],[at(j+1,w),at(j,w)]);for(let i=0;i<w;i++)E.push([at(R-1,i),at(R-1,i+1)],[at(0,i+1),at(0,i)]);const low=new Map(),down=v=>{if(!low.has(v)){low.set(v,o.P.length/3);const x=o.P[v*3],z=o.P[v*3+2];o.P.push(x,o.P[v*3+1]-.05-Math.hypot(x,z)*.003,z);o.N.push(o.N[v*3],o.N[v*3+1],o.N[v*3+2]);o.U.push(o.U[v*2],o.U[v*2+1])}return low.get(v)};for(const [a,b] of E)o.I.push(b,a,down(a),b,down(a),down(b));
 /* the baked file knows a shape by its count of corners and the order of its triangles (gpu/lod.js, key): every slice begins its list elsewhere, or all would get the coarse form of the first */o.I.push(...o.I.splice(0,s*33));return o})};
// steps that grow outwards
const steps=(a,b,s,grow=1)=>{const l=[a];while(l[l.length-1]+s<b){l.push(l[l.length-1]+s);s*=grow}l.push(b);return l};
const ruinsOf=async o=>{/* not there yet: the place stands without them. Anything else that goes wrong is to be heard */const u=new URL('./sundial-ruins.js',import.meta.url);if(!(await fetch(u,{method:'HEAD'})).ok)return null;return(await import(u.href)).ruins(o)};
export async function build({assets:Q}){
 const dry={snow:0,frost:0,glaze:0,film:0,porous:0,ground:false},[map,normal,arm,storm,grit]=await Promise.all([Q.tex(D+'floor.webp',true),Q.tex(D+'floor_n.webp'),Q.tex(D+'floor_p.webp'),Q.tex(D+'storm.webp',true),Q.set('snow_02')]);
 const pave=surface({...dry,map,normal,arm,metal:0,ao:1,vary:.18,paint:slabs(arm,2*PAVE)}),dune=surface({...dry,tint:[.53,.280,.100],rough:.93,vary:0,paint:grains()});
 const root=new THREE.Group();
 root.add(mesh(rings(steps(.02,PAVE,.9),96,()=>0),pave,'pavement'));
 /* the sand: finer where he walks. Cut into rings, so that what is far may be drawn coarser */for(const [a,b,s,g,n,k] of [[12,18,.20,1.02,384,4],[18,30,.26,1.02,512,8],[30,62,.42,1.022,768,12],[62,140,.60,1.012,768,12],[140,410,1.3,1.0125,768,16]])for(const q of slices(rings(steps(a,b,s,g),n,sand),n,k)){const m=mesh(q,dune,'sand '+a);if(a>=140)m.userData.noShadow=true;root.add(m)}
 const walk=mesh(rings([.02,...steps(12.8,45,.28)],512,ground),pave,'walk');
 const R=await ruinsOf({assets:Q,ground,sand:dune,paint:sanded({dust:.45,mask:true})});if(R)root.add(R.root);
 const near={min:[-27,-.6,-27],max:[27,8,38]};if(R?.sunbox)for(let i=0;i<3;i++){near.min[i]=Math.min(near.min[i],R.sunbox.min[i]);near.max[i]=Math.max(near.max[i],R.sunbox.max[i])}
 const game=(x,z,o)=>({game:[x,z],...o}),start=[0,10],stand=[0,10,Math.PI];
 return{id:'sundial',root,storm,sunbox:{near,far:{min:[-150,-3,-150],max:[150,14,150]}},bounds:{min:[-41,-1,-41],max:[41,8,43]},/* the points of light: their second layer must clear the sand all along the edge, or the hollows beyond it go dark in squares. At .55 none of them lies in the pocket under the palm, where it would glow */room:{min:[-26,.55,-26],max:[26,7.4,36]},walk:[walk,...(R?.walk||[])],step:.6,solids:[...(R?.solids||[])],low:R?.low||[],slows:R?.slows||[],
  home:[0,-2,0],spots:{first:stand,again:stand},leave:30,verge,ground,
  // the sand laps over the rim in tongues: where it lies above the slabs it is sand
  stone:(x,z)=>Math.hypot(x,z)<12||sand(x,z)<.004&&Math.hypot(x,z)<PAVE,
  wind:{dir:[.86,.51],base:2.6,gust:5.4,roll:8,start:0},lights:[],flames:[],fires:[],heat:[],drips:[],spill:[],slides:[],clouds:{size:60,dark:0},falls:[],
  belt:{color:[1,.40,.15],power:1.6,radius:.03,range:4},torch:{color:[1,.40,.12],flame:2.4,power:22,radius:.055,range:13,body:[.296,.518,24,2,.62],sparks:90},hero:{hero_cloth:{cloth:.3,foliage:0,saturation:1.12,tint:[.86,.80,.78],emissive:[0,0,0]},hero_halo:{rough:.58,tint:[2.0,1.75,1.5]}},
  /* only where gpu/sundial.js begins: sun, sky, air and film follow the hour there */sun:{dir:[-.476,.438,-.762],color:[1,.66,.36],power:12,soft:.006},weather:{kind:'sand',amount:1},snow:{amount:0,frost:0,glaze:0,map:grit},
  fog:{density:.0016,height:6,floor:.0007,wind:1,color:[.10,.07,.05],far:[.16,.11,.08],shafts:[.5,.4,.3],reach:46,forward:.55,top:9,veil:{density:.030,height:.40,size:5,speed:1.35}},
  look:{ambient:[0,0,0],exp:1,bloom:.06,grain:.022,vig:.36,sharp:.36,sat:1.06,con:1.14,black:.02,shadows:[0,0,0],mids:[0,0,0],highs:[0,0,0],near:1,bounce:1.1,mirror:1,air:.30,dust:.35,sky:[.1,.15,.25],horizon:[.3,.25,.2],glint:0,aperture:.0012,gameAperture:.0004},
  probe:[0,2.5,0],probeLamps:0,/* sound.js: which step falls on sand, which on slab */under:()=>'court',hear:{place:'court',room:{falls:[],birds:[],cloth:[],poles:[],wood:[],rubble:[]}},trail:{depth:.05,fill:170,paths:[],rect:[-27,-27,54,64]},
  camera:{game:{start,yaw:0,pitch:22,dist:15,fov:56,min:8,max:24,lift:1,ahead:1/4.2},inspect:{pos:[0,11,24],target:[0,0,-3],fov:46}},
  views:{picture:{pos:[1.2,11.2,21.5],target:[.6,-.4,-4.5],fov:50,stand},entry:game(0,10,{yaw:Math.PI}),middle:game(0,1.5,{yaw:Math.PI}),back:game(-1,-10,{yaw:Math.PI}),left:game(-11,1,{yaw:-1.7}),right:game(11,1,{yaw:1.7}),way:game(0,20,{yaw:Math.PI}),out:game(1,33,{yaw:0}),crest:game(19,2,{yaw:1.7}),
   floor:{pos:[-2.4,1.5,8.2],target:[-1.6,.0,4.6],fov:44,stand:[-3.6,4.2,1.2]},sun:{pos:[0,5.2,5.2],target:[0,0,0],fov:58,stand:[-3.6,1.8,1.2]},rim:{pos:[8.5,1.8,6.5],target:[14,.4,1.5],fov:46,stand},storm:{pos:[0,3.2,14],target:[6,5.4,-20],fov:62,stand}}}}
