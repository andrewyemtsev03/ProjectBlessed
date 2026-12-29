// Tailoring in millimetres, before the source model's BIG scale. Keep one
// body primitive: the live bend, wind, shadows and ash pass all share it.
import {Vector3, CatmullRomCurve3, Quaternion} from 'three';
import {J,ROOT} from './source.mjs';
import sharp from 'sharp';
import {NodeIO} from '@gltf-transform/core';

const V=(...a)=>new Vector3(...a), tau=2*Math.PI, {sin,cos}=Math;
const sat=x=>Math.max(0,Math.min(1,x));
const joints=Object.fromEntries(J.bones.map(({n},i)=>[n,i]));
const blend=(a,b,t)=>{
 const out={};
 for(const k of new Set([...Object.keys(a),...Object.keys(b)]))out[k]=(a[k]||0)*(1-t)+(b[k]||0)*t;
 return out;
};
function torso({x,y}){
 const leg=x>0?'LeftUpLeg':'RightUpLeg',other=x>0?'RightUpLeg':'LeftUpLeg';
 const hips={Hips:.42,Spine:.27,[leg]:.155+.15*sat(Math.abs(x)/105),[other]:.155-.15*sat(Math.abs(x)/105)};
 const ribs={Hips:.24,Spine:.45,Spine1:.25,Spine2:.06};
 if(y<1180)return blend(hips,ribs,sat((y-1090)/90));
 return blend(ribs,{Spine2:1},sat((y-1180)/125));
}

export function dress(g,stock){
 // The rigid stock also samples the old body atlas.
 for(const mesh of [g,stock])for(let i=1;i<mesh.U.length;i+=2)mesh.U[i]*=.8;
 let seed=732;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function grid(rows,cols,sample,wrap=true){
  const start=g.P.length/3,step=cols+1;
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   const {p,w,uv,wind=0}=sample(i/rows,j/cols,i,j),n=g.P.length/3;
   g.P.push(p.x*.001,p.y*.001,p.z*.001);g.U.push(uv[0]/2048,uv[1]/2560);g.L.push(wind);
   const list=Object.entries(w).filter(([,a])=>a>0).sort((a,b)=>b[1]-a[1]).slice(0,4);
   while(list.length<4)list.push(['Hips',0]);
   const total=list.reduce((s,[,a])=>s+a,0),bytes=list.map(([,a])=>Math.round(a*255/total));
   bytes[0]+=255-bytes.reduce((s,a)=>s+a,0);
   g.J.push(...list.map(([name])=>joints[name]));g.W.push(...bytes);
   if(i&&j)g.I.push(n-step-1,n-step,n,n-step-1,n,n-1);
  }
  const point=(i,j)=>V().fromArray(g.P,3*(start+i*step+j));
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   const along=point(Math.min(rows,i+1),j).sub(point(Math.max(0,i-1),j));
   const across=point(i,j===cols?(wrap?1:cols):j+1).sub(point(i,j===0?(wrap?cols-1:0):j-1));
   g.N.push(...across.cross(along).normalize().toArray());
  }
 }
 // A continuous three-lobed strand. Parallel transport keeps the lay turning
 // evenly around tight bends. Share weights around each section of the rope.
 function line(points,r,skin=torso,{loose=0,baseWind=0,closed=false,thin=false,taper=0}={}){
  const path=new CatmullRomCurve3(points.map(a=>V(...a)),closed);
  const length=path.getLength(),rows=Math.ceil(length/(thin?6:Math.min(9,r*.54))),cols=thin?5:15;
  const origin=24+rand()*(1960-length*1.25),phase=rand()*tau;
  const frame=[],q=new Quaternion();
  let axis=path.getTangentAt(0),side=V(0,0,1).cross(axis).normalize();
  if(side.lengthSq()<.1)side=V(1,0,0);
  for(let i=0;i<=rows;i++){
   const u=i/rows,d=path.getTangentAt(u),p=path.getPointAt(u);
   side=side.clone().applyQuaternion(q.setFromUnitVectors(axis,d)).normalize();
   frame.push({p,d,side,w:skin(p,u)});axis=d;
  }
  const end=frame[rows],fix=closed?Math.atan2(end.d.dot(end.side.clone().cross(frame[0].side)),end.side.dot(frame[0].side)):0;
  const turns=closed?Math.round(length/(r*6)):length/(r*6);
  grid(rows,cols,(u,v,i)=>{
   const {p,d,side,w}=frame[i],a=v*tau;
   const radius=r*(1-u**5*taper)*(thin?1:.89+.128*cos(3*a)+.025*sin(7*tau*u+phase)*cos(a));
   const offset=side.clone().applyAxisAngle(d,a+phase+(turns*tau+fix)*u).multiplyScalar(radius);
   return {p:p.clone().add(offset),w,wind:baseWind+loose*u,uv:[origin+u*length*1.25,2064+144*v]};
  });
 }
 // From under the mallet arm up across the buckle, around the far side
 // of the left yoke and back under the arm. Second turn doubles the shoulder.
 const shoulder=({x,y})=>blend(torso({x,y}),{LeftArm:.68,LeftShoulder:.18,Spine2:.14},sat((x-226)/80)*sat((1480-y)/43));
 line([[-166,1144,2],[-158,1147,69],[-111,1176,127],[-48,1218,142],[4,1254,149],[61,1297,132],[119,1336,117],[173,1370,126],[220,1398,112],[266,1420,69],[302,1442,17],[306,1441,-39],[265,1418,-99],[210,1384,-141],[142,1340,-146],[58,1296,-129],[-30,1241,-134],[-113,1186,-128],[-156,1154,-89]],22,shoulder,{closed:true});
 // The return turn splits off below the armpit and cinches into the hitch.
 line([[-158,1146,-42],[-175,1161,31],[-155,1185,93],[-116,1211,132],[-51,1251,141],[4,1290,143],[63,1329,118],[122,1368,110],[182,1398,129],[224,1428,110],[260,1451,68],[282,1473,12],[279,1469,-48],[242,1446,-95],[197,1412,-135],[150,1363,-140],[121,1339,-122]],17.5,shoulder);
 const knot=()=>({Spine2:1});
 line([[143,1371,100],[137,1399,142],[162,1412,170],[206,1375,183],[226,1338,148],[197,1331,119],[161,1367,111],[178,1413,146],[206,1423,159],[247,1382,149],[241,1351,124],[207,1350,106]],20,knot);
 line([[203,1393,112],[241,1396,166],[219,1360,197],[165,1329,181],[135,1347,148],[157,1373,114]],18,knot);
 function fringe(coords,r,skin,loose){
  line(coords,r,skin,{loose,taper:.24});
  const tip=V(...coords.at(-1)),axis=tip.clone().sub(V(...coords.at(-2))).normalize();
  const side=axis.clone().cross(V(0,0,1)).normalize(),w=skin(tip,1);
  for(let i=0;i<14;i++){
   const s=side.clone().applyAxisAngle(axis,i*2.4).multiplyScalar(r*(.22+rand()*.55));
   const at=(a,b)=>tip.clone().addScaledVector(axis,a).addScaledVector(s,b).toArray();
   line([at(-9,.6),at(3,1),at(11,1.35),at(16+rand()*24,1.2+rand()*1.6)],1.5+rand()*2.2,()=>w,{thin:true,taper:.86,baseWind:loose});
  }
 }
 fringe([[194,1374,152],[207,1331,156],[220,1261,136],[242,1176,115]],16.5,knot,.10);
 fringe([[160,1358,146],[164,1322,145],[158,1239,124]],14,knot,.08);
 // Girdle and stopper knot.
 for(const dir of [-1,1]){
  const loop=Array.from({length:24},(_,i)=>{
   const a=tau*i/24;
   return [158*sin(a),1083+dir*21+11*sin(a+.25*dir)+3*cos(2*a+dir),20+128*cos(a)-5*sin(a)];
  });
  line(loop,21,torso,{closed:true});
 }
 line([[-24,1113,130],[-9,1132,161],[18,1102,178],[26,1069,172],[10,1044,151],[-13,1056,130],[-32,1092,151],[-34,1116,161],[-15,1120,125]],19);
 line([[-51,1073,136],[-26,1076,178],[10,1091,192],[38,1108,169],[48,1102,128]],17);
 const belt=p=>blend(torso(p),{LeftUpLeg:.84,RightUpLeg:.06,Hips:.10},sat((1070-p.y)/159));
 fringe([[21,1093,148],[53,1064,157],[65,1005,171],[75,933,190],[80,877,199],[95,811,208],[114,760,204]],18,belt,.21);
 fringe([[-10,1082,149],[11,1038,168],[24,960,184],[18,916,191]],13,belt,.16);
 line([[73,884,185],[62,871,199],[79,863,216],[98,867,207],[91,880,187],[78,885,185]],8,belt,{closed:true,baseWind:.17});
 // Gathered, torn under-sleeves. Folds tighten just above each elbow,
 // then open out into uneven, two-layer cuffs on the forearms.
 for(const sign of [-1,1]){
  const side=sign===1?'Left':'Right',elbow=sign===1?435:459;
  const arm=x=>{
   const f=sat((x-elbow+71)/110);
   return {[side+'Arm']:1-f,[side+'ForeArm']:f};
  };
  for(const layer of [0,1]){
   const count=56,rag=Array.from({length:count},()=>rand()**2);
   const start=layer?elbow-28:316,end=elbow+(layer?127:71);
   const base=sign>0?24:540;
   grid(26,count,(u,v,i,j)=>{
    const a=v*tau,fray=rag[j%count];
    const x=start+(end-start)*u+u**2.7*(19*sin(3*a+sign)+11*cos(7*a)+fray*48-16);
    const fold=sin(x*.19+1.6*sin(2*a+x*.019)+sign)+.55*sin(x*.33+3*a);
    const pleat=sin(8*a+u*3+sign)+.65*cos(13*a-u*4);
    const r=(layer?49+14*u:57-8*u+4*sin(u*7))+fold*3.5+pleat*(2+u*2)+u**6*6;
    const y=1342+(sign<0?-8:0)+Math.max(0,elbow-x)*.22;
    const p=V(sign*x,y+r*cos(a),-16+.024*(x-elbow)+sign*r*sin(a));
    return {p,w:arm(x),uv:[base+u*450,2240+120*v],wind:.12*u**4};
   });
  }
  // A darker layer falls over each shoulder. A short section is left
  // open at the armpit so the folds clear the ribs during the toll.
  const tears=Array.from({length:65},()=>rand()**3);
  grid(14,64,(u,v,i,j)=>{
   const a=(v-.5)*tau*.76*sign;
   const x=233+u*131+u**4*(tears[j]*44+15*sin(a*7)+11*cos(5*a+sign));
   const r=63+u*12+7*sin(4*u)+5*cos(6*a+u*2)+3*sin(12*a-u*4)+2*sin(21*a+u);
   const p=V(sign*x,1342+(sign<0?-8:0)+(elbow-x)*.22+r*cos(a),-16+(r+13)*sin(a));
   const w=blend({[side+'Shoulder']:.34,Spine2:.18,[side+'Arm']:.48},arm(x),sat((x-232)/75));
   return {p,w,wind:.13*u**3,uv:[(sign>0?1026:1538)+u*480,2390+150*v]};
  },false);
 }
 // Outer torn folds hang down over the much older stained layers.
 for(const sign of [-1,1]){
  const tears=Array.from({length:51},()=>rand()**3),leg=sign>0?'LeftUpLeg':'RightUpLeg';
  grid(20,50,(u,v,i,j)=>{
   const f=sign>0?1-v:v;
   const t=sign>0?.5:.95;
   const a=sign*(t-.44+f*(sign>0?.95:1.09)+u*.07);
   const cut=32*sin(13*f+sign)+26*cos(f*24)+tears[j]*54-54*sin(f*5+1);
   const y=1072-u*(sign>0?350:283)+u**1.7*cut;
   const fold=sin(17*f+u*2)+.55*cos(34*f-2*u)+.32*sin(68*f+u);
   const x=(143+123*u+u*9*fold)*sin(a);
   const z=18+(115+46*u+fold*(4+u*5))*cos(a)+13*u;
   const w=blend(torso({x,y:1070}),{[leg]:.84,Hips:.10,[sign>0?'RightUpLeg':'LeftUpLeg']:.06},sat((1070-y)/159));
   return {p:V(x,y,z),w,wind:.42*u**2,uv:[(sign>0?20:537)+u*465,2389+156*v]};
  },false);
 }
 g.n=g.P.length/3;
}

// Extend the body maps in place with the gallery's hemp and Vista's linen.
// Fibre direction follows the transported strand. Darken the three clefts
// even at distant mip levels where a single screen pixel spans the line.
export async function tailor(body){
 const {json,resources}=await new NodeIO().readAsJSON(ROOT+'game/vista/assets/ringers/props/rope.glb');
 const map=Object.fromEntries(json.images.map(({name,bufferView})=>{
  const {byteOffset=0,byteLength}=json.bufferViews[bufferView];
  return [name,resources['@glb.bin'].subarray(byteOffset,byteOffset+byteLength)];
 }));
 const raw=src=>sharp(src).resize(512,512).removeAlpha().raw().toBuffer();
 const [c,n,o,lc,ln]=await Promise.all([raw(map.rope_col),raw(map.rope_nor),raw(map.rope_orm),raw(ROOT+'game/vista/tex/rough_linen/c.webp'),raw(ROOT+'game/vista/tex/rough_linen/n.avif')]);
 const [C,N,O]=[body.color,body.normal,body.orm].map(image=>{
  const data=Buffer.alloc(2048*2560*3);
  data.set(image.data);image.data=data;
  image.info={raw:{width:2048,height:2560,channels:3}};
  return data;
 });
 const byte=x=>Math.max(0,Math.min(255,x));
 for(let y=2048;y<2560;y++)for(let x=0;x<2048;x++){
  const i=3*(y*2048+x),v=(y-2064)/144;
  if(y<2224){
   const a=tau*3*v,groove=(.5-.5*cos(a))**3;
   const j=3*((x%512)+512*((Math.floor(v*512+x*.17+2*sin(x*.04)))&511));
   const k=3*((x>>2)+512*((y*3)&511));
   const fade=(1-.40*groove)*(.99+.056*sin(tau*v+x*.016)+.07*cos(x*.043+3*sin(v*tau))+.035*sin(5*tau*v));
   const light=fade*(221+1.40*(c[j]-134)+.40*(c[k]-134));
   C[i]=byte(light*1.07);C[i+1]=byte(light*.965);C[i+2]=byte(light*.77);
   const nx=.64*(n[j]-128),ny=.60*(n[j+1]-128)+sin(a)*30;
   N[i]=byte(128+nx);N[i+1]=byte(128+ny);N[i+2]=byte(128+Math.sqrt(Math.max(0,16129-nx*nx-ny*ny)));
   O[i]=byte(255-54*groove);O[i+1]=byte(179+.21*o[j+1]+.35*(c[j]-134));O[i+2]=0;
  }else{
   const j=3*((x&511)+512*(y&511)),k=3*(((x>>2)&511)+512*((y>>1)&511));
   const patch=c[k]-134,thread=lc[j]-145;
   const pale=y<2376,edge=sat((x%512-379)/113);
   const stain=sat(.16*cos(x*.053+3*sin(y*.11))+.08*patch+.05*thread-.35);
   const L=(pale?208:77)+thread*2.8+patch*1.25+edge*17+6*sin(x*.18+sin(y*.056)*3)+5*cos(y*.16)-stain*35;
   C[i]=byte(L*1.05);C[i+1]=byte(L*.96);C[i+2]=byte(L*.85);
   N[i]=byte(128+3*(ln[j]-128));N[i+1]=byte(128+3*(ln[j+1]-128));N[i+2]=ln[j+2];
   O[i]=239;O[i+1]=byte(222+thread);O[i+2]=0;
  }
 }
 return body;
}
