// Cinder Maw in his fists in the real place, headless: node game.mjs outfolder [rake in degrees, 25 as in js/held.js]
// HERO=<a folder like assets/hero> serves another hero (his firing clips). Writes <light>-<take>.png at the distance of the game, and near-<light>-<take>.png
import fs from 'node:fs';import {open} from '../../gpu/lib.mjs';
const [out,rake='25']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const g=await open({size:'1920x1080',tier:'Medium',query:'view=bridge&time=22.5',before:async p=>{if(process.env.HERO)for(const f of ['hero.glb','hero-old.glb','hero.json'])await p.route('**/assets/hero/'+f,r=>r.fulfill({path:process.env.HERO+'/'+f}))}});
try{const {p}=g;console.log(await p.evaluate(async rake=>{const V=VISTA,W=V.world,h=W.subject,T=V.THREE;V.hold();const make=async()=>{const w=new T.Group(),o=await h.o.as.glb('assets/weapons/pistol.glb',{snow:.05,glaze:0,porous:0,film:.10,vary:.10,ground:false});o.traverse(m=>{if(m.isMesh){m.userData.dynamic=true;m.frustumCulled=false}});o.rotation.z=rake*Math.PI/180;w.add(o);w.name='pistol';w.userData.weapon={name:'pistol',base:.02,tip:.16};return w};
  window.GUN=[await make(),await make()];h.stop();h.drive=null;h.hold('r',GUN[0]);window.S0=V.rig.step;let n=0;GUN[0].traverse(m=>n+=m.isMesh?1:0);return{clips:Object.keys(h.data.clips).filter(k=>/pistol/.test(k)),meshes:n,muzzle:GUN[0].getObjectByName('muzzle')?.position.toArray()}},+rake));
 for(const [name,o] of Object.entries({carry:{},shot:{clip:'pistol_r',at:.12},kick:{clip:'pistol_r',at:.19},'left-shot':{hand:'l',clip:'pistol_l',at:.12},'near-carry':{near:1},'near-shot':{near:1,clip:'pistol_r',at:.12},'near-back':{near:-1}})){
  await p.evaluate(async o=>{const V=VISTA,W=V.world,h=W.subject,R=V.rig,wait=()=>new Promise(r=>requestAnimationFrame(r));h.stop();if(o.hand==='l'){h.hold('r',null);h.hold('l',GUN[1])}else if(h.holds.r!==GUN[0])h.hold('r',GUN[0]);
   R.step=o.near?dt=>{S0.call(R,dt);const c=R.cam,q=h.p,s=o.near;c.fov=30;c.position.set(q.x-1.5*s,q.y+1.9,q.z+1.9*s);c.lookAt(q.x,q.y+1.15,q.z+.2*s);c.updateProjectionMatrix();c.updateMatrixWorld()}:S0;R.cut=true;V.frames(30);await wait();
   if(o.clip&&h.data.clips[o.clip]){h.play(o.clip,{then:null});V.frames(Math.round(o.at*60))}await wait();await wait()},o);
  await p.screenshot({path:`${out}/${name}.png`});process.emit('director:test-active')}
 console.log('said',g.said.length)}finally{await g.end()}
