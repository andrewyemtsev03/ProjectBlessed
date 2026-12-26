// Reads the painted game's Bottled Hand straight out of git (the branch is neither checked out nor changed) and unpacks it. Lengths are metres: the painted game drew the sculpt at 1.12.
import fs from 'node:fs';import {execFileSync} from 'node:child_process';import {fileURLToPath as F} from 'node:url';
export const ROOT=F(new URL('../../../',import.meta.url)).replaceAll('\\','/'),RAW=ROOT+'tools/vista/raw/hand/',OUT=ROOT+'game/vista/assets/hand/',REF='origin/feature/enemies-polish',BIG=1.12;
export const take=p=>{const f=RAW+'painted/'+p;if(!fs.existsSync(f)){fs.mkdirSync(f.replace(/[^/]+$/,''),{recursive:true});fs.writeFileSync(f,execFileSync('git',['show',REF+':'+p],{cwd:ROOT,maxBuffer:1<<28}))}return f};
const b=fs.readFileSync(take('game/hand/hand.glb')),n=b.readUInt32LE(12),J=JSON.parse(b.subarray(20,20+n)),o=28+n,A=b.buffer.slice(b.byteOffset,b.byteOffset+b.length);
const get=i=>{const a=J.accessors[i],v=J.bufferViews[a.bufferView];return new ({5121:Uint8Array,5123:Uint16Array,5126:Float32Array}[a.componentType])(A,o+(v.byteOffset||0),a.count*{SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type])},P=J.meshes[0].primitives[0],at=P.attributes,X=J.nodes[0].extras;
// sculpt: P place, N normal, U uv, Jn bones, W weights, K (nail, brass, underside), I triangles
export const sculpt={P:get(at.POSITION).map(x=>x*BIG),N:get(at.NORMAL),U:get(at.TEXCOORD_0),J:get(at.JOINTS_0),W:get(at.WEIGHTS_0),K:get(at._KIND),I:Uint32Array.from(get(P.indices))};
export const bones=J.nodes.slice(0,17).map(q=>({n:q.name,t:q.translation.map(x=>x*BIG)})),TOP=X.top.map(x=>x*BIG),AXIS=(a=>{const l=Math.hypot(...a);return a.map(x=>x/l)})(X.axis),TIPS=X.tips.map(t=>t.map(x=>x*BIG));
export const colour=take('game/hand/c.webp'),relief=take('game/hand/n.webp');
