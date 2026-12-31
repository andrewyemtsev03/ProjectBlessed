// What every shader of the WebGPU version knows about the frame, in one place: the values, and the uniform block they are written to.
// The names are those of the WebGL version (js/pipeline.js), because the shared modules (js/wind.js) write into them.
import * as THREE from 'three';
export const MAXL=32,MAXH=32;
const M=()=>({value:new THREE.Matrix4()}),V2=(x=0,y=0)=>({value:new THREE.Vector2(x,y)}),V3=(x=0,y=0,z=0)=>({value:new THREE.Vector3(x,y,z)}),V4=(x=0,y=0,z=0,w=0)=>({value:new THREE.Vector4(x,y,z,w)}),N=(v=0)=>({value:v});
// name: [wgsl type, value]. uV view, uP projection, I inverse, n without the sub-pixel jitter, P one frame ago
export const FIELDS={
 uV:['mat4x4f',M()],uP:['mat4x4f',M()],uIP:['mat4x4f',M()],uIV:['mat4x4f',M()],uVP:['mat4x4f',M()],uIVP:['mat4x4f',M()],uVPn:['mat4x4f',M()],uPVPn:['mat4x4f',M()],uIVPn:['mat4x4f',M()],
 uMoonVP:['mat4x4f',M()],uRoofVP:['mat4x4f',M()],
 uCam:['vec3f',V3()],uTime:['f32',N()],uRes:['vec2f',V2()],uOut:['vec2f',V2()],uHalf:['vec2f',V2()],uAirR:['vec2f',V2()],uJit:['vec2f',V2()],uDt:['f32',N()],uFrame:['f32',N()],uNear:['f32',N(.1)],uFar:['f32',N(420)],uCut:['f32',N(1)],uLN:['f32',N()],
 uWd:['vec4f',V4(1,0,0,0)],uWo:['vec4f',V4()],/* the wind (wind.js). blows to x,z; base speed; what a gust adds | metres the air has moved; metres the gust fronts have rolled; both one frame ago */
 uMoonDir:['vec3f',V3(0,1,0)],uMoonSoft:['f32',N(.03)],uMoonCol:['vec3f',V3()],uGlint:['f32',N()],uMoonK:['vec3f',V3(1,1,1)],uLA:['f32',N()],/* moon map: 1/width, 1/height, depth in metres | uLA: how many lamps light the air */
 uCl:['vec4f',V4(0,0,.014,0)],/* clouds: drift x,z, 1/size, how dark */ uMoonF:['vec4f',V4()],uMoonA0:['vec4f',V4()],uMoonA1:['vec4f',V4()],uMoonA2:['vec4f',V4()],/* where the moon does not reach: stretches of path; it begins at these distances from them and depths below them */ uHour:['vec4f',V4(2.2,1,0,0)],/* x: how much brighter the sky is round the moon, y: how much of the sky's light a cloud of loose snow takes */uPathMoon:['vec4f',V4(0,0,0,0)],/* x: how much of it is let through there all the same */
 uFog:['vec4f',V4(.02,3,.002,1)],uFogC:['vec3f',V3()],uAir:['f32',N(1)],uFogM:['vec3f',V3()],uG:['f32',N(.6)],uFogF:['vec3f',V3()],uAmbK:['f32',N(1)],uBank:['vec4f',V4()],uBankC:['vec3f',V3()],uGiK:['f32',N(1)],uBankD:['vec3f',V3()],uNearK:['f32',N(1)],uVeil:['vec4f',V4()],uShaft:['vec4f',V4(26,0,0,0)],
 uSkyA:['vec3f',V3()],uBounce:['f32',N(1)],uDeep:['vec4f',V4(-1e4,-2e4,1,0)],uSkyZ:['vec3f',V3()],uMirror:['f32',N(1)],uSkyH:['vec3f',V3()],uExpo:['f32',N(1)],
 uGridO:['vec3f',V3()],uGridC:['f32',N(.75)],uGridN:['vec4f',V4(1,1,1,0)],
 uTorch:['vec4f',V4(0,-90,0,1)],uSubj:['vec4f',V4(0,-90,0,1)],
 uFlake:['vec3f',V3(.026,.038,.056)],uSheet:['f32',N(.11)],uSn:['vec4f',V4(1.1,1,1,1)],uHeatO:['vec3f',V3()],uFocus:['f32',N(14)],uHeatS:['vec3f',V3(1,1,1)],/* light on the flakes from nowhere; drift sheets; fall, size, swirl, near ones; the warmth volume; focus */
 /* the fight. uRing: four rings, a column each: x,y,z, radius; uRingK: light, how much of it is left, seconds, seed. uTell: x,y,z, reach; uTellP: how far wound up, strength. uBand, uBandK: x,y,z, how far wound up; from, to, strength. uBlow: a blow to the head: sideways x,y, how much, darkness. uFx: how hard the brightest is held back, rings about, lamp whose maps the rings use, - */
 uRing:['mat4x4f',M()],uRingK:['mat4x4f',M()],uTell:['vec4f',V4(0,-90,0,1)],uTellP:['vec4f',V4()],uBand:['vec4f',V4(0,-90,0,0)],uBandK:['vec4f',V4(1,2,0,0)],/* the ground a blow will cover: x,y,z, 1 a lane 2 a sector; which way, from, to, how far wound up; half its width or its two angles, strength, where it begins. An eye on the ground: x,y,z, radius; beats, shut, strength, which way it looks. Two rings of green light running out: x,y,z, radius; how strong. Split stone: x,y,z, how much is left */uMark:['vec4f',V4(0,-90,0,0)],uMarkA:['vec4f',V4()],uMarkB:['vec4f',V4()],uEye:['vec4f',V4(0,-90,0,1)],uEyeK:['vec4f',V4()],uPulseA:['vec4f',V4(0,-90,0,0)],uPulseB:['vec4f',V4(0,-90,0,0)],uPulseK:['vec2f',V2()],uSplit:['vec4f',V4(0,-90,0,0)],uBlow:['vec4f',V4()],uFx:['vec4f',V4(0,0,-1,0)],
 /* the hero on the screen: feet u,v, shape of the picture, his distance; head u,v, width; how far things before him are dissolved: props, enemy, flames. */
 uSeeA:['vec4f',V4(0,0,1,0)],uSeeB:['vec4f',V4(0,0,.1,0)],uSee:['vec4f',V4()],uSeeC:['vec4f',V4(0,0,.1,0)],uSeeD:['vec4f',V4()],uSeeE:['vec4f',V4(0,0,20,.05)],uSeeG:['f32',N()],/* the opening of a place, wgsl/see.wgsl. uSeeB.w: how much nearer to the eye he is a metre further up */
 /* a ray of light in the air: where from, how strong; where to, how thick; its colour */uRayA:['vec4f',V4()],uRayB:['vec4f',V4()],uRayC:['vec3f',V3()],
 /* the crypt (crypt.js). The window: its middle, width; what leads from a place to where on it the light of that place came through, sideways and upwards, pixels to a metre, how much the light spreads. The light of all candles in the room: where the box begins, 1/its size, colour. The water: how high it stands. What stirs the air: x, z, how strongly, how far squared; which way it goes x,z, how much snow falls in the shaft, how thick the air is there */
 uWinP:['vec4f',V4()],uWinA:['vec4f',V4()],uWinB:['vec4f',V4()],uWaxO:['vec4f',V4()],uWaxS:['vec4f',V4()],uWaxC:['vec4f',V4()],uWater:['vec4f',V4(-99,0,0,0)],/* where in the picture of all coloured light the window ends, x,y, where the round window begins and how wide it is | the round window in the floor: x,z, how far it is lit, how strongly */uStain:['vec4f',V4(1,1,0,1)],uSun:['vec4f',V4(0,0,1,0)],uDraft:['vec4f',V4(0,0,0,1)],uDraftV:['vec4f',V4()],
 /* a place under the sun (court.js). The wide, coarse map of its shadows: what leads from the fine one to it, scale and shift. Its sand and air: how much sand the wind carries, how hot the ground is, how strongly the sky fills the shade, how strongly rock and sand send light back */uSunF:['vec4f',V4(1,1,0,0)],uSand:['vec4f',V4()],uSunA:['vec4f',V4()],uSunB:['vec4f',V4()],
 /* a cry runs out over the ground (the serpent): from x,z, how far it has come, how hard it blows. Two of them, one after the other */uShock:['vec4f',V4()],uShockB:['vec4f',V4()],
 uQ:['vec4f',V4(2,6,48,4)],uQ2:['vec4f',V4(10,8,8,1)],/* quality: GI slices, GI steps, mirror steps, blocker taps | shadow taps, contact steps, air steps, more */
};
export const frame=Object.fromEntries(Object.entries(FIELDS).map(([k,[,v]])=>[k,v]));
Object.assign(frame,{tNoise:{value:null},tN3:{value:null},tBlue:{value:null},tFirst:{value:null},/* how far the giant hand stands open in this picture (relic-arm.js says it while it is drawn, see-fade.js asks) */tArm:{value:0}});
export const fireTex={value:null};
// weather and ground: read by material.js, filled by world.js and trail.js
export const WET={uSnow:N(),uSnowV:N(),uFrost:N(),uGlaze:N(),uSnowCol:{value:new THREE.Color(.8,.845,.9)},tSN:N(null),tSP:N(null),tRock:N(null),tHeat:N(null),uHeatO:frame.uHeatO,uHeatS:frame.uHeatS,tRoof:N(null),tTrail:N(null),uTrailR:V4(0,0,1,1),uTrailD:N(),uWindD:V2(1,0)};
export const quality={mip:N(-.7)};
export const TIERS={
 High:{name:'High',scale:1,sl:2,st:7,ray:36,blk:5,pcf:8,cs:8,air:7,airK:.42,mip:-.75,dof:true,shadow:1024,moon:2048,lantern:2,trail:4096,snow:1,aniso:16,probes:760,rt:1},
 Medium:{name:'Medium',scale:.77,sl:1,st:7,ray:30,blk:5,pcf:8,cs:7,air:7,airK:.45,mip:-.9,dof:true,shadow:768,moon:2048,lantern:2,trail:2048,snow:.65,aniso:8,probes:700,rt:1},
 Low:{name:'Low',scale:.6,sl:1,st:5,ray:20,blk:3,pcf:5,cs:0,air:5,airK:.4,mip:-1,dof:false,shadow:512,moon:1024,lantern:3,trail:2048,snow:.4,aniso:4,probes:500,rt:0}};
