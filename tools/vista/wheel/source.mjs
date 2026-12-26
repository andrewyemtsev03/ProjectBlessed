// The painted game's Broken Wheel, read as it is: tools/vista/raw/wheel/ holds the files of origin/feature/enemies-polish:game/wheel (fetched here with git show, never checked out)
import fs from 'node:fs';import {fileURLToPath as F} from 'node:url';import {execFileSync} from 'node:child_process';
export const ROOT=F(new URL('../../../',import.meta.url)).replace(/\\/g,'/'),RAW='A:/ProjectBlessed/tmp/suri/raw/',REF='origin/feature/enemies-polish';fs.mkdirSync(RAW,{recursive:true});
export const old=p=>{const f=RAW+p.split('/').pop();if(!fs.existsSync(f))fs.writeFileSync(f,execFileSync('git',['show',REF+':'+p],{cwd:ROOT,maxBuffer:1<<28}));return fs.readFileSync(f)};
const b=old('game/wheel/Broken-Wheel.glb'),n=b.readUInt32LE(12),o=28+n;export const J=JSON.parse(b.subarray(20,20+n));
export const get=i=>{const a=J.accessors[i],v=J.bufferViews[a.bufferView],z={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],A={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType],s=o+(v.byteOffset||0)+(a.byteOffset||0),c=a.count*z;return new A(b.buffer.slice(b.byteOffset+s,b.byteOffset+s+c*A.BYTES_PER_ELEMENT))};
export const image=i=>{const v=J.bufferViews[J.images[i].bufferView];return b.subarray(o+(v.byteOffset||0),o+(v.byteOffset||0)+v.byteLength)};
const P=J.meshes[0].primitives[0],A=P.attributes;export const G={P:get(A.POSITION),N:get(A.NORMAL),U:get(A.TEXCOORD_0),J:get(A.JOINTS_0),W:get(A.WEIGHTS_0),I:Uint32Array.from(get(P.indices))};
const fb=old('game/wheel/finish.bin');G.F=new Uint8Array(fb.subarray(0,fb.length/2));G.K=new Uint8Array(fb.subarray(fb.length/2));// sky, edge, crease, free | metal, skin, cloth, wood
export const nodes=J.nodes,joints=J.skins[0].joints,inv=get(J.skins[0].inverseBindMatrices);
export const clip=name=>{const a=J.animations.find(q=>q.name===name);return a.channels.map(c=>{const s=a.samplers[c.sampler],t=get(s.input);return{node:c.target.node,path:c.target.path,v:get(s.output),n:t.length,end:t[t.length-1]}})};
