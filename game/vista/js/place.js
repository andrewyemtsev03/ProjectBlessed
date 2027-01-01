/* WHAT A PLACE IS, and what every place shares: how the carved pieces and the small dressing take light and weather, the burning brazier, the storm night.
   The place itself is place-shrine.js, the only file that knows what stands where. Swap it and everything else keeps working.

   export async function build({THREE, assets, tier}) returns one object (metres, y up, right handed; the game camera looks toward -z, screen right is +x):

   root      THREE.Group with everything solid. Meshes use materials from surface() in material.js, or come from assets.glb(url) / assets.model(id).
             Snow, frost, glaze ice, melt water and footprints are added by the material layer, nobody has to author them.
             mesh.userData.glass    lamp glass (gets the nearest light), optional userData.tint [r,g,b], userData.dirt 0..1
             mesh.userData.noShadow casts none     mesh.userData.dynamic  it moves (own shadow maps, motion is known)     mesh.userData.thin  does not keep snow or rain off the ground
             mesh.userData.lamp n: casts no shadow from lamp n (the lantern round its own flame)     mesh.userData.wide  one mesh all over the place (chains): only lights with wide:true and the moon throw its shadow
   bounds    {min:[x,y,z], max:[x,y,z]}  the played area. Keep it tight: sun shadow, snow and footprint maps are spread over it
   walk      mesh or meshes: where the subject may stand and how high (only their shape is used). step: the highest step he takes, metres. solids [[x0,z0,x1,z1,height]] or [[x,z,radius]] block the way
   lights    up to 31 and the torch: {pos, color:[r,g,b] linear, power, radius: size of the source, range, kind:'lantern'|'fire'|'window'|'steady', near, shadow: true always, false never, 'High' or 'Medium': from that quality upwards,
              body:[half width, half height, brightness] how it looks mirrored in water, wide: throws the shadow of chains and ribbons, air: false does not light the fog,
              on: the thing it hangs on or is carried by (then at:[x,y,z] on that thing). Such a lamp gets its whole shadow map drawn anew as it moves}
             kind may also be 'candle' (gutters in the wind) or 'coals' (glow up in it)
   torch     {color, power, range, radius, height, width, flame, sparks}: the wanderer carries one; leave it out and he goes without. Off while subject.torchHeld is false     belt {color, power, range, radius}: the light of the little lantern on his belt (subject.lantern)     hero {mesh name: options of surface()}: how his cloth and metal take the light     probeLamps 0..1 how much lamplight the captured surroundings hold
   wind      {dir:[x,z] where it blows to, base: m/s, gust: m/s more in a gust, roll: m/s the gust fronts travel, start}  the ONE wind: snow, fog, fire, chains, cloth, grass, birds and clouds follow it
   clouds    {size: metres, dark: 0..1 how much of the moon they take, speed, start}  their shadows cross the place and the moon breaks and returns
   fires     [{pos: foot of the flames, height, width, power, embers, go: how far the sparks fly with the wind, lean: always, bend: more of it in a gust, haze}]     flames  [{pos, height, power, open: 0..1 how much wind reaches it, on: the thing it hangs on, pos is measured there}] small ones: lamps and candles
   heat      up to 32: [{pos, radius, damp}] melts snow: snow, slush, wet stone with standing water toward the middle. damp: only wet stone, no water stands on it
   sun       {dir: towards it, color, power, soft: 1 crisp .. 6 like a sky}  sun, moon or the bright side of the sky (moon: is the same thing)
             away {path:[[x0,z0,x1,z1]] up to 3, from, full, below:[y0,y1]} keeps it off those stretches: nothing nearer than from metres, all of it beyond full or that deep below
   sky       {texture, intensity, tint, rotation, cap: the brightest it is seen (its light stays as it is)}
   fog       {density, height, floor, wind, color, far: colour in the distance, shafts:[r,g,b] light shafts from the sun, reach, forward: 0..1 stronger towards the sun, top: height the lit air begins at,
              bank:{top, soft, density, size, color, deep, moon: how much moonlight it takes} thick billowing fog below a height, veil:{density, height, size, speed} blowing snow in the air}
   weather   {kind:'rain'|'snow'|'dust'|'none', sky:[r,g,b] light on the flakes, amount, fall, size, gust, near, drift, sheets, color}     drips [{a,b}] edges water falls from, dripFloor, dripRate
   spill     [{a,b,k,w}] edges the gusts blow loose snow from: a..b, how much, how wide     slides [{a,b,every,drop,at}] a load of snow lets go every so many seconds and falls drop metres
   wet       0..1 rain wetness     snow {amount, patches: 0..2 how much the wind has blown bare in between, frost, glaze, color, map:{normal,pack}, swept:[[x,z,radius,strength]]}     trail {paths:[[[x,z],..]], depth, fill, old}
   probe     [x,y,z] where the surroundings are captured for reflections
   camera    {game:{start:[x,z], yaw, pitch, dist, min, max, fov, yaw}, inspect:{pos,target,fov}}
   views     {name:{pos,target,fov,focus,stand:[x,z,yaw] of the subject} or {game:[x,z],yaw,dist,pitch,shift}}  V steps through them
   bounce    the baked light (js/bounce.js), from assets.bounce(url). Without it there is only what the lamps reach and the sky
   look      grade and lens: bounce: gain of the baked and the torch's bounce, near: gain of the light found on screen, mirror: gain of what is mirrored from beyond the screen, sky:[r,g,b] night light from above, exp, bloom, grain, vig, sat, con, shadows, mids, highs, amb, gi, air, aperture, gameAperture, glint, deep:[y0,y1,rest] light lost in the depth
   hear      optional {bridge:{pos,radius}, alcove:{pos,radius}} for sound.js     under   optional (x,z) => 'snow'|'deepsnow'|'stone': what a boot steps on where nothing has melted
   parts     optional {hung,swings,crows}: what makes itself heard when it moves (ear.js)
   start     optional (world) once, before the first picture     update    optional (time, dt, world)

   Puddles belong to the ground material: surface({... depth, water:{map,rect:[x,z,w,d]}}). */
import * as THREE from 'three';
import {surface} from './material.js';
import {Batch,lump,at,rng} from './kit.js';

// Lights the artist's brazier: takes its dead coals out of the shadow maps, so that the fire above shines through the holes in the bowl, and lays glowing ones among them. g stands where it burns
export function kindle(g,rock){const P=g.position,R=rng(91),B=new Batch(),out=new THREE.Group(),coal=e=>surface({...rock,scale:.5,tint:[.018,.014,.012],emissive:e,ember:true,vary:.3,porous:0,film:0,snow:0}),top=coal([2.0,1.35,.9]),deep=coal([7,4.2,2.6]);
 g.traverse(m=>{if(!m.isMesh||m.userData.coal)return;const p=m.geometry.attributes.position,ix=m.geometry.index.array,a=[],b=[];for(let i=0;i<ix.length;i+=3){let c=true;for(let j=0;j<3;j++){const k=ix[i+j];if(p.getY(k)<.655||Math.hypot(p.getX(k),p.getZ(k))>.44)c=false;}(c?b:a).push(ix[i],ix[i+1],ix[i+2]);}const part=l=>{const q=new THREE.BufferGeometry();for(const k in m.geometry.attributes)q.setAttribute(k,m.geometry.attributes[k]);q.setIndex(l);return q};const c=new THREE.Mesh(part(b),m.material);c.userData={noShadow:true,coal:true};m.geometry=part(a);m.add(c);});
 for(let i=0;i<46;i++){const a=R()*6.28,r=Math.sqrt(R())*.39;B.add(top,at(lump(.035+R()*.04,i+20,{detail:3}),P.x+Math.cos(a)*r,P.y+.715+.06*(1-r/.4)+R()*.025,P.z+Math.sin(a)*r,R()*3,R()*3,R()*3));}
 for(let i=0;i<26;i++){const a=i*2.4,r=.30*Math.sqrt(i/26);B.add(deep,at(lump(.07+R()*.03,i+90,{detail:3}),P.x+Math.cos(a)*r,P.y+.60+R()*.05,P.z+Math.sin(a)*r,R()*3,R()*3,R()*3));}
 B.build(out);for(const m of out.children)m.userData.noShadow=true;return out}
// the carved pieces. What the weather does to each: snow (how readily it lies), shelter (how well a roof keeps it off), glaze, bump
export const PROPS={statue:{tint:[.66,.66,.69],saturation:.75,bump:1.25,snow:1.3,shelter:.08,glaze:.5,porous:.7},alcove:{tint:[.72,.73,.76],saturation:.75,bump:1.3,snow:1,shelter:.75,porous:.75},brazier:{tint:[1.35,1.25,1.2],saturation:.8,bump:1.4,metal:.6,film:0,snow:.8,glaze:0,porous:.2},
 post:{tint:[.8,.81,.84],saturation:.75,bump:1.25,porous:.8},waymarker:{tint:[.78,.79,.82],saturation:.75,bump:1.3,snow:.95,porous:.8},bridge:{tint:[.74,.75,.78],saturation:.7,bump:1.3,snow:.8,porous:.7}};

// the small dressing (Mila's set). How each piece takes light and weather
const rag={tint:[.62,.15,.12],saturation:1.1,snow:.12,glaze:0,porous:.25,film:.2,foliage:.6,doubleSided:true},wax={glow:true,emissive:[1.15,.36,.07],rough:.42,porous:0,film:0,snow:0,frost:0,vary:.15},stalk={sway:true,snow:.45,glaze:0,porous:.15,foliage:.35,doubleSided:true,vary:.5},feather={mats:{feather:{tint:[.75,.75,.8],snow:0,glaze:0,porous:0,film:0,doubleSided:true}},snow:0,glaze:0,porous:0};
export const DRESS={lantern:{snow:.35,glaze:0,porous:.2,mats:{wax,wick:{snow:0,film:0}}},lantern_bracket:{snow:.75,glaze:0,porous:.3},candles_a:{snow:.55,porous:.6,mats:{wax,wick:{snow:0,film:0}}},candles_b:{snow:.55,porous:.6,mats:{wax,wick:{snow:0,film:0}}},candles_c:{snow:.55,porous:.6,mats:{wax,wick:{snow:0,film:0}}},
 ribbon_a:rag,ribbon_b:rag,ribbon_c:rag,sword_a:{snow:.55,glaze:.3,porous:.2},sword_b:{snow:.55,glaze:.3,porous:.2},sword_c:{snow:.55,glaze:.3,porous:.2},offerings:{snow:.6,glaze:.2,porous:.4,shelter:.8},
 shrub:{...stalk,foliage:0,tint:[.8,.78,.76]},grass_a:stalk,grass_b:stalk,crow_perched:feather,crow_flying:feather};

// Night, deep in a snowstorm. The place is lit by fire: the brazier at F, whatever burns by hand around it, and the torch the wanderer carries.
// A faint cold moon only finds the far cliffs and the fog far down (sun.away keeps it off everything one can walk on). place-shrine.js uses the same
export function atmosphere({F,sky,snow,swept=[],away={path:[[7.4,12.5,4.6,2.9],[4.6,2.9,-4.6,-2.8],[-4.6,-2.8,-9.0,-7.0]],from:7,full:17,below:[2.4,9],/* the foot of the chest's stairs lies in the clear: the way down, and the snow there */gap:[10.4,13.8,4.9,2.1]}}){const fire=[1,.365,.13];return{
  wind:{dir:[-.80,.60],base:2.1,gust:5.2,roll:9,start:0},clouds:{size:46,dark:.80,speed:3.6,start:[.1,.2]},
  lights:[{pos:[F[0],F[1]+1.22,F[2]],color:fire,power:36,radius:.17,range:22,kind:'fire',body:[.48,.64,60],near:.05,wide:true},
   {pos:[F[0],F[1]+.80,F[2]],color:[1,.33,.10],power:13,radius:.03,range:5.5,kind:'fire',near:.05,air:false}],
  belt:{color:[1,.40,.15],power:1.4,radius:.03,range:2.6},hero:{hero_cloth:{cloth:.3,foliage:0,saturation:1.22,tint:[.78,.73,.73],emissive:[5.5,3.5,1.7]},hero_halo:{rough:.58,tint:[2.0,1.75,1.5]}},// red stays red in firelight
  torch:{color:[1,.38,.14],flame:2.4,power:12,radius:.055,range:14,body:[.11,.26,24]},
  fires:[{pos:[F[0],F[1]+.70,F[2]],height:1.85,width:1.38,power:1.25,embers:260,go:.75,lean:.08,bend:.62}],
  heat:[{pos:[F[0],F[1],F[2]],radius:2.5},{pos:[F[0],F[1],F[2]],radius:3.9,damp:true}],
  sun:{dir:[.515,.45,-.857],color:[.46,.76,1.0],power:1.1,soft:.03,away},
  sky:{texture:sky,cap:.02,intensity:.013,tint:[.52,.80,1.0],rotation:2.2},
  fog:{density:.0042,height:9,floor:.0022,wind:1.1,color:[.0022,.0036,.0056],far:[.0052,.0112,.0178],shafts:[.075,.115,.16],reach:24,forward:.8,top:7,bank:{top:-3.7,soft:2.3,density:.45,size:8.5,color:[.0080,.0185,.0290],deep:[.0004,.0012,.0022],moon:.017},veil:{density:.017,height:2.6,size:7,speed:1.25}},
  weather:{kind:'snow',fall:1.25,sky:[.026,.038,.056],amount:1,size:1,gust:1,near:.55,drift:1,sheets:.5},
  wet:0,snow:{color:[.64,.665,.69],amount:.58,patches:1.35,frost:.6,glaze:.85,map:snow,swept},
  look:{bounce:3.2,near:.45,mirror:1,sky:[.0005,.0009,.0015],exp:1.75,aperture:.0035,gameAperture:.0014,air:.30,sharp:.15,amb:1,bloom:.06,glint:9,sat:1.02,con:1.14,black:.022,vig:.5,deep:[-3,-26,.25],shadows:[-.030,.0,.045],mids:[.02,-.004,-.02],highs:[.055,-.004,-.07]}};}
