// Pilgrim's Coffer. Workshop measurements in mm. +Z faces the pilgrim.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {pack} from './pack.mjs';
const {sin,cos,PI}=Math, V=T.Vector3;
let seed=147, rand=()=> (seed=seed*16807%2147483647)/2147483647;
const body={}, lid={}, pivot=[0,448,-326];
let part=body;
function add(mat,g,uv){
 const b=part[mat]??={p:[],n:[],uv:[],i:[]},base=b.p.length/3;
 const a=g.attributes, u=rand(),v=rand();
 for(let i=0;i<a.position.count;i++){
  const p=new V().fromBufferAttribute(a.position,i),n=new V().fromBufferAttribute(a.normal,i);
  let [s,t]=uv?uv(p,i):[(Math.abs(n.x)>.75?p.z:p.x),(Math.abs(n.y)>.75?p.z:p.y)];
  const scale=mat==='oak'?730:mat==='hide'?460:330;
  b.uv.push(s/scale+u,-t/scale+v);
  if(part===lid)p.sub(new V(...pivot));
  // Centre on the full span including the hinge backs and clasp.
  else p.z-=6.5;
  p.z*=700/687;
  n.z*=687/700;
  n.normalize();
  b.p.push(...p.multiplyScalar(.001));b.n.push(...n);
 }
 for(const j of g.index.array)b.i.push(j+base);
}
function box(m,x,y,z,w,h,d,r=2){
 const g=r?mergeVertices(new RoundedBoxGeometry(w,h,d,1,r)):new T.BoxGeometry(w,h,d);
 add(m,g.translate(x,y,z));
}
function plate(m,points,z,d,r=2,side=0){
 const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
 const g=mergeVertices(new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:r,bevelSize:r,bevelSegments:1}));
 g.translate(0,0,z);if(side)g.rotateY(side*PI/2);
 add(m,g);
}
function rod(m,a,b,r,tip=r,k=10){
 const dir=new V(...b).sub(new V(...a)), mid=dir.clone().multiplyScalar(.5).add(new V(...a));
 add(m,new T.CylinderGeometry(tip,r,dir.length(),k).applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize())).translate(...mid));
}
function stud(x,y,z,axis=[0,0,1],r=11){
 const g=new T.SphereGeometry(r,9,5).scale(1,1,.69);
 add('steel',g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,0,1),new V(...axis))).translate(x,y,z));
}
function loop(m,x,y,z,w,h,r,side=false){
 const g=new T.TorusGeometry(w,r,8,32).scale(1,h/w,1);
 if(side)g.rotateY(PI/2);
 add(m,g.translate(x,y,z));
}
function buckle(x,y,z,w,h,m,r){
 const path=new T.CurvePath();
 const pts=[];
 for(let j=0;j<4;j++)for(let k=0;k<=4;k++){
  const a=(j+k/4)*PI/2;
  pts.push(new V(x+(j===0||j===3?w:-w)+8*cos(a),y+(j<2?h:-h)+8*sin(a),z));
 }
 pts.forEach((p,i)=>path.add(new T.LineCurve3(p,pts[(i+1)%pts.length])));
 add(m,new T.TubeGeometry(path,48,r,8,true));
}
// Rebated floor and alternating through fingers.
for(let i=-2;i<=2;i++)box('oak',0,37,i*106,990,45,106,3);
for(const s of [-1,1]){
 for(let j=0;j<3;j++){
  const y=91+j*119;
  box('oak',0,y+59,s*279,981,116,42,3);
  box('oak',s*508,y+59,0,36,116,516,3);
  box('pit',0,y,s*279,1042,9,35,0);
  box('pit',s*508,y,0,31,9,514,0);
  for(let k=0;k<3;k++)for(const t of [-1,1]){
   const long=(j+k)%2;
   box('oak',t*508,y+19+k*39.66,s*279,long?36:34,39.5,long?40:42,1.5);
  }
 }
 box('oak',0,68,s*279,1052,46,42);
 box('oak',s*508,68,0,36,46,516);
 for(const [y,h] of [[34,56],[421,43]]){
  box('iron',0,y,s*304,1068,h,14,3);
  box('iron',s*529,y,0,14,h,614,3);
  for(const x of [-428,-155,155,428])stud(x,y,s*311,[0,0,s]);
  for(const z of [-192,-70,70,192])stud(s*536,y,z,[s,0,0],9);
 }
 for(const t of [-1,1]){
  box('iron',s*530,231,t*280,14,377,49);
  box('iron',s*510,231,t*302,32,377,10);
  for(const [y,h] of [[0,111],[389,55]]){
   const p=[[0,0],[92,0],[92,h*.42],[61,h*.56],[38,h*.89],[0,h]];
   plate('iron',p.map(([x,v])=>[s*(536-x),y+2+v]),t*315-5,10);
   plate('iron',p.map(([x,v])=>[t*(310-x),y+2+v]),533,8,2,s);
   for(const v of h>60?[29,83]:[22])stud(s*512,y+v,t*321,[0,0,t]);
   stud(s*542,y+25,t*282,[s,0,0]);
  }
 }
 // Drop handles suspended through iron eyes.
 box('iron',s*530,301,0,15,83,172,6);
 for(const z of [-65,65])stud(s*539,304,z,[s,0,0]);
 loop('steel',s*548,310,0,15,22,7);
 loop('iron',s*561,223,0,74,81,14,true);
 for(const t of [-1,1]){
  /* behind, the strap ends under the hinge leaf: the pin turns there */const top=t<0?386:446;box('hide',s*283,(4+top)/2,t*313,59,top-4,11,3);
  box('hide',s*283,10,0,59,14,626);
 }
 const x=283*s;
 plate('hide',[[x-24,337],[x+24,337],[x+24,126],[x,98],[x-24,126]],318,7);
 buckle(x,318,328,27,21,'steel',6);
 rod('steel',[x,323,333],[x,355,334],4);
 box('hide',x,249,325,70,39,13,4);
 for(const y of [160,182,283,388])rod('pit',[x,y,317],[x,y,328],4);
 for(const t of [-21,21])for(let y=133;y<322;y+=13)if(y<229||y>270)
  rod('thread',[x+t,y,327],[x+t,y+8,327],.9,.9,5);
 // Fixed hinge leaf and outer knuckles.
 box('iron',x,400,-307,67,87,13);
 for(const t of [-1,1]){rod('steel',[x+t*36,448,-326],[x+t*56,448,-326],11);box('iron',x+t*46,435,-325,17,13,12,1)}
 box('iron',x,423,-316,110,22,14);
}
plate('iron',[[-65,438],[65,438],[65,319],[0,303],[-65,319]],311,10);
for(const x of [-50,50])for(const y of [330,421])stud(x,y,323,[0,0,1],8);
// Torn, folded binding with a split hem and hanging threads.
function grid(m,n,k,f){
 const g=new T.PlaneGeometry(1,1,n,k),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const u=(i%(n+1))/n;/* snow is laid from the front up and back: seen from outside only if it runs the other way across */a.setXYZ(i,...f(m==='snow_crust'?1-u:u,Math.floor(i/(n+1))/k))}
 g.computeVertexNormals();add(m,g);
}
function rag(u,v){
 const h=228+27*sin(u*10)+19*sin(u*24)+rand()*10;
 return [(u-.5)*(43+36*v)+14*v+6*sin(v*5),318-v*h,314-2*v+3*sin(u*15+v*2)+3*sin(u*24)];
}
const hem=Array.from({length:37},(_,i)=>rag(i/36,1));
grid('rag',36,18,(u,v)=>v===1?hem[Math.round(u*36)]:rag(u,v));
for(const p of hem)rod('rag',p,[p[0]+rand()*7,p[1]-rand()*31,p[2]+2],1.6,.25,4);


// The lid is modelled closed, then stored relative to the hinge pin.
part=lid;
function arch(m,x,w,lo,hi,start=0,end=PI){
 const count=Math.ceil((end-start)*18), outline=[];
 for(const h of [hi,lo])for(let i=0;i<=count;i++){
  const a=start+(end-start)*(h===hi?i:count-i)/count;
  outline.push([-(300+h)*cos(a),502+(218+h)*sin(a)]);
 }
 plate(m,outline,x-w/2,w,1.3,1);
}
for(let j=0;j<9;j++){
 arch('oak',0,997,-29,0,j*PI/9+.012,(j+1)*PI/9-.012);
 if(j)arch('pit',0,994,-25,-4,j*PI/9-.019,j*PI/9+.019);
}
for(const s of [-1,1]){
 box('oak',0,476,s*279,1052,53,42);
 box('oak',s*508,476,0,36,53,516);
 for(let j=0;j<3;j++){
  const low=502+j*70,high=low+67;
  const a=Math.asin((low-502)/215),b=Math.asin((high-502)/215);
  const points=[];
  for(const t of [-1,1])for(let k=0;k<=10;k++){
   const theta=a+(b-a)*(t===1?k:10-k)/10;
   points.push([t*296*cos(theta),502+215*sin(theta)]);
  }
  plate('oak',points,492,32,1.5,s);
 }
 box('iron',0,477,s*305,1070,54,16,3);
 box('iron',s*530,477,0,14,54,615,3);
 for(const t of [-1,1]){
  const p=[[436,502],[535,502],[535,451],[512,451],[484,466],[457,474]];
  plate('iron',p.map(([x,y])=>[x*t,y]),s*317-5,10);
  for(const x of [149,418,512])stud(x*t,477,s*(x===512?323:313),[0,0,s]);
  for(const z of [85,235])stud(s*538,477,z*t,[s,0,0]);
 }
 const x=s*283;
 arch('hide',x,58,1,13);
 for(const t of [-1,1])box('hide',x,478,t*315,59,57,10);
 box('hide',x,476,322,53,49,6);
 for(const t of [-1,1])for(let j=0;j<6;j++){
  const stitch=(a,b,c,d)=>rod('thread',[x+a,b,327],[x+c,d,327],1.25,1.25,5);
  stitch(-21+j*7,476+t*(j*7-21),-16+j*7,476+t*(j*7-16));
  stitch(-21+j*7,476+t*21,-16+j*7,476+t*21);
  stitch(t*21,455+j*7,t*21,460+j*7);
 }
 rod('steel',[x-34,448,-326],[x+34,448,-326],11);
 box('iron',x,473,-320,62,40,13);
}
for(const x of [-507,0,507]){
 arch('iron',x,62,1,15);
 for(let i=0;i<11;i++){
  const a=.13+(PI-.26)*i/10;
  stud(x,502+233*sin(a),315*cos(a),[0,sin(a),cos(a)]);
 }
}
// The hasp travels over the fixed keeper.
box('iron',0,477,318,132,61,13,4);
rod('steel',[-54,481,331],[54,481,331],14);
plate('iron',[[-32,486],[32,486],[26,460],[26,402],[19,388],[-19,388],[-26,402],[-26,460]],326,9);
buckle(0,389,340,19,15,'brass',6);
for(const y of [410,370])rod('brass',[-13,y,339],[13,y,339],11);
plate('brass',[[-13,372],[13,372],[13,334],[7,326],[-7,326],[-13,334]],336,10,3);
// Wind scours the front and deposits a soft crust on the far shoulder. Rolling noise, never one value a vertex: that looks like torn paper.
const roll=(a,b,s=0)=>.5+.2*sin(a*1.7+b*1.1+s)+.14*sin(a*3.9-b*2.3+s*2.1)+.06*sin(a*6.3+b*4.9+s*3.7)+.025*sin(a*11.1-b*9.7+s*.7);
const swell=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
for(const [x,width,start,end] of [[-393,150,.80,2.35],[-141,219,1.02,2.6],[138,218,.88,2.25],[395,168,.62,2.45],[-150,470,1.36,1.95],[372,300,1.10,1.90],[-420,190,1.30,1.95]]){
 grid('snow_crust',Math.ceil(width/5),60,(u,v)=>{
  const s=x*.013+width,gx=u*width/75;
  const lo=start+.34*(roll(gx,0,s)-.35),hi=end-.30*(roll(gx*.8,9,s)-.35),a=lo+(hi-lo)*v;
  const edge=swell(Math.min(u*width,(1-u)*width,v*(hi-lo)*300,(1-v)*(hi-lo)*300)/38);
  const h=-5+edge*(9+17*roll(gx*.8,a*3,s)+(width>250?7:0));
  return [x+width*(u-.5),502+(218+h)*sin(a),(300+h)*cos(a)];
 });
}
for(const x of [-504,-364,-52,223,442]){
 const w=85+rand()*82;
 grid('snow_crust',30,8,(u,v)=>[x+w*(u-.5),500+swell(Math.min(u,1-u,v,1-v)*4)*(5+13*roll(u*w/40,v,x)),319-27*v-7*(1-v)*roll(u*w/30,3,x)]);
}
for(const s of [-1,1])for(let j=0;j<3;j++){
 const x=s*(504+12*j);
 rod('ice',[x,465,327],[x+2,438-rand()*40,329],6,.6,7);
}
pivot[2]=(pivot[2]-6.5)*700/687;
await pack(body,lid,pivot);


