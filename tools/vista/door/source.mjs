// The painted game's Last Door, read as it is: the files of origin/feature/enemies-polish:game/last-door, fetched with git show, never checked out
import fs from 'node:fs';import {fileURLToPath as F} from 'node:url';import {execFileSync} from 'node:child_process';
export const ROOT=F(new URL('../../../',import.meta.url)).replace(/\\/g,'/'),RAW='A:/ProjectBlessed/tmp/suri/door/',REF='origin/feature/enemies-polish';fs.mkdirSync(RAW,{recursive:true});
export const old=p=>{const f=RAW+p.split('/').pop();if(!fs.existsSync(f))fs.writeFileSync(f,execFileSync('git',['show',REF+':'+p],{cwd:ROOT,maxBuffer:1<<28}));return fs.readFileSync(f)};
const b=old('game/last-door/Last-Door-Animated.glb'),n=b.readUInt32LE(12),o=28+n;export const J=JSON.parse(b.subarray(20,20+n));
export const get=i=>{const a=J.accessors[i],v=J.bufferViews[a.bufferView],z={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],A={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType],s=o+(v.byteOffset||0)+(a.byteOffset||0),c=a.count*z;return new A(b.buffer.slice(b.byteOffset+s,b.byteOffset+s+c*A.BYTES_PER_ELEMENT))};
export const image=i=>{const v=J.bufferViews[J.images[i].bufferView];return b.subarray(o+(v.byteOffset||0),o+(v.byteOffset||0)+v.byteLength)};
export const nodes=J.nodes,id=n=>J.nodes.findIndex(q=>q.name===n),joints=J.skins[0].joints,inv=get(J.skins[0].inverseBindMatrices);
// one part of a node: {P,N,U,C,J,W,I}, by the name of its material
export const part=(node,mat)=>{const p=J.meshes[J.nodes[id(node)].mesh].primitives.find(p=>J.materials[p.material].name===mat),A=p.attributes,g={I:Uint32Array.from(get(p.indices))};for(const [k,a] of [['P','POSITION'],['N','NORMAL'],['U','TEXCOORD_0'],['C','COLOR_0'],['J','JOINTS_0'],['W','WEIGHTS_0']])if(A[a]!==undefined){g[k]=get(A[a]);if(k==='C'){const z=J.accessors[A[a]].type==='VEC4'?4:3,u=g.C instanceof Float32Array?1:g.C instanceof Uint16Array?65535:255,c=new Float32Array(g.P.length);for(let i=0;i<c.length/3;i++)for(let q=0;q<3;q++)c[i*3+q]=g.C[i*z+q]/u;g.C=c}}return g};
export const parts=node=>J.meshes[J.nodes[id(node)].mesh].primitives.map(p=>J.materials[p.material].name);
export const clip=name=>{const a=J.animations.find(q=>q.name===name);return a.channels.map(c=>{const s=a.samplers[c.sampler],t=get(s.input);return{node:c.target.node,path:c.target.path,v:get(s.output),n:t.length,end:t[t.length-1]}})};
