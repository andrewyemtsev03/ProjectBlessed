/* REAL PIECES IN A STRETCH UNDER THE GROUND: what a builder puts into his module (js/wild/under.js, STRETCHES) in place of the grey. js/deep/swallow.js uses it.
     const K=pieces({land,assets,dress,sheet});root.add(K.root);
     await K.put('cut_wall',-1650,1340,-3.5,{turn:20,s:1,sink:.1});
     closed:(x,z,pad)=>edge(x,z,pad)||K.stops(x,z,pad)
   put(name,x,z,y,o)   x, z: metres of the plan; y: how high its nought lies, in metres of the plan (the floor there). Several of one name share their file, shape and surface, each is one thing more to draw for every part it has: some dozens of a kind, not hundreds
     name     one of assets/world/deep (its kit.json says how each is placed), or of the open country's list (js/wild/dress/kit.js: KIT, in the same paint as up there), or the path of a file under assets/, without .glb
     turn     degrees. 0: its +z looks at the eye of this stretch (sheet.yaw), as the kit of the Deep wants it. Plus: to the left, seen from above
     s, sink  how large, metres lower
     solid    what stops him, if not as its kit says: false, a radius, [half x, half z], or several: [[x,z,radius],[x,z,half x,half z] ..]
     paint    surface settings for a file given by its path: tint, rough .. (gpu/material.js)
   What gives light back: a piece that has a <name>_light beside it is left out of the light copy and that one goes in, never seen. Every other piece goes in itself, and is made coarser there by its size */
import * as THREE from 'three';import {KIT} from '../wild/dress/kit.js';
const DRY={snow:0,frost:0,glaze:0,film:0,porous:0,ground:false,vary:0,ao:0,detail:{}},RAD=Math.PI/180;let list=null;
export function pieces({land,assets,dress,sheet}){const root=new THREE.Group(),S=[];root.name='pieces';
 const load=async name=>{const deep=(await(list??=assets.json('assets/world/deep/kit.json'))).models,m=deep.find(q=>q.name===name);if(m){const light=deep.find(q=>q.light===name),f=q=>assets.glb('assets/world/deep/'+q.file,DRY);return{m,things:[await f(m)],light:light&&await f(light),solid:m.blocks&&(m.box||m.radius)}}
  const k=KIT[name];if(!k)return null;const g=await dress.fetch(name),G=new THREE.Group();g.updateMatrixWorld(true);g.traverse(q=>{if(!q.isMesh||k.node&&q.name!==k.node)return;const c=new THREE.Mesh(q.geometry,q.material);q.matrixWorld.decompose(c.position,c.quaternion,c.scale);c.name=q.name;G.add(c)});return{things:[G],solid:k.solid}};
 return{root,solids:S,
  async put(name,x,z,y,{turn=0,s=1,sink=0,solid,paint={}}={}){const q=await load(name)||{things:[await assets.glb('assets/'+name+'.glb',{...DRY,...paint})]},[X,Z]=land.here(x,z),a=(sheet.yaw+turn)*RAD,at=new THREE.Group();at.name=name;at.position.set(X,y-sink,Z);at.rotation.y=a;at.scale.setScalar(s);
   for(const t of q.things){const c=t.clone(true);if(q.light)c.traverse(m=>{m.userData={...m.userData,noShadow:true}});at.add(c)}if(q.light){const c=q.light.clone(true);c.traverse(m=>{if(m.isMesh)m.visible=false});at.add(c)}root.add(at);
   const w=solid??q.solid,C=Math.cos(a),D=Math.sin(a);if(w)for(const o of typeof w==='number'?[[0,0,w]]:Array.isArray(w[0])?w:[[0,0,...w]]){const p=[X+(o[0]*C+o[1]*D)*s,Z+(-o[0]*D+o[1]*C)*s];S.push(o.length===3?[...p,o[2]*s]:[...p,o[2]*s,o[3]*s,a])}return at},
  // what stands in the way of one who is pad metres wide. The same measure as up there (gpu/wild/dress.js, closed)
  stops(x,z,pad=.24){for(const s of S){const a=x-s[0],b=z-s[1];if(s.length===3){if(a*a+b*b<(s[2]+pad)**2)return'what stands there';continue}const c=Math.cos(s[4]),e=Math.sin(s[4]);if(Math.abs(a*c-b*e)<s[2]+pad-.02&&Math.abs(a*e+b*c)<s[3]+pad-.02)return'what stands there'}return null}}}
