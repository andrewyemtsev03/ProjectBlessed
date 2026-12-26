// Takes what place.js describes and makes it run: sorts meshes into passes, drives lamps, shadows, fire, weather and the captured surroundings.
import * as THREE from 'three';
import {Pipeline,lights,env,frame} from './pipeline.js';import {Shadows} from './shadows.js';import {Weather} from './weather.js';import {surface,WET} from './material.js';import {FireSim,fireCard,flameCard,glassMat,embers} from './fire.js';import {n3} from './noise.js';
const KIND={lantern:{base:.93,slow:.09,fast:.05,move:.006},fire:{base:.86,slow:.24,fast:.15,move:.05},window:{base:.96,slow:.05,fast:.02,move:0},steady:{base:1,slow:0,fast:0,move:0}};
export class World{
 constructor(r,pipe,place){this.r=r;this.pipe=pipe;this.place=place;this.solid=new THREE.Scene();this.glow=new THREE.Scene();this.flame=new THREE.Scene();this.dynamic=[];const b=place.bounds;this.bounds=new THREE.Box3(new THREE.Vector3(...b.min),new THREE.Vector3(...b.max));
  this.lamps=(place.lights||[]).slice(0,8).map((l,i)=>({...KIND[l.kind||'lantern'],...l,i,p:new THREE.Vector3(...l.pos),radius:l.radius??.03,range:l.range??12,live:{value:new THREE.Vector4(0,0,0,1)},colU:{value:new THREE.Vector3(...l.color).multiplyScalar(l.power)},seed:i*17.3}));
  this.solid.add(place.root);place.root.updateMatrixWorld(true);const G=pipe.G.tD;const glass=[];
  place.root.traverse(m=>{if(!m.isMesh)return;if(m.userData.glass){glass.push(m);return;}m.receiveShadow=false;if(m.userData.dynamic)this.dynamic.push(m);
   if(m.isInstancedMesh&&!('USE_INSTANCING' in m.material.defines)){const s=m.material;s.userData.inst??=Object.assign(surface(s.userData.o),{});s.userData.inst.defines.USE_INSTANCING='';m.material=s.userData.inst;}
   if(m.userData.dynamic){const o=m.material.userData.o;m.material=surface({...o,dynamic:true});m.userData.prev=m.material.uniforms.uPrevModel.value.copy(m.matrixWorld);}});
  for(const m of glass){const w=m.matrixWorld.clone(),c=new THREE.Vector3().setFromMatrixPosition(w);m.geometry.computeBoundingSphere();c.copy(m.geometry.boundingSphere.center).applyMatrix4(w);const l=[...this.lamps].sort((a,b)=>a.p.distanceTo(c)-b.p.distanceTo(c))[0];m.removeFromParent();const q=new THREE.Mesh(m.geometry,glassMat(G,l,m.userData.tint,m.userData.dirt));q.matrixAutoUpdate=false;q.matrix.copy(w);q.renderOrder=5;q.frustumCulled=false;this.glow.add(q);}
  for(const f of place.fires||[]){this.sim??=new FireSim();this.flame.add(fireCard(G,f),embers(G,f,f.embers??46));}
  for(const f of place.flames||[]){const c=new THREE.Vector3(...f.pos),l=[...this.lamps].sort((a,b)=>a.p.distanceTo(c)-b.p.distanceTo(c))[0];this.flame.add(flameCard(G,f,l));}
  const s=place.sky,S=pipe.sky;S.tSky.value=s.texture;S.uSkyI.value=s.intensity;S.uSkyTint.value.set(...s.tint);S.uSkyRot.value=s.rotation||0;
  const f=place.fog;pipe.fog.uFog.value.set(f.density,f.height,f.floor,f.wind??1);pipe.fog.uFogC.value.set(...f.color);pipe.fog.uFogM.value.set(...(f.moon||[0,0,0]));Object.assign(pipe.look,place.look||{});
  const m=place.moon;lights.uMoonDir.value.set(...m.dir).normalize();lights.uMoonCol.value.set(...m.color).multiplyScalar(m.power);
  WET.uWet.value=place.wet??1;this.shadows=new Shadows(r);this.weather=new Weather(this,G);this.rain=this.weather.scene;this.t=0;}
 setTier(t){this.tier=t;this.shadows.size(t,this.lamps.length);this.weather.tier(t);this.dirty=true;}
 lampsAt(t){lights.uLN.value=this.lamps.length;for(const l of this.lamps){const B=l.body||[0,0,0];const s=l.seed,a=n3(t*1.7,s,0,3)-.5,b=n3(t*4.3,s,4,5)-.5,c=n3(t*11,s,8,7)-.5,gust=Math.max(0,n3(t*.35,s,2,9)-.68)*1.4;let k=l.base+a*l.slow*1.6+(b*.7+c*.45)*l.fast*1.5-gust*l.slow*1.5;k=Math.max(.35,k);l.live.value.w=k;
   lights.uLPos.value[l.i].set(l.p.x,l.p.y,l.p.z,l.radius);const c3=l.colU.value;lights.uLCol.value[l.i].set(c3.x*k,c3.y*k*(.9+.1*k),c3.z*k*(.8+.2*k),l.range);lights.uLMove.value[l.i].set((n3(t*2.3,s,20,1)-.5)*2*l.move,(n3(t*2.9,s,30,1)-.5)*1.4*l.move,(n3(t*2.1,s,40,1)-.5)*2*l.move,l.shadow===false?0:1);lights.uLBody.value[l.i].set(B[0],B[1],B[2]*k,l.kind==='fire'?1:0);}}
 // renders six small pictures around the probe point and filters them: this is what surfaces reflect when the screen does not know
 capture(){const r=this.r,P=new Pipeline(r,{probe:true}),main=this.pipe;P.look={...main.look};for(const k in P.sky)P.sky[k].value=main.sky[k].value;for(const k in P.fog)P.fog[k].value=main.fog[k].value;P.resize(256,256);const cube=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),cc=new THREE.CubeCamera(.1,200,cube);cc.coordinateSystem=THREE.WebGLCoordinateSystem;cc.updateCoordinateSystem();cc.position.set(...this.place.probe);cc.updateMatrixWorld(true);
  const pm=new THREE.PMREMGenerator(r),shoot=w=>{cc.children.forEach((c,i)=>{c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();P.cut=true;P.render(w,c,this.t,.016,{out:cube,face:i});});r.setRenderTarget(null);const t=pm.fromCubemap(cube.texture);const old=this.pm;this.pm=t;env.tEnv.value=t.texture;env.uEnvLod.value=Math.log2(t.width)-3;old?.dispose();};
  const none=new THREE.WebGLCubeRenderTarget(8,{type:THREE.HalfFloatType});env.tEnv.value=none.texture;env.uEnvLod.value=0;shoot({solid:new THREE.Scene()});shoot({solid:this.solid});shoot({solid:this.solid});
  for(const k in P.t)P.t[k].dispose();cube.dispose();none.dispose();pm.dispose();}
 prepare(){this.lampsAt(0);this.shadows.lamps(this);this.shadows.moon(this);this.shadows.weather(this);this.weather.step(this.r,16,16);this.sim&&this.warm();this.capture();this.dirty=false;}
 warm(){for(let i=0;i<140;i++){frame.uTime.value=i*.016;this.sim.step(this.r,.016);}}
 step(dt,W,H){this.t+=dt;const t=this.t;this.lampsAt(t);frame.uTime.value=t;this.weather.step(this.r,W,H);this.sim?.step(this.r,dt);this.place.update?.(t,dt);
  if(this.dirty){this.shadows.lamps(this);this.shadows.moon(this);this.dirty=false;}else if(this.dynamic.length){const near=this.lamps.filter(l=>this.dynamic.some(m=>m.getWorldPosition(new THREE.Vector3()).distanceTo(l.p)<l.range*.6)).map(l=>l.i);if(near.length)this.shadows.lamps(this,near);}}
 after(){for(const m of this.dynamic)m.userData.prev.copy(m.matrixWorld);}
}
