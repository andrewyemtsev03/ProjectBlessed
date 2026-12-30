// The gold chest of the snowy shrine as a thing to be stood somewhere: assets/shrine/chest-gold.glb (made by tools/vista/chest/gold). What it does is not said here (shrine-chest.js).
// Metres, the middle of its foot is 0, +Z its front, +X to the right. Parts: coffer (body, angels, lock, ribbon), lid (turns about its own place, the hinge; negative X rotation lifts it, clear of everything as far as -2.0), lid_snow on it, interior, coins (the heap), coin_0..coin_7 (loose, each about its own middle, its flat side up its Y).
// Marks: hinge, seam_l, seam_r (front edge where lid and body meet), glow (middle of the mouth), heap_top.
export const OPEN=-1.92;// thrown back, 110 degrees
// posts for the ground he walks on: [right, front, radius]
export const POSTS=[[-.36,0,.44],[0,0,.44],[.36,0,.44],[-.80,.46,.17],[.80,.46,.17]];
export async function goldChest(assets){
 /* its snow is painted on it: what the weather lays on by itself would fill the open lid */const root=await assets.glb('assets/shrine/chest-gold.glb',{snow:0,glaze:0,porous:.12,film:.12,vary:.12,ground:false},{snow_crust:{crust:true,snow:0,glaze:0,porous:0,film:0,vary:.35,ground:false}}),far=new Map(),inside=[];
 for(const n of ['coffer','lid','interior','coins',...Array.from({length:8},(_,i)=>'coin_'+i)]){const m=root.getObjectByName(n),f=root.getObjectByName('far_'+n);if(!m)throw Error('the gold chest has no '+n);if(f){f.removeFromParent();far.set(m,f.geometry)}if(/^(interior|coin)/.test(n))inside.push(m)}
 const loose=inside.filter(m=>/^coin_/.test(m.name)),lid=root.getObjectByName('lid'),snow=root.getObjectByName('lid_snow');
 for(const m of inside)m.visible=false;
 return{root,lid,loose,snow/* lies on the lid, a mesh of its own: it goes when the lid does */,
  // stands in the world, with its short lists of triangles for the distance (gpu/lod.js picks). Call it once, when root is where it shall be
  join(world){for(const [m,g] of far)m.userData.lod=[m.geometry,g];world.join({root});if(world.lod)for(const m of far.keys())if(!world.lod.mov.includes(m))world.lod.mov.push(m)},
  // shut, nothing of the inside is drawn. The loose coins are only for whoever throws them
  show(yes){for(const m of inside)if(!loose.includes(m))m.visible=yes}}}
