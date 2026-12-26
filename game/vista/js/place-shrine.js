/* THE SHRINE from the artists' files in assets/shrine/ (?place=shrine). Nothing is authored for it: snow, frost, ice, melt water come from the material layer.
   terrain.glb   bare rock. Meshes named drift_* are snow, ice_* are ice
   walk.glb      where one may walk
   anchors.json  spots by name: {"brazier":[x,y,z]} or {"brazier":{"pos":[x,y,z],"yaw":radians}} or [{"name":"brazier","pos":[..]}], groups may be nested
   props/<prop>.glb   optional, set down at every anchor whose name starts with <prop>. Origin at the foot, front toward +z. The brazier that burns is lit here */
import * as THREE from 'three';
import {atmosphere,kindle,PROPS as LOOK} from './place.js';
const DIR='assets/shrine/',PROPS=['statue','alcove','brazier','post','waymarker','bridge'];
export function spots(j){const out=[],num=v=>Array.isArray(v)&&v.length===3&&v.every(x=>typeof x==='number');const go=(name,v)=>{if(num(v))return void out.push({name,pos:v,yaw:0});if(!v||typeof v!=='object')return;const p=v.pos||v.position||v.p;if(num(p))return void out.push({name:(v.name||name).toLowerCase(),pos:p,yaw:v.yaw??v.rotationY??0,scale:v.scale??1});if(Array.isArray(v))v.forEach((q,i)=>go(q?.name||name+'_'+i,q));else for(const k in v)go((/^(anchors|props|points)$/.test(k)?'':name?name+'_':'')+k,v[k]);};go('',j);return out.map(s=>({...s,name:s.name.toLowerCase()}))}
export async function build({assets:A}){
 const [rock,walk,json,sky,snow,cliff]=await Promise.all([A.glb(DIR+'terrain.glb'),A.glb(DIR+'walk.glb'),A.json(DIR+'anchors.json'),A.sky('belfast_sunset_puresky.hdr'),A.set('snow_02'),A.set('rock_face_03')]);const at=spots(json),root=new THREE.Group();root.add(rock);
 await Promise.all(PROPS.map(async p=>{const list=at.filter(s=>s.name.startsWith(p));for(const n of [p,p+'s'])if(list.length&&await A.has(DIR+'props/'+n+'.glb')){for(const s of list){const g=await A.glb(DIR+'props/'+n+'.glb',LOOK[p]);g.position.set(...s.pos);g.rotation.y=s.yaw;g.scale.setScalar(typeof s.scale==='number'?s.scale:1);root.add(g);if(p==='brazier'&&!/cold|unlit|out|dead/.test(s.name))root.add(kindle(g,cliff));}break;}}));
 const lit=at.filter(s=>s.name.startsWith('brazier')),F=(lit.find(s=>!/cold|unlit|out|dead/.test(s.name))||{pos:[-5.35,.07,-5.75]}).pos;walk.updateMatrixWorld(true);
 const w=new THREE.Box3().setFromObject(walk),c=w.getCenter(new THREE.Vector3());// the played area: a little more than the walkable ground
 return{root,bounds:{min:[w.min.x-6,w.min.y-6,w.min.z-6],max:[w.max.x+6,w.max.y+8,w.max.z+6]},walk:[walk],solids:lit.map(s=>[s.pos[0],s.pos[2],.55]),...atmosphere({F,sky,snow,swept:[[0,0,3.4,.45]]}),trail:{depth:.10,old:.65},probe:[F[0]+1.2,F[1]+1.5,F[2]+3],
  camera:{game:{start:[0,0],yaw:4.2,pitch:47,dist:16,fov:37},inspect:{pos:[F[0]+2.4,F[1]+1.6,F[2]+4.4],target:[F[0],F[1]+1,F[2]],fov:46}},
  views:{bridge:{game:[0,0],yaw:4.2},landing:{game:[F[0]+.8,F[2]+2.4],yaw:3.9},shrine:{pos:[F[0]+2.4,F[1]+1.6,F[2]+4.4],target:[F[0]-1,F[1]+1.1,F[2]-.4],fov:48}}};
}
