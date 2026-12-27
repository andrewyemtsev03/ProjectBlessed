// A bare yard under a hard sun: pale sand and flagstones, three blocks, a wall. Not a place of the game, only light and ground to look at the small wheels in (brokenwheel.html). What a place is stands in place.js.
import * as THREE from 'three';
import {surface} from './material.js';import {at,Batch,rng,n3} from './kit.js';import * as pipe from './pipeline.js';
export async function build({assets:Q}){
 const [stone,sky]=await Promise.all([Q.set('rock_face_03'),Q.sky('belfast_sunset_puresky.hdr')]),root=new THREE.Group(),B=new Batch(),R=rng(5),dry={snow:0,frost:0,glaze:0,porous:0,film:0};
 const sand=surface({map:stone.map,normal:stone.normal,pack:stone.pack,scale:3.1,mix:true,...dry,vary:.35,saturation:.75,tint:[2.6,1.95,1.35],normalScale:.45}),slab=surface({map:stone.map,normal:stone.normal,pack:stone.pack,scale:1.9,...dry,vary:.6,saturation:.7,tint:[2.25,1.70,1.24],normalScale:.8}),rock=surface({map:stone.map,normal:stone.normal,pack:stone.pack,scale:1.6,...dry,vary:.5,tint:[1.9,1.0,.68],normalScale:1.1});
 const S=40,N=120,g=new THREE.PlaneGeometry(S,S,N,N);g.rotateX(-Math.PI/2);{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,.035*(n3(x*.7+9,z*.7+9,1,2)-.5)-.004);u.setXY(i,x,z)}g.computeVertexNormals()}const floor=new THREE.Mesh(g,sand);root.add(floor);
 // flagstones, half drowned in sand
 for(let i=-6;i<6;i++)for(let j=-5;j<5;j++){const w=1.28+.2*R(),d=1.05+.2*R(),x=i*1.42+(j&1)*.7+.2*R(),z=j*1.24+.15*R(),b=new THREE.BoxGeometry(w,.12,d,3,1,3),u=b.attributes.uv,p=b.attributes.position;if(R()<.16)continue;for(let q=0;q<p.count;q++){u.setXY(q,p.getX(q)+i*3.3,p.getZ(q)+p.getY(q)+j*2.7);if(p.getY(q)>0){p.setY(q,p.getY(q)+.012*(R()-.5));p.setX(q,p.getX(q)*.985);p.setZ(q,p.getZ(q)*.985)}}b.computeVertexNormals();B.add(slab,at(b,x,-.040+.012*(R()-.5),z,(R()-.5)*.016,(R()-.5)*.03,(R()-.5)*.016))}
 const box=(w,h,d,x,y,z,a)=>{const b=new THREE.BoxGeometry(w,h,d,4,4,4),u=b.attributes.uv,p=b.attributes.position;for(let q=0;q<p.count;q++)u.setXY(q,p.getX(q)+p.getZ(q)*.7,p.getY(q)+p.getZ(q)*.3);B.add(rock,at(b,x,y,z,0,a,0))};box(1.1,.9,.8,-6.2,.42,-4.6,.4);box(.7,.5,.9,-5.2,.24,-5.3,1.1);box(1.2,3.4,1.2,7.2,1.6,-5.4,.1);box(14,2.6,.9,0,1.2,-9.4,0);B.build(root);
 return{id:'yard',root,/* the sand throws the sun back up: light from everywhere, warmer than the sky */start:()=>pipe.bounced?.uSkyA.value.set(3.1,2.75,2.45),bounds:{min:[-14,-.5,-11],max:[14,4.5,11]},walk:floor,step:.4,solids:[[-6.9,-5.1,-5.5,-4.1,1],[-5.7,-5.8,-4.7,-4.8,.5],[6.5,-6.1,7.9,-4.7,3],[-7,-9.9,7,-8.9,3]],
  lights:[],wind:{dir:[-.8,.4],base:1.4,gust:2.2,roll:6,start:0},clouds:{size:90,dark:0,speed:0},fires:[],heat:[],
  sun:{dir:[.55,.80,.42],color:[1,.86,.66],power:34,soft:.006},sky:{texture:sky,intensity:1.1,tint:[.62,.80,1.0],rotation:1.2,cap:1.6},
  fog:{density:.0006,height:9,floor:0,wind:1,color:[.5,.42,.32],far:[.6,.52,.42],shafts:[0,0,0],reach:10,forward:.2,top:4},
  weather:{kind:'none'},wet:0,snow:{amount:0,map:{normal:stone.normal,pack:stone.pack}},probe:[0,1.6,1],
  camera:{game:{start:[0,1.2],yaw:0,pitch:50,dist:13.5,fov:36,lift:.95},inspect:{pos:[3.4,1.7,4.6],target:[0,.7,0],fov:40}},
  views:{game:{game:[0,1.2]},near:{pos:[2.6,1.3,3.6],target:[-.4,.55,.4],fov:42},low:{pos:[-3.6,.7,3.0],target:[.6,.6,-.4],fov:42}},
  look:{bounce:1,near:.9,mirror:.6,sky:[1.25,1.35,1.55],exp:.105,aperture:.002,gameAperture:.0004,air:0,sharp:.15,amb:1,bloom:.03,glint:0,sat:1.02,con:1.06,black:.012,vig:.25,shadows:[0,0,0],mids:[.01,0,-.01],highs:[.02,.0,-.02]}}}
